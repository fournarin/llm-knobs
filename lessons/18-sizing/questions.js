// Lesson 18 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.sizing = [
    {
      q: {
        en: "How much memory do the weights of a 32B model take in 8 bits?",
        th: "น้ำหนักของโมเดล 32B แบบ 8 bit ใช้ memory เท่าไหร่",
        zh: "32B 模型用 8 位，权重占多少显存？",
      },
      unit: { en: "GB", th: "GB", zh: "GB" },
      answer: 32, tol: 0.1, calc: () => 32 * 8 / 8,
      working: {
        en: "8 bits are one byte, so 32 billion weights are 32 GB.",
        th: "8 bit คือหนึ่งไบต์ 32 พันล้านน้ำหนักจึงเท่ากับ 32 GB",
        zh: "8 位是一个字节，320 亿个权重就是 32 GB。",
      },
      slips: [
        { near: 256, say: { en: "Divide by 8: there are 8 bits in a byte.", th: "ต้องหารด้วย 8 เพราะหนึ่งไบต์มี 8 bit", zh: "要除以 8：一个字节有 8 位。" } },
        { near: 64, say: { en: "That is 16 bits.", th: "นั่นคือ 16 bit", zh: "那是 16 位。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
