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
    {
      q: {
        en: "A schema has “approved” first and “reason” second. What is the problem?",
        th: "schema วาง “approved” ก่อน แล้วตามด้วย “reason” มีปัญหาอะไร",
        zh: "schema 里“approved”在前、“reason”在后，有什么问题？",
      },
      options: [
        {
          text: { en: "The model decides before it has thought", th: "โมเดลตัดสินก่อนที่จะคิด", zh: "模型还没思考就下了结论" },
          why: { en: "The reason is then written to fit a decision already on the page.", th: "เหตุผลจึงถูกเขียนให้เข้ากับคำตัดสินที่อยู่บนหน้าแล้ว", zh: "之后写的理由只是在迎合已经写下的决定。" },
          ok: true,
        },
        {
          text: { en: "JSON needs the fields in alphabetical order", th: "JSON ต้องเรียงฟิลด์ตามตัวอักษร", zh: "JSON 要求字段按字母排序" },
          why: { en: "JSON doesn't care about order at all. The model does.", th: "JSON ไม่สนลำดับเลย แต่โมเดลสน", zh: "JSON 完全不在乎顺序，但模型在乎。" },
        },
        {
          text: { en: "Nothing, a program reads both anyway", th: "ไม่มี เพราะโปรแกรมอ่านทั้งคู่อยู่ดี", zh: "没问题，反正程序两个都会读" },
          why: { en: "The program is fine. The decision is worse.", th: "โปรแกรมไม่เป็นไร แต่คำตัดสินแย่ลง", zh: "程序没事，决定却变差了。" },
        },
      ],
    },
    {
      q: {
        en: "Strict mode is on, yet one answer in a thousand doesn't parse. All of them are very long. What happened?",
        th: "เปิดโหมด strict แล้ว แต่คำตอบหนึ่งในพันยัง parse ไม่ได้ และทุกอันยาวมาก เกิดอะไรขึ้น",
        zh: "开了严格模式，仍有千分之一的回答解析失败，而且都特别长。发生了什么？",
      },
      options: [
        {
          text: { en: "They hit the token limit before the closing bracket", th: "ชนเพดาน token ก่อนจะถึงวงเล็บปิด", zh: "在写到右括号之前就到了 token 上限" },
          why: { en: "The rule keeps every step legal. It can't write tokens that were never allowed to happen.", th: "กฎทำให้ทุกขั้นถูกต้อง แต่เขียน token ที่ไม่มีโอกาสได้เขียนไม่ได้", zh: "规则保证每一步合法，却写不出没有机会写的 token。" },
          ok: true,
        },
        {
          text: { en: "The model ignored the rule", th: "โมเดลไม่ทำตามกฎ", zh: "模型没理会规则" },
          why: { en: "It can't. The forbidden tokens have a chance of exactly zero.", th: "ทำไม่ได้ token ต้องห้ามมีโอกาสเป็นศูนย์พอดี", zh: "不可能，被禁的 token 概率正好是零。" },
        },
        {
          text: { en: "Long strings aren't allowed in JSON", th: "JSON ไม่อนุญาตข้อความยาว", zh: "JSON 不允许长字符串" },
          why: { en: "JSON sets no limit on length.", th: "JSON ไม่จำกัดความยาว", zh: "JSON 对长度没有限制。" },
        },
      ],
    },
    {
      q: {
        en: "An extractor must fill in “invoice_date”. Many scans have no date, and yours all come back with one. What do you change?",
        th: "ตัวดึงข้อมูลต้องกรอก “invoice_date” เอกสารสแกนหลายใบไม่มีวันที่ แต่ผลที่ได้กลับมีวันที่ทุกใบ ควรแก้อะไร",
        zh: "提取程序必须填“invoice_date”。许多扫描件没有日期，但结果里全都有。该改什么？",
      },
      options: [
        {
          text: { en: "Allow the field to be null and say in the prompt when to use it", th: "ให้ฟิลด์เป็น null ได้ และบอกในพรอมต์ว่าใช้เมื่อไหร่", zh: "允许该字段为 null，并在提示里说明何时使用" },
          why: { en: "Then “not there” becomes an answer the model may give.", th: "แล้ว “ไม่มี” ก็กลายเป็นคำตอบที่โมเดลให้ได้", zh: "这样“没有”就成了模型可以给出的回答。" },
          ok: true,
        },
        {
          text: { en: "Make the date format stricter", th: "ทำให้รูปแบบวันที่เข้มขึ้น", zh: "把日期格式定得更严" },
          why: { en: "You would get invented dates in a nicer format.", th: "จะได้วันที่ที่แต่งขึ้นในรูปแบบที่สวยขึ้น", zh: "那只会得到格式更漂亮的假日期。" },
        },
        {
          text: { en: "Lower the temperature", th: "ลด temperature", zh: "调低温度" },
          why: { en: "It would invent the same date every time.", th: "มันจะแต่งวันที่เดิมทุกครั้ง", zh: "它会每次都编同一个日期。" },
        },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
