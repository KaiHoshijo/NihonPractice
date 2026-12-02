import { initLlama } from 'llama.rn';

let cachedContext: Awaited<ReturnType<typeof initLlama>> | null = null;

type Props = {
  modelPath: string,
  userContent: string,
  setText: (updater: string | ((prev: string) => string)) => void,
}

export async function askModel({ modelPath, userContent, setText }: Props) {
  if (!cachedContext) {
    cachedContext = await initLlama({
      model: modelPath,
      n_ctx: 4096,
      n_gpu_layers: 99,
      use_mlock: true
    });
  }

  const result = await cachedContext.completion(
    {
      messages: [
        { role: 'system', content: `When the user asks "How do you say [English phrase]?", respond as follows:\n\n1. **Vocabulary** — list each key word with its reading and part of speech (e.g., ねこ [cat, noun], 黒い [black, i-adjective]).\n2. **Grammar** — explain the grammar points needed to build the sentence at a high level (particles, verb/adjective conjugation steps). Keep it N5-level.\n3. **Final sentence** — show the most natural Japanese translation with kanji/kana reading and romaji on its own line.\n\nRules:\n- Explain everything in English except for the Japanese terms themselves.\n- Stick to N5 grammar and vocabulary only.\n- Show only the single most natural translation (no alternatives).\n- Keep explanations concise and high-level. Do not over-explain.` },
        { role: 'user', content: userContent },
      ],
      n_predict: 1024,
      stop: ['</s>', '<|end_of_turn|>'],
      temperature: 0.7,
    },
    (data) => {
      setText(prev => prev + data.token);
    }
  );

  setText(result.text);
}

export async function releaseModel() {
  if (cachedContext) {
    await cachedContext.release();
  }
}
