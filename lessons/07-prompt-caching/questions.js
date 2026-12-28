// Lesson 07 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS["prompt-caching"] = [
    {
      q: {
        en: "You send the same 10,000-token prompt 5 times within the cache lifetime. Writing costs 1.25× and reading 0.1×. How many ordinary tokens' worth do you pay for?",
        th: "คุณส่งพรอมต์ 10,000 token เดิม 5 ครั้งในช่วงอายุแคช เขียนราคา 1.25× อ่านราคา 0.1× รวมแล้วจ่ายเท่ากับ token ปกติกี่ตัว",
        zh: "你在缓存寿命内把同一段 10,000 个 token 的提示发了 5 次。写入 1.25×，读取 0.1×。总共相当于付了多少个普通 token 的钱？",
      },
      unit: { en: "tokens", th: "token", zh: "个" },
      answer: 16500, tol: 1,
      working: {
        en: "The first request writes: 10,000 × 1.25 = 12,500. The other four read: 4 × 10,000 × 0.1 = 4,000. Together 16,500, against 50,000 without a cache.",
        th: "คำขอแรกเขียนแคช 10,000 × 1.25 = 12,500 อีกสี่คำขออ่านกลับ 4 × 10,000 × 0.1 = 4,000 รวม 16,500 เทียบกับ 50,000 ถ้าไม่ใช้แคช",
        zh: "第一次写入：10,000 × 1.25 = 12,500。其余四次读取：4 × 10,000 × 0.1 = 4,000。合计 16,500，不用缓存则是 50,000。",
      },
      slips: [
        { near: 50000, tol: 1, say: { en: "That is the bill without a cache. Four of the five requests can read.", th: "นั่นคือราคาแบบไม่ใช้แคช มีสี่ในห้าคำขอที่อ่านจากแคชได้", zh: "那是不用缓存的费用。五次里有四次可以读缓存。" } },
        { near: 14000, tol: 1, say: { en: "Close. The first request pays the write price, which is above 1×.", th: "ใกล้แล้ว คำขอแรกต้องจ่ายราคาเขียน ซึ่งแพงกว่า 1×", zh: "接近了。第一次请求付的是写入价格，高于 1×。" } },
        { near: 5000, tol: 1, say: { en: "Someone has to write the cache first. The first request can't read it.", th: "ต้องมีคนเขียนแคชก่อน คำขอแรกยังอ่านไม่ได้", zh: "得先有人写入缓存，第一次请求读不到。" } },
        { near: 17500, tol: 1, say: { en: "You counted five reads. The first request only writes, so there are four.", th: "คุณนับการอ่านห้าครั้ง แต่คำขอแรกแค่เขียน จึงเหลืออ่านสี่ครั้ง", zh: "你算了五次读取。第一次只是写入，所以只有四次。" } },
        { near: 62500, tol: 1, say: { en: "That is writing all five times, which is what happens when the start keeps changing.", th: "นั่นคือเขียนใหม่ทั้งห้าครั้ง ซึ่งเกิดขึ้นเมื่อส่วนต้นเปลี่ยนทุกครั้ง", zh: "那是五次都写入，只有开头每次都变才会这样。" } },
      ],
    },
    {
      q: {
        en: "Your code keeps the tools in a set, so they come out in a different order on every request. Tools go first in the prompt. What can be read from the cache?",
        th: "โค้ดของคุณเก็บ tool ไว้ใน set มันจึงออกมาคนละลำดับทุกคำขอ และ tool อยู่หน้าสุดของพรอมต์ แบบนี้อ่านอะไรจากแคชได้บ้าง",
        zh: "你的代码把工具放在一个 set 里，每次请求输出的顺序都不同，而工具排在提示最前面。能从缓存读到什么？",
      },
      options: [
        {
          text: { en: "Everything after the tools", th: "ทุกอย่างที่อยู่หลัง tool", zh: "工具之后的所有内容" },
          why: { en: "The text after them is the same, but its keys and values were worked out from a different start.", th: "ข้อความหลังจากนั้นเหมือนเดิมก็จริง แต่ key กับ value ของมันคำนวณมาจากส่วนต้นที่ไม่เหมือนกัน", zh: "后面的文字是一样，但它们的 key 和 value 是接着另一个开头算出来的。" },
        },
        {
          text: { en: "Almost nothing", th: "แทบไม่ได้เลย", zh: "几乎什么都读不到" },
          why: { en: "The match ends at the first tool that moved. Sort the list and the cache starts to hit.", th: "การจับคู่จบลงที่ tool ตัวแรกที่สลับที่ แค่เรียงรายการให้คงที่ แคชก็จะเริ่มใช้ได้", zh: "匹配在第一个换了位置的工具处就停了。把列表排好序，缓存就能命中。" },
          ok: true,
        },
        {
          text: { en: "Everything, since the tools mean the same", th: "ทั้งหมด เพราะ tool ยังความหมายเดิม", zh: "全部，因为工具的意思没变" },
          why: { en: "The cache compares tokens, not meaning. A different order is a different prompt.", th: "แคชเทียบ token ไม่ได้เทียบความหมาย ลำดับต่างกันก็ถือเป็นคนละพรอมต์", zh: "缓存比较的是 token，不是意思。顺序不同就是另一段提示。" },
        },
      ],
    },
    {
      q: {
        en: "You have 20 questions about one long document and send all 20 requests at the same moment. Nothing is cached yet. How many of them read the document from the cache?",
        th: "คุณมี 20 คำถามเกี่ยวกับเอกสารยาวฉบับเดียว แล้วส่งทั้ง 20 คำขอพร้อมกันตอนที่ยังไม่มีแคช จะมีกี่คำขอที่ได้อ่านเอกสารจากแคช",
        zh: "关于同一份长文档你有 20 个问题，在还没有缓存时把 20 个请求同时发出去。其中有多少个能从缓存读到文档？",
      },
      options: [
        {
          text: { en: "19 of them", th: "19 คำขอ", zh: "19 个" },
          why: { en: "That is what you get if the first one goes ahead alone. At the same moment, there is nothing stored for the others to find.", th: "จะได้แบบนั้นถ้าส่งคำขอแรกไปก่อนอันเดียว แต่ถ้าส่งพร้อมกัน ยังไม่มีอะไรถูกเก็บไว้ให้อันอื่นใช้", zh: "先单独发第一个才会这样。同时发出时，还没有存好的内容给其他请求用。" },
        },
        {
          text: { en: "Probably none", th: "น่าจะไม่มีเลย", zh: "很可能一个都没有" },
          why: { en: "An entry can only be read once the request that writes it has got going. Send one, wait for its answer to start, then send the other 19.", th: "แคชจะอ่านได้ก็ต่อเมื่อคำขอที่เขียนมันเริ่มทำงานไปแล้ว ให้ส่งอันแรกก่อน รอจนคำตอบเริ่มออกมา แล้วค่อยส่งอีก 19 อัน", zh: "写入的那个请求开始出结果后，缓存才能被读到。先发一个，等它开始回答，再发另外 19 个。" },
          ok: true,
        },
        {
          text: { en: "All 20", th: "ทั้ง 20 คำขอ", zh: "全部 20 个" },
          why: { en: "Even in the best case one request has to do the work first.", th: "ต่อให้ดีที่สุดก็ต้องมีหนึ่งคำขอที่คำนวณก่อน", zh: "最好的情况下也得有一个请求先把计算做了。" },
        },
      ],
    },
    {
      q: {
        en: "A 10,000-token prompt has today's date after the first 2,000 tokens. The date changed overnight, and nothing else did. How many tokens can the cache still give back?",
        th: "พรอมต์ยาว 10,000 token มีวันที่ของวันนี้อยู่หลัง 2,000 token แรก ข้ามคืนวันที่เปลี่ยน แต่ที่เหลือเหมือนเดิม แคชยังคืนให้ได้กี่ token",
        zh: "一个 10,000 token 的提示，在前 2,000 个 token 之后写着今天的日期。过了一夜日期变了，别的没变。缓存还能给回多少个 token？",
      },
      unit: { en: "tokens", th: "token", zh: "个" },
      answer: 2000, tol: 1, calc: () => 2000,
      working: {
        en: "Reuse stops at the first difference. The 8,000 tokens after the date are the same text, but their keys and values were worked out from the old date.",
        th: "ใช้ซ้ำได้ถึงจุดแรกที่ต่างกันเท่านั้น อีก 8,000 token หลังวันที่เป็นข้อความเดิมก็จริง แต่ key กับ value คำนวณมาจากวันที่เก่า",
        zh: "复用到第一处不同为止。日期后面的 8,000 个 token 文字虽然没变，但它们的 key 和 value 是根据旧日期算的。",
      },
      slips: [
        { near: 8000, say: { en: "Those come after the date, so they depend on it.", th: "ส่วนนั้นอยู่หลังวันที่ จึงขึ้นกับวันที่ด้วย", zh: "那些在日期之后，依赖于它。" } },
        { near: 10000, tol: 5, say: { en: "The date is in the way. Everything after it has to be worked out again.", th: "มีวันที่คั่นอยู่ ทุกอย่างหลังจากนั้นต้องคำนวณใหม่", zh: "日期挡在中间，后面的都要重算。" } },
      ],
    },
    {
      q: {
        en: "You send the same prompt twice. Writing costs 1.25× and reading 0.1×. What do you pay, as a share of sending it twice without a cache?",
        th: "ส่งพรอมต์เดิมสองครั้ง เขียนแคชราคา 1.25× อ่าน 0.1× จ่ายเป็นกี่เปอร์เซ็นต์ของการส่งสองครั้งแบบไม่มีแคช",
        zh: "同一个提示发两次，写入 1.25×，读取 0.1×。费用是不用缓存发两次的百分之多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 67.5, tol: 0.5, calc: () => (1.25 + 0.1) / 2 * 100,
      working: {
        en: "1.25 + 0.1 = 1.35, against 2 without a cache: 67.5%. So one reuse is enough to come out ahead.",
        th: "1.25 + 0.1 = 1.35 เทียบกับ 2 ถ้าไม่มีแคช ได้ 67.5% แค่ใช้ซ้ำครั้งเดียวก็คุ้มแล้ว",
        zh: "1.25 + 0.1 = 1.35，不用缓存是 2，占 67.5%。只要复用一次就赚了。",
      },
      slips: [
        { near: 135, say: { en: "That compares two requests with the price of one.", th: "นั่นคือเอาสองคำขอไปเทียบกับราคาคำขอเดียว", zh: "那是拿两次请求和一次的价格比。" } },
        { near: 10, say: { en: "Only the second request reads. The first one had to write.", th: "มีแค่คำขอที่สองที่ได้อ่าน คำขอแรกต้องเขียนก่อน", zh: "只有第二次是读取，第一次要写入。" } },
      ],
    },
    {
      q: {
        en: "The cache lives 5 minutes and requests with the same prompt come every 10. Writing costs 1.25×. What does the cache do to your bill?",
        th: "แคชอยู่ได้ 5 นาที แต่คำขอที่ใช้พรอมต์เดิมมาทุก 10 นาที เขียนแคชราคา 1.25× แคชทำให้ค่าใช้จ่ายเป็นยังไง",
        zh: "缓存保存 5 分钟，用同一提示的请求每 10 分钟来一次，写入价格 1.25×。缓存会怎样影响账单？",
      },
      options: [
        {
          text: { en: "Cuts it by about 90%", th: "ลดลงราว 90%", zh: "降低约 90%" },
          why: { en: "That needs reads. Every copy here is gone before the next request arrives.", th: "ต้องมีการอ่านถึงจะลดได้ แต่กว่าคำขอถัดไปจะมา แคชก็หายไปแล้วทุกครั้ง", zh: "那要有读取才行。这里每份缓存都在下一次请求前过期了。" },
        },
        {
          text: { en: "Nothing, it just isn't used", th: "ไม่มีผล แค่ไม่ได้ใช้", zh: "没影响，只是没用上" },
          why: { en: "You still pay to write it each time, and writing costs more than normal input.", th: "ยังต้องจ่ายค่าเขียนทุกครั้ง ซึ่งแพงกว่า input ปกติ", zh: "每次仍要付写入费，而写入比普通输入贵。" },
        },
        {
          text: { en: "Raises it by about 25% on that part", th: "ส่วนนั้นแพงขึ้นราว 25%", zh: "那部分贵约 25%" },
          why: { en: "Each request writes at 1.25× and nobody ever reads. A longer lifetime, or no cache, would be cheaper.", th: "ทุกคำขอเขียนที่ 1.25× แต่ไม่มีใครได้อ่าน ใช้อายุแคชที่ยาวขึ้นหรือไม่ใช้แคชเลยจะถูกกว่า", zh: "每次都按 1.25× 写入，却没人读。换更长的保存时间，或干脆不用缓存，都更便宜。" },
          ok: true,
        },
      ],
    },
    {
      q: {
        en: "150,000 of your prompt's tokens come from the cache. The model's window is 200,000. How much room is left?",
        th: "พรอมต์ของคุณมี 150,000 token ที่อ่านจากแคช และโมเดลรับได้ 200,000 ยังเหลือที่เท่าไหร่",
        zh: "你的提示里有 150,000 个 token 来自缓存，模型的上下文窗口是 200,000。还剩多少空间？",
      },
      options: [
        {
          text: { en: "200,000, cached tokens don't count", th: "200,000 เพราะ token จากแคชไม่นับ", zh: "200,000，缓存的 token 不算" },
          why: { en: "They cost less, but the model still looks back at every one of them.", th: "ราคาถูกลงก็จริง แต่โมเดลยังต้องมองย้อนไปที่ทุกตัว", zh: "它们便宜，但模型仍要回看每一个。" },
        },
        {
          text: { en: "50,000", th: "50,000", zh: "50,000" },
          why: { en: "The cache saves working them out again. They still take up their place in the window.", th: "แคชช่วยให้ไม่ต้องคำนวณซ้ำ แต่ยังกินที่ในหน้าต่างเท่าเดิม", zh: "缓存省的是重复计算，它们在窗口里照样占位置。" },
          ok: true,
        },
        {
          text: { en: "185,000, they count for a tenth", th: "185,000 เพราะนับแค่หนึ่งในสิบ", zh: "185,000，只按十分之一算" },
          why: { en: "A tenth is the price in this lesson, not the space.", th: "หนึ่งในสิบคือราคาในบทนี้ ไม่ใช่พื้นที่", zh: "十分之一是本课里的价格，不是占用的空间。" },
        },
      ],
    },
    {
      q: {
        en: "Many people ask about the same long manual, and you want to greet each by name. Where does the name go?",
        th: "คนจำนวนมากถามเรื่องคู่มือยาวเล่มเดียวกัน และคุณอยากทักด้วยชื่อ ควรใส่ชื่อไว้ตรงไหน",
        zh: "很多人问同一本长手册，你想称呼每个人的名字。名字应该放在哪里？",
      },
      options: [
        {
          text: { en: "In the first line of the instructions, so the model sees it first", th: "บรรทัดแรกของคำสั่ง โมเดลจะได้เห็นก่อน", zh: "放在指令第一行，让模型先看到" },
          why: { en: "Then the prompts differ from the first line on, and each person needs a separate copy of the manual.", th: "แบบนั้นพรอมต์จะต่างกันตั้งแต่บรรทัดแรก แต่ละคนต้องมีแคชคู่มือของตัวเอง", zh: "这样提示从第一行就不同，每个人都要单独缓存一份手册。" },
        },
        {
          text: { en: "After the manual, next to the question", th: "หลังคู่มือ ใกล้กับคำถาม", zh: "放在手册之后，挨着问题" },
          why: { en: "Everything before it is the same for everybody, so one cached copy of the manual serves them all.", th: "ทุกอย่างก่อนหน้านั้นเหมือนกันทุกคน แคชคู่มือชุดเดียวจึงใช้ได้กับทุกคน", zh: "前面的内容对所有人都一样，一份缓存的手册就够大家用。" },
          ok: true,
        },
        {
          text: { en: "Between the instructions and the manual", th: "ระหว่างคำสั่งกับคู่มือ", zh: "放在指令和手册之间" },
          why: { en: "The instructions would be reused, but the manual comes after the name. That is the long part.", th: "คำสั่งใช้ซ้ำได้ แต่คู่มืออยู่หลังชื่อ และนั่นคือส่วนที่ยาว", zh: "指令能复用，但手册排在名字后面，而那才是长的部分。" },
        },
      ],
    },
    {
      q: {
        en: "Keeping the cache for an hour doubles the writing price: 2×. Reading costs 0.1×. How many requests in that hour does it take to be cheaper than no cache?",
        th: "เก็บแคชหนึ่งชั่วโมงราคาเขียนเป็น 2× ส่วนอ่าน 0.1× ต้องมีกี่คำขอในชั่วโมงนั้นถึงจะถูกกว่าไม่ใช้แคช",
        zh: "缓存保留一小时，写入价格变成 2×，读取 0.1×。一小时内至少要几次请求才比不用缓存便宜？",
      },
      unit: { en: "requests", th: "คำขอ", zh: "次" },
      answer: 3, tol: 0, calc: () => [1, 2, 3, 4, 5].find((n) => 2 + 0.1 * (n - 1) < n),
      working: {
        en: "Two requests cost 2 + 0.1 = 2.1, still more than 2. Three cost 2.2 against 3.",
        th: "สองคำขอจ่าย 2 + 0.1 = 2.1 ยังแพงกว่า 2 แต่สามคำขอจ่าย 2.2 เทียบกับ 3",
        zh: "两次要 2 + 0.1 = 2.1，还比 2 贵；三次是 2.2，而不用缓存是 3。",
      },
      slips: [
        { near: 2, say: { en: "So close: 2.1 against 2. One more request tips it.", th: "ใกล้มาก 2.1 เทียบกับ 2 อีกคำขอเดียวก็คุ้ม", zh: "差一点：2.1 对 2，再多一次就划算了。" } },
        { near: 20, say: { en: "The write isn't paid back in tenths. Each reuse saves you 0.9 of a full prompt.", th: "ไม่ได้ค่อย ๆ คืนทุนทีละหนึ่งในสิบ การใช้ซ้ำแต่ละครั้งประหยัด 0.9 ของพรอมต์", zh: "不是一次只回本十分之一；每次复用省下 0.9 份提示。" } },
      ],
    },
    {
      q: {
        en: "In a chat of 30 messages, the user edits message 12 and sends it again. What can come from the cache?",
        th: "แชตมี 30 ข้อความ ผู้ใช้กลับไปแก้ข้อความที่ 12 แล้วส่งใหม่ ส่วนไหนอ่านจากแคชได้",
        zh: "一段 30 条消息的对话，用户改了第 12 条再发送。哪些能从缓存读取？",
      },
      options: [
        {
          text: { en: "The instructions and messages 1 to 11", th: "คำสั่งและข้อความที่ 1 ถึง 11", zh: "指令和第 1 到 11 条消息" },
          why: { en: "Everything up to the edit is unchanged, so it can be read back as long as it hasn't expired.", th: "ทุกอย่างก่อนจุดที่แก้เหมือนเดิม จึงอ่านกลับได้ตราบใดที่แคชยังไม่หมดอายุ", zh: "改动之前的内容都没变，只要没过期就能读回来。" },
          ok: true,
        },
        {
          text: { en: "Everything except message 12", th: "ทุกอย่างยกเว้นข้อความที่ 12", zh: "除第 12 条以外的全部" },
          why: { en: "What follows message 12 was worked out with the old text in view.", th: "สิ่งที่อยู่หลังข้อความที่ 12 คำนวณมาโดยเห็นข้อความเก่า", zh: "第 12 条之后的内容，是看着旧文字算出来的。" },
        },
        {
          text: { en: "Nothing, the chat is a new one now", th: "ไม่ได้เลย เพราะกลายเป็นแชตใหม่", zh: "什么都不能，已经是新对话了" },
          why: { en: "The start is still letter for letter the same, and that is what the cache compares.", th: "ช่วงต้นยังเหมือนเดิมทุกตัวอักษร ซึ่งเป็นสิ่งที่แคชเอาไปเทียบ", zh: "开头仍然一字不差，缓存比较的正是这个。" },
        },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
