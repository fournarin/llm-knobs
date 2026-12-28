// Lesson 16 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.structured = [
    {
      q: {
        en: "A model gives “{” a chance of 20%. The rule strikes out tokens worth 60%. What is the chance of “{” now?",
        th: "โมเดลให้โอกาส “{” 20% กฎตัด token ออกรวม 60% ตอนนี้ “{” มีโอกาสเท่าไหร่",
        zh: "模型给“{”20% 的概率，规则划掉了合计 60% 的 token。现在“{”的概率是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 50, tol: 0.5, calc: () => 20 / (100 - 60) * 100,
      working: {
        en: "40% is left, and “{” holds 20 of it: 20 / 40 = 50%.",
        th: "เหลืออยู่ 40% และ “{” ถืออยู่ 20 ได้ 20 / 40 = 50%",
        zh: "剩下 40%，“{”占其中 20：20 / 40 = 50%。",
      },
      slips: [
        { near: 20, say: { en: "The rest has to add up to 100% again.", th: "ที่เหลือต้องรวมกันเป็น 100% ใหม่", zh: "剩下的要重新凑成 100%。" } },
        { near: 80, say: { en: "The struck-out share is spread over all that is left, not given to one token.", th: "ส่วนที่ตัดถูกกระจายให้ทุกตัวที่เหลือ ไม่ได้ยกให้ token เดียว", zh: "划掉的份额分给所有剩下的，不是给某一个。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
