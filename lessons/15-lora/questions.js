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
    {
      q: {
        en: "A table is 1,000 by 1,000 and the rank is 5. What share of the table's numbers does the LoRA train?",
        th: "ตาราง 1,000 คูณ 1,000 ใช้ rank 5 LoRA เทรนตัวเลขกี่เปอร์เซ็นต์ของตาราง",
        zh: "表是 1,000 × 1,000，秩为 5。LoRA 训练的数占整张表的多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 1, tol: 0.01, calc: () => 5 * (1000 + 1000) / (1000 * 1000) * 100,
      working: {
        en: "5 × 2,000 = 10,000 out of 1,000,000, so 1%. The wider the table, the smaller the share at the same rank.",
        th: "5 × 2,000 = 10,000 จาก 1,000,000 คือ 1% ยิ่งตารางกว้าง สัดส่วนที่ rank เท่าเดิมยิ่งเล็ก",
        zh: "5 × 2,000 = 10,000，占 1,000,000 的 1%。表越宽，同样的秩占比越小。",
      },
      slips: [
        { near: 0.5, say: { en: "Count both strips.", th: "นับทั้งสองแถบ", zh: "两条都要算。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
