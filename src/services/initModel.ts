import { initLlama, LlamaContext } from 'llama.rn';

import { modelMappings } from '@/constants/models'

type Props = {
  systemPrompt: string;
  messages?: { role: 'system' | 'user', content: string }[];
  modelKey?: string;
}

const contexts = new Map<string, LlamaContext>();

async function getContext(modelKey: string | null): Promise<LlamaContext> {
  const key: string = modelKey ?? 'qwen';
  const ctx = contexts.get(key);
  if (ctx) {
    return ctx;
  }

  const modelName = modelMappings.get(key);
  if (!modelName) {
    throw new Error(`${key} is not found within known models`);
  }

  const model = await initLlama({
      model: modelName,
      n_ctx: 4096,
      n_gpu_layers: 99,
      use_mlock: true
    });
  contexts.set(key, model);
  return model;
}

export async function askModel({ systemPrompt, messages, modelKey }: Props) {
  const ctx: LlamaContext = await getContext(modelKey ?? null);

  const result = await ctx.completion(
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

export async function releaseModel(key: string) {
  const ctx = contexts.get(key);
  if (ctx) {
    await ctx.release();
  }
}

export async function releaseAllModels() {
  for (const ctx of contexts.values()) {
    await ctx.release();
  }
  contexts.clear();
}
