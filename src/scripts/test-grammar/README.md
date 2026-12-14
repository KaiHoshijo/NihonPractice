# test-grammar

CLI pipeline to generate + review grammar explanations for all JLPT N5 grammar points via Ollama, with interactive human review between each pattern.

## Prerequisites

1. **Ollama running** at `localhost:11434` (default)
2. A Japanese-capable model loaded — the default is the LFM model referenced in `src/constants/models.ts`:

```bash
# Pull the project's model:
ollama pull lfm/LFM2.5-1.2B-JP-202606-Q8_0.gguf

# Or use any Japanese-capable model:
# ollama run qwen3-coder:32b  # etc.
```

## Usage

```bash
cd src/scripts/test-grammar

# Run one pattern at a time (with Y/N review prompt after each):
node index.mjs --limit 1

# Run all N5 patterns:
node index.mjs

# Resume from entry #20 onward:
node index.mjs --skip 20

# Custom Ollama URL / model via environment variables:
OLLAMA_URL=http://localhost:11434/api/chat MODEL_NAME=qwen3-coder:32b node index.mjs
```

## Interactive Review

After generating output for each pattern, the script **prints to stdout** and **prompts for Y/N**:
- Press **Y** to approve and continue. A file is written to `output/`.
- Press **N** to reject — the script **terminates immediately**.
- The prompt asks whether the explanation and examples are suitable for a JLPT `{level}` learner:
  - Is the explanation clear enough for someone at this level?
  - Do the example sentences provide sufficient context?

## What it does (mirrors `src/services/grammarExplains.ts`)

| Step | Description |
|------|-------------|
| **Query** | Reads all unique N5 patterns from `assets/openjlpt.db` |
| **Generate** | Calls Ollama with `grammarPromptTemplate` → gets `explanation` + 4 `examples` |
| **Expand** | If explanation < 80 chars, calls `expansionPromptTemplate` |
| **Review loop** (max 3) | Calls `reviewerPromptTemplate` → if `status: "pass"` stops; if `needs_revision`, calls `revisionPromptTemplate` and gets updated output |

## Notes

- Each grammar point triggers **2–4 Ollama calls** per entry
