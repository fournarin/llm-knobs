// Model shapes used by the KV cache calculator.
// layers / heads / kvHeads come from each model's config.json on Hugging Face
// (num_hidden_layers, num_attention_heads, num_key_value_heads).
// headDim = hidden_size / num_attention_heads. params are the published sizes.
window.MODELS = [
  {
    id: "gpt2", name: "GPT-2 small",
    layers: 12, heads: 12, kvHeads: 12, headDim: 64, params: 124e6, maxCtx: 1024,
    attn: "MHA",
  },
  {
    id: "llama2-7b", name: "Llama 2 7B",
    layers: 32, heads: 32, kvHeads: 32, headDim: 128, params: 6.74e9, maxCtx: 4096,
    attn: "MHA",
  },
  {
    id: "llama31-8b", name: "Llama 3.1 8B",
    layers: 32, heads: 32, kvHeads: 8, headDim: 128, params: 8.03e9, maxCtx: 131072,
    attn: "GQA",
  },
  {
    id: "llama2-70b", name: "Llama 2 70B",
    layers: 80, heads: 64, kvHeads: 8, headDim: 128, params: 68.98e9, maxCtx: 4096,
    attn: "GQA",
  },
  // Newer open-weight models. Same source: config.json on Hugging Face.
  // Qwen3 sets head_dim = 128 explicitly (for Qwen3-32B that is not hidden_size / heads).
  // maxCtx is the native context from the model card, before YaRN-style stretching.
  {
    id: "mistral-7b", name: "Mistral 7B v0.3",
    layers: 32, heads: 32, kvHeads: 8, headDim: 128, params: 7.25e9, maxCtx: 32768,
    attn: "GQA",
  },
  {
    id: "qwen25-7b", name: "Qwen2.5 7B",
    layers: 28, heads: 28, kvHeads: 4, headDim: 128, params: 7.61e9, maxCtx: 32768,
    attn: "GQA",
  },
  {
    id: "qwen3-8b", name: "Qwen3 8B",
    layers: 36, heads: 32, kvHeads: 8, headDim: 128, params: 8.19e9, maxCtx: 32768,
    attn: "GQA",
  },
  {
    id: "phi4-14b", name: "Phi-4 14B",
    layers: 40, heads: 40, kvHeads: 10, headDim: 128, params: 14.7e9, maxCtx: 16384,
    attn: "GQA",
  },
  {
    id: "qwen3-32b", name: "Qwen3 32B",
    layers: 64, heads: 64, kvHeads: 8, headDim: 128, params: 32.8e9, maxCtx: 32768,
    attn: "GQA",
  },
  {
    // every expert's weights sit in memory even though only 2 run per token (lesson 05)
    id: "mixtral-8x7b", name: "Mixtral 8x7B",
    layers: 32, heads: 32, kvHeads: 8, headDim: 128, params: 46.7e9, maxCtx: 32768,
    attn: "GQA",
  },
  // params below are counted from the config (embeddings, attention, MLP, norms).
  {
    id: "llama32-3b", name: "Llama 3.2 3B",
    layers: 28, heads: 24, kvHeads: 8, headDim: 128, params: 3.21e9, maxCtx: 131072,
    attn: "GQA",
  },
  {
    id: "qwen3-4b", name: "Qwen3 4B",
    layers: 36, heads: 32, kvHeads: 8, headDim: 128, params: 4.02e9, maxCtx: 32768,
    attn: "GQA",
  },
  {
    id: "qwen3-14b", name: "Qwen3 14B",
    layers: 40, heads: 40, kvHeads: 8, headDim: 128, params: 14.77e9, maxCtx: 32768,
    attn: "GQA",
  },
  {
    id: "mistral-small-24b", name: "Mistral Small 3 24B",
    layers: 40, heads: 32, kvHeads: 8, headDim: 128, params: 23.57e9, maxCtx: 32768,
    attn: "GQA",
  },
  {
    id: "llama33-70b", name: "Llama 3.3 70B",
    layers: 80, heads: 64, kvHeads: 8, headDim: 128, params: 70.55e9, maxCtx: 131072,
    attn: "GQA",
  },
];

// Both lists are append-only: the lesson goals refer to entries by position.
// The menus sort them by size.
// GPU memory in GiB (what nvidia-smi reports, roughly).
window.GPUS = [
  { id: "3060", name: "RTX 3060 · 12 GiB", bytes: 12 * 1024 ** 3 },
  { id: "4090", name: "RTX 4090 · 24 GiB", bytes: 24 * 1024 ** 3 },
  { id: "a100", name: "A100 · 80 GiB", bytes: 80 * 1024 ** 3 },
  { id: "h100x8", name: "8 × H100 · 640 GiB", bytes: 8 * 80 * 1024 ** 3 },
  { id: "5090", name: "RTX 5090 · 32 GiB", bytes: 32 * 1024 ** 3 },
  { id: "h100", name: "H100 · 80 GiB", bytes: 80 * 1024 ** 3 },
  { id: "8gb", name: "RTX 4060 · 8 GiB", bytes: 8 * 1024 ** 3 },
  { id: "16gb", name: "RTX 5080 / 4060 Ti 16GB · 16 GiB", bytes: 16 * 1024 ** 3 },
];
