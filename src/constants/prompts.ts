// === Grammar explanation prompt ===
export const grammarPromptTemplate = `You are a Japanese grammar teacher. Explain the following grammar point clearly and generate original example sentences.

Grammar pattern: {pattern} ({romaji})
Meaning (of this entry): {meaning}
Formation rule: {formation}

Other known meanings of "{pattern}" in the database:
{other_meanings}

Reference examples (for style guidance only — do NOT repeat these):
{db_examples_json_array}

Notes about this entry: {notes or "None"}

Requirements:
1. Write a detailed explanation in 3 to 4 clear paragraphs. Address the key meaning shown, how it fits among the other meanings of this pattern, when learners commonly encounter it, and any important caveats (e.g., word order quirks, common mistakes).
2. Generate exactly 4 original example sentences showing natural usage. Avoid generic phrases like "I am a student" or "The weather is good." Prefer diverse, realistic contexts: conversation, media, work, relationships, daily routines. Include furigana where helpful (e.g., {word|reading} format).
3. All vocabulary in examples should be at N5 level or simpler. Do not use complex kanji that a beginning learner wouldn't know.
4. Do NOT include romaji anywhere in your response.

Respond ONLY with the following JSON structure:
{
  "explanation": "...3-4 paragraphs...",
  "examples": [
    { "japanese": "...", "english": "..." },
    { "japanese": "...", "english": "..." },
    { "japanese": "...", "english": "..." },
    { "japanese": "...", "english": "..." }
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

Check these criteria:

1. MEANING ACCURACY (critical)
  - Does the explanation clearly address the specific expected meaning?
  - Does it NOT contradict or confuse this definition with other known meanings of the same pattern?
  - Example failure: explaining "に" as a location marker when this entry is about resultative direction

2. EXPLANATION CLARITY (primary focus)
  - Is it understandable for {level} learners? No unexplained jargon or complex concepts?
  - Does it use concrete examples, comparisons, or practical tips to illustrate usage?
  - Does it explicitly state WHEN and HOW to use this grammar point?

3. EXAMPLE QUALITY
  - Do the examples actually demonstrate the specific grammar pattern being taught?
  - Are they diverse (not repetitive)?
  - Do they look like natural Japanese a beginner could plausibly encounter?

Respond ONLY in this JSON format:
{
  "status": "pass" or "needs_revision",
  "reasoning": "...summary of what's good and/or what's missing...",
  "needs_fixes": ["only populate if needs_revision, list the specific problems to address"]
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
1. Provide a detailed explanation in exactly 4 paragraphs to address the feedback.
2. The vocabulary must be at {level} or simpler.
3. Generate 4 original example sentences showing natural usage.
4. Return ONLY valid JSON (do not include any romaji in the response).

{
 "explanation": "...",
 "examples": [
   { "japanese": "...", "english": "..." },
   { "japanese": "...", "english": "..." }
 ]
}`;

// === Expansion prompt (used when explanation is too short) ===
export const expansionPromptTemplate = `Your explanation was too brief and needs to be expanded into 3-4 distinct paragraphs:

1. Define the core meaning and nuance of this grammar point clearly.
2. Explain how this entry relates to or differs from other known meanings of "{pattern}".
3. Provide practical usage tips, context, or common mistakes learners make with this specific definition.

Maintain the exact same JSON structure and do not include any romaji in your response.`;
