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
    {
      q: {
        en: "Each try succeeds 50% of the time and you can always tell. How many tries do you need to be over 99% sure of one success?",
        th: "แต่ละครั้งสำเร็จ 50% และคุณรู้เสมอว่าสำเร็จไหม ต้องลองกี่ครั้งถึงมั่นใจเกิน 99% ว่าจะสำเร็จสักครั้ง",
        zh: "每次有 50% 成功，而且你总能分辨。要有超过 99% 的把握成功一次，需要试几次？",
      },
      unit: { en: "tries", th: "ครั้ง", zh: "次" },
      answer: 7, tol: 0, calc: () => 7,
      working: {
        en: "Seven failures in a row have a chance of 0.5⁷ = 0.8%. Six would leave 1.6%.",
        th: "พลาดเจ็ดครั้งติดมีโอกาส 0.5⁷ = 0.8% ถ้าหกครั้งยังเหลือ 1.6%",
        zh: "连续七次失败的概率是 0.5⁷ = 0.8%，六次还剩 1.6%。",
      },
      slips: [
        { near: 2, say: { en: "Two tries leave a 25% chance that both fail.", th: "สองครั้งยังมีโอกาส 25% ที่จะพลาดทั้งคู่", zh: "两次都失败的概率还有 25%。" } },
        { near: 6, say: { en: "Close: 0.5⁶ is still 1.6%.", th: "เกือบแล้ว 0.5⁶ ยังเป็น 1.6%", zh: "很接近：0.5⁶ 仍有 1.6%。" } },
      ],
    },
    {
      q: {
        en: "Twenty samples all give the same answer. What do you know?",
        th: "ตัวอย่างยี่สิบครั้งให้คำตอบเดียวกันหมด คุณรู้อะไร",
        zh: "二十次采样都给出同一个答案，你知道了什么？",
      },
      options: [
        {
          text: { en: "The answer is almost certainly right", th: "คำตอบถูกแทบแน่นอน", zh: "答案几乎肯定正确" },
          why: { en: "It may be a mistake the model makes every time.", th: "อาจเป็นความผิดที่โมเดลทำทุกครั้ง", zh: "也许是模型每次都犯的错误。" },
        },
        {
          text: { en: "The model is consistent, and whether it is right needs another check", th: "โมเดลสม่ำเสมอ ส่วนถูกไหมต้องตรวจด้วยวิธีอื่น", zh: "模型很稳定，至于对不对还需要别的检查" },
          why: { en: "Agreement among copies of one model is not twenty opinions.", th: "ความเห็นตรงกันของโมเดลตัวเดียวไม่ใช่ความเห็นยี่สิบคน", zh: "同一个模型的二十份拷贝意见一致，并不等于二十个人的意见。" },
          ok: true,
        },
        {
          text: { en: "The temperature must be zero", th: "temperature ต้องเป็นศูนย์แน่", zh: "温度一定是零" },
          why: { en: "Possible, but an easy question gives the same picture at any temperature.", th: "เป็นไปได้ แต่คำถามง่าย ๆ ก็ให้ผลแบบนี้ที่ temperature ใดก็ได้", zh: "有可能，但简单的问题在任何温度下都会这样。" },
        },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
