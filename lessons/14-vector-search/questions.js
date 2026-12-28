// Lesson 14 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.vectors = [
    {
      q: {
        en: "A collection has 5 million vectors, and a computer works out 50 million distances per second. How long does one search take if it looks at all of them?",
        th: "มีเวกเตอร์ 5 ล้านตัว คอมพิวเตอร์คำนวณระยะได้ 50 ล้านครั้งต่อวินาที ค้นหนึ่งครั้งโดยดูทุกตัวใช้เวลาเท่าไหร่",
        zh: "共有 500 万个向量，计算机每秒能算 5,000 万次距离。全部看一遍，一次搜索要多久？",
      },
      unit: { en: "ms", th: "ms", zh: "毫秒" },
      answer: 100, tol: 0.5, calc: () => 5 / 50 * 1000,
      working: {
        en: "5 / 50 = 0.1 seconds, so 100 ms. Fine for one person, too slow for hundreds at once.",
        th: "5 / 50 = 0.1 วินาที หรือ 100 ms คนเดียวไม่เป็นไร แต่ช้าไปถ้ามีหลายร้อยคนพร้อมกัน",
        zh: "5 / 50 = 0.1 秒，即 100 毫秒。一个人用没问题，几百人同时用就太慢了。",
      },
      slips: [
        { near: 0.1, say: { en: "That is in seconds.", th: "นั่นเป็นวินาที", zh: "那是秒。" } },
        { near: 10, say: { en: "Divide the points by the speed: 5 / 50.", th: "เอาจำนวนจุดหารด้วยความเร็ว 5 / 50", zh: "用点数除以速度：5 / 50。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
