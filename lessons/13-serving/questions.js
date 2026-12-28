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
    {
      q: {
        en: "The same GPU writes 600 tokens per second with 20 seats busy. How fast does each person see text?",
        th: "GPU เขียนรวม 600 token ต่อวินาทีโดยมี 20 ที่นั่งทำงาน แต่ละคนเห็นข้อความเร็วเท่าไหร่",
        zh: "GPU 在 20 个座位都忙时每秒写 600 个 token。每个人看到的速度是多少？",
      },
      unit: { en: "tokens/s", th: "token/วิ", zh: "token/秒" },
      answer: 30, tol: 0.1, calc: () => 600 / 20,
      working: {
        en: "600 / 20 = 30 tokens per second, still faster than most people read.",
        th: "600 / 20 = 30 token ต่อวินาที ยังเร็วกว่าที่คนส่วนใหญ่อ่าน",
        zh: "600 / 20 = 30，每秒 30 个 token，仍比多数人的阅读速度快。",
      },
      slips: [
        { near: 12000, say: { en: "Divide, because the seats share the total.", th: "ต้องหาร เพราะที่นั่งแบ่งยอดรวมกัน", zh: "应该除，座位是在分享总数。" } },
      ],
    },
    {
      q: {
        en: "A 24 GB card holds a 14 GB model and keeps 2 GB free. Each answer needs 0.5 GB of KV cache. How many seats fit?",
        th: "การ์ด 24 GB ใส่โมเดล 14 GB และกันไว้ 2 GB แต่ละคำตอบใช้ KV cache 0.5 GB ใส่ได้กี่ที่นั่ง",
        zh: "24 GB 的显卡装了 14 GB 的模型，留 2 GB 空闲。每个回答需要 0.5 GB 的 KV 缓存，能放几个座位？",
      },
      unit: { en: "seats", th: "ที่นั่ง", zh: "个" },
      answer: 16, tol: 0.01, calc: () => (24 - 14 - 2) / 0.5,
      working: {
        en: "24 − 14 − 2 leaves 8 GB, and 8 / 0.5 = 16. Longer chats need more each, so fewer fit.",
        th: "24 − 14 − 2 เหลือ 8 GB แล้ว 8 / 0.5 = 16 ถ้าแชตยาวขึ้นแต่ละอันก็ใช้มากขึ้น จึงใส่ได้น้อยลง",
        zh: "24 − 14 − 2 剩 8 GB，8 / 0.5 = 16。聊天越长，每个占得越多，能放的就越少。",
      },
      slips: [
        { near: 20, say: { en: "Take the 2 GB of free room off first.", th: "อย่าลืมหัก 2 GB ที่กันไว้", zh: "先扣掉预留的 2 GB。" } },
        { near: 48, say: { en: "The model itself has to fit too.", th: "ต้องมีที่ให้ตัวโมเดลด้วย", zh: "模型本身也要占地方。" } },
      ],
    },
    {
      q: {
        en: "Eight answers start together in a batch that only changes when all are done. Seven are short and one is very long. What happens?",
        th: "คำตอบแปดอันเริ่มพร้อมกันใน batch ที่เปลี่ยนได้เมื่อเสร็จครบ เจ็ดอันสั้น อีกอันยาวมาก จะเกิดอะไรขึ้น",
        zh: "一个批次要等全部完成才更换，里面八个回答同时开始，七个很短，一个很长。会怎样？",
      },
      options: [
        {
          text: { en: "Seven seats sit empty until the long one ends", th: "เจ็ดที่นั่งว่างจนกว่าอันยาวจะจบ", zh: "七个座位一直空着，直到长的那个写完" },
          why: { en: "The queue waits for one person's essay.", th: "ทั้งคิวต้องรอเรียงความของคนคนเดียว", zh: "整条队伍都在等一个人的作文。" },
          ok: true,
        },
        {
          text: { en: "The long answer is cut off", th: "คำตอบยาวถูกตัด", zh: "长回答被截断" },
          why: { en: "It finishes normally. The others pay for it.", th: "มันจบตามปกติ คนอื่นต่างหากที่ต้องจ่าย", zh: "它会正常写完，付出代价的是别人。" },
        },
        {
          text: { en: "The GPU gives the free seats to the long answer to speed it up", th: "GPU ยกที่นั่งว่างให้คำตอบยาวเพื่อให้เร็วขึ้น", zh: "GPU 把空座位给长回答来加速" },
          why: { en: "One answer can use only one seat, because each token needs the one before.", th: "หนึ่งคำตอบใช้ได้แค่ที่นั่งเดียว เพราะแต่ละ token ต้องรอตัวก่อนหน้า", zh: "一个回答只能用一个座位，因为每个 token 都要等前一个。" },
        },
      ],
    },
    {
      q: {
        en: "The first word takes 6 seconds, then text flows at 40 tokens per second. Where do you look?",
        th: "คำแรกใช้เวลา 6 วินาที จากนั้นข้อความไหลที่ 40 token ต่อวินาที คุณควรดูตรงไหน",
        zh: "第一个字要等 6 秒，之后以每秒 40 个 token 流出。该看哪里？",
      },
      options: [
        {
          text: { en: "The queue and the length of the prompt", th: "คิวและความยาวพรอมต์", zh: "排队和提示长度" },
          why: { en: "Both happen before the first word. Once it flows, the speed is fine.", th: "ทั้งสองอย่างเกิดก่อนคำแรก พอเริ่มไหลแล้วความเร็วปกติดี", zh: "这两样都发生在第一个字之前。流出来之后速度没问题。" },
          ok: true,
        },
        {
          text: { en: "The GPU is too slow at writing", th: "GPU เขียนช้าเกินไป", zh: "GPU 写得太慢" },
          why: { en: "40 tokens per second is faster than people read.", th: "40 token ต่อวินาทีเร็วกว่าที่คนอ่านทัน", zh: "每秒 40 个 token 比人读得还快。" },
        },
        {
          text: { en: "The answer is too long", th: "คำตอบยาวเกินไป", zh: "回答太长" },
          why: { en: "Length changes when it ends, not when it starts.", th: "ความยาวมีผลกับตอนจบ ไม่ใช่ตอนเริ่ม", zh: "长度影响何时结束，不影响何时开始。" },
        },
      ],
    },
    {
      q: {
        en: "You summarise 100,000 documents overnight. How should the batch differ from the one for a chat?",
        th: "คุณสรุปเอกสาร 100,000 ฉบับตอนกลางคืน batch ควรต่างจากของแชตยังไง",
        zh: "你要在夜里总结 100,000 份文档。批次和聊天用的应该有什么不同？",
      },
      options: [
        {
          text: { en: "As large as memory allows, since nobody waits for the first word", th: "ใหญ่เท่าที่ memory รับได้ เพราะไม่มีใครรอคำแรก", zh: "显存允许多大就多大，因为没人在等第一个字" },
          why: { en: "Only the total matters. That is also why providers sell batch jobs at a discount.", th: "สนแค่ยอดรวม ผู้ให้บริการจึงขายงานแบบ batch ในราคาลดด้วยเหตุผลนี้", zh: "只看总量。这也是服务商给批处理任务打折的原因。" },
          ok: true,
        },
        {
          text: { en: "Smaller, so that each summary is finished sooner", th: "เล็กลง เพื่อให้แต่ละสรุปเสร็จเร็วขึ้น", zh: "小一点，这样每份总结更快完成" },
          why: { en: "Each one would be quicker, and the whole job slower.", th: "แต่ละอันเร็วขึ้น แต่งานทั้งหมดช้าลง", zh: "单份更快，整个任务更慢。" },
        },
        {
          text: { en: "It makes no difference", th: "ไม่ต่างกัน", zh: "没有区别" },
          why: { en: "In the bench, going from 1 to 16 seats multiplies the total many times.", th: "ในเครื่องทดลอง จาก 1 เป็น 16 ที่นั่ง ยอดรวมเพิ่มขึ้นหลายเท่า", zh: "在实验台上，座位从 1 到 16，总量会翻好几倍。" },
        },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
