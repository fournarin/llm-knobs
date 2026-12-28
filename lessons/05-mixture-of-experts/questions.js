// Lesson 05 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.moe = [
    {
      q: {
        en: "A model has 8 experts per layer and each token uses 2. Compared with running all 8 for every token, what gets smaller?",
        th: "โมเดลมี expert 8 ตัวต่อ layer แต่ละ token ใช้ 2 ตัว ถ้าเทียบกับให้ทุก token ใช้ครบทั้ง 8 ตัว อะไรที่ลดลง",
        zh: "一个模型每层有 8 个专家，每个 token 用 2 个。和每个 token 都跑全部 8 个相比，什么变少了？",
      },
      options: [
        {
          text: { en: "The memory the model needs", th: "memory ที่โมเดลใช้", zh: "模型需要的显存" },
          why: { en: "All 8 have to stay loaded, because the next token may be sent to any of them.", th: "ต้องโหลดไว้ครบทั้ง 8 ตัว เพราะ token ถัดไปอาจถูกส่งไปหาตัวไหนก็ได้", zh: "8 个都得一直放在显存里，因为下一个 token 可能去任何一个。" },
        },
        {
          text: { en: "The compute for each token", th: "งานคำนวณต่อหนึ่ง token", zh: "每个 token 的计算量" },
          why: { en: "Each token runs through 2 experts instead of 8. The other 6 sit in memory and do nothing for it.", th: "แต่ละ token ผ่าน expert แค่ 2 ตัวแทนที่จะเป็น 8 อีก 6 ตัวอยู่ใน memory เฉย ๆ ไม่ได้ทำงานให้ token นี้", zh: "每个 token 只经过 2 个专家而不是 8 个，另外 6 个待在显存里，不为它干活。" },
          ok: true,
        },
        {
          text: { en: "The size of the download", th: "ขนาดไฟล์ที่ต้องดาวน์โหลด", zh: "下载文件的大小" },
          why: { en: "The file holds every expert, used or not.", th: "ไฟล์มี expert ทุกตัวอยู่แล้ว จะได้ใช้หรือไม่ก็ตาม", zh: "文件里包含所有专家，不管用没用到。" },
        },
      ],
    },
    {
      q: {
        en: "64 tokens go into a layer with 16 experts, each token picks 2, and the capacity factor is 1.25. How many slots does each expert get?",
        th: "token 64 ตัวเข้า layer ที่มี expert 16 ตัว แต่ละ token เลือก 2 ตัว และ capacity factor คือ 1.25 expert แต่ละตัวมีกี่ช่อง",
        zh: "64 个 token 进入一层，有 16 个专家，每个 token 选 2 个，容量系数是 1.25。每个专家有几个位置？",
      },
      unit: { en: "slots", th: "ช่อง", zh: "个" },
      answer: 10, tol: 0,
      working: {
        en: "64 × 2 = 128 choices, spread over 16 experts is 8 each. Times 1.25 gives 10.",
        th: "64 × 2 = 128 การเลือก หารให้ expert 16 ตัวได้ตัวละ 8 คูณ 1.25 ได้ 10",
        zh: "64 × 2 = 128 次选择，分给 16 个专家是每个 8 次，再乘 1.25 等于 10。",
      },
      slips: [
        { near: 8, say: { en: "That is the even share. The capacity factor adds a quarter on top.", th: "นั่นคือส่วนแบ่งที่เท่ากันพอดี capacity factor เผื่อเพิ่มให้อีกหนึ่งในสี่", zh: "这是平均份额，容量系数会在上面再多给四分之一。" } },
        { near: 5, say: { en: "Each token picks 2 experts, so there are 128 choices to seat, not 64.", th: "แต่ละ token เลือก expert 2 ตัว จึงมี 128 การเลือกที่ต้องหาที่ให้ ไม่ใช่ 64", zh: "每个 token 选 2 个专家，所以要安排 128 次选择，不是 64 次。" } },
        { near: 4, say: { en: "That is 64 / 16. Each token picks 2 experts, and the capacity factor comes on top.", th: "นั่นคือ 64 / 16 แต่ละ token เลือก 2 ตัว แล้วยังต้องคูณ capacity factor", zh: "那是 64 / 16。每个 token 选 2 个专家，还要再乘容量系数。" } },
      ],
    },
    {
      q: {
        en: "During training the router keeps sending most tokens to one expert. You raise the capacity factor until nothing is dropped. What have you fixed?",
        th: "ระหว่างเทรน router เอาแต่ส่ง token ส่วนใหญ่ไปหา expert ตัวเดียว คุณเพิ่ม capacity factor จนไม่มีอะไรถูกทิ้ง แบบนี้แก้อะไรไปแล้วบ้าง",
        zh: "训练时路由器总把大部分 token 发给同一个专家。你把容量系数调高，直到不再丢弃。这解决了什么？",
      },
      options: [
        {
          text: { en: "The drops, but the other experts still sit mostly idle", th: "แก้การทิ้ง token แต่ expert ตัวอื่นยังว่างอยู่เป็นส่วนใหญ่", zh: "解决了丢弃，但其他专家大多还闲着" },
          why: { en: "Extra room only hides the problem, and you pay for empty slots everywhere else.", th: "การเพิ่มที่แค่ซ่อนปัญหาไว้ แถมยังต้องจ่ายให้ช่องว่างของตัวอื่นด้วย", zh: "加位置只是把问题藏起来，别处的空位你也得付出代价。" },
          ok: true,
        },
        {
          text: { en: "The router, which now spreads the tokens out", th: "แก้ router ให้กระจาย token แล้ว", zh: "解决了路由器，它现在会分散 token" },
          why: { en: "Capacity never touches the router's scores. Spreading the load takes a balancing loss or a bias on those scores.", th: "capacity ไม่ได้แตะคะแนนของ router เลย ถ้าจะให้กระจายต้องใช้ loss สำหรับปรับสมดุลหรือใส่ bias ให้คะแนน", zh: "容量根本不碰路由器的分数。要分散负载，得用均衡损失，或者给分数加偏置。" },
        },
        {
          text: { en: "Everything. No drops means a balanced model", th: "แก้ครบแล้ว ไม่มี token ถูกทิ้งแปลว่าสมดุล", zh: "全解决了，不丢弃就说明均衡" },
          why: { en: "One expert is still doing most of the work. It just has more chairs now.", th: "expert ตัวเดียวยังทำงานเกือบทั้งหมดอยู่ดี แค่มีเก้าอี้ให้มากขึ้น", zh: "大部分活还是那一个专家在干，只是椅子多了几把。" },
        },
      ],
    },
    {
      q: {
        en: "A model shares 1.63 billion parameters and has 8 experts of 5.63 billion each. A token uses 2 experts. How many billion parameters does it run through?",
        th: "โมเดลมีส่วนที่ใช้ร่วมกัน 1.63 พันล้านพารามิเตอร์ และ expert 8 ตัว ตัวละ 5.63 พันล้าน token หนึ่งใช้ 2 expert มันผ่านกี่พันล้านพารามิเตอร์",
        zh: "模型有 16.3 亿共享参数，和 8 个各 56.3 亿参数的专家，每个 token 用 2 个专家。一个 token 要经过多少十亿参数？",
      },
      unit: { en: "billion", th: "พันล้าน", zh: "十亿" },
      answer: 12.89, tol: 0.06, calc: () => 1.63 + 2 * 5.63,
      working: {
        en: "1.63 + 2 × 5.63 = 12.89 billion, out of 46.67 billion held in memory.",
        th: "1.63 + 2 × 5.63 = 12.89 พันล้าน จากทั้งหมด 46.67 พันล้านที่อยู่ใน memory",
        zh: "1.63 + 2 × 5.63 = 12.89（十亿），而显存里一共有 46.67。",
      },
      slips: [
        { near: 46.67, tol: 0.1, say: { en: "That is everything in memory. This token skips 6 of the 8 experts.", th: "นั่นคือทั้งหมดใน memory แต่ token นี้ข้าม expert ไป 6 จาก 8 ตัว", zh: "那是显存里的全部。这个 token 跳过了 8 个专家里的 6 个。" } },
        { near: 11.26, tol: 0.02, say: { en: "Add the part every token goes through as well.", th: "อย่าลืมบวกส่วนที่ทุก token ต้องผ่าน", zh: "别忘了加上每个 token 都要经过的共享部分。" } },
      ],
    },
    {
      q: {
        en: "16 tokens each pick 2 of 8 experts, with a capacity factor of 1.0. One expert is asked for 7 times. How many of those are dropped?",
        th: "token 16 ตัวเลือก expert คนละ 2 จาก 8 ตัว capacity factor เท่ากับ 1.0 มี expert ตัวหนึ่งถูกเรียก 7 ครั้ง จะถูกทิ้งกี่ครั้ง",
        zh: "16 个 token 各选 8 个专家中的 2 个，容量系数为 1.0。某个专家被请求了 7 次，其中几次被丢弃？",
      },
      unit: { en: "dropped", th: "ครั้ง", zh: "次" },
      answer: 3, tol: 0, calc: () => 7 - (16 * 2 / 8) * 1,
      working: {
        en: "There are 32 choices over 8 experts, so 4 slots each. 7 − 4 = 3 are turned away.",
        th: "มี 32 การเลือกหาร 8 expert ได้ตัวละ 4 ช่อง 7 − 4 = 3 ครั้งที่ถูกทิ้ง",
        zh: "32 次选择分给 8 个专家，每个 4 个位置，7 − 4 = 3 次被拒。",
      },
      slips: [
        { near: 4, say: { en: "4 is how many fit.", th: "4 คือจำนวนที่รับได้", zh: "4 是能放下的数量。" } },
        { near: 5, say: { en: "Each token makes 2 choices, so there are 32 to share out, not 16.", th: "แต่ละ token เลือก 2 ครั้ง จึงมี 32 ให้แบ่ง ไม่ใช่ 16", zh: "每个 token 选 2 次，要分的是 32 次，不是 16 次。" } },
      ],
    },
    {
      q: {
        en: "The router's two best scores for a token are 2 and 1. The outputs are mixed with a softmax over those two. What share does the first expert get?",
        th: "คะแนนสูงสุดสองอันดับที่ router ให้ token นี้คือ 2 กับ 1 ผลลัพธ์ถูกผสมด้วย softmax ของสองค่านี้ expert ตัวแรกได้สัดส่วนเท่าไหร่",
        zh: "路由器给某个 token 的前两名打分为 2 和 1，输出按这两个分数的 softmax 混合。第一个专家占多大比例？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 73.1, tol: 0.5, calc: () => Math.exp(2) / (Math.exp(2) + Math.exp(1)) * 100,
      working: {
        en: "e² / (e² + e¹) = 7.39 / (7.39 + 2.72) = 73.1%.",
        th: "e² / (e² + e¹) = 7.39 / (7.39 + 2.72) = 73.1%",
        zh: "e² / (e² + e¹) = 7.39 / (7.39 + 2.72) = 73.1%。",
      },
      slips: [
        { near: 66.7, tol: 0.5, say: { en: "That divides the scores directly. Softmax raises e to each score first.", th: "นั่นคือเอาคะแนนมาหารกันตรง ๆ softmax ต้องยกกำลัง e ก่อน", zh: "那是直接用分数相除；softmax 要先算 e 的幂。" } },
        { near: 50, say: { en: "They would share equally only if the scores were equal.", th: "จะแบ่งครึ่งก็ต่อเมื่อคะแนนเท่ากัน", zh: "只有分数相同时才会平分。" } },
      ],
    },
    {
      q: {
        en: "You go from 8 experts to 16 of the same size. Each token still uses 2. What changes?",
        th: "เพิ่ม expert ขนาดเท่าเดิมจาก 8 เป็น 16 ตัว แต่ token ยังใช้ 2 ตัวเหมือนเดิม อะไรเปลี่ยน",
        zh: "专家从 8 个增加到 16 个，大小相同，每个 token 仍然用 2 个。什么会变？",
      },
      options: [
        {
          text: { en: "Memory nearly doubles, work per token stays about the same", th: "memory เพิ่มเกือบสองเท่า แต่งานต่อ token แทบเท่าเดิม", zh: "显存几乎翻倍，每个 token 的计算量基本不变" },
          why: { en: "All 16 must be loaded, but a token still runs through only 2. The router scores 8 more, which is tiny.", th: "ต้องโหลดครบ 16 ตัว แต่ token ผ่านแค่ 2 ตัวเหมือนเดิม router ให้คะแนนเพิ่มอีก 8 ตัวซึ่งน้อยมาก", zh: "16 个都要加载，但一个 token 仍只经过 2 个；路由器多打 8 个分，代价极小。" },
          ok: true,
        },
        {
          text: { en: "Both memory and work per token double", th: "ทั้ง memory และงานต่อ token เพิ่มเป็นสองเท่า", zh: "显存和每个 token 的计算量都翻倍" },
          why: { en: "The work depends on how many experts a token uses, not on how many exist.", th: "งานขึ้นกับจำนวน expert ที่ token ใช้ ไม่ใช่จำนวนที่มี", zh: "计算量取决于 token 用了几个专家，而不是一共有几个。" },
        },
        {
          text: { en: "Neither, since a token still uses 2", th: "ไม่เปลี่ยนทั้งคู่ เพราะ token ใช้ 2 ตัวเท่าเดิม", zh: "都不变，因为仍然用 2 个" },
          why: { en: "The next token may need any of the 16, so all of them have to sit in memory.", th: "token ถัดไปอาจต้องใช้ตัวไหนก็ได้ใน 16 ตัว จึงต้องอยู่ใน memory ทั้งหมด", zh: "下一个 token 可能用到 16 个中的任何一个，所以都得放在显存里。" },
        },
      ],
    },
    {
      q: {
        en: "During training you raise the capacity factor from 1.25 to 3 and nothing is dropped any more. What do you pay?",
        th: "ตอนเทรนคุณเพิ่ม capacity factor จาก 1.25 เป็น 3 แล้วไม่มี token ถูกทิ้งอีก คุณเสียอะไรไป",
        zh: "训练时把容量系数从 1.25 提高到 3，不再有 token 被丢。代价是什么？",
      },
      options: [
        {
          text: { en: "Each token has to visit more experts", th: "token แต่ละตัวต้องไปหา expert มากขึ้น", zh: "每个 token 要去更多专家那里" },
          why: { en: "How many experts a token visits is top-k. Capacity only sets the room at each one.", th: "จำนวน expert ที่ token ไปหาคือ top-k ส่วน capacity กำหนดแค่ที่ว่างของแต่ละตัว", zh: "去几个专家由 top-k 决定，容量只决定每个专家有多少位置。" },
        },
        {
          text: { en: "Memory and time for slots that stay empty", th: "memory และเวลาของช่องที่ว่างเปล่า", zh: "空着的位置占用的显存和时间" },
          why: { en: "Every expert gets the bigger batch, including the quiet ones. Balancing the router avoids both problems.", th: "expert ทุกตัวได้ช่องเพิ่ม รวมถึงตัวที่ไม่ค่อยมีงาน ถ้าทำให้ router กระจายงานดีจะไม่เสียทั้งสองทาง", zh: "每个专家的批次都变大，包括没什么活的。让路由更均衡，两个问题都能避免。" },
          ok: true,
        },
        {
          text: { en: "Nothing, it is a free fix", th: "ไม่เสียอะไร แก้ได้ฟรี", zh: "没有代价" },
          why: { en: "If it were free, every model would do it. The room is reserved whether it is used or not.", th: "ถ้าฟรีจริงทุกโมเดลคงทำแล้ว ที่ว่างถูกจองไว้ไม่ว่าจะใช้หรือไม่", zh: "要是免费，大家早就这么做了。位置无论用不用都要占着。" },
        },
      ],
    },
    {
      q: {
        en: "A colleague says expert 3 must be the maths expert. What did the Mixtral team find when they looked?",
        th: "เพื่อนร่วมงานบอกว่า expert 3 ต้องเป็นผู้เชี่ยวชาญคณิตศาสตร์แน่ ๆ ทีม Mixtral ไปดูแล้วเจออะไร",
        zh: "同事说 3 号专家一定是数学专家。Mixtral 团队实际查看后发现了什么？",
      },
      options: [
        {
          text: { en: "Each expert covers one subject", th: "expert แต่ละตัวดูแลหนึ่งวิชา", zh: "每个专家负责一个学科" },
          why: { en: "They looked for that and saw no clear pattern by subject.", th: "ทีมตั้งใจหาแล้ว แต่ไม่เจอรูปแบบที่ชัดเจนตามวิชา", zh: "他们专门找过，没有看到按学科划分的明显规律。" },
        },
        {
          text: { en: "Routing follows the form of the text more than its subject", th: "การเลือก expert ตามรูปแบบของข้อความมากกว่าหัวข้อ", zh: "路由更多跟着文字的形式走，而不是主题" },
          why: { en: "Indentation in code, or a word like self, often went to the same expert. Subjects showed no clear split.", th: "การย่อหน้าในโค้ด หรือคำอย่าง self มักไปหา expert ตัวเดิม ส่วนหัวข้อไม่ได้แยกกันชัดเจน", zh: "代码缩进、self 这样的词经常去同一个专家；学科之间没有明显分工。" },
          ok: true,
        },
        {
          text: { en: "Tokens are sent to experts at random", th: "token ถูกส่งไปหา expert แบบสุ่ม", zh: "token 是随机分给专家的" },
          why: { en: "The router is trained and its choices repeat. They just don't line up with school subjects.", th: "router ผ่านการเทรนและเลือกซ้ำแบบเดิม แค่ไม่ได้ตรงกับวิชาเรียน", zh: "路由器是训练出来的，选择有规律，只是和学科对不上。" },
        },
      ],
    },
    {
      q: {
        en: "A model has 46.7 billion parameters, 12.9 billion of them used per token. Stored in 16 bits, how many GB must you load?",
        th: "โมเดลมี 46.7 พันล้านพารามิเตอร์ แต่ละ token ใช้ 12.9 พันล้าน ถ้าเก็บด้วย 16 bit ต้องโหลดกี่ GB",
        zh: "模型有 467 亿参数，每个 token 用到 129 亿。用 16 位存储，要加载多少 GB？",
      },
      unit: { en: "GB", th: "GB", zh: "GB" },
      answer: 93.4, tol: 0.7, calc: () => 46.7 * 2,
      working: {
        en: "Every expert has to be there: 46.7 billion × 2 bytes = 93.4 GB, about 87 GiB.",
        th: "expert ทุกตัวต้องอยู่ครบ 46.7 พันล้าน × 2 ไบต์ = 93.4 GB หรือราว 87 GiB",
        zh: "所有专家都要在：467 亿 × 2 字节 = 93.4 GB，约 87 GiB。",
      },
      slips: [
        { near: 25.8, tol: 0.3, say: { en: "That loads only what one token uses. The next token may pick other experts.", th: "นั่นโหลดแค่ส่วนที่ token เดียวใช้ แต่ token ถัดไปอาจเลือก expert ตัวอื่น", zh: "那只加载了一个 token 用到的部分，下一个 token 可能选别的专家。" } },
        { near: 46.7, tol: 0.1, say: { en: "16 bits is 2 bytes per parameter.", th: "16 bit คือ 2 ไบต์ต่อพารามิเตอร์", zh: "16 位是每个参数 2 字节。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
