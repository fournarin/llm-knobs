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
];

// GPU memory in GiB (what nvidia-smi reports, roughly).
window.GPUS = [
  { id: "3060", name: "RTX 3060 · 12 GiB", bytes: 12 * 1024 ** 3 },
  { id: "4090", name: "RTX 4090 · 24 GiB", bytes: 24 * 1024 ** 3 },
  { id: "a100", name: "A100 · 80 GiB", bytes: 80 * 1024 ** 3 },
  { id: "h100x8", name: "8 × H100 · 640 GiB", bytes: 8 * 80 * 1024 ** 3 },
];
