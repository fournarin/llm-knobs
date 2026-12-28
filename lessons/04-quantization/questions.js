// Lesson 04 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.quantization = [
    {
      q: {
        en: "A model has 7 billion weights. Stored in 4 bits each, and ignoring the scales, how big are they?",
        th: "โมเดลมี weight 7 พันล้านตัว ถ้าเก็บตัวละ 4 bit โดยยังไม่นับ scale จะใหญ่กี่ GB",
        zh: "一个模型有 70 亿个权重，每个用 4 位存，先不算缩放系数，一共多大？",
      },
      unit: { en: "GB", th: "GB", zh: "GB" },
      answer: 3.5, tol: 0.06,
      working: {
        en: "7 billion × 4 bits = 28 billion bits. A byte is 8 bits, so 3.5 billion bytes, or 3.5 GB.",
        th: "7 พันล้าน × 4 bit = 28 พันล้าน bit หนึ่ง byte มี 8 bit จึงได้ 3.5 พันล้าน byte หรือ 3.5 GB",
        zh: "70 亿 × 4 位 = 280 亿位。1 字节是 8 位，所以是 35 亿字节，也就是 3.5 GB。",
      },
      slips: [
        { near: 28, tol: 0.5, say: { en: "That is 28 billion bits. Divide by 8 to get bytes.", th: "นั่นคือ 28 พันล้าน bit หารด้วย 8 ให้เป็น byte", zh: "这是 280 亿位，除以 8 才是字节。" } },
        { near: 14, tol: 0.3, say: { en: "That is the 16-bit size. 4 bits is a quarter of it.", th: "นั่นคือขนาดแบบ 16 bit ส่วน 4 bit เป็นหนึ่งในสี่ของมัน", zh: "这是 16 位时的大小，4 位是它的四分之一。" } },
        { near: 7, tol: 0.2, say: { en: "That would be one byte per weight. 4 bits is half a byte.", th: "นั่นคือใช้ตัวละ 1 byte แต่ 4 bit คือครึ่ง byte", zh: "那是每个权重占 1 字节，4 位只有半个字节。" } },
      ],
    },
    {
      q: {
        en: "In a group of 32 weights, one is 20 times bigger than a typical one. You store the group in 4 bits with one shared scale. What happens to the other 31?",
        th: "ใน weight กลุ่มละ 32 ตัว มีตัวหนึ่งใหญ่กว่าตัวทั่วไป 20 เท่า ถ้าเก็บทั้งกลุ่มแบบ 4 bit โดยใช้ scale ร่วมกัน อีก 31 ตัวจะเป็นยังไง",
        zh: "一组 32 个权重里，有一个是普通权重的 20 倍。整组用 4 位存，共用一个缩放系数。另外 31 个会怎样？",
      },
      options: [
        {
          text: { en: "Nothing. Only the big one gets rounded badly", th: "ไม่เป็นไร มีแค่ตัวใหญ่ที่ปัดเพี้ยน", zh: "没事，只有那个大的舍入得很差" },
          why: { en: "It's the other way round. The scale is fitted to the biggest weight, so that one is stored exactly.", th: "กลับกันเลย scale ถูกตั้งตามตัวที่ใหญ่ที่สุด ตัวนั้นจึงเก็บได้ตรงเป๊ะ", zh: "正好相反。缩放系数是按最大的权重定的，所以它反而存得最准。" },
        },
        {
          text: { en: "Most of them turn into 0", th: "ส่วนใหญ่กลายเป็น 0", zh: "大部分变成 0" },
          why: { en: "To reach the big one with 7 steps, each step has to be almost 3 typical weights wide. Anything under half a step rounds to 0.", th: "ต้องไปให้ถึงตัวใหญ่ด้วย 7 ขั้น แต่ละขั้นจึงกว้างเกือบ 3 เท่าของ weight ทั่วไป ตัวที่เล็กกว่าครึ่งขั้นถูกปัดเป็น 0", zh: "只有 7 档要够到那个大的，每一档差不多有 3 个普通权重那么宽，不到半档的都被舍成 0。" },
          ok: true,
        },
        {
          text: { en: "The damage spreads to the next groups", th: "ความเสียหายลามไปกลุ่มถัดไป", zh: "误差会传到后面的组" },
          why: { en: "Every group has its own scale, so the damage stays inside this one. That is the reason for small groups.", th: "แต่ละกลุ่มมี scale ของตัวเอง ความเสียหายจึงอยู่แค่ในกลุ่มนี้ และนี่คือเหตุผลที่ต้องแบ่งกลุ่มเล็ก", zh: "每组都有自己的缩放系数，影响只在这一组里。这正是要分小组的原因。" },
        },
      ],
    },
    {
      q: {
        en: "Weights are stored in 4 bits, and every group of 32 also keeps one 16-bit scale. How many bits does each weight really cost?",
        th: "เก็บ weight แบบ 4 bit และทุกกลุ่มละ 32 ตัวมี scale ขนาด 16 bit อีกหนึ่งค่า จริง ๆ แล้ว weight หนึ่งตัวใช้กี่ bit",
        zh: "权重用 4 位存，每 32 个一组再存一个 16 位的缩放系数。每个权重实际占多少位？",
      },
      unit: { en: "bits", th: "bit", zh: "位" },
      answer: 4.5, tol: 0.01,
      working: {
        en: "The 16 bits are shared by 32 weights, which adds 16 / 32 = 0.5. So 4 + 0.5 = 4.5 bits.",
        th: "16 bit หารกันใช้ 32 ตัว เพิ่มตัวละ 16 / 32 = 0.5 รวมเป็น 4 + 0.5 = 4.5 bit",
        zh: "16 位由 32 个权重分摊，每个多 16 / 32 = 0.5 位，所以是 4 + 0.5 = 4.5 位。",
      },
      slips: [
        { near: 4, tol: 0.01, say: { en: "The scale has to be stored somewhere too. Share its 16 bits between the 32 weights.", th: "scale ก็ต้องใช้ที่เก็บเหมือนกัน เอา 16 bit ของมันหารให้ 32 ตัว", zh: "缩放系数也要占地方，把它的 16 位分摊给 32 个权重。" } },
        { near: 20, tol: 0.1, say: { en: "That gives every weight its own scale. Here 32 weights share one.", th: "นั่นคือให้ weight ทุกตัวมี scale ของตัวเอง แต่ที่นี่ 32 ตัวใช้ร่วมกันหนึ่งค่า", zh: "那是每个权重各有一个缩放系数，这里是 32 个共用一个。" } },
        { near: 6, tol: 0.1, say: { en: "32 / 16 is upside down. Each weight pays 16 / 32 of a bit extra.", th: "32 / 16 กลับหัวกัน แต่ละตัวจ่ายเพิ่ม 16 / 32 bit", zh: "32 / 16 除反了，每个权重多付的是 16 / 32 位。" } },
      ],
    },
    {
      q: {
        en: "Weights are stored in 4 bits, with the same values on both sides of zero. How many different values can one weight take?",
        th: "เก็บ weight ด้วย 4 bit โดยให้ฝั่งบวกกับฝั่งลบมีค่าเท่ากัน weight หนึ่งตัวเป็นได้กี่ค่า",
        zh: "用 4 位存权重，零的两边取值对称。一个权重能取多少种值？",
      },
      unit: { en: "values", th: "ค่า", zh: "种" },
      answer: 15, tol: 0, calc: () => 2 * (2 ** 3 - 1) + 1,
      working: {
        en: "4 bits make 16 patterns. Seven below zero, seven above and zero itself use 15 of them, and one is left out to keep both sides equal.",
        th: "4 bit สร้างได้ 16 แบบ ฝั่งลบ 7 ฝั่งบวก 7 และศูนย์ รวมใช้ 15 อีกแบบถูกเว้นไว้เพื่อให้สองฝั่งเท่ากัน",
        zh: "4 位有 16 种组合。零以下 7 个、零以上 7 个，加上零本身用掉 15 种，剩一种不用，好让两边对称。",
      },
      slips: [
        { near: 16, say: { en: "Almost. With 16 values the two sides of zero can't be equal, so this scheme leaves one unused.", th: "เกือบแล้ว ถ้าใช้ครบ 16 ค่า สองฝั่งของศูนย์จะไม่เท่ากัน วิธีนี้จึงเว้นไว้หนึ่งค่า", zh: "差一点。用满 16 种，零的两边就没法对称，所以这种做法空出一种。" } },
        { near: 8, say: { en: "That counts one side only.", th: "นี่นับแค่ฝั่งเดียว", zh: "这只数了一边。" } },
      ],
    },
    {
      q: {
        en: "A group is stored in 4 bits and its biggest weight is 0.7. How far apart are the values it can store?",
        th: "กลุ่มหนึ่งเก็บด้วย 4 bit weight ที่ใหญ่ที่สุดคือ 0.7 ค่าที่เก็บได้ห่างกันเท่าไหร่",
        zh: "一组权重用 4 位存储，最大的是 0.7。它能存的数值之间相差多少？",
      },
      unit: { en: "per step", th: "ต่อขั้น", zh: "每步" },
      answer: 0.1, tol: 0.002, calc: () => 0.7 / (2 ** 3 - 1),
      working: {
        en: "There are 7 steps from zero to the biggest weight, so 0.7 / 7 = 0.1.",
        th: "จากศูนย์ไปถึงตัวใหญ่สุดมี 7 ขั้น 0.7 / 7 = 0.1",
        zh: "从零到最大的权重有 7 步，所以是 0.7 / 7 = 0.1。",
      },
      slips: [
        { near: 0.045, tol: 0.004, say: { en: "Only 7 of the values lie between zero and 0.7. The rest are on the negative side.", th: "ระหว่างศูนย์ถึง 0.7 มีแค่ 7 ขั้น ที่เหลืออยู่ฝั่งลบ", zh: "零到 0.7 之间只有 7 步，其余的在负数那边。" } },
        { near: 0.0875, tol: 0.002, say: { en: "4 bits give 7 steps above zero, not 8.", th: "4 bit มีฝั่งบวก 7 ขั้น ไม่ใช่ 8", zh: "4 位在零以上是 7 步，不是 8 步。" } },
      ],
    },
    {
      q: {
        en: "The values a group can store are 0.1 apart: 0, 0.1, 0.2 and so on. What is a weight of 0.34 stored as?",
        th: "ค่าที่กลุ่มนี้เก็บได้ห่างกัน 0.1 คือ 0, 0.1, 0.2 ไปเรื่อย ๆ weight 0.34 จะถูกเก็บเป็นเท่าไหร่",
        zh: "某组能存的数值相隔 0.1：0、0.1、0.2……权重 0.34 会存成多少？",
      },
      unit: { en: "as a weight", th: "ค่าที่เก็บ", zh: "存储值" },
      answer: 0.3, tol: 0.001, calc: () => Math.round(0.34 / 0.1) * 0.1,
      working: {
        en: "0.34 / 0.1 = 3.4, which rounds to 3 steps, so 0.3. The missing 0.04 is the rounding error.",
        th: "0.34 / 0.1 = 3.4 ปัดเป็น 3 ขั้น จึงได้ 0.3 ส่วน 0.04 ที่หายไปคือความคลาดเคลื่อน",
        zh: "0.34 / 0.1 = 3.4，取整为 3 步，也就是 0.3。少掉的 0.04 就是舍入误差。",
      },
      slips: [
        { near: 0.34, say: { en: "0.34 isn't one of the values this group can store.", th: "0.34 ไม่ได้อยู่ในค่าที่กลุ่มนี้เก็บได้", zh: "0.34 不在这组能存的数值里。" } },
        { near: 0.4, say: { en: "0.3 is nearer: 0.04 away instead of 0.06.", th: "0.3 ใกล้กว่า ห่าง 0.04 แทนที่จะเป็น 0.06", zh: "0.3 更近：差 0.04，而不是 0.06。" } },
      ],
    },
    {
      q: {
        en: "With one user, your 4-bit model writes faster than the 16-bit one. With 64 users at once it is slower. Why?",
        th: "ตอนมีผู้ใช้คนเดียว โมเดล 4 bit เขียนเร็วกว่า 16 bit แต่พอมี 64 คนพร้อมกันกลับช้ากว่า เพราะอะไร",
        zh: "只有一个用户时，4 位模型比 16 位写得快；64 人同时用时反而更慢。为什么？",
      },
      options: [
        {
          text: { en: "4-bit weights have to be copied for every user", th: "ต้องทำสำเนา weight 4 bit ให้ผู้ใช้ทุกคน", zh: "4 位权重要为每个用户复制一份" },
          why: { en: "All users share one copy of the weights, whatever the number of bits.", th: "ไม่ว่าจะกี่ bit ผู้ใช้ทุกคนใช้ weight ชุดเดียวกัน", zh: "不管几位，所有用户共用一份权重。" },
        },
        {
          text: { en: "The GPU is now busy calculating, and turning 4 bits back into 16 is extra work", th: "ตอนนี้ GPU ยุ่งกับการคำนวณ และการแปลง 4 bit กลับเป็น 16 คืองานเพิ่ม", zh: "这时 GPU 忙着计算，把 4 位还原成 16 位成了额外的活" },
          why: { en: "Fewer bytes to read helps when the GPU is waiting on memory. With a big batch it isn't waiting any more.", th: "อ่านข้อมูลน้อยลงช่วยได้ตอนที่ GPU รอ memory แต่พอ batch ใหญ่มันไม่ได้รอแล้ว", zh: "少读字节在 GPU 等显存时有用；批量大时它已经不在等了。" },
          ok: true,
        },
        {
          text: { en: "Rounding errors add up as more users join", th: "ความคลาดเคลื่อนสะสมมากขึ้นตามจำนวนผู้ใช้", zh: "用户越多，舍入误差累积越多" },
          why: { en: "Rounding changes the numbers, not the time. And one user's error doesn't reach another.", th: "การปัดเศษเปลี่ยนตัวเลข ไม่ได้เปลี่ยนเวลา และไม่ได้ข้ามไปหาผู้ใช้คนอื่น", zh: "舍入改变的是数值，不是时间，也不会传给别的用户。" },
        },
      ],
    },
    {
      q: {
        en: "A model has 13 billion weights. You go from 16 bits each to 4, ignoring the scales. How many GB do you save?",
        th: "โมเดลมี weight 13 พันล้านตัว เปลี่ยนจากตัวละ 16 bit เป็น 4 bit โดยไม่นับ scale ประหยัดไปกี่ GB",
        zh: "一个模型有 130 亿个权重，从每个 16 位改成 4 位，不算缩放系数，能省多少 GB？",
      },
      unit: { en: "GB", th: "GB", zh: "GB" },
      answer: 19.5, tol: 0.1, calc: () => 13 * 16 / 8 - 13 * 4 / 8,
      working: {
        en: "16 bits is 2 bytes: 26 GB. 4 bits is half a byte: 6.5 GB. The difference is 19.5 GB.",
        th: "16 bit คือ 2 ไบต์ ได้ 26 GB ส่วน 4 bit คือครึ่งไบต์ ได้ 6.5 GB ต่างกัน 19.5 GB",
        zh: "16 位是 2 字节，共 26 GB；4 位是半个字节，共 6.5 GB。相差 19.5 GB。",
      },
      slips: [
        { near: 6.5, say: { en: "That is the size afterwards. The question asks for the difference.", th: "นั่นคือขนาดหลังเปลี่ยน แต่โจทย์ถามส่วนต่าง", zh: "那是改完之后的大小，题目问的是差额。" } },
        { near: 26, say: { en: "That is the size before.", th: "นั่นคือขนาดก่อนเปลี่ยน", zh: "那是改之前的大小。" } },
      ],
    },
    {
      q: {
        en: "You stay at 4 bits but cut the groups from 128 weights to 32. What happens?",
        th: "ใช้ 4 bit เท่าเดิม แต่ลดขนาดกลุ่มจาก 128 เหลือ 32 จะเป็นยังไง",
        zh: "仍然用 4 位，但每组从 128 个权重减到 32 个。会怎样？",
      },
      options: [
        {
          text: { en: "The model gets smaller and less exact", th: "โมเดลเล็กลงและแม่นน้อยลง", zh: "模型变小，精度下降" },
          why: { en: "The other way round. There are four times as many scales to store, and each fits its group better.", th: "กลับกัน มี scale ให้เก็บมากขึ้นสี่เท่า และแต่ละตัวเข้ากับกลุ่มของมันได้ดีขึ้น", zh: "正相反。要存的缩放系数多了四倍，每个也更贴合自己的组。" },
        },
        {
          text: { en: "The error falls and the model gets a little bigger", th: "คลาดเคลื่อนน้อยลง แต่โมเดลใหญ่ขึ้นนิดหน่อย", zh: "误差变小，模型略微变大" },
          why: { en: "A big weight now spoils 31 neighbours instead of 127. The price goes from 4.125 to 4.5 bits per weight.", th: "ตัวใหญ่หนึ่งตัวทำให้เพื่อนเสีย 31 ตัวแทนที่จะเป็น 127 แลกกับการใช้ที่จาก 4.125 เป็น 4.5 bit ต่อตัว", zh: "一个大权重现在只拖累 31 个邻居，而不是 127 个；代价是每个权重从 4.125 位变成 4.5 位。" },
          ok: true,
        },
        {
          text: { en: "Only the speed changes", th: "เปลี่ยนแค่ความเร็ว", zh: "只有速度会变" },
          why: { en: "The scale of each group decides how its weights are rounded, so the numbers change too.", th: "scale ของแต่ละกลุ่มเป็นตัวกำหนดการปัดเศษ ตัวเลขจึงเปลี่ยนด้วย", zh: "每组的缩放系数决定怎么舍入，所以数值也会变。" },
        },
      ],
    },
    {
      q: {
        en: "Your weights went from 16 GB to 4 GB, yet the server still runs out of memory when chats get long. Why?",
        th: "weight ลดจาก 16 GB เหลือ 4 GB แล้ว แต่พอแชตยาว ๆ เซิร์ฟเวอร์ก็ยัง memory เต็ม เพราะอะไร",
        zh: "权重从 16 GB 降到了 4 GB，可对话一长，服务器还是显存不足。为什么？",
      },
      options: [
        {
          text: { en: "The KV cache grows with every token and wasn't made smaller", th: "KV cache โตขึ้นทุก token และไม่ได้ถูกทำให้เล็กลง", zh: "KV 缓存随每个 token 增长，而它没有变小" },
          why: { en: "Weights are a fixed cost. The cache is the part that grows with length and with the number of chats.", th: "weight เป็นขนาดคงที่ ส่วนที่โตตามความยาวและจำนวนแชตคือ cache", zh: "权重是固定开销；随长度和对话数增长的是缓存。" },
          ok: true,
        },
        {
          text: { en: "4-bit weights are unpacked to 16 bits and stay that way", th: "weight 4 bit ถูกแปลงกลับเป็น 16 bit แล้วค้างไว้", zh: "4 位权重被还原成 16 位后就一直占着" },
          why: { en: "They are unpacked a little at a time, right before use, and not kept.", th: "มันถูกแปลงทีละส่วนก่อนใช้ แล้วไม่ได้เก็บไว้", zh: "它们是用到时才一点点还原，用完不保留。" },
        },
        {
          text: { en: "Quantized models need longer answers", th: "โมเดลที่ถูกบีบต้องตอบยาวขึ้น", zh: "量化后的模型回答更长" },
          why: { en: "The length depends on the chat, not on how the weights are stored.", th: "ความยาวขึ้นกับบทสนทนา ไม่ได้ขึ้นกับวิธีเก็บ weight", zh: "长度取决于对话，和权重怎么存无关。" },
        },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
