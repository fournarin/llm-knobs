// Lesson 02 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS["kv-cache"] = [
    {
      q: {
        en: "The model has already read 1,000 tokens and writes one more, with the cache on. In each head of each layer, how many new K and V pairs does it compute?",
        th: "โมเดลอ่านไปแล้ว 1,000 token และกำลังเขียนเพิ่มอีกหนึ่งตัวโดยเปิด cache อยู่ ในแต่ละ head ของแต่ละ layer ต้องคำนวณ K กับ V ใหม่กี่คู่",
        zh: "模型已经读了 1,000 个 token，开着缓存再写一个。每一层的每个头要新算几对 K 和 V？",
      },
      unit: { en: "pairs", th: "คู่", zh: "对" },
      answer: 1, tol: 0,
      working: {
        en: "Only the new token needs a K and a V. The other 1,000 pairs are read back from memory.",
        th: "มีแค่ token ใหม่ที่ต้องคำนวณ K กับ V อีก 1,000 คู่อ่านกลับมาจาก memory ได้เลย",
        zh: "只有新 token 需要算 K 和 V，另外 1,000 对直接从显存读回来。",
      },
      slips: [
        { near: 1000.5, tol: 0.5, say: { en: "That is the cost without a cache, when everything is worked out again. With it, the old pairs are just read back.", th: "นั่นคือตอนไม่มี cache ที่ต้องคำนวณใหม่ทั้งหมด ถ้ามี cache คู่เก่าแค่อ่านกลับมา", zh: "那是没有缓存、全部重算时的量。有了缓存，旧的只要读回来。" } },
        { near: 2, say: { en: "K and V together count as one pair here.", th: "ข้อนี้นับ K กับ V รวมกันเป็นหนึ่งคู่", zh: "这里 K 和 V 合起来算一对。" } },
        { near: 0, say: { en: "The new token has no K and V yet, so there is a little work left to do.", th: "token ใหม่ยังไม่มี K กับ V ของตัวเอง ยังมีงานให้ทำอยู่นิดหนึ่ง", zh: "新 token 还没有自己的 K 和 V，所以还是有一点活要干。" } },
      ],
    },
    {
      q: {
        en: "A model has 40 layers, 8 KV heads per layer and 128 numbers per head, stored as fp16 (2 bytes each). How much cache does one token take?",
        th: "โมเดลมี 40 layer แต่ละ layer มี KV head 8 หัว หัวละ 128 ตัวเลข เก็บแบบ fp16 (ตัวละ 2 byte) หนึ่ง token ใช้ cache เท่าไหร่",
        zh: "一个模型有 40 层，每层 8 个 KV 头，每个头 128 个数，用 fp16 存（每个 2 字节）。一个 token 占多少缓存？",
      },
      unit: { en: "KiB", th: "KiB", zh: "KiB" },
      answer: 160, tol: 1,
      working: {
        en: "2 (K and V) × 40 × 8 × 128 × 2 bytes = 163,840 bytes. Divide by 1,024 and you get 160 KiB.",
        th: "2 (K กับ V) × 40 × 8 × 128 × 2 byte = 163,840 byte หารด้วย 1,024 ได้ 160 KiB",
        zh: "2（K 和 V）× 40 × 8 × 128 × 2 字节 = 163,840 字节，除以 1,024 是 160 KiB。",
      },
      slips: [
        { near: 80, tol: 2, say: { en: "Half way there. Either K or V got left out, or fp16 was counted as one byte.", th: "ได้ครึ่งเดียว อาจลืม K หรือ V ไปตัวหนึ่ง หรือนับ fp16 เป็น 1 byte", zh: "只算到一半：可能漏了 K 或 V，也可能把 fp16 当成了 1 字节。" } },
        { near: 163.84, tol: 0.5, say: { en: "Your count is right in kB. For KiB, divide the bytes by 1,024 instead of 1,000.", th: "คูณถูกแล้วแต่เป็น kB ถ้าจะเอา KiB ให้หารด้วย 1,024 ไม่ใช่ 1,000", zh: "乘法没错，但这是 kB。要换成 KiB，应除以 1,024 而不是 1,000。" } },
        { near: 163840, tol: 1, say: { en: "Right number of bytes. Now turn it into KiB.", th: "จำนวน byte ถูกแล้ว เหลือแค่แปลงเป็น KiB", zh: "字节数对了，再换算成 KiB。" } },
        { near: 40, tol: 1, say: { en: "Two doublings are missing: K and V are both stored, and each number takes 2 bytes.", th: "ขาดคูณสองไปสองครั้ง คือต้องเก็บทั้ง K และ V และแต่ละตัวเลขใช้ 2 byte", zh: "少乘了两次 2：K 和 V 都要存，而且每个数占 2 字节。" } },
      ],
    },
    {
      q: {
        en: "A 24 GiB GPU holds 15 GiB of weights and 8 GiB of cache. You want to serve twice as many people, each with a chat of the same length. What happens?",
        th: "GPU 24 GiB มี weight 15 GiB และ cache 8 GiB อยากรับคนเพิ่มเป็นสองเท่า แต่ละคนคุยยาวเท่าเดิม จะเกิดอะไรขึ้น",
        zh: "一块 24 GiB 的显卡放着 15 GiB 权重和 8 GiB 缓存。你想服务两倍的人，每人的对话长度不变，会怎样？",
      },
      options: [
        {
          text: { en: "It fits, because everyone shares the same cache", th: "พอ เพราะทุกคนใช้ cache ร่วมกัน", zh: "放得下，因为大家共用缓存" },
          why: { en: "Each chat is different text, so each one needs its own cache.", th: "แต่ละคนคุยคนละเรื่อง ข้อความต่างกัน จึงต้องมี cache ของตัวเอง", zh: "每段对话的内容都不同，所以各有各的缓存。" },
        },
        {
          text: { en: "The weights double to 30 GiB", th: "weight เพิ่มเป็น 30 GiB", zh: "权重翻倍到 30 GiB" },
          why: { en: "All requests read the same copy of the weights, so that part stays at 15 GiB.", th: "ทุกคำขออ่าน weight ชุดเดียวกัน ส่วนนี้จึงยังเป็น 15 GiB", zh: "所有请求读的是同一份权重，这部分还是 15 GiB。" },
        },
        {
          text: { en: "The cache doubles and no longer fits", th: "cache เพิ่มเป็นสองเท่าแล้วใส่ไม่พอ", zh: "缓存翻倍，放不下了" },
          why: { en: "15 + 16 = 31 GiB, 7 more than the card has.", th: "15 + 16 = 31 GiB เกินที่การ์ดมีไป 7 GiB", zh: "15 + 16 = 31 GiB，比显卡多出 7 GiB。" },
          ok: true,
        },
      ],
    },
    {
      q: {
        en: "Llama 3.1 8B needs 128 KiB of cache per token. Twenty people each have a chat of 4,096 tokens. How much cache is that in all?",
        th: "Llama 3.1 8B ใช้ cache 128 KiB ต่อ token ถ้ามีคนใช้ 20 คน แต่ละคนคุยยาว 4,096 token รวมแล้วใช้ cache เท่าไหร่",
        zh: "Llama 3.1 8B 每个 token 要 128 KiB 缓存。20 个人各有一段 4,096 个 token 的对话，一共要多少缓存？",
      },
      unit: { en: "GiB", th: "GiB", zh: "GiB" },
      answer: 10, tol: 0.1, calc: () => 128 * 4096 * 20 / 1024 ** 2,
      working: {
        en: "128 KiB × 4,096 = 512 MiB for one chat. Times 20 is 10,240 MiB, or 10 GiB.",
        th: "128 KiB × 4,096 = 512 MiB ต่อหนึ่งแชต คูณ 20 ได้ 10,240 MiB หรือ 10 GiB",
        zh: "一段对话是 128 KiB × 4,096 = 512 MiB，乘以 20 是 10,240 MiB，也就是 10 GiB。",
      },
      slips: [
        { near: 0.5, say: { en: "That is one chat. Nothing is shared between people, so every chat needs its own.", th: "นั่นคือแชตเดียว cache ไม่ได้ใช้ร่วมกัน แต่ละแชตต้องมีของตัวเอง", zh: "那只是一段对话。缓存不共用，每段对话都要自己的一份。" } },
        { near: 512, say: { en: "That is one chat in MiB. Multiply by 20 people, then divide by 1,024 to get GiB.", th: "นั่นคือหนึ่งแชตในหน่วย MiB คูณ 20 คน แล้วหาร 1,024 ให้เป็น GiB", zh: "那是一段对话的 MiB 数。乘以 20 人，再除以 1,024 换成 GiB。" } },
      ],
    },
    {
      q: {
        en: "You store the cache in 8 bits instead of 16. The weights stay as they are. What happens?",
        th: "คุณเก็บ cache เป็น 8 bit แทน 16 bit โดยไม่แตะ weight จะเกิดอะไรขึ้น",
        zh: "把缓存从 16 位改成 8 位存储，权重不动。会怎样？",
      },
      options: [
        {
          text: { en: "The same GPU holds twice as many tokens of chat", th: "GPU ตัวเดิมเก็บบทสนทนาได้ยาวขึ้นสองเท่า", zh: "同一块 GPU 能放下两倍的对话 token" },
          why: { en: "Each token takes half the bytes, and the room left after the weights hasn't changed.", th: "แต่ละ token ใช้ที่ครึ่งเดียว ส่วนที่ว่างหลังหัก weight เท่าเดิม", zh: "每个 token 只占一半字节，而放完权重后剩下的空间没变。" },
          ok: true,
        },
        {
          text: { en: "The whole model takes half the memory", th: "ทั้งโมเดลใช้ memory เหลือครึ่งเดียว", zh: "整个模型占的显存减半" },
          why: { en: "Only the cache shrinks. The weights are stored separately and stay the same size.", th: "ที่เล็กลงมีแค่ cache ส่วน weight เก็บแยกกันและขนาดเท่าเดิม", zh: "变小的只有缓存，权重是分开存的，大小不变。" },
        },
        {
          text: { en: "Half as many layers need a cache", th: "จำนวน layer ที่ต้องมี cache ลดลงครึ่งหนึ่ง", zh: "需要缓存的层数减半" },
          why: { en: "Every layer still keeps its keys and values. They are just written with fewer bits.", th: "ทุก layer ยังต้องเก็บ key กับ value เหมือนเดิม แค่ใช้ bit น้อยลง", zh: "每一层仍然要存 key 和 value，只是用的位数少了。" },
        },
      ],
    },
    {
      q: {
        en: "No cache. The model writes 10 tokens, one at a time, and works out K and V for the whole text at every step. How many K and V pairs in total?",
        th: "ไม่มี cache โมเดลเขียนทีละตัวจนครบ 10 token และต้องคำนวณ K กับ V ของข้อความทั้งหมดใหม่ทุกขั้น รวมแล้วกี่คู่",
        zh: "没有缓存。模型逐个写出 10 个 token，每一步都把全文的 K 和 V 重算一遍。总共要算多少对？",
      },
      unit: { en: "pairs", th: "คู่", zh: "对" },
      answer: 55, tol: 0, calc: () => LK.kvWorkWithoutCache(10),
      working: {
        en: "1 + 2 + 3 + … + 10 = 55. With a cache it would be 10, and the gap keeps growing with length.",
        th: "1 + 2 + 3 + … + 10 = 55 ถ้ามี cache จะเหลือ 10 และยิ่งยาวยิ่งห่างกัน",
        zh: "1 + 2 + 3 + … + 10 = 55。有缓存只要 10 对，文本越长差距越大。",
      },
      slips: [
        { near: 10, say: { en: "That is with a cache: one new pair per token.", th: "นั่นคือตอนมี cache ที่คำนวณเพิ่มแค่ตัวละหนึ่งคู่", zh: "那是有缓存的情况：每个 token 只算一对新的。" } },
        { near: 100, say: { en: "The text is short at first. Step 1 has one token, step 2 has two, and so on.", th: "ตอนแรกข้อความยังสั้น ขั้นที่ 1 มีหนึ่งตัว ขั้นที่ 2 มีสองตัว ไล่ไปเรื่อย ๆ", zh: "一开始文本很短：第 1 步 1 个 token，第 2 步 2 个，依此类推。" } },
      ],
    },
    {
      q: {
        en: "With 32 KV heads a model's cache would take 64 GiB. It is built with 8 KV heads instead. How big is the cache?",
        th: "ถ้าโมเดลมี KV head 32 ตัว cache จะใหญ่ 64 GiB แต่โมเดลนี้ทำมาให้มีแค่ 8 ตัว cache จะใหญ่เท่าไหร่",
        zh: "如果有 32 个 KV 头，某模型的缓存要 64 GiB。它实际只有 8 个 KV 头，缓存有多大？",
      },
      unit: { en: "GiB", th: "GiB", zh: "GiB" },
      answer: 16, tol: 0.1, calc: () => 64 * 8 / 32,
      working: {
        en: "Each KV head stores its own keys and values, so 8 instead of 32 is a quarter: 64 / 4 = 16 GiB.",
        th: "KV head แต่ละตัวเก็บ key กับ value ของตัวเอง จาก 32 เหลือ 8 คือหนึ่งในสี่ 64 / 4 = 16 GiB",
        zh: "每个 KV 头各存一份 key 和 value，从 32 个变成 8 个就是四分之一：64 / 4 = 16 GiB。",
      },
      slips: [
        { near: 8, say: { en: "8 is the number of heads left. Work out what share of 32 that is.", th: "8 คือจำนวน head ที่เหลือ ลองคิดว่าเป็นกี่ส่วนของ 32", zh: "8 是剩下的头数，想想它占 32 的几分之几。" } },
        { near: 32, say: { en: "That would be half. From 32 heads to 8 is a quarter.", th: "นั่นคือครึ่งหนึ่ง แต่จาก 32 เหลือ 8 คือหนึ่งในสี่", zh: "那是一半。从 32 个到 8 个是四分之一。" } },
      ],
    },
    {
      q: {
        en: "You paste a 50-page document. The first word takes five seconds, then the rest flows quickly. What took the five seconds?",
        th: "คุณแปะเอกสาร 50 หน้า รอห้าวินาทีกว่าคำแรกจะมา แล้วที่เหลือไหลออกมาเร็ว ห้าวินาทีนั้นทำอะไรอยู่",
        zh: "你贴了一份 50 页的文档。第一个词等了五秒，之后就很快。那五秒在做什么？",
      },
      options: [
        {
          text: { en: "Loading the model's weights", th: "โหลด weight ของโมเดล", zh: "加载模型权重" },
          why: { en: "The weights are already on the GPU, shared by everyone. A short prompt would start at once.", th: "weight อยู่บน GPU อยู่แล้วและใช้ร่วมกันทุกคน ถ้าพรอมต์สั้นก็จะเริ่มทันที", zh: "权重早就在 GPU 上，大家共用。提示很短的话会马上开始。" },
        },
        {
          text: { en: "Prefill: reading the document and filling the cache", th: "prefill คืออ่านเอกสารแล้วเติม cache", zh: "prefill：读完文档并填好缓存" },
          why: { en: "Every token of the document needs its key and value before the first word can be chosen. After that, each step adds one.", th: "ทุก token ในเอกสารต้องมี key กับ value ก่อนจะเลือกคำแรกได้ หลังจากนั้นเพิ่มแค่ขั้นละตัว", zh: "选出第一个词之前，文档的每个 token 都要算好 key 和 value；之后每步只加一个。" },
          ok: true,
        },
        {
          text: { en: "Writing the first word, which is the hardest", th: "เขียนคำแรก เพราะยากที่สุด", zh: "写第一个词，因为它最难" },
          why: { en: "Every word costs the same single step. What comes before the first one is the difference.", th: "ทุกคำใช้หนึ่งขั้นเท่ากันหมด ที่ต่างคือสิ่งที่ต้องทำก่อนคำแรก", zh: "每个词都是一步，代价相同；不同的是第一个词之前要做的事。" },
        },
      ],
    },
    {
      q: {
        en: "You switch the weights from 16 bits to 4 and touch nothing else. What happens to the cache for one chat?",
        th: "คุณเปลี่ยน weight จาก 16 bit เป็น 4 bit โดยไม่แตะอย่างอื่น cache ของหนึ่งแชตจะเป็นยังไง",
        zh: "把权重从 16 位换成 4 位，其他都不动。一段对话的缓存会怎样？",
      },
      options: [
        {
          text: { en: "It shrinks to a quarter as well", th: "เล็กลงเหลือหนึ่งในสี่ด้วย", zh: "也缩到四分之一" },
          why: { en: "The cache has its own number format. Fewer bits in the weights don't change it.", th: "cache มีรูปแบบตัวเลขของตัวเอง ลด bit ของ weight ไม่มีผลกับมัน", zh: "缓存有自己的数字格式，权重用几位和它无关。" },
        },
        {
          text: { en: "It stays the same size, but there is more room for it", th: "ขนาดเท่าเดิม แต่มีที่ให้มากขึ้น", zh: "大小不变，但留给它的空间多了" },
          why: { en: "The memory freed by the weights can hold more chats or longer ones.", th: "memory ที่ weight คืนมาเอาไปเก็บแชตได้มากขึ้นหรือยาวขึ้น", zh: "权重让出来的显存可以放更多或更长的对话。" },
          ok: true,
        },
        {
          text: { en: "It grows, to make up for the rounding", th: "ใหญ่ขึ้นเพื่อชดเชยการปัดเศษ", zh: "变大，用来弥补舍入误差" },
          why: { en: "Nothing makes up for rounding in the cache. Its size depends on layers, KV heads, head size and tokens.", th: "cache ไม่ได้ชดเชยอะไร ขนาดขึ้นกับจำนวน layer, KV head, ขนาด head และจำนวน token เท่านั้น", zh: "缓存不负责弥补误差，它的大小只看层数、KV 头数、每头维度和 token 数。" },
        },
      ],
    },
    {
      q: {
        en: "A 24 GiB GPU holds 15 GiB of weights. The cache takes 128 KiB per token. How many tokens fit in what's left?",
        th: "GPU 24 GiB ใส่ weight ไปแล้ว 15 GiB และ cache ใช้ 128 KiB ต่อ token ที่เหลือใส่ได้กี่ token",
        zh: "24 GiB 的 GPU 放了 15 GiB 权重，缓存每个 token 占 128 KiB。剩下的空间能放多少个 token？",
      },
      unit: { en: "tokens", th: "token", zh: "个" },
      answer: 73728, tol: 800, calc: () => (24 - 15) * 1024 ** 2 / 128,
      working: {
        en: "9 GiB is 9,437,184 KiB. Divide by 128 and you get 73,728 tokens, shared by everyone you serve at once.",
        th: "เหลือ 9 GiB คือ 9,437,184 KiB หาร 128 ได้ 73,728 token ซึ่งทุกคนที่ใช้พร้อมกันต้องแบ่งกัน",
        zh: "剩 9 GiB，也就是 9,437,184 KiB，除以 128 得 73,728 个 token，由同时服务的所有人分用。",
      },
      slips: [
        { near: 196608, tol: 2000, say: { en: "That uses all 24 GiB. The weights need their 15 first.", th: "นั่นคือใช้ครบ 24 GiB แต่ต้องหักให้ weight ก่อน 15", zh: "那是把 24 GiB 全用上了，要先扣掉权重的 15。" } },
        { near: 72000, tol: 900, say: { en: "Close. A GiB is 1,024 × 1,024 KiB, not a million.", th: "ใกล้แล้ว 1 GiB คือ 1,024 × 1,024 KiB ไม่ใช่หนึ่งล้าน", zh: "很接近了。1 GiB 是 1,024 × 1,024 KiB，不是一百万。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
