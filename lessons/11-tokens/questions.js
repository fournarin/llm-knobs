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
    {
      q: {
        en: "A model that writes good code miscounts the letters in a word. What is the best explanation?",
        th: "โมเดลที่เขียนโค้ดเก่งกลับนับตัวอักษรในคำผิด คำอธิบายไหนดีที่สุด",
        zh: "一个代码写得很好的模型，却数错了单词里的字母。最好的解释是什么？",
      },
      options: [
        {
          text: { en: "It gets the word as one or two pieces and never sees the letters", th: "มันได้คำนั้นมาเป็นหนึ่งหรือสองชิ้น และไม่เคยเห็นตัวอักษร", zh: "它拿到的是一两个碎片，从没看到字母" },
          why: { en: "The spelling has to come from memory. Ask it to write the letters out one by one first, and it usually gets it right.", th: "การสะกดต้องมาจากความจำ ลองให้มันเขียนตัวอักษรออกมาทีละตัวก่อน มักจะตอบถูก", zh: "拼写只能靠记忆。让它先把字母一个个写出来，通常就对了。" },
          ok: true,
        },
        {
          text: { en: "It can't count above ten", th: "มันนับเกินสิบไม่ได้", zh: "它数不过十" },
          why: { en: "It counts words or items in a list far beyond ten.", th: "มันนับคำหรือรายการในลิสต์ได้เกินสิบไปมาก", zh: "数单词或列表项时，它能远超十。" },
        },
        {
          text: { en: "The temperature is too high", th: "temperature สูงเกินไป", zh: "temperature 太高了" },
          why: { en: "At temperature 0 it makes the same mistake, only every time.", th: "ที่ temperature 0 มันก็ยังผิดแบบเดิม แถมผิดทุกครั้ง", zh: "temperature 为 0 时它照样错，而且每次都错。" },
        },
      ],
    },
    {
      q: {
        en: "A new emoji appears after the tokenizer was trained. What happens when you send it?",
        th: "มีอีโมจิใหม่ออกมาหลังจาก tokenizer เทรนเสร็จ ถ้าส่งไปจะเกิดอะไรขึ้น",
        zh: "tokenizer 训练好之后出现了一个新表情。你发给它会怎样？",
      },
      options: [
        {
          text: { en: "It is dropped", th: "ถูกทิ้ง", zh: "被丢掉" },
          why: { en: "Nothing is lost. A byte-level tokenizer can write anything.", th: "ไม่มีอะไรหายไป tokenizer ที่เริ่มจากไบต์เขียนได้ทุกอย่าง", zh: "什么都不会丢。从字节开始的 tokenizer 能写出任何内容。" },
        },
        {
          text: { en: "It becomes one new token", th: "กลายเป็น token ใหม่หนึ่งตัว", zh: "变成一个新 token" },
          why: { en: "The list of pieces was closed when training ended.", th: "รายการชิ้นส่วนปิดไปตั้งแต่เทรนเสร็จ", zh: "训练结束时，碎片列表就封闭了。" },
        },
        {
          text: { en: "It is spelled out as several byte tokens", th: "ถูกสะกดเป็น token ระดับไบต์หลายตัว", zh: "用几个字节 token 拼出来" },
          why: { en: "An emoji is usually four bytes or more. The model gets them all, but may not know what they mean together.", th: "อีโมจิมักใช้สี่ไบต์ขึ้นไป โมเดลได้ครบทุกไบต์ แต่อาจไม่รู้ว่ารวมกันแล้วหมายถึงอะไร", zh: "一个表情通常有四个字节以上。模型全都收到，但未必知道合起来是什么意思。" },
          ok: true,
        },
      ],
    },
    {
      q: {
        en: "You are training a new model that should work well in Thai. What brings the Thai token count down most?",
        th: "คุณกำลังเทรนโมเดลใหม่ให้ใช้ภาษาไทยได้ดี อะไรช่วยลดจำนวน token ภาษาไทยได้มากที่สุด",
        zh: "你在训练一个要擅长泰语的新模型。什么最能降低泰语的 token 数？",
      },
      options: [
        {
          text: { en: "More Thai in the text the tokenizer learns from", th: "ใส่ภาษาไทยเพิ่มในข้อความที่ tokenizer ใช้เรียน", zh: "在 tokenizer 的训练文本里多放泰语" },
          why: { en: "Then Thai pairs win some of the rounds, and common words become single pieces.", th: "แล้วคู่ของภาษาไทยจะชนะการนับบ้าง คำที่ใช้บ่อยจะกลายเป็นชิ้นเดียว", zh: "这样泰语的字节对能赢得一些轮次，常用词就变成单独一块。" },
          ok: true,
        },
        {
          text: { en: "More layers in the model", th: "เพิ่มจำนวน layer", zh: "给模型加层数" },
          why: { en: "The cutting happens before the first layer.", th: "การตัดเกิดก่อนถึง layer แรก", zh: "切分在第一层之前就完成了。" },
        },
        {
          text: { en: "Asking users to write shorter sentences", th: "ขอให้ผู้ใช้เขียนสั้นลง", zh: "请用户写短一点" },
          why: { en: "Each sentence would still cost the same multiple of the English one.", th: "แต่ละประโยคก็ยังแพงกว่าอังกฤษด้วยอัตราส่วนเดิม", zh: "每句话的花费仍是英语的同样倍数。" },
        },
      ],
    },
    {
      q: {
        en: "A tokenizer starts from the 256 possible bytes and joins 1,000 pairs. How many pieces does it know?",
        th: "tokenizer เริ่มจาก 256 ไบต์ที่เป็นไปได้ แล้วรวม 1,000 คู่ มันรู้จักกี่ชิ้น",
        zh: "一个 tokenizer 从 256 种字节开始，合并了 1,000 对。它一共认识多少块？",
      },
      unit: { en: "pieces", th: "ชิ้น", zh: "块" },
      answer: 1256, tol: 0, calc: () => 256 + 1000,
      working: {
        en: "Every join adds one piece and removes none: 256 + 1,000 = 1,256.",
        th: "ทุกครั้งที่รวมจะเพิ่มหนึ่งชิ้นและไม่ลบของเดิม 256 + 1,000 = 1,256",
        zh: "每次合并增加一块，不会删除旧的：256 + 1,000 = 1,256。",
      },
      slips: [
        { near: 1000, say: { en: "The single bytes stay in the list. Without them it couldn't write a new word.", th: "ไบต์เดี่ยว ๆ ยังอยู่ในรายการ ถ้าไม่มีก็เขียนคำใหม่ไม่ได้", zh: "单个字节仍在列表里，没有它们就写不出新词。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
