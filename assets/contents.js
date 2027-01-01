// The course, in reading order. The side list of a lesson is built from this, and
// tests/contents.test.js checks it against the lessons folder and the home page.
//   <nav data-contents="../../"></nav>      the attribute is the way back to the home page
(function (root) {
  "use strict";
  const same = (x) => ({ en: x, th: x, zh: x });
  const CHAPTERS = [
    { name: { en: "How a model writes one word", th: "โมเดลเขียนหนึ่งคำ", zh: "模型怎样写出一个词" }, lessons: [
      { dir: "11-tokens", name: { en: "Tokens", th: "Token", zh: "Token" } },
      { dir: "12-attention", name: { en: "Attention", th: "Attention", zh: "注意力" } },
      { dir: "06-rope", name: { en: "Word positions (RoPE)", th: "ตำแหน่งของคำ (RoPE)", zh: "词的位置（RoPE）" } },
      { dir: "01-sampling", name: { en: "Sampling the next word", th: "การสุ่มคำถัดไป", zh: "抽取下一个词" } },
    ] },
    { name: { en: "Memory and speed", th: "หน่วยความจำและความเร็ว", zh: "显存与速度" }, lessons: [
      { dir: "02-kv-cache", name: same("KV cache") },
      { dir: "04-quantization", name: { en: "Quantization", th: "Quantization", zh: "量化" } },
      { dir: "05-mixture-of-experts", name: { en: "Mixture of experts", th: "Mixture of experts", zh: "混合专家" } },
      { dir: "03-speculative-decoding", name: { en: "Speculative decoding", th: "Speculative decoding", zh: "投机解码" } },
      { dir: "13-serving", name: { en: "Serving", th: "Serving", zh: "推理服务" } },
      { dir: "18-sizing", name: { en: "Will it fit on my GPU?", th: "ใส่ใน GPU ได้ไหม", zh: "显卡装得下吗" } },
    ] },
    { name: { en: "Building with a model", th: "การใช้งานจริง", zh: "用模型做东西" }, lessons: [
      { dir: "07-prompt-caching", name: { en: "Prompt caching", th: "Prompt caching", zh: "提示缓存" } },
      { dir: "16-structured-output", name: { en: "Structured output", th: "Structured output", zh: "结构化输出" } },
      { dir: "14-vector-search", name: { en: "Vector search", th: "ค้นหาเวกเตอร์", zh: "向量检索" } },
      { dir: "08-retrieval", name: { en: "Retrieval for RAG", th: "ค้นเอกสารให้ RAG", zh: "RAG 检索" } },
      { dir: "09-agents", name: { en: "Agents", th: "Agent", zh: "智能体" } },
    ] },
    { name: { en: "Improving and measuring", th: "การปรับปรุงและวัดผล", zh: "改进与评测" }, lessons: [
      { dir: "15-lora", name: same("LoRA") },
      { dir: "17-thinking", name: { en: "Thinking longer", th: "คิดให้นานขึ้น", zh: "想得更久" } },
      { dir: "10-evals", name: same("Evals") },
    ] },
  ];
  CHAPTERS.forEach((c, i) => c.lessons.forEach((l, j) => { l.no = i + 1 + "." + (j + 1); }));
  if (typeof module !== "undefined" && module.exports) { module.exports = CHAPTERS; return; }
  root.CHAPTERS = CHAPTERS;

  document.addEventListener("DOMContentLoaded", () => {
    const three = (s) => ["en", "th", "zh"].map((l) => '<span lang="' + l + '">' + s[l] + "</span>").join("");
    document.querySelectorAll("[data-contents]").forEach((nav) => {
      const back = nav.dataset.contents;
      nav.innerHTML = CHAPTERS.map((c, i) => "<b>" + (i + 1) + " " + three(c.name) + "</b><ol>" + c.lessons.map((l) => {
        const here = location.pathname.includes("/" + l.dir + "/");
        return '<li><a href="' + back + "lessons/" + l.dir + '/index.html"' + (here ? ' aria-current="page"' : "") + ">" + l.no + " " + three(l.name) + "</a></li>";
      }).join("") + "</ol>").join("");
    });
  });
})(this);
