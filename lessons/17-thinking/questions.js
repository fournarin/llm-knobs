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
    {
      q: {
        en: "A model solves a coding task 20% of the time, and your tests never make a mistake. You allow 5 tries. How often do you get a working solution?",
        th: "โมเดลแก้โจทย์โค้ดได้ 20% และเทสต์ของคุณไม่เคยพลาด ให้ลองได้ 5 ครั้ง จะได้คำตอบที่ใช้ได้บ่อยแค่ไหน",
        zh: "模型解出某道编程题的概率是 20%，你的测试从不出错。允许 5 次尝试，得到可用解的概率是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 67.2, tol: 0.4, calc: () => (1 - 0.8 ** 5) * 100,
      working: {
        en: "All five fail with 0.8⁵ = 0.328, so 67.2%. A vote would be useless here.",
        th: "พลาดทั้งห้าครั้งมีโอกาส 0.8⁵ = 0.328 จึงได้ 67.2% ส่วนการโหวตไม่ช่วยอะไรเลยในกรณีนี้",
        zh: "五次全失败的概率是 0.8⁵ = 0.328，所以是 67.2%。在这里投票毫无用处。",
      },
      slips: [
        { near: 100, say: { en: "Five tries at 20% don't add up like that. They can all fail.", th: "20% ห้าครั้งไม่ได้บวกกันแบบนั้น มันพลาดหมดได้", zh: "五次 20% 不能这样相加，它们可能全部失败。" } },
      ],
    },
    {
      q: {
        en: "One try writes 1,500 tokens at $10 per million. You use 10 tries for each of 2,000 questions a day. What does a day cost?",
        th: "ลองหนึ่งครั้งเขียน 1,500 token ราคา $10 ต่อล้าน token ใช้ 10 ครั้งต่อคำถาม วันละ 2,000 คำถาม ค่าใช้จ่ายต่อวันเท่าไหร่",
        zh: "一次尝试写 1,500 个 token，每百万 $10。每天 2,000 个问题，每题试 10 次，一天花多少？",
      },
      unit: { en: "dollars", th: "ดอลลาร์", zh: "美元" },
      answer: 300, tol: 1, calc: () => 1500 * 10 * 2000 * 10 / 1e6,
      working: {
        en: "30 million tokens a day at $10 per million is $300. A single try would be $30.",
        th: "วันละ 30 ล้าน token ล้านละ $10 เป็น $300 ถ้าลองครั้งเดียวจะเป็น $30",
        zh: "每天 3,000 万 token，每百万 $10，共 $300。只试一次是 $30。",
      },
      slips: [
        { near: 30, say: { en: "That is for one try per question.", th: "นั่นคือลองข้อละครั้งเดียว", zh: "那是每题只试一次的价格。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
