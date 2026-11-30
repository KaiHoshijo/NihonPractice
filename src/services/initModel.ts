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
      n_ctx: 2048,
      n_gpu_layers: 99,
      use_mlock: true
    });
  }

  const result = await cachedContext.completion(
    {
      messages: [
        { role: 'system', content: 'You are a tutor for Japanese. Stick to N5 level explanations' },
        { role: 'user', content: userContent },
      ],
      n_predict: 100,
      stop: ['</s>', '<|end_of_turn|>'],
      temperature: 0.7,
    },
    (data) => {
      setText(prev => prev + data.token);
    }
  );

  console.log('latency stats');
  console.log(result.timings);
  setText(result.text);
}

export async function releaseModel() {
  if (cachedContext) {
    await cachedContext.release();
  }
}
