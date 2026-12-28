// Lesson 10 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.evals = [
    {
      q: {
        en: "With 100 questions a score can be off by about 9 points either way. How far off can it be with 400 questions?",
        th: "ถ้ามี 100 คำถาม คะแนนคลาดได้ราว 9 แต้มทั้งสองฝั่ง ถ้าเพิ่มเป็น 400 คำถามจะคลาดได้กี่แต้ม",
        zh: "100 道题时，分数可能上下偏差约 9 分。400 道题时会偏差多少？",
      },
      unit: { en: "points", th: "แต้ม", zh: "分" },
      answer: 4.5, tol: 0.1, calc: () => 9 / Math.sqrt(400 / 100),
      working: {
        en: "The margin shrinks with the square root: four times the questions, half the margin. 9 / 2 = 4.5.",
        th: "ช่วงคลาดแคบลงตามรากที่สอง คำถามสี่เท่าได้ช่วงแคบลงครึ่งหนึ่ง 9 / 2 = 4.5",
        zh: "误差按平方根缩小：题数四倍，误差减半。9 / 2 = 4.5。",
      },
      slips: [
        { near: 2.25, say: { en: "That would need 1,600 questions. The margin follows the square root, not the count.", th: "แบบนั้นต้องใช้ 1,600 คำถาม เพราะมันลดตามรากที่สอง ไม่ใช่ตามจำนวน", zh: "那要 1,600 道题。误差随平方根变化，而不是随题数。" } },
        { near: 9, say: { en: "More questions do help, just more slowly than you might hope.", th: "คำถามมากขึ้นช่วยได้ แค่ช้ากว่าที่หวัง", zh: "题多确实有用，只是比想象中慢。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
