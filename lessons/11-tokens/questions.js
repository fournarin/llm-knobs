// Lesson 11 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.tokens = [
    {
      q: {
        en: "Nothing has been joined yet: every byte is a token. A Thai character takes 3 bytes. How many tokens is “สวัสดี” (6 characters)?",
        th: "ยังไม่ได้รวมอะไรเลย ทุกไบต์คือหนึ่ง token ตัวอักษรไทยใช้ตัวละ 3 ไบต์ “สวัสดี” (6 ตัว) มีกี่ token",
        zh: "还没有合并：每个字节是一个 token。一个泰文字符占 3 个字节。“สวัสดี”（6 个字符）是多少个 token？",
      },
      unit: { en: "tokens", th: "token", zh: "个" },
      answer: 18, tol: 0, calc: () => new TextEncoder().encode('สวัสดี').length,
      working: {
        en: "6 characters × 3 bytes = 18. “hello” would be 5.",
        th: "6 ตัว × 3 ไบต์ = 18 ส่วน “hello” จะเป็น 5",
        zh: "6 个字符 × 3 字节 = 18。“hello”只要 5 个。",
      },
      slips: [
        { near: 6, say: { en: "That counts characters. Each of them is three bytes.", th: "นั่นคือจำนวนตัวอักษร แต่ละตัวคือสามไบต์", zh: "那是字符数，每个字符是三个字节。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
