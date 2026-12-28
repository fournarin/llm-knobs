// Lesson 15 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.lora = [
    {
      q: {
        en: "A table is 2,048 by 2,048. How many numbers does a rank-4 LoRA train for it?",
        th: "ตารางขนาด 2,048 คูณ 2,048 LoRA ที่ rank 4 ต้องเทรนกี่ตัวเลข",
        zh: "一张 2,048 × 2,048 的表，秩为 4 的 LoRA 要训练多少个数？",
      },
      unit: { en: "numbers", th: "ตัว", zh: "个" },
      answer: 16384, tol: 0.5, calc: () => 4 * (2048 + 2048),
      working: {
        en: "One strip is 2,048 × 4 and the other 4 × 2,048, together 16,384.",
        th: "แถบหนึ่ง 2,048 × 4 อีกแถบ 4 × 2,048 รวมเป็น 16,384",
        zh: "一条是 2,048 × 4，另一条是 4 × 2,048，共 16,384。",
      },
      slips: [
        { near: 8192, say: { en: "That is one strip. There are two.", th: "นั่นแค่แถบเดียว มีสองแถบ", zh: "那只是一条，一共有两条。" } },
      ],
    },
    {
      q: {
        en: "A table is 1,000 by 1,000 and the rank is 5. What share of the table's numbers does the LoRA train?",
        th: "ตาราง 1,000 คูณ 1,000 ใช้ rank 5 LoRA เทรนตัวเลขกี่เปอร์เซ็นต์ของตาราง",
        zh: "表是 1,000 × 1,000，秩为 5。LoRA 训练的数占整张表的多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 1, tol: 0.01, calc: () => 5 * (1000 + 1000) / (1000 * 1000) * 100,
      working: {
        en: "5 × 2,000 = 10,000 out of 1,000,000, so 1%. The wider the table, the smaller the share at the same rank.",
        th: "5 × 2,000 = 10,000 จาก 1,000,000 คือ 1% ยิ่งตารางกว้าง สัดส่วนที่ rank เท่าเดิมยิ่งเล็ก",
        zh: "5 × 2,000 = 10,000，占 1,000,000 的 1%。表越宽，同样的秩占比越小。",
      },
      slips: [
        { near: 0.5, say: { en: "Count both strips.", th: "นับทั้งสองแถบ", zh: "两条都要算。" } },
      ],
    },
    {
      q: {
        en: "A LoRA has 12 million numbers, stored in 2 bytes each. How big is the file?",
        th: "LoRA มีตัวเลข 12 ล้านตัว เก็บตัวละ 2 ไบต์ ไฟล์ใหญ่เท่าไหร่",
        zh: "一个 LoRA 有 1,200 万个数，每个 2 字节。文件多大？",
      },
      unit: { en: "MB", th: "MB", zh: "MB" },
      answer: 24, tol: 0.1, calc: () => 12e6 * 2 / 1e6,
      working: {
        en: "12 million × 2 bytes = 24 MB. The 14 GB base model isn't in the file, so whoever loads it needs exactly the same base.",
        th: "12 ล้าน × 2 ไบต์ = 24 MB โมเดลฐาน 14 GB ไม่ได้อยู่ในไฟล์ คนที่โหลดไปใช้จึงต้องมีโมเดลฐานตัวเดียวกันเป๊ะ",
        zh: "1,200 万 × 2 字节 = 24 MB。14 GB 的基础模型不在文件里，所以加载的人必须有完全相同的基础模型。",
      },
      slips: [
        { near: 6, say: { en: "Multiply by the bytes, don't divide.", th: "ต้องคูณจำนวนไบต์ ไม่ใช่หาร", zh: "应该乘以字节数，不是除。" } },
      ],
    },
    {
      q: {
        en: "A server keeps a 14 GB base model and 50 customer LoRAs of 40 MB each in memory. How much is that together?",
        th: "เซิร์ฟเวอร์เก็บโมเดลฐาน 14 GB และ LoRA ของลูกค้า 50 ราย รายละ 40 MB ไว้ใน memory รวมเท่าไหร่",
        zh: "服务器在显存里放一个 14 GB 的基础模型和 50 个客户的 LoRA，每个 40 MB。一共多大？",
      },
      unit: { en: "GB", th: "GB", zh: "GB" },
      answer: 16, tol: 0.05, calc: () => 14 + 50 * 40 / 1000,
      working: {
        en: "50 × 40 MB is 2 GB, so 16 GB. Fifty full copies would need 700.",
        th: "50 × 40 MB คือ 2 GB รวมเป็น 16 GB ถ้าเก็บเต็ม ๆ ห้าสิบชุดต้องใช้ 700",
        zh: "50 × 40 MB 是 2 GB，共 16 GB。如果放五十份完整模型，需要 700 GB。",
      },
      slips: [
        { near: 2014, say: { en: "40 MB is 0.04 GB.", th: "40 MB คือ 0.04 GB", zh: "40 MB 是 0.04 GB。" } },
        { near: 700, say: { en: "The base model is kept only once.", th: "โมเดลฐานเก็บแค่ชุดเดียว", zh: "基础模型只存一份。" } },
      ],
    },
    {
      q: {
        en: "Training starts with random numbers in one strip and zeros in the other. Why not random in both?",
        th: "ตอนเริ่มเทรน แถบหนึ่งเป็นตัวเลขสุ่ม อีกแถบเป็นศูนย์ ทำไมไม่สุ่มทั้งสองแถบ",
        zh: "训练开始时，一条填随机数，另一条全是零。为什么不两条都随机？",
      },
      options: [
        {
          text: { en: "So that the model starts out exactly as it was", th: "เพื่อให้โมเดลเริ่มต้นเหมือนเดิมทุกอย่าง", zh: "这样模型一开始和原来完全一样" },
          why: { en: "Anything times zero is zero, so the first step begins from the trained model and not from noise.", th: "อะไรคูณศูนย์ก็ได้ศูนย์ ก้าวแรกจึงเริ่มจากโมเดลที่เทรนมาแล้ว ไม่ใช่จากสัญญาณรบกวน", zh: "任何数乘零都是零，所以第一步是从训练好的模型出发，而不是从噪声出发。" },
          ok: true,
        },
        {
          text: { en: "Zeros take less memory", th: "ศูนย์ใช้ memory น้อยกว่า", zh: "零占的显存更少" },
          why: { en: "A zero takes as many bytes as any other number here.", th: "ศูนย์ใช้ไบต์เท่ากับตัวเลขอื่น", zh: "在这里零和其他数占的字节一样多。" },
        },
        {
          text: { en: "Two random strips can't be multiplied", th: "แถบสุ่มสองแถบคูณกันไม่ได้", zh: "两条随机的带子不能相乘" },
          why: { en: "They can. The result would be a random push on every layer from the first moment.", th: "คูณได้ แต่ผลลัพธ์คือการผลักแบบสุ่มในทุก layer ตั้งแต่วินาทีแรก", zh: "可以相乘，但结果是一开始就对每一层做随机的推动。" },
        },
      ],
    },
    {
      q: {
        en: "Which of these is the best job for a LoRA?",
        th: "ข้อไหนเหมาะกับ LoRA ที่สุด",
        zh: "下面哪件事最适合用 LoRA？",
      },
      options: [
        {
          text: { en: "Always writing case notes in your clinic's fixed format", th: "เขียนบันทึกเคสตามฟอร์แมตตายตัวของคลินิกเสมอ", zh: "始终按诊所的固定格式写病例记录" },
          why: { en: "A narrow, repeated form with plenty of examples.", th: "เป็นรูปแบบแคบ ๆ ที่ทำซ้ำ และมีตัวอย่างเยอะ", zh: "形式固定、反复出现，而且例子充足。" },
          ok: true,
        },
        {
          text: { en: "Knowing this week's opening hours", th: "รู้เวลาเปิดทำการของสัปดาห์นี้", zh: "知道本周的营业时间" },
          why: { en: "That changes next week. Put it in the prompt or a search.", th: "สัปดาห์หน้าก็เปลี่ยน ใส่ไว้ในพรอมต์หรือการค้นหาดีกว่า", zh: "下周就变了，放进提示或搜索里。" },
        },
        {
          text: { en: "Quoting page numbers from a manual", th: "อ้างเลขหน้าจากคู่มือ", zh: "引用手册的页码" },
          why: { en: "It would produce numbers that look right. Quotes need the page in front of the model.", th: "มันจะให้เลขที่ดูเหมือนถูก การอ้างอิงต้องมีหน้านั้นอยู่ตรงหน้าโมเดล", zh: "它会给出看似正确的数字。引用需要把那一页放在模型面前。" },
        },
      ],
    },
    {
      q: {
        en: "Rank 8 and rank 64 score the same on your test, and both miss the target. What next?",
        th: "rank 8 กับ rank 64 ได้คะแนนทดสอบเท่ากัน และยังไม่ถึงเป้าทั้งคู่ ทำอะไรต่อ",
        zh: "秩 8 和秩 64 在测试上得分一样，都没达标。下一步？",
      },
      options: [
        {
          text: { en: "Look at the wrong answers and improve the training examples", th: "ดูข้อที่ผิดแล้วปรับตัวอย่างที่ใช้เทรน", zh: "看错在哪里，改进训练样本" },
          why: { en: "The strips have room to spare. What they lack is something to learn from.", th: "แถบยังมีที่เหลือ สิ่งที่ขาดคือของให้เรียน", zh: "细带还有余量，缺的是可学的东西。" },
          ok: true,
        },
        {
          text: { en: "Try rank 256", th: "ลอง rank 256", zh: "试试秩 256" },
          why: { en: "Eight times more numbers already changed nothing.", th: "ตัวเลขเพิ่มแปดเท่าก็ยังไม่เปลี่ยนอะไรเลย", zh: "数字多了八倍都没有变化。" },
        },
        {
          text: { en: "Train rank 64 for ten times as long", th: "เทรน rank 64 ให้นานขึ้นสิบเท่า", zh: "把秩 64 多训练十倍时间" },
          why: { en: "That mostly teaches it your examples by heart.", th: "ส่วนใหญ่จะกลายเป็นการท่องจำตัวอย่าง", zh: "那多半只会让它死记例子。" },
        },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
