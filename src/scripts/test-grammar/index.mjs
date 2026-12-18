#!/usr/bin/env node
// test-grammar — Iterate all N5 grammar entries, generate + review explanations via Ollama.
// Usage:
//   node index.mjs              # run all N5 patterns (interactive Y/N after each)
//   node index.mjs --skip 10    # skip first 10 entries (for resuming)
//   node index.mjs --limit 5    # only test with 5 grammar points
// On each pattern the script prints the explanation + examples to stdout and
// prompts for Y/N. Entering N exits immediately (script kills). Enter Y to continue.

import { DatabaseSync } from 'node:sqlite';
import readline from 'node:readline';

function createReader() {
  return readline.createInterface({ input: process.stdin, output: process.stdout });
}

function askYesNo(rl, prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer.trim().toLowerCase() === 'y');
    });
  });
}

// ── Config ─────────────────────────────────────────────────────────────────
const DB_PATH = new URL('../../../assets/openjlpt.db', import.meta.url).pathname;
const OLLAMA_URL = process.env.OLLAMA_URL ?? 'http://localhost:11434/api/chat';
const MODEL_NAME = process.env.MODEL_NAME ?? 'qwen3:4b';

// Parse CLI args (supports --skip 10, -n 5, --limit 5, and --limit5 style)
let skipN = 0;
let limitN = Infinity;
for (let i = 2; i < process.argv.length; i++) {
  if ((process.argv[i] === '--skip' || process.argv[i] === '-n') && process.argv[i + 1]) {
    const num = parseInt(process.argv[++i], 10);
    if (!isNaN(num)) skipN = num;
  } else if (process.argv[i].startsWith('--limit') && process.argv[i].length > 7) {
    // --limit5 or --limit=5 style
    const val = process.argv[i].slice(7).replace(/^=*/, '');
    const num = parseInt(val, 10);
    if (!isNaN(num)) limitN = num;
  } else if (process.argv[i] === '--limit' && process.argv[i + 1]) {
    const num = parseInt(process.argv[++i], 10);
    if (!isNaN(num)) limitN = num;
  }
}

// ── Prompt Templates (mirrors src/constants/prompts.ts) ─────────────────────
const grammarPromptTemplate = `You are a Japanese grammar teacher. Explain the following grammar point clearly and generate original example sentences.

Grammar pattern: {pattern} ({romaji})
Meaning (of this entry): {meaning}
Formation rule: {formation}
Level: {level}

Other known meanings of "{pattern}" in the database:
{other_meanings}

Reference examples (for style guidance only — do NOT repeat these):
{examples}

Notes about this entry: {notes}

You are an English-only Japanese grammar instructor. Your explanations and analysis must be written entirely in English — speak English about Japanese grammar, never inside it. Only example sentences may contain Japanese text.

Requirements:
1. Write exactly **3 to 4 distinct paragraphs** in English. Each paragraph must cover a different aspect: (a) core meaning and nuance, (b) relation to other meanings of this pattern, (c) when learners commonly encounter it, (d) important caveats or common mistakes. Every paragraph must provide new content — do not repeat the formation rule as its own paragraph.
2. Generate exactly 4 original examples. **CRITICAL: Each example sentence MUST visibly contain and demonstrably illustrate this specific grammar pattern.** Verify before writing that your Japanese sentence contains {pattern}. Do NOT substitute similar but different patterns (e.g., if teaching 「に」as destination, do not write a「で」sentence). Keep sentences to one short clause.
3. **Do NOT generate nonsense or mismatched JP/EN pairs.** Every English translation must accurately reflect the Japanese it sits beside — no unrelated translations, no swapped meanings. If two examples happen to share similar vocabulary, ensure their grammatical structures are genuinely different in how they use the target pattern.
4. All example vocabulary (beyond target grammar) must be at **{level} or simpler**. Single clauses only. No chained verb forms that a beginner hasn't met yet. Avoid absurd or silly examples. Keep responses concise and focused.

**OUTPUT FORMAT — you MUST produce strictly valid, parseable JSON:**
{
  "explanation": "...3-4 paragraphs...",
  "examples": [
    {"japanese": "...", "english": "..."},
    {"japanese": "...", "english": "..."},
    {"japanese": "...", "english": "..."},
    {"japanese": "...", "english": "..."}
  ]
}`;

const reviewerPromptTemplate = `You are a Japanese language educator reviewing AI-generated content for JLPT {level} learners. Evaluate whether the output accurately explains the grammar point and provides useful examples.

Grammar point under review
- Pattern: {pattern}
- Level: {level}
- Expected meaning: "{meaning}"

Generated explanation
"{explanation}"

Generated examples
{examples_json}

CRITICAL EVALUATION - reject if ANY of these fail:

1. FACTUAL ACCURACY (automatic reject)
   - Are all grammatical claims correct? Particle functions, formation rules, and comparative statements must be accurate.
   - Does it NOT contradict or confuse the meaning with other known meanings of the same pattern?

2. PARAGRAPH COUNT (automatic reject)
   - Does the explanation have EXACTLY 3 or 4 distinct, well-separated paragraphs?
   - Are paragraphs on genuinely different topics (not rephrasing the same idea)?

3. MEANING RELEVANCE (automatic reject)
   - Does the explanation primarily address this SPECIFIC expected meaning for this entry?

4. LANGUAGE RULE (automatic reject)
   - Is the ENTIRE explanation written in English? No Japanese prose allowed — only example sentences may contain Japanese.

5. EXAMPLE QUALITY
   - Are all 4 examples genuinely different from each other? Reject if any share the same sentence structure with only word swaps.
   - Does each example actually demonstrate THIS specific grammar pattern being taught?
   - Is the vocabulary N5-level or simpler (beyond the target grammar pattern)?
   - Are sentence structures simple enough for a beginner? Reject examples with complex chained clauses that exceed N5.

Respond ONLY in this JSON format:
{
  "status": "pass" or "needs_revision",
  "reasoning": "...concise summary of which criteria passed/failed and why...",
  "needs_fixes": ["only populate if needs_revision — list each specific problem as a separate item with actionable fix instructions"]
}`;

const revisionPromptTemplate = `Please revise based on this feedback. Output **strictly valid JSON** — no markdown, no commentary, just raw JSON.

- Pattern: {pattern} ({romaji})
- Level: {level}
- Expected Meaning: "{meaning}"

Reviewer Feedback: {reasoning}
Specific Fixes: {needs_fixes_joined}

Rules for revision:
1. Address EVERY listed fix explicitly.
2. Explanation must be 3–4 short paragraphs in English only (≤150 words total).
3. Generate 4 original examples. Each sentence MUST actually contain this exact grammar pattern — verify before outputting. JP and EN translations must match.
4. Use valid JSON format: double quotes for strings, commas between array items, no trailing commas. Return ONLY the object with "explanation" and "examples" keys.`;

const expansionPromptTemplate = `Your explanation was too brief (<80 chars). Expand it to **exactly 3–4 short paragraphs** (total ≤120 words):

1. Core meaning + nuance
2. Relation to other known meanings of "{pattern}"  
3. Common learner mistakes or caveats for THIS definition
4. (If space) Quick comparison with a similar N5 pattern

Keep everything concise. Do NOT repeat the same point across paragraphs.

For examples: each MUST visibly contain and illustrate this exact grammar pattern. Verify your Japanese sentence contains {pattern}. JP and EN must match exactly — no unrelated translations.`;

// ── Helpers ────────────────────────────────────────────────────────────────
function fillTemplate(template, data) {
  return template.replace(/\{(\w+)\}/g, (_, key) => data[key] != null ? String(data[key]) : `{${key}}`);
}

async function callOllama(messages) {
  // Prepend English-only constraint to every call so it always appears first in the message list.
  // messages = [{ role: 'system', content: EN_ONLY_SYSTEM_PROMPT }, ...messages];
  const body = JSON.stringify({ model: MODEL_NAME, messages, stream: false });
  const res = await fetch(OLLAMA_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    signal: AbortSignal.timeout(300_000), // 5 min per call for slow models
  });
  if (!res.ok) throw new Error(`Ollama ${res.status}: ${(await res.text()).slice(0, 500)}`);
  return JSON.parse(await res.text()).message.content;
}

function parseJson(raw) {
  // Strategy 1: Try parse as-is (works if response is clean JSON)
  try { return JSON.parse(raw.trim()); } catch { /* continue */ }

  // Find the first '{' and match braces to extract the complete object
  const start = raw.indexOf('{');
  if (start === -1) throw new Error('No JSON object found in response');

  let stack = 0;
  for (let i = start; i < raw.length; i++) {
    if (raw[i] === '{') stack++;
    else if (raw[i] === '}') {
      stack--;
      if (stack === 0) {
        const chunk = raw.slice(start, i + 1);
        try { return JSON.parse(chunk.trim()); } catch {}
        // Remove any trailing content that might break parse
        const cleaned = chunk.replace(/[\u200b-\uffff]/g, ''); // zero-width chars
        try { return JSON.parse(cleaned.trim()); } catch {}
      }
    }
  }

  throw new Error(
    `Could not extract valid JSON. Last 200 chars: ${raw.slice(-200).replace(/\n/g, '\\n')}`
  );
}

// ── Core logic (mirrors src/services/grammarExplains.ts:ExplainGrammar) ────
async function explainOne(grammar, allRowsForPattern) {
  // Collect other meanings from same pattern group
  const otherMeanings = [];
  for (const row of allRowsForPattern) {
    if (row.pattern === grammar.pattern && row.meaning !== grammar.meaning) {
      otherMeanings.push(row.meaning);
    }
  }

  // ── Generate ──────────────────────────────────────────────────────
  const prompt1 = fillTemplate(grammarPromptTemplate, {
    pattern: grammar.pattern,
    romaji: grammar.romaji || '',
    meaning: grammar.meaning,
    formation: grammar.formation || '',
    level: grammar.level,
    other_meanings: otherMeanings.join(', ') || 'None',
    examples: (grammar.examples_raw ?? '').replace(/^\[|]$/g, ''), // sqlite returns JSON arrays as strings
    notes: grammar.notes || 'None',
  });

  const genRaw = await callOllama([
    { role: 'system', content: prompt1 },
  ]);
  console.log(genRaw);
  let response = parseJson(genRaw);
  // let response = genRaw;

  // Expand if too brief (<matches ExplainGrammar threshold>)
  // if ((response.explanation || '').length < 80) {
  //   const expandPrompt = fillTemplate(expansionPromptTemplate, { pattern: grammar.pattern });
  //   const expandedRaw = await callOllama([
  //     { role: 'system', content: prompt1 },
  //     { role: 'user', content: expandPrompt },
  //   ]);
  //   // response = expandedRaw
  //   response = parseJson(expandedRaw);
  // }


  let validExamples = response?.examples.every(example => example.japanese !== undefined && example.english !== undefined);
  while (response?.examples === undefined || !validExamples) {
    const newRaw = await callOllama([
      { role: 'system', content: prompt1 },
    ]);
    response = parseJson(newRaw);
    validExamples = response?.examples.every(example => example.japanese !== undefined && example.english !== undefined);
  }

  return response;

  // ── Review / Revise loop (up to 3 revisions) ──────────────────────
  // for (let r = 0; r < 5; r++) {
  //   const revPrompt = fillTemplate(reviewerPromptTemplate, {
  //     pattern: grammar.pattern,
  //     level: grammar.level,
  //     meaning: grammar.meaning,
  //     explanation: response.explanation || '',
  //     examples_json: JSON.stringify(response.examples || [], null, 2),
  //   });

  //   const reviewRaw = await callOllama([
  //     { role: 'system', content: revPrompt },
  //   ]);
  //   const reviewResult = parseJson(reviewRaw);

  //   if (reviewResult.status === 'pass') {
  //     result = response;
  //     break;
  //   }

  //   // Revise via revision prompt
  //   const fixPrompt = fillTemplate(revisionPromptTemplate, {
  //     pattern: grammar.pattern,
  //     romaji: grammar.romaji || '',
  //     level: grammar.level,
  //     meaning: grammar.meaning,
  //     reasoning: reviewResult.reasoning,
  //     needs_fixes_joined: Array.isArray(reviewResult['needs_fixes']) ? reviewResult['needs_fixes'].join(', ') : String(reviewResult['needs_fixes'] || ''),
  //   });

  //   const reviseRaw = await callOllama([
  //     { role: 'system', content: prompt1 }, // use original grammar context, not reviewer prompt
  //     { role: 'user', content: fixPrompt },
  //   ]);
  //   response = parseJson(reviseRaw);
  // }

  // if (!result) result = response; // took all retries, return best effort
  // return result;
}

// ── Helper: render output to stdout ────────────────────────────────────────
function printOutput(grammar, result) {
  console.log('\n' + '='.repeat(60));
  console.log(`Pattern: ${grammar.pattern} (${grammar.romaji || 'no romaji'})`);
  console.log(`Level: JLPT ${grammar.level}`);
  console.log(`Meaning: ${grammar.meaning}`);
  console.log(''.padEnd(60, '='));
  console.log(result.explanation || '(no explanation)');
  console.log('\nExamples:');
  result.examples?.forEach((ex, i) => {
    console.log(`  ${i + 1}. ${ex.japanese}`);
    console.log(`     ${ex.english}`);
  });
  console.log('='.repeat(60));
}

// function erroroutput(grammar, result) {
//   console.error('\n' + '='.repeat(60));
//   console.error(`Pattern: ${grammar.pattern} (${grammar.romaji || 'no romaji'})`);
//   console.error(`Level: JLPT ${grammar.level}`);
//   console.error(`Meaning: ${grammar.meaning}`);
//   console.error(''.padEnd(60, '='));
//   console.error(result.explanation || '(no explanation)');
//   console.error('\nExamples:');
//   result.examples?.forEach((ex, i) => {
//     console.error(`  ${i + 1}. ${ex.japanese}`);
//     console.error(`     ${ex.english}`);
//   });
//   console.error('='.repeat(60));
// }

// ── Main ───────────────────────────────────────────────────────────────────
async function main() {
  const db = new DatabaseSync(DB_PATH);
  const rl = createReader();

  // Get all N5 grammar entries
  const allN5Rows = db.prepare('SELECT * FROM grammar WHERE level=?').all('N5');

  // Group by pattern (unique patterns only) preserving first appearance
  const uniquePatterns = [];
  const seen = new Set();
  for (const row of allN5Rows) {
    if (!seen.has(row.pattern)) {
      // Parse examples JSON from sqlite (stored as string)
      let parsedExamples;
      try { parsedExamples = JSON.parse(row.examples || '[]'); } catch { parsedExamples = []; }
      uniquePatterns.push({ ...row, examples_raw: row.examples, examples: parsedExamples });
      seen.add(row.pattern);
    }
  }

  console.log(`Found ${uniquePatterns.length} unique N5 patterns across ${allN5Rows.length} total entries.`);
  const toProcess = Math.max(0, uniquePatterns.length - skipN);
  const willProcess = Math.min(limitN, toProcess);
  console.log(`Will process ${willProcess} entries (skip=${skipN}, limit=${limitN}).\n`);

  let processed = 0;
  let passed = 0;
  let failed = 0;

  for (let i = skipN; i < uniquePatterns.length && processed < willProcess; i++) {
    const grammar = uniquePatterns[i];

    try {
      // Get ALL rows for this pattern (handles alternatives like が/けど)
      const allRowsForPattern = db.prepare('SELECT * FROM grammar WHERE pattern=?').all(grammar.pattern);
      let parsedAll = [];
      for (const r of allRowsForPattern) {
        try {
          parsedAll.push({ ...r, examples: JSON.parse(r.examples || '[]') });
        } catch {
          parsedAll.push({ ...r, examples: [] });
        }
      }

      const result = await explainOne(grammar, parsedAll);

      // ── Human review step ───────────────────────────────────────
      printOutput(grammar, result);
      const approved = await askYesNo(rl, `Is this explanation and examples suitable for a JLPT ${grammar.level} learner? (Y/N): `);
      // const approved = true;
      if (!approved) {
        console.log(`\n✗ Rejected — killing script.`);
        rl.close();
        process.exit(1);
      }

      passed++;
      console.log(`✓ Approved\n`);
    } catch (err) {
      // console.error(`✗ ERROR: ${err.message}`);
      // console.log(`✗ ERROR: ${err.message}`);
      // failed++;
      // console.log('!\n');
      i--;
      console.log(`Trying ${grammar.pattern} again due to ${err.message}`);
      continue;
    }

    processed++;
    if (processed % 5 === 0) {
      console.log(`   progress: ${processed}/${Math.min(limitN, uniquePatterns.length)} | passed=${passed} failed=${failed}`);
    }
  }

  // Print summary to stdout
  const summary = { uniqueCount: uniquePatterns.length, totalEntries: allN5Rows.length, processed, passed, failed };
  console.log('\n' + '='.repeat(50));
  console.log('SUMMARY:', JSON.stringify(summary, null, 2));

  rl.close();
}

main().catch((e) => { console.error('FATAL:', e); process.exit(1); });
