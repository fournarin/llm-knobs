// Lesson 18 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.sizing = [
    {
      q: {
        en: "How much memory do the weights of a 32B model take in 8 bits?",
        th: "น้ำหนักของโมเดล 32B แบบ 8 bit ใช้ memory เท่าไหร่",
        zh: "32B 模型用 8 位，权重占多少显存？",
      },
      unit: { en: "GB", th: "GB", zh: "GB" },
      answer: 32, tol: 0.1, calc: () => 32 * 8 / 8,
      working: {
        en: "8 bits are one byte, so 32 billion weights are 32 GB.",
        th: "8 bit คือหนึ่งไบต์ 32 พันล้านน้ำหนักจึงเท่ากับ 32 GB",
        zh: "8 位是一个字节，320 亿个权重就是 32 GB。",
      },
      slips: [
        { near: 256, say: { en: "Divide by 8: there are 8 bits in a byte.", th: "ต้องหารด้วย 8 เพราะหนึ่งไบต์มี 8 bit", zh: "要除以 8：一个字节有 8 位。" } },
        { near: 64, say: { en: "That is 16 bits.", th: "นั่นคือ 16 bit", zh: "那是 16 位。" } },
      ],
    },
    {
      q: {
        en: "A 4-bit model is 5 GB, and the card reads 360 GB per second. What is the highest speed for one person, leaving the cache aside?",
        th: "โมเดล 4-bit ขนาด 5 GB การ์ดอ่านได้ 360 GB ต่อวินาที ความเร็วสูงสุดของหนึ่งคนเป็นเท่าไหร่ถ้าไม่นับ cache",
        zh: "4 位模型大小 5 GB，显卡每秒读 360 GB。不计缓存，单人最高速度是多少？",
      },
      unit: { en: "tokens/s", th: "token/วิ", zh: "token/秒" },
      answer: 72, tol: 0.5, calc: () => 360 / 5,
      working: {
        en: "Every token reads the 5 GB once: 360 / 5 = 72 times a second.",
        th: "ทุก token อ่าน 5 GB หนึ่งรอบ 360 / 5 = 72 รอบต่อวินาที",
        zh: "每个 token 读一遍 5 GB：360 / 5 = 每秒 72 遍。",
      },
      slips: [
        { near: 1800, say: { en: "Divide: a bigger model is slower.", th: "ต้องหาร โมเดลใหญ่ขึ้นก็ช้าลง", zh: "应该除：模型越大越慢。" } },
      ],
    },
    {
      q: {
        en: "A 24 GB card, 10% kept free, runs a model of 8 GB. Each chat needs 1.1 GB. How many people fit?",
        th: "การ์ด 24 GB กันไว้ 10% รันโมเดลขนาด 8 GB แต่ละแชตใช้ 1.1 GB ใส่ได้กี่คน",
        zh: "24 GB 的显卡留出 10%，运行 8 GB 的模型，每个对话要 1.1 GB。能容纳多少人？",
      },
      unit: { en: "people", th: "คน", zh: "人" },
      answer: 12, tol: 0, calc: () => Math.floor((24 * 0.9 - 8) / 1.1),
      working: {
        en: "24 × 0.9 − 8 = 13.6 GB left, and 13.6 / 1.1 = 12.4. Round down.",
        th: "24 × 0.9 − 8 = เหลือ 13.6 GB แล้ว 13.6 / 1.1 = 12.4 ปัดลง",
        zh: "24 × 0.9 − 8 = 剩 13.6 GB，13.6 / 1.1 = 12.4，向下取整。",
      },
      slips: [
        { near: 14, say: { en: "Keep the 10% free first.", th: "กัน 10% ออกก่อน", zh: "先留出 10%。" } },
        { near: 21, say: { en: "The model has to fit as well.", th: "ต้องมีที่ให้โมเดลด้วย", zh: "模型也要占地方。" } },
      ],
    },
    {
      q: {
        en: "A rented GPU costs $2 an hour and writes 500 tokens per second without a break. What do a million tokens cost?",
        th: "GPU เช่าชั่วโมงละ $2 เขียน 500 token ต่อวินาทีโดยไม่หยุด ล้าน token ราคาเท่าไหร่",
        zh: "租一块 GPU 每小时 $2，不停地每秒写 500 个 token。一百万个 token 要多少钱？",
      },
      unit: { en: "dollars", th: "ดอลลาร์", zh: "美元" },
      answer: 1.11, tol: 0.02, calc: () => 2 / (500 * 3600) * 1e6,
      working: {
        en: "500 × 3,600 = 1.8 million tokens an hour, and 2 / 1.8 = $1.11. At half the load it is twice that.",
        th: "500 × 3,600 = 1.8 ล้าน token ต่อชั่วโมง แล้ว 2 / 1.8 = $1.11 ถ้าทำงานแค่ครึ่งเดียวก็แพงขึ้นเป็นสองเท่า",
        zh: "500 × 3,600 = 每小时 180 万个 token，2 / 1.8 = $1.11。负载减半，价格就翻倍。",
      },
      slips: [
        { near: 4000, say: { en: "There are 3,600 seconds in that hour.", th: "หนึ่งชั่วโมงมี 3,600 วินาที", zh: "一小时有 3,600 秒。" } },
      ],
    },
    {
      q: {
        en: "A 13 GB model in 8 bits just misses your 12 GB card. What do you try first?",
        th: "โมเดล 13 GB แบบ 8 bit ใส่การ์ด 12 GB ไม่พอนิดเดียว ลองอะไรก่อน",
        zh: "一个 8 位、13 GB 的模型差一点装不进你 12 GB 的显卡，先试什么？",
      },
      options: [
        {
          text: { en: "The 4-bit version of the same model", th: "แบบ 4 bit ของโมเดลเดียวกัน", zh: "同一模型的 4 位版本" },
          why: { en: "6.5 GB, room for chats, and faster. Check the quality on your own examples.", th: "6.5 GB มีที่ให้แชต และเร็วขึ้น อย่าลืมเช็กคุณภาพกับตัวอย่างของคุณ", zh: "6.5 GB，有地方放对话，还更快。用自己的例子检查一下质量。" },
          ok: true,
        },
        {
          text: { en: "Shorter chats", th: "แชตสั้นลง", zh: "缩短对话" },
          why: { en: "The weights alone are already over 12 GB.", th: "แค่น้ำหนักก็เกิน 12 GB แล้ว", zh: "光权重就超过 12 GB 了。" },
        },
        {
          text: { en: "Letting part of it run from normal memory", th: "ให้บางส่วนรันจาก memory ธรรมดา", zh: "让一部分在普通内存里运行" },
          why: { en: "It works, but every token then waits for the slow part.", th: "ทำได้ แต่ทุก token จะต้องรอส่วนที่ช้า", zh: "可行，但每个 token 都要等慢的那部分。" },
        },
      ],
    },
    {
      q: {
        en: "A laptop with 128 GB holds a 70B model easily, yet a desktop card with 24 GB feels ten times faster with an 8B. Why?",
        th: "โน้ตบุ๊ก 128 GB ใส่โมเดล 70B ได้สบาย แต่การ์ดตั้งโต๊ะ 24 GB กับ 8B รู้สึกเร็วกว่าสิบเท่า เพราะอะไร",
        zh: "128 GB 的笔记本轻松装下 70B，可 24 GB 的台式显卡跑 8B 却感觉快十倍，为什么？",
      },
      options: [
        {
          text: { en: "Far more has to be read for every token, over a slower connection", th: "ต้องอ่านข้อมูลมากกว่าเยอะต่อ token ผ่านการเชื่อมต่อที่ช้ากว่า", zh: "每个 token 要读的数据多得多，通道还更慢" },
          why: { en: "The size is about nine times bigger and the bandwidth roughly half.", th: "ขนาดใหญ่กว่าราวเก้าเท่า และ bandwidth ราวครึ่งหนึ่ง", zh: "大小约是九倍，带宽大约只有一半。" },
          ok: true,
        },
        {
          text: { en: "The laptop is out of memory", th: "โน้ตบุ๊ก memory เต็ม", zh: "笔记本内存不够" },
          why: { en: "It fits with room to spare in 8 or 4 bits.", th: "แบบ 8 หรือ 4 bit ใส่ได้เหลือที่ว่าง", zh: "8 位或 4 位时绰绰有余。" },
        },
        {
          text: { en: "Bigger models write longer answers", th: "โมเดลใหญ่เขียนคำตอบยาวกว่า", zh: "大模型写的回答更长" },
          why: { en: "The length of the answer doesn't change the speed per token.", th: "ความยาวคำตอบไม่เปลี่ยนความเร็วต่อ token", zh: "回答长度不改变每个 token 的速度。" },
        },
      ],
    },
    {
      q: {
        en: "Your service goes from 5 to 10 users on the same card. Which part of the memory doubles?",
        th: "บริการของคุณเพิ่มจาก 5 เป็น 10 คนบนการ์ดเดิม memory ส่วนไหนเพิ่มเป็นสองเท่า",
        zh: "同一块卡上，你的服务从 5 人增加到 10 人，哪部分显存翻倍？",
      },
      options: [
        {
          text: { en: "The KV cache", th: "KV cache", zh: "KV 缓存" },
          why: { en: "Every chat brings its own.", th: "แต่ละแชตมีของตัวเอง", zh: "每个对话都有自己的一份。" },
          ok: true,
        },
        {
          text: { en: "The weights", th: "น้ำหนักโมเดล", zh: "权重" },
          why: { en: "Everyone shares one copy.", th: "ทุกคนใช้ชุดเดียวกัน", zh: "所有人共用一份。" },
        },
        {
          text: { en: "Both", th: "ทั้งสองอย่าง", zh: "两者都翻倍" },
          why: { en: "Only what belongs to a chat grows with the chats.", th: "เฉพาะส่วนที่เป็นของแชตเท่านั้นที่โตตามจำนวนแชต", zh: "只有属于对话的部分才随对话增长。" },
        },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
