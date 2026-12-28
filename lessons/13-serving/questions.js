// Lesson 13 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.serving = [
    {
      q: {
        en: "A model is 14 GB and the GPU reads 2,000 GB per second. How long does reading the weights once take?",
        th: "โมเดลขนาด 14 GB และ GPU อ่านได้ 2,000 GB ต่อวินาที อ่านน้ำหนักครบหนึ่งรอบใช้เวลาเท่าไหร่",
        zh: "模型 14 GB，GPU 每秒读 2,000 GB。把权重读一遍要多久？",
      },
      unit: { en: "ms", th: "ms", zh: "毫秒" },
      answer: 7, tol: 0.05, calc: () => 14 / 2000 * 1000,
      working: {
        en: "14 / 2,000 = 0.007 seconds, or 7 ms. Without tricks from other lessons, no single answer can go faster than one token in that time.",
        th: "14 / 2,000 = 0.007 วินาที หรือ 7 ms ถ้าไม่ใช้เทคนิคจากบทอื่น คำตอบเดียวจะเขียนเร็วกว่าหนึ่ง token ต่อช่วงเวลานี้ไม่ได้",
        zh: "14 / 2,000 = 0.007 秒，即 7 毫秒。不用其他课的技巧，单个回答不可能比每 7 毫秒一个 token 更快。",
      },
      slips: [
        { near: 0.007, say: { en: "That is in seconds. The answer asks for ms.", th: "นั่นเป็นวินาที โจทย์ถามเป็น ms", zh: "那是秒，题目要毫秒。" } },
        { near: 142.86, say: { en: "You divided the wrong way round.", th: "หารกลับด้าน", zh: "除反了。" } },
      ],
    },
    {
      q: {
        en: "A step takes 25 ms and 10 seats are busy. How many tokens per second does the GPU write in total?",
        th: "หนึ่งรอบใช้ 25 ms และมี 10 ที่นั่งทำงานอยู่ GPU เขียนรวมได้กี่ token ต่อวินาที",
        zh: "一步 25 毫秒，10 个座位在用。GPU 每秒一共写多少个 token？",
      },
      unit: { en: "tokens/s", th: "token/วิ", zh: "token/秒" },
      answer: 400, tol: 1, calc: () => 10 * 1000 / 25,
      working: {
        en: "There are 1000 / 25 = 40 steps a second, and each gives 10 tokens: 400.",
        th: "หนึ่งวินาทีมี 1000 / 25 = 40 รอบ แต่ละรอบได้ 10 token รวมเป็น 400",
        zh: "每秒 1000 / 25 = 40 步，每步 10 个 token：400。",
      },
      slips: [
        { near: 40, say: { en: "That is what one person sees. Count all ten.", th: "นั่นคือความเร็วที่คนเดียวเห็น ต้องนับทั้งสิบคน", zh: "那是一个人看到的速度，要算上十个人。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
