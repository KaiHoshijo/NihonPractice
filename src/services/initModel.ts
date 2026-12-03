import { initLlama } from 'llama.rn';

let cachedContext: Awaited<ReturnType<typeof initLlama>> | null = null;

type Props = {
  modelPath: string;
  systemPrompt: string;
  messages?: { role: 'system' | 'user', content: string }[];
}

export async function askModel({ modelPath, systemPrompt, messages }: Props) {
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
        { role: 'system', content: systemPrompt },
        ...(messages || [])
      ],
      n_predict: 1024,
      stop: ['</s>', '<|end_of_turn|>'],
      temperature: 0.7,
    },
  );

  return result.text;
}

export async function releaseModel() {
  if (cachedContext) {
    await cachedContext.release();
  }
}
