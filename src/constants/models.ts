export const LFM = {
    model_url: 'https://huggingface.co/LiquidAI/LFM2.5-1.2B-JP-202606-GGUF/resolve/main/',
    model_filename: 'LFM2.5-1.2B-JP-202606-Q8_0.gguf',
    model_name: 'LFM'
};

export const Qwen = {
    model_url: 'https://huggingface.co/Qwen/Qwen3-4B-GGUF/resolve/main/',
    model_filename: 'Qwen3-4B-Q4_K_M.gguf',
    model_name: 'Qwen'
};

export const modelMappings: Map<string, string> = new Map<string, string>([
  ['lfm', LFM.model_filename],
  ['qwen', Qwen.model_filename],
]);
