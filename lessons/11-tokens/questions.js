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
    {
      q: {
        en: "The training text is “banana bandana”. Which pair of letters is joined first?",
        th: "ข้อความที่ใช้เทรนคือ “banana bandana” คู่ตัวอักษรไหนจะถูกรวมก่อน",
        zh: "训练文本是“banana bandana”。哪一对字母最先被合并？",
      },
      options: [
        {
          text: { en: "b and a", th: "b กับ a", zh: "b 和 a" },
          why: { en: "“ba” appears twice, once in each word.", th: "“ba” เจอสองครั้ง คำละหนึ่ง", zh: "“ba”出现两次，每个词一次。" },
        },
        {
          text: { en: "a and n", th: "a กับ n", zh: "a 和 n" },
          why: { en: "“an” appears four times: twice in banana and twice in bandana. Nothing else comes up more often.", th: "“an” เจอสี่ครั้ง ใน banana สองครั้ง ใน bandana สองครั้ง ไม่มีคู่ไหนมากกว่านี้", zh: "“an”出现四次：banana 里两次，bandana 里两次。没有比它更多的。" },
          ok: true,
        },
        {
          text: { en: "d and a", th: "d กับ a", zh: "d 和 a" },
          why: { en: "“da” appears only once.", th: "“da” เจอแค่ครั้งเดียว", zh: "“da”只出现一次。" },
        },
      ],
    },
    {
      q: {
        en: "A model reads 8,000 tokens. In English a page takes 600 tokens. In your language the same page takes 1,600. How many pages fit?",
        th: "โมเดลอ่านได้ 8,000 token ภาษาอังกฤษหน้าหนึ่งใช้ 600 token แต่ภาษาของคุณใช้ 1,600 จะใส่ได้กี่หน้า",
        zh: "模型能读 8,000 个 token。英语一页要 600 个，你的语言同样一页要 1,600 个。能放下几页？",
      },
      unit: { en: "pages", th: "หน้า", zh: "页" },
      answer: 5, tol: 0, calc: () => 8000 / 1600,
      working: {
        en: "8,000 / 1,600 = 5 pages, against 13 in English. The price goes the same way.",
        th: "8,000 / 1,600 = 5 หน้า ส่วนอังกฤษได้ 13 หน้า ราคาก็ไปทางเดียวกัน",
        zh: "8,000 / 1,600 = 5 页，英语能放 13 页。价格也是同样的比例。",
      },
      slips: [
        { near: 13, tol: 0.5, say: { en: "That is English.", th: "นั่นคือภาษาอังกฤษ", zh: "那是英语的页数。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
