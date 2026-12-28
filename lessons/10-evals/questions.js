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
    {
      q: {
        en: "One prompt is right 80% of the time and another 60%. The judge gives the wrong verdict 25% of the time. How big does the gap look, in points?",
        th: "พรอมต์หนึ่งตอบถูก 80% อีกอันถูก 60% แต่คนให้คะแนนตัดสินผิด 25% ช่องว่างที่เห็นจะเหลือกี่แต้ม",
        zh: "一个提示正确率 80%，另一个 60%。评委有 25% 的判定是错的。看到的差距是多少分？",
      },
      unit: { en: "points", th: "แต้ม", zh: "分" },
      answer: 10, tol: 0.1, calc: () => ((0.8 * 0.75 + 0.2 * 0.25) - (0.6 * 0.75 + 0.4 * 0.25)) * 100,
      working: {
        en: "80% becomes 0.8 × 0.75 + 0.2 × 0.25 = 65%. 60% becomes 55%. The 20 points shrink to 10.",
        th: "80% กลายเป็น 0.8 × 0.75 + 0.2 × 0.25 = 65% ส่วน 60% กลายเป็น 55% จาก 20 แต้มเหลือ 10",
        zh: "80% 变成 0.8 × 0.75 + 0.2 × 0.25 = 65%，60% 变成 55%。20 分缩成 10 分。",
      },
      slips: [
        { near: 20, say: { en: "That is the real gap. Wrong verdicts pull both scores towards 50%.", th: "นั่นคือช่องว่างจริง แต่การตัดสินผิดดึงทั้งสองคะแนนเข้าหา 50%", zh: "那是真实差距。误判会把两个分数都拉向 50%。" } },
        { near: 15, say: { en: "Right answers marked wrong are only half of it. Some wrong answers are marked right as well.", th: "ข้อถูกที่โดนตัดสินผิดเป็นแค่ครึ่งเดียว ยังมีข้อผิดที่โดนตัดสินว่าถูกด้วย", zh: "对的被判错只是一半，还有错的被判对。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
