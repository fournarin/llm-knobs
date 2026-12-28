// Lesson 12 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.attention = [
    {
      q: {
        en: "A query is (2, 1) and a key is (3, 0.5). What is their score before any scaling?",
        th: "query คือ (2, 1) และ key คือ (3, 0.5) คะแนนก่อนปรับขนาดเป็นเท่าไหร่",
        zh: "query 是 (2, 1)，key 是 (3, 0.5)。缩放之前的分数是多少？",
      },
      unit: { en: "points", th: "คะแนน", zh: "分" },
      answer: 6.5, tol: 0.01, calc: () => 2 * 3 + 1 * 0.5,
      working: {
        en: "Multiply place by place and add: 2 × 3 + 1 × 0.5 = 6.5.",
        th: "คูณทีละตำแหน่งแล้วบวกกัน 2 × 3 + 1 × 0.5 = 6.5",
        zh: "对应位置相乘再相加：2 × 3 + 1 × 0.5 = 6.5。",
      },
      slips: [
        { near: 6, say: { en: "Add the second pair as well: 1 × 0.5.", th: "อย่าลืมคู่ที่สอง 1 × 0.5", zh: "别忘了第二对：1 × 0.5。" } },
        { near: 10.5, say: { en: "Multiply first number with first and second with second only.", th: "คูณเฉพาะตัวแรกกับตัวแรก ตัวที่สองกับตัวที่สอง", zh: "只有第一个乘第一个、第二个乘第二个。" } },
      ],
    },
    {
      q: {
        en: "A word may look at itself and 4 earlier words, and all five scores are the same. What share does each get?",
        th: "คำหนึ่งมองตัวเองกับอีก 4 คำก่อนหน้าได้ และคะแนนทั้งห้าเท่ากันหมด แต่ละคำได้สัดส่วนเท่าไหร่",
        zh: "一个词可以看自己和前面 4 个词，五个分数都相同。每个词分到多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 20, tol: 0.2, calc: () => 100 / 5,
      working: {
        en: "Equal scores give equal shares, and they have to add to 100%: 100 / 5 = 20%.",
        th: "คะแนนเท่ากันก็ได้สัดส่วนเท่ากัน และต้องรวมกันได้ 100% 100 / 5 = 20%",
        zh: "分数相同，份额就相同，总和要是 100%：100 / 5 = 20%。",
      },
      slips: [
        { near: 25, say: { en: "The word can look at itself too, so there are five.", th: "มันมองตัวเองได้ด้วย จึงมีห้าคำ", zh: "它也能看自己，所以是五个。" } },
      ],
    },
    {
      q: {
        en: "A prompt has 10 tokens. With the usual mask, how many tokens can the 7th one look at, itself included?",
        th: "พรอมต์มี 10 token ถ้าใช้ mask ตามปกติ token ตัวที่ 7 มองได้กี่ตัวรวมตัวมันเอง",
        zh: "提示有 10 个 token。在通常的遮罩下，第 7 个能看到几个（包括自己）？",
      },
      unit: { en: "tokens", th: "token", zh: "个" },
      answer: 7, tol: 0, calc: () => 7,
      working: {
        en: "Itself and the 6 before it. The three after it are hidden.",
        th: "ตัวมันเองกับอีก 6 ตัวก่อนหน้า ส่วนสามตัวข้างหลังถูกซ่อน",
        zh: "它自己和前面 6 个。后面三个被遮住。",
      },
      slips: [
        { near: 10, say: { en: "The mask hides the ones that come later.", th: "mask ซ่อนตัวที่อยู่ข้างหลัง", zh: "遮罩挡住了后面的。" } },
        { near: 6, say: { en: "It can look at itself as well.", th: "มันมองตัวเองได้ด้วย", zh: "它也能看自己。" } },
      ],
    },
    {
      q: {
        en: "Queries and keys have 64 numbers. By how much does the formula divide each score?",
        th: "query กับ key ยาว 64 ตัวเลข สูตรหารคะแนนแต่ละตัวด้วยเท่าไหร่",
        zh: "query 和 key 各有 64 个数。公式把每个分数除以多少？",
      },
      unit: { en: "(divide by)", th: "(ตัวหาร)", zh: "（除数）" },
      answer: 8, tol: 0.01, calc: () => Math.sqrt(64),
      working: {
        en: "√64 = 8. Random scores grow with the square root of the length, so this brings them back to the same size.",
        th: "√64 = 8 คะแนนจากเวกเตอร์สุ่มโตตามรากที่สองของความยาว การหารแบบนี้จึงทำให้กลับมาขนาดเท่าเดิม",
        zh: "√64 = 8。随机分数随长度的平方根增大，这样一除就回到同样大小。",
      },
      slips: [
        { near: 64, say: { en: "That would shrink long vectors too much. The scores grow with √64, not with 64.", th: "แบบนั้นลดมากไป เพราะคะแนนโตตาม √64 ไม่ใช่ 64", zh: "那样缩得太多。分数随 √64 增长，不是随 64。" } },
      ],
    },
    {
      q: {
        en: "Why does each word have a key and a value, instead of one vector for both?",
        th: "ทำไมแต่ละคำต้องมีทั้ง key และ value แทนที่จะใช้เวกเตอร์เดียวทำทั้งสองอย่าง",
        zh: "为什么每个词要有 key 和 value 两个向量，而不是共用一个？",
      },
      options: [
        {
          text: { en: "How a word is found and what it hands over are different things", th: "การถูกหาเจอกับสิ่งที่ส่งให้เป็นคนละเรื่อง", zh: "怎样被找到，和交出什么，是两回事" },
          why: { en: "A name can be found because it is a person, and hand over that it is female and lives in Paris. Two vectors let the model learn both.", th: "ชื่อคนอาจถูกหาเจอเพราะเป็นคน แต่ส่งข้อมูลว่าอยู่ปารีสให้ สองเวกเตอร์ทำให้โมเดลเรียนทั้งสองเรื่องแยกกันได้", zh: "一个名字可能因为“是人”被找到，而交出的信息是“住在巴黎”。两个向量让模型能分别学会。" },
          ok: true,
        },
        {
          text: { en: "To keep a backup in case one is lost", th: "เก็บสำรองเผื่ออันหนึ่งหาย", zh: "留一份备份以防丢失" },
          why: { en: "Nothing gets lost, and the two hold different numbers.", th: "ไม่มีอะไรหาย และสองเวกเตอร์นี้เก็บตัวเลขคนละชุด", zh: "什么都不会丢，两者存的数也不同。" },
        },
        {
          text: { en: "The key is for training and the value for writing", th: "key ใช้ตอนเทรน value ใช้ตอนเขียน", zh: "key 用于训练，value 用于生成" },
          why: { en: "Both are used every time, which is why the KV cache keeps both.", th: "ใช้ทั้งคู่ทุกครั้ง KV cache จึงต้องเก็บทั้งสอง", zh: "两者每次都用，所以 KV 缓存两个都存。" },
        },
      ],
    },
    {
      q: {
        en: "You double the length of a prompt. What happens to the number of query and key comparisons while reading it?",
        th: "คุณเพิ่มความยาวพรอมต์เป็นสองเท่า จำนวนการเทียบ query กับ key ตอนอ่านจะเป็นยังไง",
        zh: "把提示加长一倍，读取时 query 与 key 的比较次数会怎样？",
      },
      options: [
        {
          text: { en: "It doubles", th: "เพิ่มสองเท่า", zh: "翻倍" },
          why: { en: "There are twice as many words looking, and each has about twice as much to look at.", th: "มีคำที่มองเพิ่มสองเท่า และแต่ละคำก็มีของให้มองเพิ่มราวสองเท่าด้วย", zh: "看的词多了一倍，每个词要看的也多了约一倍。" },
        },
        {
          text: { en: "It becomes about four times as many", th: "กลายเป็นราวสี่เท่า", zh: "变成约四倍" },
          why: { en: "Twice the words, each looking back at twice as many: 2 × 2.", th: "คำเพิ่มสองเท่า แต่ละคำมองย้อนเพิ่มสองเท่า 2 × 2", zh: "词多一倍，每个回看的也多一倍：2 × 2。" },
          ok: true,
        },
        {
          text: { en: "It stays the same, thanks to the cache", th: "เท่าเดิม เพราะมี cache", zh: "有缓存，所以不变" },
          why: { en: "The cache saves repeating them later. The first reading has to do them all.", th: "cache ช่วยให้ไม่ต้องทำซ้ำทีหลัง แต่การอ่านครั้งแรกต้องทำครบ", zh: "缓存省的是之后的重复，第一次读必须全部算一遍。" },
        },
      ],
    },
    {
      q: {
        en: "Someone forgets the mask when training a model to predict the next word. What do they notice?",
        th: "มีคนลืมใส่ mask ตอนเทรนโมเดลให้ทายคำถัดไป เขาจะสังเกตเห็นอะไร",
        zh: "有人训练模型预测下一个词时忘了加遮罩，会看到什么？",
      },
      options: [
        {
          text: { en: "Training fails right away", th: "เทรนไม่สำเร็จทันที", zh: "训练立刻失败" },
          why: { en: "The opposite: it looks wonderful.", th: "ตรงข้ามเลย มันดูดีเหลือเชื่อ", zh: "恰恰相反，看起来好极了。" },
        },
        {
          text: { en: "Almost perfect scores in training, and nonsense when it writes", th: "คะแนนตอนเทรนแทบเต็ม แต่พอให้เขียนจริงกลับไม่รู้เรื่อง", zh: "训练分数近乎完美，真正写作时却语无伦次" },
          why: { en: "It learned to copy the next word from the input. When writing, the next word isn't there.", th: "มันเรียนแค่ลอกคำถัดไปจากข้อความที่เห็น แต่ตอนเขียนจริงคำถัดไปยังไม่มี", zh: "它学会了直接抄输入里的下一个词，而写作时下一个词还不存在。" },
          ok: true,
        },
        {
          text: { en: "The model gets slower but better", th: "โมเดลช้าลงแต่เก่งขึ้น", zh: "模型变慢但更好" },
          why: { en: "Models that read both ways exist and are good at understanding text, but they can't write it word by word.", th: "โมเดลที่มองได้สองทางมีอยู่จริงและเข้าใจข้อความเก่ง แต่เขียนทีละคำไม่ได้", zh: "双向阅读的模型确实存在，也擅长理解文本，但不能逐词写作。" },
        },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
