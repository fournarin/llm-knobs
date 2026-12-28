// Lesson 09 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.agents = [
    {
      q: {
        en: "A job takes 10 steps and each one goes right 90% of the time. How often does the whole job go right?",
        th: "งานหนึ่งมี 10 ขั้น แต่ละขั้นถูก 90% ของครั้ง ทั้งงานจะถูกหมดบ่อยแค่ไหน",
        zh: "一项任务有 10 步，每步有 90% 的机会做对。整项任务全对的概率是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 34.9, tol: 0.6, calc: () => 0.9 ** 10 * 100,
      working: {
        en: "All ten have to go right: 0.9 multiplied by itself ten times is 0.349, about 35%.",
        th: "ต้องถูกครบสิบขั้น 0.9 คูณกันสิบครั้งได้ 0.349 หรือราว 35%",
        zh: "十步都得对：0.9 自乘十次是 0.349，约 35%。",
      },
      slips: [
        { near: 90, say: { en: "That is one step.", th: "นั่นคือขั้นเดียว", zh: "那是一步的概率。" } },
        { near: 0, say: { en: "Ten times 10% isn't 100% failure. Some jobs are lucky all the way.", th: "10% สิบครั้งไม่ได้แปลว่าพลาดแน่ 100% บางงานก็โชคดีตลอดทาง", zh: "十个 10% 不等于必定失败，有些任务一路都运气好。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
