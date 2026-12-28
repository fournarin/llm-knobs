// Lesson 01 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.sampling = [
    {
      q: {
        en: "You keep top-k at 3 and raise the temperature from 0.7 to 1.5. What changes?",
        th: "ตั้ง top-k ไว้ที่ 3 แล้วเพิ่ม temperature จาก 0.7 เป็น 1.5 อะไรเปลี่ยนไป",
        zh: "top-k 保持为 3，把 temperature 从 0.7 提高到 1.5，什么会变？",
      },
      options: [
        {
          text: { en: "Different tokens make it into the top 3", th: "token ที่ติด 3 อันดับแรกเปลี่ยนตัว", zh: "进入前 3 名的 token 换了" },
          why: { en: "Dividing every score by the same number can't change who is ahead of whom.", th: "ทุกคะแนนถูกหารด้วยเลขเดียวกัน ใครนำใครอยู่ก็ยังเหมือนเดิม", zh: "所有分数除以同一个数，谁排在谁前面不会变。" },
        },
        {
          text: { en: "The same 3 tokens stay, and their chances move closer together", th: "ยังเป็น 3 ตัวเดิม แต่โอกาสของแต่ละตัวเข้าใกล้กันมากขึ้น", zh: "还是那 3 个 token，但它们的概率更接近了" },
          why: { en: "The order is fixed, so the same three survive. The gaps between their scores shrink, so the odds even out.", th: "ลำดับไม่เปลี่ยน ตัวที่รอดจึงเป็นชุดเดิม แต่ช่องว่างระหว่างคะแนนแคบลง โอกาสเลยใกล้กันขึ้น", zh: "顺序不变，所以留下的还是这三个；分数差距缩小，概率就更平均。" },
          ok: true,
        },
        {
          text: { en: "Nothing, because top-k already picked the tokens", th: "ไม่เปลี่ยนเลย เพราะ top-k เลือกไว้แล้ว", zh: "什么都不变，因为 top-k 已经选好了" },
          why: { en: "top-k only decides who stays in. Temperature still sets the odds among those three.", th: "top-k ตัดสินแค่ว่าใครอยู่ต่อ ส่วนโอกาสของสามตัวนั้น temperature ยังเป็นคนกำหนด", zh: "top-k 只决定谁留下，这三个之间的概率仍由 temperature 决定。" },
        },
      ],
    },
    {
      q: {
        en: "Four tokens have chances of 50%, 30%, 15% and 5%. With top-p = 0.9, how many stay?",
        th: "token สี่ตัวมีโอกาส 50%, 30%, 15% และ 5% ถ้าตั้ง top-p = 0.9 จะเหลือกี่ตัว",
        zh: "四个 token 的概率是 50%、30%、15% 和 5%。top-p = 0.9 时留下几个？",
      },
      unit: { en: "tokens", th: "ตัว", zh: "个" },
      answer: 3, tol: 0,
      working: {
        en: "50 + 30 = 80%, still short. Adding the 15% one makes 95%, which passes 90%, so it stops there.",
        th: "50 + 30 = 80% ยังไม่ถึง พอบวกตัว 15% เข้าไปได้ 95% เกิน 90% แล้ว จึงหยุดตรงนั้น",
        zh: "50 + 30 = 80%，还不够；加上 15% 的那个是 95%，超过 90%，到此为止。",
      },
      slips: [
        { near: 2, say: { en: "Two tokens only add up to 80%. top-p keeps going until the total reaches 90%.", th: "สองตัวรวมกันได้แค่ 80% top-p จะเก็บต่อจนผลรวมถึง 90%", zh: "两个加起来只有 80%，top-p 会一直加到总和达到 90%。" } },
        { near: 4, say: { en: "After three tokens the total is already 95%, so there is no need for the fourth.", th: "แค่สามตัวก็ได้ 95% แล้ว ไม่ต้องใช้ตัวที่สี่", zh: "三个加起来已经有 95%，不需要第四个。" } },
      ],
    },
    {
      q: {
        en: "Three tokens survive the cut, with 50%, 30% and 15%. What is the top one's chance after that?",
        th: "หลังตัดแล้วเหลือ token สามตัว ที่ 50%, 30% และ 15% ตอนนี้ตัวอันดับหนึ่งมีโอกาสเท่าไหร่",
        zh: "筛选后剩下三个 token，分别是 50%、30% 和 15%。这时第一名的概率是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 52.6, tol: 0.7,
      working: {
        en: "The survivors are scaled up so they add to 100% again: 50 / 95 = 52.6%.",
        th: "ตัวที่รอดถูกขยายให้รวมกันได้ 100% เหมือนเดิม 50 / 95 = 52.6%",
        zh: "留下的会按比例放大，重新加起来等于 100%：50 / 95 = 52.6%。",
      },
      slips: [
        { near: 50, say: { en: "That was its chance before the cut. The three of them only add up to 95%, and they have to make 100%.", th: "นั่นคือโอกาสก่อนตัด ตอนนี้สามตัวที่เหลือรวมกันได้แค่ 95% ต้องขยายให้เต็ม 100%", zh: "那是去掉之前的概率。留下的三个现在只有 95%，要重新凑成 100%。" } },
        { near: 55, say: { en: "The missing 5% isn't handed to the winner. It is shared out in proportion.", th: "5% ที่หายไปไม่ได้ยกให้ตัวอันดับหนึ่งคนเดียว แต่แบ่งตามสัดส่วน", zh: "少掉的 5% 不是全给第一名，而是按比例分给大家。" } },
      ],
    },
    {
      q: {
        en: "One token scores 2 points higher than another. At temperature 1 that makes it about 7.4 times as likely. How many times as likely is it at temperature 2?",
        th: "token หนึ่งได้คะแนนมากกว่าอีกตัวอยู่ 2 ที่ temperature 1 จึงมีโอกาสมากกว่าราว 7.4 เท่า ถ้าเปลี่ยนเป็น temperature 2 จะมากกว่ากี่เท่า",
        zh: "一个 token 的分数比另一个高 2。temperature 为 1 时，它的概率约是对方的 7.4 倍。temperature 为 2 时是几倍？",
      },
      unit: { en: "times", th: "เท่า", zh: "倍" },
      answer: 2.72, tol: 0.08, calc: () => Math.exp(2 / 2),
      working: {
        en: "The gap is divided by the temperature: 2 / 2 = 1. Then e¹ = 2.72.",
        th: "ช่องว่างถูกหารด้วย temperature 2 / 2 = 1 แล้ว e¹ = 2.72",
        zh: "差距先除以 temperature：2 / 2 = 1，再算 e¹ = 2.72。",
      },
      slips: [
        { near: 3.7, say: { en: "The ratio isn't halved. The gap is, and only then goes into the exponent.", th: "ตัวที่หารสองคือช่องว่างของคะแนน ไม่ใช่จำนวนเท่า แล้วค่อยเอาไปยกกำลัง", zh: "减半的是分数差，不是倍数；减半之后才放进指数里。" } },
        { near: 14.8, say: { en: "Raising the temperature brings tokens closer together, so the answer has to be below 7.4.", th: "เพิ่ม temperature แล้วแต่ละตัวจะเข้าใกล้กัน คำตอบจึงต้องน้อยกว่า 7.4", zh: "temperature 升高会让 token 更接近，所以答案一定小于 7.4。" } },
      ],
    },
    {
      q: {
        en: "Four tokens have chances of 60%, 20%, 10% and 10%. You set top-k to 2. What is the top one's chance now?",
        th: "token สี่ตัวมีโอกาส 60%, 20%, 10% และ 10% ถ้าตั้ง top-k เป็น 2 ตัวอันดับหนึ่งจะมีโอกาสเท่าไหร่",
        zh: "四个 token 的概率是 60%、20%、10% 和 10%。把 top-k 设为 2 后，第一名的概率是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 75, tol: 0.5, calc: () => 60 / (60 + 20) * 100,
      working: {
        en: "Two tokens stay, worth 60 + 20 = 80%. Scaled back to 100%, the first is 60 / 80 = 75%.",
        th: "เหลือสองตัว รวมกันได้ 60 + 20 = 80% พอขยายให้เต็ม 100% ตัวแรกได้ 60 / 80 = 75%",
        zh: "留下两个，共 60 + 20 = 80%。放大回 100% 后，第一个是 60 / 80 = 75%。",
      },
      slips: [
        { near: 60, say: { en: "That is its chance before the cut. The other 20% that was removed has to go somewhere.", th: "นั่นคือโอกาสก่อนตัด ส่วน 20% ที่หายไปต้องถูกแบ่งให้ตัวที่เหลือ", zh: "那是筛选之前的概率。被去掉的 20% 要重新分给留下的。" } },
        { near: 80, say: { en: "The two of them share 80% before scaling, or the winner took all of the missing 20%. It is split in proportion.", th: "80% คือผลรวมของสองตัวก่อนขยาย ส่วนที่หายไปแบ่งตามสัดส่วน ไม่ได้ยกให้ตัวแรกหมด", zh: "80% 是两个加起来的数。少掉的部分按比例分，不是全给第一个。" } },
      ],
    },
    {
      q: {
        en: "You pull dates out of invoices into a fixed format, and a test checks the output every night. Which setting do you start with?",
        th: "คุณดึงวันที่จากใบแจ้งหนี้ให้ออกมาเป็นรูปแบบเดียวกัน และมีเทสต์ตรวจทุกคืน จะเริ่มจากค่าไหน",
        zh: "你要从发票里提取日期，按固定格式输出，每晚有测试检查。先用哪种设置？",
      },
      options: [
        {
          text: { en: "Temperature 0", th: "temperature 0", zh: "temperature 0" },
          why: { en: "There is one right answer, so you want the top choice every time. A failed test then points at your prompt, not at luck.", th: "งานนี้มีคำตอบถูกแค่แบบเดียว จึงควรเลือกตัวอันดับหนึ่งทุกครั้ง ถ้าเทสต์ไม่ผ่านจะรู้ว่าเป็นเพราะพรอมต์ ไม่ใช่เพราะดวง", zh: "答案只有一个，所以每次都选第一名。测试失败时就知道问题在提示，而不是运气。" },
          ok: true,
        },
        {
          text: { en: "Temperature 1 with top-p 0.9, for natural wording", th: "temperature 1 กับ top-p 0.9 เพื่อให้ภาษาเป็นธรรมชาติ", zh: "temperature 1 加 top-p 0.9，措辞更自然" },
          why: { en: "Natural wording doesn't matter for a date. This lets a less likely digit through now and then.", th: "วันที่ไม่ต้องใช้ภาษาสวย ค่านี้จะปล่อยให้ตัวเลขที่ไม่ค่อยน่าใช่หลุดมาเป็นบางครั้ง", zh: "日期不需要文采，这样偶尔会让不太可能的数字混进来。" },
        },
        {
          text: { en: "Temperature 0.7, run three times and keep the most common answer", th: "temperature 0.7 รันสามครั้งแล้วเอาคำตอบที่ซ้ำบ่อยสุด", zh: "temperature 0.7，跑三次取最常见的答案" },
          why: { en: "Voting can help on hard problems, but here you pay three times to get back what temperature 0 gives you once.", th: "การโหวตช่วยได้กับโจทย์ยาก แต่งานนี้เท่ากับจ่ายสามเท่าเพื่อให้ได้สิ่งที่ temperature 0 ให้ในครั้งเดียว", zh: "投票对难题有用，但这里等于花三倍的钱，换来 temperature 0 一次就能给的结果。" },
        },
      ],
    },
    {
      q: {
        en: "The top token has a 95% chance and top-p is 0.9. You raise top-k from 5 to 50. What changes?",
        th: "token อันดับหนึ่งมีโอกาส 95% และตั้ง top-p ไว้ที่ 0.9 ถ้าเพิ่ม top-k จาก 5 เป็น 50 อะไรเปลี่ยน",
        zh: "第一名的概率是 95%，top-p 为 0.9。把 top-k 从 5 提高到 50，什么会变？",
      },
      options: [
        {
          text: { en: "Rare tokens get a chance to appear", th: "token หายากเริ่มมีโอกาสโผล่มา", zh: "罕见的 token 开始有机会出现" },
          why: { en: "top-k lets them through, but top-p comes next and stops after the first token.", th: "top-k ปล่อยให้ผ่านก็จริง แต่ด่านต่อไปคือ top-p ซึ่งหยุดตั้งแต่ตัวแรก", zh: "top-k 放它们过去了，但接下来的 top-p 在第一个 token 之后就停了。" },
        },
        {
          text: { en: "Nothing", th: "ไม่เปลี่ยน", zh: "什么都不变" },
          why: { en: "One token already covers 90%, so top-p keeps only that one, whatever top-k allows.", th: "ตัวเดียวก็เกิน 90% แล้ว top-p จึงเก็บไว้แค่ตัวนั้น ไม่ว่า top-k จะยอมให้กี่ตัว", zh: "一个 token 就超过了 90%，所以 top-p 只留它，不管 top-k 允许多少。" },
          ok: true,
        },
        {
          text: { en: "The top token's chance falls below 95%", th: "โอกาสของตัวอันดับหนึ่งลดลงต่ำกว่า 95%", zh: "第一名的概率降到 95% 以下" },
          why: { en: "Cutting tokens can only raise the chances of those left. Here the survivor ends at 100%.", th: "การตัดทำให้ตัวที่เหลือมีโอกาสเพิ่มขึ้นเท่านั้น ในข้อนี้ตัวที่รอดได้ 100%", zh: "去掉 token 只会让留下的概率变大，这里留下的那个会变成 100%。" },
        },
      ],
    },
    {
      q: {
        en: "At every step, tokens that make no sense hold 2% of the chance between them. The model writes 100 tokens. How likely is at least one bad pick?",
        th: "ในแต่ละขั้น token ที่ไม่เข้าท่ารวมกันมีโอกาส 2% ถ้าโมเดลเขียน 100 token มีโอกาสเท่าไหร่ที่จะเลือกพลาดอย่างน้อยหนึ่งครั้ง",
        zh: "每一步里，不通顺的 token 合起来占 2% 的概率。模型写 100 个 token，至少选错一次的概率是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 86.7, tol: 1, calc: () => (1 - 0.98 ** 100) * 100,
      working: {
        en: "The chance of 100 clean steps is 0.98¹⁰⁰ = 13.3%. So 86.7% of texts hold at least one. That is why cutting the tail helps.",
        th: "โอกาสที่จะไม่พลาดเลย 100 ขั้นคือ 0.98¹⁰⁰ = 13.3% ดังนั้น 86.7% ของข้อความจะมีพลาดอย่างน้อยหนึ่งจุด นี่คือเหตุผลที่ควรตัดหางทิ้ง",
        zh: "100 步都不出错的概率是 0.98¹⁰⁰ = 13.3%，所以 86.7% 的文本至少错一处。这就是要剪掉尾部的原因。",
      },
      slips: [
        { near: 2, say: { en: "That is the risk of one step. There are a hundred of them.", th: "นั่นคือความเสี่ยงของขั้นเดียว แต่นี่มีร้อยขั้น", zh: "那是一步的风险，这里有一百步。" } },
        { near: 100, tol: 1, say: { en: "2% × 100 counts how many you expect on average. Some texts get lucky and have none.", th: "2% × 100 คือจำนวนเฉลี่ยที่คาดว่าจะเจอ แต่บางข้อความก็โชคดีไม่เจอเลย", zh: "2% × 100 是平均会出现几次；有些文本运气好，一次也没有。" } },
      ],
    },
    {
      q: {
        en: "You send the same prompt twice at temperature 0.8 and get two different answers. What is the most likely reason?",
        th: "คุณส่งพรอมต์เดิมสองครั้งที่ temperature 0.8 แล้วได้คำตอบไม่เหมือนกัน น่าจะเป็นเพราะอะไรที่สุด",
        zh: "temperature 为 0.8 时，同一个提示发了两次，得到两个不同的回答。最可能的原因是什么？",
      },
      options: [
        {
          text: { en: "The model changed between the two calls", th: "โมเดลถูกเปลี่ยนระหว่างสองครั้งนั้น", zh: "两次之间模型换了" },
          why: { en: "Possible, but you don't need it to explain this. Two runs of the very same model differ too.", th: "เป็นไปได้ แต่ไม่จำเป็นต้องมีเรื่องนี้ก็ต่างกันได้ โมเดลเดิมเป๊ะรันสองครั้งก็ไม่เหมือนกัน", zh: "有可能，但不需要这个解释。同一个模型跑两次也会不同。" },
        },
        {
          text: { en: "Each token is drawn by chance", th: "แต่ละ token ถูกสุ่มเลือก", zh: "每个 token 都是按概率抽出来的" },
          why: { en: "The chances are the same both times, but the draw isn't. One different token early on changes all that follows.", th: "โอกาสเท่ากันทั้งสองครั้ง แต่ผลการสุ่มไม่เท่ากัน แค่ต่างกันตัวเดียวช่วงต้น ที่เหลือก็เปลี่ยนตามหมด", zh: "两次的概率一样，抽出来的却不同。前面差一个 token，后面就全变了。" },
          ok: true,
        },
        {
          text: { en: "0.8 is too high for a language model", th: "0.8 สูงเกินไปสำหรับโมเดลภาษา", zh: "0.8 对语言模型来说太高了" },
          why: { en: "0.8 is an ordinary setting. Any temperature above 0 leaves room for a different draw.", th: "0.8 เป็นค่าที่ใช้กันทั่วไป ขอแค่มากกว่า 0 ก็สุ่มได้ไม่เหมือนเดิมแล้ว", zh: "0.8 很常见。只要大于 0，就可能抽到不同的结果。" },
        },
      ],
    },
    {
      q: {
        en: "Four tokens are equally likely, 25% each. What does the bench show for randomness (entropy)?",
        th: "token สี่ตัวมีโอกาสเท่ากันตัวละ 25% ช่องความสุ่ม (entropy) จะขึ้นเท่าไหร่",
        zh: "四个 token 概率相同，各 25%。实验台上的随机程度（熵）是多少？",
      },
      unit: { en: "bits", th: "bit", zh: "bit" },
      answer: 2, tol: 0.01, calc: () => -4 * 0.25 * Math.log2(0.25),
      working: {
        en: "Think of yes-or-no questions: two are enough to pin down one of four. So 2 bits. Eight equal tokens would give 3.",
        th: "ลองนึกถึงคำถามใช่หรือไม่ใช่ ถามสองข้อก็รู้ว่าเป็นตัวไหนในสี่ตัว จึงเป็น 2 bit ถ้ามีแปดตัวเท่ากันจะได้ 3",
        zh: "想成是非题：问两次就能确定是四个中的哪一个，所以是 2 bit。八个同样可能的 token 就是 3。",
      },
      slips: [
        { near: 4, say: { en: "4 is how many tokens there are. Bits count the yes-or-no questions needed to find one.", th: "4 คือจำนวน token ส่วน bit นับว่าต้องถามใช่หรือไม่ใช่กี่ข้อจึงจะเจอ", zh: "4 是 token 的个数；bit 数的是要问几次是非题才能找到它。" } },
        { near: 0, say: { en: "0 means no surprise at all, as when one token has 100%.", th: "0 แปลว่าเดาได้แน่นอน เช่นตอนที่ token เดียวมี 100%", zh: "0 表示毫无悬念，比如某个 token 占 100%。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
