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
    {
      q: {
        en: "A word may look at itself and 4 earlier words, and all five scores are the same. What share does each get?",
        th: "คำหนึ่งมองตัวเองกับอีก 4 คำก่อนหน้าได้ และคะแนนทั้งห้าเท่ากันหมด แต่ละคำได้สัดส่วนเท่าไหร่",
        zh: "一个词可以看自己和前面 4 个词，五个分数都相同。每个词分到多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 20, tol: 0.2, calc: () => 100 / 5,
      working: {
        en: "Equal scores give equal shares, and they have to add to 100%: 100 / 5 = 20%.",
        th: "คะแนนเท่ากันก็ได้สัดส่วนเท่ากัน และต้องรวมกันได้ 100% 100 / 5 = 20%",
        zh: "分数相同，份额就相同，总和要是 100%：100 / 5 = 20%。",
      },
      slips: [
        { near: 25, say: { en: "The word can look at itself too, so there are five.", th: "มันมองตัวเองได้ด้วย จึงมีห้าคำ", zh: "它也能看自己，所以是五个。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
