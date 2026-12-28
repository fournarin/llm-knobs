// Lesson 15 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.lora = [
    {
      q: {
        en: "A table is 2,048 by 2,048. How many numbers does a rank-4 LoRA train for it?",
        th: "ตารางขนาด 2,048 คูณ 2,048 LoRA ที่ rank 4 ต้องเทรนกี่ตัวเลข",
        zh: "一张 2,048 × 2,048 的表，秩为 4 的 LoRA 要训练多少个数？",
      },
      unit: { en: "numbers", th: "ตัว", zh: "个" },
      answer: 16384, tol: 0.5, calc: () => 4 * (2048 + 2048),
      working: {
        en: "One strip is 2,048 × 4 and the other 4 × 2,048, together 16,384.",
        th: "แถบหนึ่ง 2,048 × 4 อีกแถบ 4 × 2,048 รวมเป็น 16,384",
        zh: "一条是 2,048 × 4，另一条是 4 × 2,048，共 16,384。",
      },
      slips: [
        { near: 8192, say: { en: "That is one strip. There are two.", th: "นั่นแค่แถบเดียว มีสองแถบ", zh: "那只是一条，一共有两条。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
