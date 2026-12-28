// Lesson 08 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.retrieval = [
    {
      q: {
        en: "A chunk comes 1st in the word search and 3rd in the meaning search. With reciprocal rank fusion, each list gives 1 / (60 + place). What is its total? (Four decimals are enough.)",
        th: "ชิ้นหนึ่งได้อันดับ 1 จากการค้นด้วยคำ และอันดับ 3 จากการค้นด้วยความหมาย ถ้าใช้ reciprocal rank fusion แต่ละรายการให้คะแนน 1 / (60 + อันดับ) รวมแล้วได้เท่าไร (ทศนิยมสี่ตำแหน่งก็พอ)",
        zh: "某一块在按词搜索中排第 1，在按意思搜索中排第 3。用倒数排名融合，每个列表贡献 1 / (60 + 名次)。总分是多少？（保留四位小数即可）",
      },
      unit: { en: "points", th: "คะแนน", zh: "分" },
      answer: 0.0323, tol: 0.0002,
      working: {
        en: "1/61 + 1/63 = 0.0164 + 0.0159 = 0.0323. A chunk that is 1st in one list and missing from the other gets only 0.0164.",
        th: "1/61 + 1/63 = 0.0164 + 0.0159 = 0.0323 ส่วนชิ้นที่ได้อันดับ 1 ในรายการเดียวและไม่ติดอีกรายการจะได้แค่ 0.0164",
        zh: "1/61 + 1/63 = 0.0164 + 0.0159 = 0.0323。只在一个列表里排第 1、另一个列表里没有的块只得 0.0164。",
      },
      slips: [
        { near: 0.0164, tol: 0.0001, say: { en: "That is the first list alone. Add what the second one gives.", th: "นั่นแค่รายการแรก ยังต้องบวกคะแนนจากรายการที่สอง", zh: "这只是第一个列表，还要加上第二个列表的分。" } },
        { near: 0.0328, tol: 0.0001, say: { en: "Places start at 1, not 0, so first place gives 1/61.", th: "อันดับเริ่มที่ 1 ไม่ใช่ 0 อันดับหนึ่งจึงได้ 1/61", zh: "名次从 1 开始，不是 0，所以第一名是 1/61。" } },
        { near: 0.0156, tol: 0.0001, say: { en: "That adds the places first. Work out one fraction per list, then add.", th: "นั่นคือเอาอันดับมาบวกกันก่อน ให้คิดเศษส่วนของแต่ละรายการแล้วค่อยบวก", zh: "你先把名次加起来了。每个列表各算一个分数，再相加。" } },
      ],
    },
    {
      q: {
        en: "In your tests, the passage with the answer reaches the prompt for 60 of 100 questions. You switch to a much better model and leave the search alone. What should you expect?",
        th: "จากการทดสอบ 100 คำถาม มี 60 คำถามที่ข้อความคำตอบเข้าไปอยู่ในพรอมต์ ถ้าเปลี่ยนไปใช้โมเดลที่เก่งกว่ามากโดยไม่แตะการค้นเลย ควรคาดหวังอะไร",
        zh: "测试的 100 个问题里，有 60 个问题的答案段落进了提示。你换了一个强得多的模型，搜索不变。该期待什么？",
      },
      options: [
        {
          text: { en: "Close to 100 right, since it reasons better", th: "ถูกเกือบ 100 ข้อ เพราะให้เหตุผลเก่งกว่า", zh: "接近 100 题答对，因为它推理更强" },
          why: { en: "It can't reason about a passage it never got. For the other 40 it can only guess or say it doesn't know.", th: "มันให้เหตุผลจากข้อความที่ไม่เคยได้รับไม่ได้ อีก 40 ข้อทำได้แค่เดาหรือบอกว่าไม่รู้", zh: "没收到的内容它无从推理。另外 40 题它只能猜，或者说不知道。" },
        },
        {
          text: { en: "About 60 answers it can back up with the documents", th: "ราว 60 ข้อที่ตอบโดยมีเอกสารรองรับ", zh: "约 60 个有文档依据的回答" },
          why: { en: "The search sets the ceiling. To go past 60, fix the chunks, the wording or k first.", th: "การค้นเป็นตัวกำหนดเพดาน ถ้าอยากได้เกิน 60 ต้องแก้ที่การหั่นชิ้น คำที่ใช้ หรือค่า k ก่อน", zh: "上限由搜索决定。想超过 60，先改分块、用词或 k。" },
          ok: true,
        },
        {
          text: { en: "Fewer right, since the search was tuned for the old model", th: "ถูกน้อยลง เพราะการค้นปรับไว้สำหรับโมเดลเดิม", zh: "答对更少，因为搜索是按旧模型调的" },
          why: { en: "The search runs before the model and doesn't know which one will read the result.", th: "การค้นทำงานก่อนโมเดล และไม่รู้ว่าโมเดลไหนจะเป็นคนอ่านผล", zh: "搜索在模型之前运行，并不知道结果会给哪个模型读。" },
        },
      ],
    },
    {
      q: {
        en: "You go from 200 tokens per chunk to 2,000 and still send the best 3. What are you most likely to notice?",
        th: "คุณเปลี่ยนจากชิ้นละ 200 token เป็น 2,000 token และยังส่ง 3 ชิ้นแรกเหมือนเดิม น่าจะเจออะไรมากที่สุด",
        zh: "你把每块从 200 个 token 改成 2,000 个，仍然送出最好的 3 块。最可能注意到什么？",
      },
      options: [
        {
          text: { en: "Sharper matches, since each chunk says more", th: "ค้นแม่นขึ้น เพราะแต่ละชิ้นมีเนื้อหามากขึ้น", zh: "匹配更准，因为每块内容更多" },
          why: { en: "It says more things at once, so its direction is a blend of them and points clearly at none.", th: "มันพูดหลายเรื่องพร้อมกัน ทิศทางจึงเป็นส่วนผสมที่ไม่ได้ชี้ไปเรื่องไหนชัด ๆ", zh: "它同时讲了好几件事，方向是混合出来的，对哪件都不明确。" },
        },
        {
          text: { en: "A longer prompt and blurrier matches", th: "พรอมต์ยาวขึ้น และจับคู่ได้เบลอลง", zh: "提示变长，匹配变模糊" },
          why: { en: "You now send up to 6,000 tokens instead of 600, and one detail inside a chunk barely moves its direction.", th: "ตอนนี้ส่งได้ถึง 6,000 token แทนที่จะเป็น 600 และรายละเอียดเล็ก ๆ ในชิ้นแทบไม่มีผลกับทิศทางของมัน", zh: "现在最多要送 6,000 个 token，而不是 600 个，而且块里的一个细节几乎影响不了它的方向。" },
          ok: true,
        },
        {
          text: { en: "Nothing, since the text is the same", th: "ไม่ต่าง เพราะเป็นข้อความเดิม", zh: "没变化，因为文字是一样的" },
          why: { en: "The text is the same, but what gets compared and sent is the chunk.", th: "ข้อความเดิมก็จริง แต่สิ่งที่ถูกเทียบและถูกส่งคือชิ้น", zh: "文字是一样，但被比较、被送出的单位是块。" },
        },
      ],
    },
    {
      q: {
        en: "Five passages in your documents answer a question. The search returns 10 results and 4 of those five are among them. What is recall at 10?",
        th: "ในเอกสารมี 5 ส่วนที่ตอบคำถามนี้ได้ ระบบค้นคืนมา 10 ผลลัพธ์ และมี 4 ใน 5 ส่วนนั้นอยู่ด้วย recall at 10 เป็นเท่าไหร่",
        zh: "文档里有 5 段能回答某个问题。搜索返回 10 条结果，其中包含这 5 段里的 4 段。recall at 10 是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 80, tol: 0.5, calc: () => 4 / 5 * 100,
      working: {
        en: "It asks how much of what you needed was found: 4 of 5, or 80%.",
        th: "ถามว่าสิ่งที่ต้องการถูกพบกี่ส่วน 4 จาก 5 คือ 80%",
        zh: "它问的是需要的内容找到了多少：5 段中的 4 段，80%。",
      },
      slips: [
        { near: 40, say: { en: "4 of 10 is precision: how much of what came back was useful.", th: "4 จาก 10 คือ precision หรือสัดส่วนของผลลัพธ์ที่มีประโยชน์", zh: "10 条中的 4 条是精确率：返回的结果里有多少有用。" } },
      ],
    },
    {
      q: {
        en: "Customers paste part numbers like KX-4471-B, and the search by meaning keeps returning KX-4417-B. What do you do first?",
        th: "ลูกค้าวางรหัสชิ้นส่วนอย่าง KX-4471-B แต่การค้นด้วยความหมายคืน KX-4417-B มาตลอด คุณจะทำอะไรก่อน",
        zh: "客户会粘贴 KX-4471-B 这样的零件号，但按含义搜索总是返回 KX-4417-B。你先做什么？",
      },
      options: [
        {
          text: { en: "Send more chunks to the model", th: "ส่งชิ้นให้โมเดลมากขึ้น", zh: "给模型发送更多块" },
          why: { en: "The right page may slip in, along with more wrong part numbers for the model to mix up.", th: "หน้าที่ถูกอาจติดมาด้วย แต่ก็พ่วงรหัสผิดมาให้โมเดลสับสนมากขึ้น", zh: "正确的那页也许会混进来，但错误的零件号也更多，更容易弄混。" },
        },
        {
          text: { en: "Add word search next to it", th: "เพิ่มการค้นด้วยคำควบคู่กัน", zh: "在旁边加上关键词搜索" },
          why: { en: "To a meaning search the two codes look nearly alike. A word search only matches the exact one.", th: "สำหรับการค้นด้วยความหมาย สองรหัสนี้แทบเหมือนกัน แต่การค้นด้วยคำจะตรงแค่ตัวที่พิมพ์มา", zh: "在按含义的搜索看来，两个编号几乎一样；关键词搜索只匹配一模一样的。" },
          ok: true,
        },
        {
          text: { en: "Make the chunks bigger", th: "ทำชิ้นให้ใหญ่ขึ้น", zh: "把块切大" },
          why: { en: "A bigger chunk hides the code among even more other text.", th: "ชิ้นใหญ่ขึ้นยิ่งทำให้รหัสจมหายไปในข้อความอื่น", zh: "块越大，编号越容易淹没在其他文字里。" },
        },
      ],
    },
    {
      q: {
        en: "A chunk reads “1. Hold the button. 2. Wait for the light.” It never comes up for “how do I reset the speaker?”. What is the best fix?",
        th: "ชิ้นหนึ่งเขียนว่า “1. กดปุ่มค้าง 2. รอไฟติด” แต่พอถามว่า “รีเซ็ตลำโพงยังไง” กลับไม่เคยเจอชิ้นนี้ แก้ยังไงดีที่สุด",
        zh: "有一块写着“1. 按住按钮。2. 等灯亮。”，可问“音箱怎么重置？”时从来搜不到它。最好的办法是什么？",
      },
      options: [
        {
          text: { en: "Store the heading with the chunk", th: "เก็บหัวข้อไว้กับชิ้นนั้น", zh: "把标题和这一块存在一起" },
          why: { en: "“Resetting the speaker” was in the heading that got cut off. With it, both kinds of search have something to match.", th: "คำว่า “รีเซ็ตลำโพง” อยู่ในหัวข้อที่ถูกตัดออกไป พอใส่กลับ การค้นทั้งสองแบบก็มีอะไรให้จับคู่", zh: "“重置音箱”写在被切掉的标题里。加回去后，两种搜索都有东西可匹配。" },
          ok: true,
        },
        {
          text: { en: "Ask customers to describe the button", th: "ขอให้ลูกค้าอธิบายปุ่ม", zh: "让客户描述那个按钮" },
          why: { en: "They are asking because they don't know the steps. The documents have to meet them halfway.", th: "ลูกค้าถามเพราะไม่รู้ขั้นตอน เอกสารต่างหากที่ต้องปรับให้หาเจอ", zh: "他们正是因为不知道步骤才问，该调整的是文档。" },
        },
        {
          text: { en: "Raise the model's temperature", th: "เพิ่ม temperature ของโมเดล", zh: "调高模型的 temperature" },
          why: { en: "The model never sees this chunk. Nothing about the model can fix that.", th: "โมเดลไม่เคยเห็นชิ้นนี้เลย ปรับที่โมเดลจึงแก้ไม่ได้", zh: "模型根本没看到这一块，改模型没用。" },
        },
      ],
    },
    {
      q: {
        en: "You send the best 5 chunks of 400 tokens each, instructions of 150 and a question of 50. How many input tokens per question?",
        th: "ส่ง 5 ชิ้นที่ดีที่สุด ชิ้นละ 400 token คำสั่ง 150 และคำถาม 50 แต่ละคำถามใช้ input กี่ token",
        zh: "发送最好的 5 块，每块 400 个 token，加上 150 的指令和 50 的问题。每个问题要多少输入 token？",
      },
      unit: { en: "tokens", th: "token", zh: "个" },
      answer: 2200, tol: 5, calc: () => 5 * 400 + 150 + 50,
      working: {
        en: "5 × 400 = 2,000 for the chunks, plus 150 + 50, makes 2,200. The chunks are almost all of it, so k is the knob that sets the cost.",
        th: "ชิ้นเอกสาร 5 × 400 = 2,000 บวก 150 + 50 ได้ 2,200 เกือบทั้งหมดคือชิ้นเอกสาร k จึงเป็นตัวกำหนดราคา",
        zh: "块是 5 × 400 = 2,000，加上 150 + 50，共 2,200。几乎全是块，所以 k 决定了成本。",
      },
      slips: [
        { near: 2000, say: { en: "Add the instructions and the question.", th: "อย่าลืมบวกคำสั่งกับคำถาม", zh: "再加上指令和问题。" } },
        { near: 600, say: { en: "That counts one chunk. Five are sent.", th: "นี่นับชิ้นเดียว แต่ส่งห้าชิ้น", zh: "这只算了一块，实际发送五块。" } },
      ],
    },
    {
      q: {
        en: "The bot sometimes quotes last year's refund policy. Both versions are in the index and look alike. What fixes it?",
        th: "บอตบางครั้งตอบนโยบายคืนเงินของปีที่แล้ว ทั้งสองเวอร์ชันอยู่ในระบบค้นและหน้าตาคล้ายกัน จะแก้ยังไง",
        zh: "机器人有时会引用去年的退款政策。两个版本都在索引里，而且很像。怎么解决？",
      },
      options: [
        {
          text: { en: "Tell the model to use the newest policy", th: "สั่งโมเดลให้ใช้นโยบายล่าสุด", zh: "告诉模型用最新的政策" },
          why: { en: "It helps only if both versions reach the prompt with their dates. Often just the old one does.", th: "ช่วยได้เฉพาะตอนที่ทั้งสองเวอร์ชันเข้ามาในพรอมต์พร้อมวันที่ แต่บ่อยครั้งมีแค่ของเก่า", zh: "只有两个版本都带着日期进入提示时才有用，而往往只有旧的那个。" },
        },
        {
          text: { en: "Take the old version out of the search, or filter by date", th: "เอาเวอร์ชันเก่าออกจากระบบค้น หรือกรองด้วยวันที่", zh: "把旧版本移出搜索，或按日期过滤" },
          why: { en: "Neither kind of search knows which text is in force. That has to be recorded with the page.", th: "การค้นทั้งสองแบบไม่รู้ว่าอันไหนยังใช้อยู่ ต้องบันทึกไว้กับหน้านั้น", zh: "两种搜索都不知道哪份还有效，这要和页面一起记录下来。" },
          ok: true,
        },
        {
          text: { en: "Switch from word search to meaning search", th: "เปลี่ยนจากค้นด้วยคำเป็นค้นด้วยความหมาย", zh: "从关键词搜索换成按含义搜索" },
          why: { en: "The two versions mean nearly the same, so they score nearly the same.", th: "สองเวอร์ชันความหมายแทบเหมือนกัน คะแนนจึงแทบเท่ากัน", zh: "两个版本意思几乎一样，分数也几乎一样。" },
        },
      ],
    },
    {
      q: {
        en: "Someone searches “the warranty for the headphones” in a headphone shop's help pages. Which word moves the BM25 score most?",
        th: "มีคนค้นว่า “ประกันของหูฟัง” ในหน้าช่วยเหลือของร้านขายหูฟัง คำไหนมีผลกับคะแนน BM25 มากที่สุด",
        zh: "有人在耳机店的帮助页里搜“耳机的保修”。哪个词对 BM25 分数影响最大？",
      },
      options: [
        {
          text: { en: "headphones, because it is the product", th: "หูฟัง เพราะเป็นตัวสินค้า", zh: "耳机，因为它是商品" },
          why: { en: "In this shop nearly every page says headphones, so it tells the pages apart very little.", th: "ในร้านนี้แทบทุกหน้ามีคำว่าหูฟัง จึงแทบไม่ช่วยแยกหน้า", zh: "这家店几乎每页都有“耳机”，所以它几乎分不出页面。" },
        },
        {
          text: { en: "The small words, because they appear most often", th: "คำเล็ก ๆ อย่าง “ของ” เพราะเจอบ่อยที่สุด", zh: "“的”这样的小词，因为出现最多" },
          why: { en: "A word found everywhere is worth close to nothing. That is the idea behind the score.", th: "คำที่มีอยู่ทุกที่แทบไม่มีค่า นี่คือหลักของคะแนนนี้", zh: "到处都有的词几乎不值分，这正是这种打分的思路。" },
        },
        {
          text: { en: "warranty, because few pages have it", th: "ประกัน เพราะมีแค่ไม่กี่หน้าที่พูดถึง", zh: "保修，因为只有少数页面提到" },
          why: { en: "The fewer pages use a word, the more it counts when it matches.", th: "ยิ่งมีน้อยหน้าที่ใช้คำนั้น เวลาตรงกันก็ยิ่งได้คะแนนมาก", zh: "用到某个词的页面越少，匹配上时得分就越高。" },
          ok: true,
        },
      ],
    },
    {
      q: {
        en: "A page of 1,000 tokens is cut into chunks of 250. Each new chunk repeats the last 50 tokens of the one before. How many chunks?",
        th: "หน้าหนึ่งยาว 1,000 token หั่นเป็นชิ้นละ 250 โดยแต่ละชิ้นเริ่มซ้ำ 50 token ท้ายของชิ้นก่อน ได้กี่ชิ้น",
        zh: "一页 1,000 个 token，切成每块 250 个，每块开头重复上一块最后的 50 个。一共几块？",
      },
      unit: { en: "chunks", th: "ชิ้น", zh: "块" },
      answer: 5, tol: 0, calc: () => Math.ceil((1000 - 250) / (250 - 50)) + 1,
      working: {
        en: "Each chunk moves forward by 250 − 50 = 200. They start at 0, 200, 400, 600 and 800, so 5.",
        th: "แต่ละชิ้นขยับไป 250 − 50 = 200 เริ่มที่ 0, 200, 400, 600 และ 800 จึงได้ 5 ชิ้น",
        zh: "每块前进 250 − 50 = 200，起点是 0、200、400、600 和 800，所以 5 块。",
      },
      slips: [
        { near: 4, say: { en: "That is without the overlap. Repeating 50 tokens means each chunk covers only 200 new ones.", th: "นั่นคือตอนไม่ซ้อนกัน พอซ้ำ 50 token แต่ละชิ้นจะได้ของใหม่แค่ 200", zh: "那是没有重叠的情况。重复 50 个之后，每块只多出 200 个新的。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
