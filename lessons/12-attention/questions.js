// Lesson 12 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.attention = [
    {
      q: {
        en: "A query is (2, 1) and a key is (3, 0.5). What is their score before any scaling?",
        th: "query คือ (2, 1) และ key คือ (3, 0.5) คะแนนก่อนปรับขนาดเป็นเท่าไหร่",
        zh: "query 是 (2, 1)，key 是 (3, 0.5)。缩放之前的分数是多少？",
      },
      unit: { en: "points", th: "คะแนน", zh: "分" },
      answer: 6.5, tol: 0.01, calc: () => 2 * 3 + 1 * 0.5,
      working: {
        en: "Multiply place by place and add: 2 × 3 + 1 × 0.5 = 6.5.",
        th: "คูณทีละตำแหน่งแล้วบวกกัน 2 × 3 + 1 × 0.5 = 6.5",
        zh: "对应位置相乘再相加：2 × 3 + 1 × 0.5 = 6.5。",
      },
      slips: [
        { near: 6, say: { en: "Add the second pair as well: 1 × 0.5.", th: "อย่าลืมคู่ที่สอง 1 × 0.5", zh: "别忘了第二对：1 × 0.5。" } },
        { near: 10.5, say: { en: "Multiply first number with first and second with second only.", th: "คูณเฉพาะตัวแรกกับตัวแรก ตัวที่สองกับตัวที่สอง", zh: "只有第一个乘第一个、第二个乘第二个。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
