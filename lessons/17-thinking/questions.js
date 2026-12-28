// Lesson 17 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.thinking = [
    {
      q: {
        en: "A model is right 60% of the time and otherwise always gives the same wrong answer. You ask 3 times and take the majority. How often is it right?",
        th: "โมเดลถูก 60% ถ้าผิดจะตอบผิดแบบเดิมเสมอ ถาม 3 ครั้งแล้วเอาเสียงข้างมาก จะถูกบ่อยแค่ไหน",
        zh: "模型 60% 答对，答错时总是同一个错误答案。问 3 次取多数，正确率是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 64.8, tol: 0.3, calc: () => (0.6 ** 3 + 3 * 0.6 ** 2 * 0.4) * 100,
      working: {
        en: "All three right: 0.216. Exactly two right: 3 × 0.36 × 0.4 = 0.432. Together 64.8%.",
        th: "ถูกทั้งสาม 0.216 ถูกสองพอดี 3 × 0.36 × 0.4 = 0.432 รวมเป็น 64.8%",
        zh: "三次全对：0.216。恰好两次对：3 × 0.36 × 0.4 = 0.432。合计 64.8%。",
      },
      slips: [
        { near: 21.6, say: { en: "Two out of three is a majority as well.", th: "สองในสามก็เป็นเสียงข้างมากแล้ว", zh: "三次里对两次也是多数。" } },
        { near: 60, say: { en: "The vote helps a little, because right is the more common answer.", th: "การโหวตช่วยได้นิดหน่อย เพราะคำตอบที่ถูกพบบ่อยกว่า", zh: "投票有一点帮助，因为正确答案更常见。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
