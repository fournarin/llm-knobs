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
    {
      q: {
        en: "Asking politely gives valid JSON 99% of the time. Your job runs 20,000 times a day. How many failures is that per day?",
        th: "ขอดี ๆ ได้ JSON ที่ถูกต้อง 99% งานของคุณรันวันละ 20,000 ครั้ง จะพังวันละกี่ครั้ง",
        zh: "客气地要求，99% 的时候能得到合法 JSON。任务每天跑 20,000 次，每天失败多少次？",
      },
      unit: { en: "times", th: "ครั้ง", zh: "次" },
      answer: 200, tol: 0.5, calc: () => 20000 * 0.01,
      working: {
        en: "1% of 20,000 is 200. Each one needs a retry or someone's attention.",
        th: "1% ของ 20,000 คือ 200 แต่ละครั้งต้องลองใหม่หรือมีคนมาดู",
        zh: "20,000 的 1% 是 200，每一次都要重试或有人处理。",
      },
      slips: [
        { near: 20, say: { en: "That would be 0.1%.", th: "นั่นคือ 0.1%", zh: "那是 0.1%。" } },
      ],
    },
    {
      q: {
        en: "Output is broken in 5% of tries, at random. You retry once when it is. What share of requests still fails?",
        th: "ผลลัพธ์พัง 5% ของการลองแบบสุ่ม และคุณลองใหม่หนึ่งครั้งเมื่อพัง คำขอที่ยังล้มเหลวเหลือกี่เปอร์เซ็นต์",
        zh: "输出随机有 5% 是坏的，坏了就重试一次。仍然失败的请求占多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 0.25, tol: 0.01, calc: () => 0.05 * 0.05 * 100,
      working: {
        en: "Both tries have to break: 5% × 5% = 0.25%. A failure that isn't random, like a very long answer, won't go away.",
        th: "ต้องพังทั้งสองครั้ง 5% × 5% = 0.25% แต่ถ้าพังด้วยเหตุที่ไม่ใช่การสุ่ม เช่น คำตอบยาวมาก ลองใหม่ก็ไม่หาย",
        zh: "两次都要坏：5% × 5% = 0.25%。不是随机的失败，比如回答过长，重试也没用。",
      },
      slips: [
        { near: 2.5, say: { en: "The second try fails in 5% of the cases, not in half.", th: "ครั้งที่สองพัง 5% ไม่ใช่ครึ่งหนึ่ง", zh: "第二次失败的概率是 5%，不是一半。" } },
      ],
    },
    {
      q: {
        en: "Each record needs 12 tokens of values and 18 tokens of names, quotes and brackets. You produce 1,000 records. How many tokens is that?",
        th: "แต่ละรายการใช้ค่าจริง 12 token และชื่อฟิลด์ เครื่องหมายคำพูด วงเล็บอีก 18 token ถ้าสร้าง 1,000 รายการ ใช้กี่ token",
        zh: "每条记录有 12 个 token 的数值，和 18 个 token 的字段名、引号、括号。生成 1,000 条，共多少 token？",
      },
      unit: { en: "tokens", th: "token", zh: "个" },
      answer: 30000, tol: 1, calc: () => 1000 * (12 + 18),
      working: {
        en: "30 per record, so 30,000, and more than half of it is packaging. Short names, or a table format, cut the bill.",
        th: "รายการละ 30 รวม 30,000 และเกินครึ่งเป็นแค่บรรจุภัณฑ์ ใช้ชื่อสั้นลงหรือรูปแบบตารางช่วยลดค่าใช้จ่ายได้",
        zh: "每条 30，共 30,000，一半以上是包装。字段名短一点，或用表格格式，可以省钱。",
      },
      slips: [
        { near: 12000, say: { en: "The names and brackets are written, and paid for, as well.", th: "ชื่อและวงเล็บก็ต้องเขียน และต้องจ่ายด้วย", zh: "字段名和括号同样要写、要付费。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
