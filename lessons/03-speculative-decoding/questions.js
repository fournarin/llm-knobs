// Lesson 03 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.speculative = [
    {
      q: {
        en: "The small model is terrible and nearly every guess it makes gets rejected. What happens to the text you get?",
        th: "โมเดลเล็กเดาแย่มาก แทบทุกคำที่เดาถูกปฏิเสธ ข้อความที่ได้จะเป็นยังไง",
        zh: "小模型很差，几乎每个猜测都被拒绝。你得到的文字会怎样？",
      },
      options: [
        {
          text: { en: "It gets worse, because bad guesses slip in", th: "แย่ลง เพราะคำเดาผิด ๆ หลุดเข้ามา", zh: "变差，因为错误的猜测会混进来" },
          why: { en: "Nothing gets in without passing the big model's check, and a rejected guess is replaced by the big model's own token.", th: "ไม่มีคำไหนผ่านได้ถ้าโมเดลใหญ่ไม่ตรวจ คำที่ถูกปฏิเสธจะถูกแทนด้วย token ของโมเดลใหญ่เอง", zh: "每个猜测都要过大模型这一关，被拒绝的会换成大模型自己的 token。" },
        },
        {
          text: { en: "Same odds as the big model alone, only slower to arrive", th: "โอกาสของแต่ละคำเท่ากับใช้โมเดลใหญ่ตัวเดียว แค่ช้าลง", zh: "和单用大模型的概率一样，只是来得更慢" },
          why: { en: "The check protects the text. What you lose is time: every round pays for drafts that get thrown away.", th: "การตรวจรับประกันข้อความ สิ่งที่เสียคือเวลา เพราะทุกรอบต้องจ่ายค่าร่างที่ทิ้งไป", zh: "检查保证了文字不变，损失的是时间：每轮都为丢掉的草稿买单。" },
          ok: true,
        },
        {
          text: { en: "It copies the small model's style", th: "สำนวนจะไปเหมือนโมเดลเล็ก", zh: "会带上小模型的风格" },
          why: { en: "The accept rule cancels out the small model's preferences exactly. That is what the 20,000-sample test above shows.", th: "กฎการรับคำหักล้างความชอบของโมเดลเล็กออกพอดี ดูได้จากการทดลองสุ่ม 20,000 ครั้งด้านบน", zh: "接受规则正好抵消了小模型的偏好，上面 20,000 次采样的实验就是在验证这一点。" },
        },
      ],
    },
    {
      q: {
        en: "The small model drafts a token with probability 0.4. The big model would give it 0.1. How often is that draft kept?",
        th: "โมเดลเล็กร่าง token ตัวหนึ่งด้วยความน่าจะเป็น 0.4 ส่วนโมเดลใหญ่ให้แค่ 0.1 ร่างนี้จะถูกเก็บไว้บ่อยแค่ไหน",
        zh: "小模型以 0.4 的概率起草了一个 token，大模型只给它 0.1。这个草稿被保留的机会是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 25, tol: 0.5,
      working: {
        en: "Keep it with probability min(1, p/q) = 0.1 / 0.4 = 25%. The small model proposes it four times too often, so three out of four get thrown back.",
        th: "เก็บด้วยความน่าจะเป็น min(1, p/q) = 0.1 / 0.4 = 25% โมเดลเล็กเสนอบ่อยเกินไป 4 เท่า จึงถูกตีกลับสามในสี่ครั้ง",
        zh: "保留概率是 min(1, p/q) = 0.1 / 0.4 = 25%。小模型提得多了 4 倍，所以四次里有三次被退回。",
      },
      slips: [
        { near: 10, tol: 0.5, say: { en: "That is how often the big model would pick it. The check compares the two models: how does 0.1 relate to 0.4?", th: "นั่นคือโอกาสที่โมเดลใหญ่จะเลือก แต่การตรวจดูทั้งสองโมเดลเทียบกัน 0.1 เป็นเท่าไหร่ของ 0.4", zh: "那是大模型自己选它的概率。检查比较的是两个模型：0.1 是 0.4 的多少？" } },
        { near: 0.25, tol: 0.005, say: { en: "Right idea. Write it as a percentage.", th: "คิดถูกแล้ว เขียนเป็นเปอร์เซ็นต์", zh: "思路对了，写成百分数。" } },
        { near: 4, tol: 0.1, say: { en: "0.1 × 0.4 is the wrong way to combine them. The rule divides p by q.", th: "กฎนี้ไม่ได้เอา 0.1 คูณ 0.4 แต่เอา p หารด้วย q", zh: "不是 0.1 乘 0.4，规则是用 p 除以 q。" } },
        { near: 30, tol: 0.5, say: { en: "The rule uses the ratio p/q, not the difference.", th: "กฎนี้ใช้อัตราส่วน p/q ไม่ใช่ผลต่าง", zh: "规则用的是比值 p/q，不是差。" } },
      ],
    },
    {
      q: {
        en: "Half the drafts are accepted (α = 0.5) and the small model drafts 3 tokens per round. How many tokens does a round give on average?",
        th: "คำร่างผ่านครึ่งหนึ่ง (α = 0.5) และโมเดลเล็กร่างรอบละ 3 token เฉลี่ยแล้วหนึ่งรอบได้กี่ token",
        zh: "草稿有一半被接受（α = 0.5），小模型每轮起草 3 个 token。平均每轮得到几个 token？",
      },
      unit: { en: "tokens", th: "token", zh: "个" },
      answer: 1.875, tol: 0.03,
      working: {
        en: "The first draft passes half the time, the second a quarter, the third an eighth: 0.5 + 0.25 + 0.125 = 0.875. Add the token the big model always supplies: 1.875.",
        th: "ตัวแรกผ่านครึ่งหนึ่ง ตัวที่สองหนึ่งในสี่ ตัวที่สามหนึ่งในแปด รวม 0.5 + 0.25 + 0.125 = 0.875 บวกกับ token ที่โมเดลใหญ่ให้เสมออีก 1 ตัว ได้ 1.875",
        zh: "第一个有一半机会通过，第二个四分之一，第三个八分之一：0.5 + 0.25 + 0.125 = 0.875。再加上大模型每轮必给的 1 个：1.875。",
      },
      slips: [
        { near: 1.5, tol: 0.02, say: { en: "3 × 0.5 treats the drafts as independent. A draft only counts if every one before it passed too.", th: "3 × 0.5 คิดเหมือนแต่ละตัวแยกกัน แต่คำร่างจะนับก็ต่อเมื่อตัวก่อนหน้าผ่านหมดด้วย", zh: "3 × 0.5 把每个草稿当成互不相关。其实前面的都通过，后面的才算数。" } },
        { near: 2.5, tol: 0.02, say: { en: "You remembered the extra token. But a draft only counts if every one before it passed, so they are worth 0.5, 0.25 and 0.125.", th: "จำ token ที่แถมมาได้แล้ว แต่คำร่างจะนับเมื่อตัวก่อนหน้าผ่านหมด จึงมีค่า 0.5, 0.25 และ 0.125", zh: "你记得多出来的那个。但前面都通过后面才算，所以三个草稿分别值 0.5、0.25 和 0.125。" } },
        { near: 0.875, tol: 0.02, say: { en: "Those are the accepted drafts. Every round also gets one token from the big model.", th: "นั่นคือคำร่างที่ผ่าน แต่ทุกรอบยังได้ token จากโมเดลใหญ่อีกหนึ่งตัว", zh: "这是通过的草稿数。每一轮还会得到大模型的一个 token。" } },
        { near: 2, tol: 0.02, say: { en: "Close. 2 is what you would get with endless drafts. Three drafts give slightly less.", th: "ใกล้แล้ว 2 คือค่าที่ได้ถ้าร่างไม่จำกัด ร่างแค่สามตัวได้น้อยกว่านิดหน่อย", zh: "很接近。2 是无限起草时的结果，只起草三个会略少一点。" } },
      ],
    },
    {
      q: {
        en: "The small model drafts 4 tokens and the big model accepts all of them. How many tokens does that round give?",
        th: "โมเดลเล็กร่าง 4 token แล้วโมเดลใหญ่รับหมด รอบนั้นได้กี่ token",
        zh: "小模型起草 4 个 token，大模型全部接受。这一轮得到几个 token？",
      },
      unit: { en: "tokens", th: "token", zh: "个" },
      answer: 5, tol: 0, calc: () => 4 + 1,
      working: {
        en: "The check of the 4th draft also predicts what comes after it, so one more token is free: 4 + 1 = 5.",
        th: "ตอนตรวจตัวที่ 4 โมเดลใหญ่ทายตัวถัดไปให้ด้วยแล้ว จึงได้แถมอีกหนึ่ง 4 + 1 = 5",
        zh: "检查第 4 个草稿时，大模型顺便预测了后面那个，所以白得一个：4 + 1 = 5。",
      },
      slips: [
        { near: 4, say: { en: "You also get the token the big model predicted right after the last draft.", th: "ยังมีตัวที่โมเดลใหญ่ทายต่อจากตัวร่างสุดท้ายให้อีกหนึ่ง", zh: "还有大模型在最后一个草稿之后预测的那一个。" } },
      ],
    },
    {
      q: {
        en: "A round gives 3.36 tokens on average. It costs one big-model step plus 4 draft steps, each 0.05 of a big step. How many times faster than plain decoding is that?",
        th: "หนึ่งรอบได้เฉลี่ย 3.36 token ใช้เวลาเท่าโมเดลใหญ่หนึ่งขั้น บวกร่าง 4 ขั้น ขั้นละ 0.05 ของขั้นใหญ่ เร็วกว่าแบบปกติกี่เท่า",
        zh: "一轮平均得到 3.36 个 token，代价是大模型一步加上 4 步起草，每步起草是大模型一步的 0.05。比普通解码快几倍？",
      },
      unit: { en: "times", th: "เท่า", zh: "倍" },
      answer: 2.8, tol: 0.02, calc: () => 3.36 / (1 + 4 * 0.05),
      working: {
        en: "The round costs 1 + 4 × 0.05 = 1.2 steps. 3.36 / 1.2 = 2.8 times.",
        th: "หนึ่งรอบใช้ 1 + 4 × 0.05 = 1.2 ขั้น 3.36 / 1.2 = 2.8 เท่า",
        zh: "一轮花 1 + 4 × 0.05 = 1.2 步，3.36 / 1.2 = 2.8 倍。",
      },
      slips: [
        { near: 3.36, say: { en: "That leaves out the time spent drafting.", th: "ยังไม่ได้นับเวลาที่ใช้ร่าง", zh: "这没有算上起草的时间。" } },
        { near: 3.2, tol: 0.02, say: { en: "That adds only one draft step. There are four in each round.", th: "นี่นับขั้นร่างแค่ครั้งเดียว แต่ละรอบมีสี่ครั้ง", zh: "这只算了一步起草，每轮有四步。" } },
      ],
    },
    {
      q: {
        en: "The small model drafts a word it gives only 10%. The big model would give it 40%. How often is that draft kept?",
        th: "โมเดลเล็กร่างคำที่ตัวเองให้โอกาสแค่ 10% ส่วนโมเดลใหญ่ให้ 40% คำนี้จะถูกรับบ่อยแค่ไหน",
        zh: "小模型起草了一个它只给 10% 概率的词，而大模型会给 40%。这个草稿有多大机会留下？",
      },
      options: [
        {
          text: { en: "25% of the time", th: "25% ของครั้ง", zh: "25%" },
          why: { en: "That is 0.1 / 0.4, the wrong way up. The rule is big over small: 0.4 / 0.1, capped at 1.", th: "นั่นคือ 0.1 / 0.4 ซึ่งกลับหัว กฎคือเอาของใหญ่หารของเล็ก 0.4 / 0.1 แต่ไม่เกิน 1", zh: "那是 0.1 / 0.4，写反了。规则是大模型除以小模型：0.4 / 0.1，最多取 1。" },
        },
        {
          text: { en: "40% of the time", th: "40% ของครั้ง", zh: "40%" },
          why: { en: "40% is how often the word should appear in the end, not how often a draft of it passes.", th: "40% คือคำนี้ควรโผล่บ่อยแค่ไหนในผลสุดท้าย ไม่ใช่โอกาสที่ร่างจะผ่าน", zh: "40% 是这个词最终该出现的频率，不是草稿通过的概率。" },
        },
        {
          text: { en: "Every time", th: "ทุกครั้ง", zh: "每次都留下" },
          why: { en: "The small model already offers it too rarely, so none are thrown away. Rejected drafts of other words make up the rest.", th: "โมเดลเล็กเสนอคำนี้น้อยไปอยู่แล้วจึงไม่มีเหตุให้ทิ้ง ส่วนที่ขาดจะได้มาจากตอนที่ร่างคำอื่นแล้วไม่ผ่าน", zh: "小模型本来就提得太少，没有理由再丢。缺的部分由其他被拒的草稿补上。" },
          ok: true,
        },
      ],
    },
    {
      q: {
        en: "Four tokens are drafted. The first is rejected, but the other three look fine. What happens to them?",
        th: "ร่างมาสี่ token ตัวแรกไม่ผ่าน แต่อีกสามตัวดูดี สามตัวนั้นจะเป็นยังไง",
        zh: "起草了四个 token，第一个被拒，另外三个看起来不错。它们会怎样？",
      },
      options: [
        {
          text: { en: "They are kept, and only the first is replaced", th: "เก็บไว้ แล้วเปลี่ยนแค่ตัวแรก", zh: "留下，只换第一个" },
          why: { en: "They were written to follow a word that is no longer there.", th: "สามตัวนั้นเขียนต่อจากคำที่ถูกเอาออกไปแล้ว", zh: "它们是接着一个已经不在的词写的。" },
        },
        {
          text: { en: "They are thrown away", th: "ถูกทิ้งทั้งหมด", zh: "全部丢掉" },
          why: { en: "The first word changed, so everything after it has to be drafted again from the new one.", th: "คำแรกเปลี่ยนไปแล้ว ที่เหลือจึงต้องร่างใหม่ต่อจากคำใหม่", zh: "第一个词变了，后面的都要从新词开始重新起草。" },
          ok: true,
        },
        {
          text: { en: "They wait and are checked again next round", th: "รอไปตรวจอีกทีรอบหน้า", zh: "留到下一轮再检查" },
          why: { en: "Next round starts with new drafts, written after the big model's own token.", th: "รอบหน้าเริ่มด้วยร่างใหม่ที่เขียนต่อจากคำของโมเดลใหญ่", zh: "下一轮会从大模型自己给的 token 开始，重新起草。" },
        },
      ],
    },
    {
      q: {
        en: "You are choosing a small model to draft for a big one. For the check on this page to work, what must the two have in common?",
        th: "คุณกำลังเลือกโมเดลเล็กมาร่างให้โมเดลใหญ่ การตรวจแบบในหน้านี้จะใช้ได้ ทั้งสองต้องมีอะไรเหมือนกัน",
        zh: "你在挑一个小模型给大模型起草。要让这页讲的检查成立，两者必须有什么相同？",
      },
      options: [
        {
          text: { en: "The same list of tokens", th: "ชุด token เดียวกัน", zh: "同一套 token" },
          why: { en: "The rule compares both models' chances for the same token. If they cut text differently, there is nothing to compare.", th: "กฎนี้เทียบโอกาสของ token ตัวเดียวกันจากทั้งสองโมเดล ถ้าตัดคำไม่เหมือนกันก็ไม่มีอะไรให้เทียบ", zh: "规则比较的是两个模型给同一个 token 的概率。切分方式不同，就没法比。" },
          ok: true,
        },
        {
          text: { en: "The same number of layers", th: "จำนวน layer เท่ากัน", zh: "层数相同" },
          why: { en: "Then it wouldn't be small. A shallow draft model is fine, as long as it guesses well.", th: "ถ้าเท่ากันก็ไม่เล็กแล้ว โมเดลร่างจะตื้นแค่ไหนก็ได้ ขอแค่ทายแม่น", zh: "那就不小了。起草模型浅一点没关系，猜得准就行。" },
        },
        {
          text: { en: "The same training data", th: "ข้อมูลเทรนชุดเดียวกัน", zh: "相同的训练数据" },
          why: { en: "That tends to raise the acceptance rate, but it isn't required. The output stays right with any draft.", th: "ช่วยให้ร่างผ่านบ่อยขึ้น แต่ไม่จำเป็น ร่างแย่แค่ไหนผลก็ยังถูก", zh: "这通常能提高接受率，但不是必须。草稿再差，输出也是对的。" },
        },
      ],
    },
    {
      q: {
        en: "Each drafted token passes 80% of the time. How often do all 4 drafts in a round pass?",
        th: "token ที่ร่างแต่ละตัวผ่าน 80% ของครั้ง ร่างครบ 4 ตัวแล้วผ่านหมดบ่อยแค่ไหน",
        zh: "每个草稿 token 有 80% 的机会通过。一轮 4 个全部通过的概率是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 41, tol: 0.6, calc: () => 0.8 ** 4 * 100,
      working: {
        en: "All four have to pass in a row: 0.8 × 0.8 × 0.8 × 0.8 = 41%.",
        th: "ต้องผ่านติดกันทั้งสี่ 0.8 × 0.8 × 0.8 × 0.8 = 41%",
        zh: "四个要连续通过：0.8 × 0.8 × 0.8 × 0.8 = 41%。",
      },
      slips: [
        { near: 80, say: { en: "That is the chance for one token.", th: "นั่นคือโอกาสของตัวเดียว", zh: "那是一个 token 的概率。" } },
        { near: 20, say: { en: "Chances multiply, they aren't subtracted one by one.", th: "โอกาสต้องคูณกัน ไม่ใช่ลบออกทีละตัว", zh: "概率要相乘，不是一个个减。" } },
      ],
    },
    {
      q: {
        en: "Both models run at temperature 0. When is a drafted token kept?",
        th: "ทั้งสองโมเดลรันที่ temperature 0 token ที่ร่างมาจะถูกรับเมื่อไร",
        zh: "两个模型都用 temperature 0。草稿 token 什么时候会被留下？",
      },
      options: [
        {
          text: { en: "When the big model gives it more than 50%", th: "เมื่อโมเดลใหญ่ให้มันเกิน 50%", zh: "大模型给它的概率超过 50% 时" },
          why: { en: "The top choice can have much less than 50%. What counts is being first.", th: "ตัวอันดับหนึ่งอาจมีไม่ถึง 50% ก็ได้ สำคัญที่ต้องเป็นที่หนึ่ง", zh: "第一名的概率可能远低于 50%，关键在于是不是第一。" },
        },
        {
          text: { en: "When it is also the big model's top choice", th: "เมื่อเป็นตัวอันดับหนึ่งของโมเดลใหญ่ด้วย", zh: "它也是大模型的第一选择时" },
          why: { en: "At temperature 0 the big model puts 100% on one token. The draft either matches it or is rejected.", th: "ที่ temperature 0 โมเดลใหญ่ให้ 100% กับตัวเดียว ร่างจึงมีแค่ตรงหรือไม่ตรง", zh: "temperature 为 0 时，大模型把 100% 放在一个 token 上，草稿要么对上，要么被拒。" },
          ok: true,
        },
        {
          text: { en: "Always, because nothing is random", th: "ทุกครั้ง เพราะไม่มีการสุ่ม", zh: "总是留下，因为没有随机" },
          why: { en: "Nothing is random, but the two models can still disagree on the top token.", th: "ไม่มีการสุ่มก็จริง แต่สองโมเดลยังเลือกอันดับหนึ่งไม่ตรงกันได้", zh: "虽然没有随机，两个模型的第一选择仍可能不同。" },
        },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
