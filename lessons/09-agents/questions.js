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
    {
      q: {
        en: "A step fails 10% of the time. A test catches every failure and the step is tried once more. How often does the step still fail?",
        th: "ขั้นหนึ่งพลาด 10% ของครั้ง มีเทสต์จับได้ทุกครั้งแล้วลองใหม่อีกหนึ่งครั้ง ขั้นนี้ยังพลาดบ่อยแค่ไหน",
        zh: "某一步有 10% 的概率失败。测试能发现每次失败，并重试一次。这一步最终仍失败的概率是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 1, tol: 0.02, calc: () => 0.1 * 0.1 * 100,
      working: {
        en: "Both tries have to fail: 0.1 × 0.1 = 1%.",
        th: "ต้องพลาดทั้งสองครั้ง 0.1 × 0.1 = 1%",
        zh: "要两次都失败：0.1 × 0.1 = 1%。",
      },
      slips: [
        { near: 5, say: { en: "A second try doesn't halve the failures. Only one in ten of them fails again.", th: "ลองครั้งที่สองไม่ได้ลดความผิดพลาดแค่ครึ่ง มีแค่หนึ่งในสิบที่พลาดซ้ำ", zh: "重试不是把失败减半，其中只有十分之一会再次失败。" } },
        { near: 20, say: { en: "Trying again can't make it fail more often.", th: "ลองใหม่ไม่มีทางทำให้พลาดบ่อยขึ้น", zh: "重试不会让失败变多。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
