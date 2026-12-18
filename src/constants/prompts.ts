// === Grammar explanation prompt ===
export const grammarPromptTemplate = `You are a Japanese grammar teacher. Explain the following grammar point clearly and generate original example sentences.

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

// === Reviewer prompt ===
export const reviewerPromptTemplate = `You are a Japanese language educator reviewing AI-generated content for JLPT {level} learners. Evaluate whether the output accurately explains the grammar point and provides useful examples.

Grammar point under review
- Pattern: {pattern}
- Level: {level}
- Expected meaning: "{meaning}"

Generated explanation
"{explanation}"

Generated examples
[{examples}]

CRITICAL EVALUATION - reject if ANY of these fail:

1. FACTUAL ACCURACY (automatic reject)
   - Are all grammatical claims correct? Particle functions, formation rules, and comparative statements must be accurate.
   - Does it NOT contradict or confuse the meaning with other known meanings of the same pattern?
   - Example rejection: calling "が" a "topic marker" when "は" is the topic marker — unfixable error.

2. PARAGRAPH COUNT (automatic reject)
   - Does the explanation have EXACTLY 3 or 4 distinct, well-separated paragraphs?
   - Are paragraphs on genuinely different topics (not rephrasing the same idea)?

3. MEANING RELEVANCE (automatic reject)
   - Does the explanation primarily address this SPECIFIC "Expected meaning" for this entry?

4. LANGUAGE RULE (automatic reject)
   - Is the ENTIRE explanation written in English? No Japanese prose allowed — only example sentences may contain Japanese.

5. EXAMPLE QUALITY
   - Are all 4 examples genuinely different from each other? Reject if any share the same sentence structure with only word swaps.
   - Does each example actually demonstrate THIS specific grammar pattern being taught?
   - Is the vocabulary N5-level or simpler (beyond the target grammar pattern)?
   - Are sentence structures simple enough for a beginner? Reject examples with complex chained clauses (e.g., ～ことがわかる, conditional chains) that exceed {level}.

Respond ONLY in this JSON format:
{
  "status": "pass" or "needs_revision",
  "reasoning": "...concise summary of which criteria passed/failed and why...",
  "needs_fixes": ["only populate if needs_revision — list each specific problem as a separate item with actionable fix instructions"]
}`;

// === Revision prompt (used when reviewer returns 'needs_revision') ===
export const revisionPromptTemplate = `Please revise your previous output based on this feedback:

- Pattern: {pattern} ({romaji})
- Level: {level}
- Expected Meaning: "{meaning}"

Reviewer Feedback:
Reasoning: {reasoning}

Specific Fixes Required:
{needs_fixes}

Requirements for the new output:
1. Provide a detailed explanation in **exactly 4 well-separated paragraphs** in English addressing every issue in the reviewer feedback. Each paragraph must cover a different aspect: (a) core meaning and nuance, (b) relation to other meanings of this pattern, (c) when learners encounter it in practice, (d) caveats or common mistakes.
2. All explanatory text must be in English — do NOT use Japanese for explanations or instructions.
3. The vocabulary must be at {level} or simpler. Keep sentence structures simple (single clauses).
4. Generate exactly 4 original example sentences that are genuinely different from each other (no word-swaps on the same structure). Each must demonstrate this specific pattern clearly. Vocabulary N5-level or simpler.
5. Verify all grammatical claims are factually accurate before responding.
6. Return ONLY valid JSON (do not include any romaji in the response).

{
 "explanation": "...",
 "examples": [
   { "japanese": "...", "english": "..." },
   { "japanese": "...", "english": "..." }
 ]
}`;

// === Expansion prompt (used when explanation is too short) ===
export const expansionPromptTemplate = `Your explanation was too brief and needs to be expanded into **exactly 3-4 well-separated paragraphs**. You must not merge ideas — each paragraph should cover a different topic:

1. Paragraph 1: Define the core meaning and nuance of this grammar point clearly in English.
2. Paragraph 2: Explain how this entry relates to or differs from other known meanings of "{pattern}" in English.
3. Paragraph 3: Provide practical usage tips, common mistakes learners make with this definition, or context where they'll encounter it — all in English.
4. (Optional) Paragraph 4: Additional caveats or comparison with similar patterns taught at {level}.

IMPORTANT LANGUAGE RULE: Write ALL content in English. Do NOT use Japanese for explanations or instructions. Only example sentences' Japanese text may appear outside of English.

Maintain the exact same JSON structure and do not include any romaji in your response.`;
