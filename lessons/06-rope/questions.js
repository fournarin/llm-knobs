// Lesson 06 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.rope = [
    {
      q: {
        en: "The query is at position 120 and the key at position 100. You paste 5,000 tokens in front of both. What happens to their score?",
        th: "query อยู่ตำแหน่ง 120 และ key อยู่ตำแหน่ง 100 ถ้าแปะข้อความ 5,000 token ไว้ข้างหน้าทั้งคู่ คะแนนระหว่างสองตัวนี้จะเป็นยังไง",
        zh: "query 在位置 120，key 在位置 100。你在它们前面粘贴了 5,000 个 token，它们之间的分数会怎样？",
      },
      options: [
        {
          text: { en: "It drops, because they are far from the start now", th: "ลดลง เพราะตอนนี้อยู่ไกลจากจุดเริ่มต้น", zh: "下降，因为它们离开头远了" },
          why: { en: "Distance from the start cancels out. Both arrows turn by the same extra amount.", th: "ระยะจากจุดเริ่มต้นหักล้างกันหมด เพราะลูกศรทั้งสองหมุนเพิ่มเท่ากัน", zh: "离开头的距离会互相抵消，两根箭头多转的角度一样。" },
        },
        {
          text: { en: "It stays the same", th: "เท่าเดิม", zh: "不变" },
          why: { en: "They are still 20 tokens apart, and with RoPE only that distance changes the score.", th: "ทั้งคู่ยังห่างกัน 20 token และสำหรับ RoPE มีแค่ระยะห่างนี้ที่เปลี่ยนคะแนน", zh: "它们仍然相隔 20 个 token，而在 RoPE 里只有这个距离会影响分数。" },
          ok: true,
        },
        {
          text: { en: "It changes at random", th: "เปลี่ยนแบบสุ่ม", zh: "随机变化" },
          why: { en: "The angles are fixed by the position, with no randomness. Try “move both later” on the bench.", th: "มุมถูกกำหนดด้วยตำแหน่ง ไม่มีการสุ่มเลย ลองลากปุ่ม “เลื่อนทั้งคู่ไปข้างหลัง” ด้านบนดู", zh: "角度由位置决定，没有随机成分。可以在上面拖动“两个一起往后移”试试。" },
        },
      ],
    },
    {
      q: {
        en: "One pair turns by 0.01 radians per token. After how many tokens has it gone all the way round? (A full turn is 2π, about 6.283.)",
        th: "คู่หนึ่งหมุน 0.01 เรเดียนต่อ token ต้องผ่านไปกี่ token ถึงจะครบรอบ (หนึ่งรอบคือ 2π ประมาณ 6.283)",
        zh: "某一对每个 token 转 0.01 弧度。过多少个 token 才转满一圈？（一整圈是 2π，约 6.283）",
      },
      unit: { en: "tokens", th: "token", zh: "个" },
      answer: 628, tol: 4,
      working: {
        en: "6.283 / 0.01 = 628 tokens. Slower pairs take thousands, and those are the ones that never finish a turn in training.",
        th: "6.283 / 0.01 = 628 token คู่ที่ช้ากว่านี้ใช้หลายพัน token และเป็นคู่ที่หมุนไม่ครบรอบตอนเทรน",
        zh: "6.283 / 0.01 = 628 个 token。更慢的对要几千个，训练时转不满一圈的就是它们。",
      },
      slips: [
        { near: 100, tol: 2, say: { en: "That gets you one radian. A full turn is 2π of them.", th: "นั่นได้แค่ 1 เรเดียน หนึ่งรอบเต็มคือ 2π เรเดียน", zh: "那只转了 1 弧度，一整圈是 2π 弧度。" } },
        { near: 36000, tol: 100, say: { en: "360 is in degrees, but 0.01 is in radians. Use 2π for the full turn.", th: "360 เป็นองศา แต่ 0.01 เป็นเรเดียน ใช้ 2π แทนหนึ่งรอบ", zh: "360 是度，0.01 是弧度。一整圈要用 2π。" } },
        { near: 314, tol: 3, say: { en: "That is half a turn. The way back round is another π.", th: "นั่นแค่ครึ่งรอบ ยังเหลืออีก π ถึงจะครบ", zh: "那是半圈，转回来还要一个 π。" } },
        { near: 0.0628, tol: 0.001, say: { en: "Divide instead of multiplying: how many steps of 0.01 fit into 6.283?", th: "ต้องหาร ไม่ใช่คูณ 6.283 แบ่งเป็นก้าวละ 0.01 ได้กี่ก้าว", zh: "应该除，不是乘：6.283 里有多少个 0.01？" } },
      ],
    },
    {
      q: {
        en: "You divide every position by 4 so a model trained on 4k tokens can read 16k. What does it get worse at?",
        th: "หารทุกตำแหน่งด้วย 4 เพื่อให้โมเดลที่เทรนมา 4k token อ่านได้ถึง 16k แบบนี้มันจะทำอะไรได้แย่ลง",
        zh: "把所有位置除以 4，让只训练过 4k token 的模型能读 16k。它在哪方面变差了？",
      },
      options: [
        {
          text: { en: "Telling the start of the prompt from the end", th: "แยกต้นพรอมต์กับท้ายพรอมต์", zh: "分清提示的开头和结尾" },
          why: { en: "That is what the trick repairs. The far positions land back inside the range it was trained on.", th: "อันนี้คือสิ่งที่วิธีนี้ช่วยแก้ ตำแหน่งไกล ๆ กลับเข้ามาอยู่ในช่วงที่เคยเทรน", zh: "这正是它修好的部分：远处的位置回到了训练过的范围里。" },
        },
        {
          text: { en: "Telling neighbouring tokens apart", th: "แยก token ที่อยู่ติดกัน", zh: "分清相邻的 token" },
          why: { en: "Next-door tokens are now a quarter of a step apart, so even the fast pairs barely turn between them.", th: "token ที่ติดกันตอนนี้ห่างกันแค่หนึ่งในสี่ก้าว แม้แต่คู่ที่หมุนเร็วก็แทบไม่ขยับ", zh: "相邻的 token 现在只差四分之一步，连转得快的对在它们之间也几乎不动。" },
          ok: true,
        },
        {
          text: { en: "Fitting in memory, since positions take more space", th: "ใส่ใน memory เพราะตำแหน่งกินที่มากขึ้น", zh: "放进显存，因为位置占的空间更大" },
          why: { en: "Turning a vector doesn't make it longer. What grows is the cache, because there are more tokens.", th: "การหมุนเวกเตอร์ไม่ได้ทำให้มันยาวขึ้น ที่โตขึ้นคือ cache เพราะ token มากขึ้น", zh: "旋转向量不会让它变长。变大的是缓存，因为 token 变多了。" },
        },
      ],
    },
    {
      q: {
        en: "The query is at position 900 and the key at 650. Every position is divided by 4 before turning. How many tokens apart do they look now?",
        th: "query อยู่ตำแหน่ง 900 ส่วน key อยู่ตำแหน่ง 650 ทุกตำแหน่งถูกหาร 4 ก่อนหมุน ตอนนี้ดูเหมือนห่างกันกี่ token",
        zh: "query 在位置 900，key 在 650。旋转前所有位置都除以 4，现在它们看起来相隔多少个 token？",
      },
      unit: { en: "tokens", th: "token", zh: "个" },
      answer: 62.5, tol: 0.6, calc: () => 900 / 4 - 650 / 4,
      working: {
        en: "They are 250 apart, and 250 / 4 = 62.5. The model sees a gap it knows from training, but a blurrier one.",
        th: "ห่างกัน 250 และ 250 / 4 = 62.5 โมเดลจึงเห็นระยะที่คุ้นจากตอนเทรน แต่ละเอียดน้อยลง",
        zh: "相距 250，250 / 4 = 62.5。模型看到的是训练时见过的距离，只是没那么清晰。",
      },
      slips: [
        { near: 250, say: { en: "That is the real gap, before the positions are divided.", th: "นั่นคือระยะจริงก่อนหาร", zh: "那是除之前的真实距离。" } },
        { near: 225, say: { en: "That is the query's new position. The key moves as well.", th: "นั่นคือตำแหน่งใหม่ของ query แต่ key ก็ขยับด้วย", zh: "那是 query 的新位置，key 也跟着变了。" } },
      ],
    },
    {
      q: {
        en: "Each head works with vectors of 128 numbers. RoPE turns the numbers two at a time. How many dials does a head have?",
        th: "แต่ละ head ใช้เวกเตอร์ยาว 128 ตัวเลข RoPE หมุนทีละสองตัวเลข head หนึ่งมีหน้าปัดกี่อัน",
        zh: "每个头使用 128 个数的向量，RoPE 每次转两个数。一个头有多少个表盘？",
      },
      unit: { en: "dials", th: "อัน", zh: "个" },
      answer: 64, tol: 0, calc: () => 128 / 2,
      working: {
        en: "Two numbers make one point on a dial, so 128 / 2 = 64. Each turns at its own speed.",
        th: "สองตัวเลขคือหนึ่งจุดบนหน้าปัด 128 / 2 = 64 แต่ละอันหมุนเร็วไม่เท่ากัน",
        zh: "两个数构成表盘上的一个点，所以 128 / 2 = 64，每个转速不同。",
      },
      slips: [
        { near: 128, say: { en: "One number alone can't be turned. It takes two to make a direction.", th: "ตัวเลขเดียวหมุนไม่ได้ ต้องมีสองตัวถึงจะมีทิศ", zh: "一个数没法旋转，两个数才有方向。" } },
        { near: 32, say: { en: "32 is a usual number of heads in a layer. Here you split one head's 128 numbers into twos.", th: "32 คือจำนวน head ที่พบบ่อยใน layer แต่โจทย์ให้แบ่ง 128 ตัวเลขของ head เดียวเป็นคู่", zh: "32 是一层里常见的头数。这里要把一个头的 128 个数两两分组。" } },
      ],
    },
    {
      q: {
        en: "Which pairs help the model tell the token right before from the one two back?",
        th: "คู่ไหนช่วยให้โมเดลแยก token ที่อยู่ติดกันออกจากตัวที่อยู่ถัดไปอีกหนึ่ง",
        zh: "哪些数对帮助模型区分“前一个 token”和“再前一个 token”？",
      },
      options: [
        {
          text: { en: "The fast ones", th: "คู่ที่หมุนเร็ว", zh: "转得快的" },
          why: { en: "They turn a lot from one token to the next, so one step makes a clear difference.", th: "หมุนไปมากในหนึ่ง token ขยับแค่ก้าวเดียวก็เห็นต่างชัด", zh: "每过一个 token 就转很多，差一步也很明显。" },
          ok: true,
        },
        {
          text: { en: "The slow ones", th: "คู่ที่หมุนช้า", zh: "转得慢的" },
          why: { en: "They hardly move over one token. They are the ones that tell far from very far.", th: "แทบไม่ขยับในหนึ่ง token คู่พวกนี้ใช้แยกไกลกับไกลมาก", zh: "一个 token 几乎不动；它们用来区分远和更远。" },
        },
        {
          text: { en: "All of them equally", th: "ทุกคู่เท่ากัน", zh: "都一样" },
          why: { en: "The slowest pairs turn less than a thousandth of a circle per token. They can't show such a small step.", th: "คู่ที่ช้าสุดหมุนไม่ถึงหนึ่งในพันของรอบต่อ token จึงบอกระยะใกล้ขนาดนี้ไม่ได้", zh: "最慢的每个 token 转不到千分之一圈，看不出这么小的一步。" },
        },
      ],
    },
    {
      q: {
        en: "One pair turns 0.02 radians per token. The query and key start out identical and sit 50 tokens apart. The pair's score is the cosine of the angle between them. What is it?",
        th: "คู่หนึ่งหมุน 0.02 เรเดียนต่อ token query กับ key เหมือนกันตอนเริ่มและห่างกัน 50 token คะแนนของคู่นี้คือ cosine ของมุมระหว่างกัน ได้เท่าไหร่",
        zh: "某数对每个 token 转 0.02 弧度。query 和 key 原本相同，相隔 50 个 token。这一对的分数是夹角的余弦，是多少？",
      },
      unit: { en: "points", th: "คะแนน", zh: "分" },
      answer: 0.54, tol: 0.01, calc: () => Math.cos(50 * 0.02),
      working: {
        en: "The angle is 50 × 0.02 = 1 radian, and cos(1) = 0.54.",
        th: "มุมคือ 50 × 0.02 = 1 เรเดียน และ cos(1) = 0.54",
        zh: "夹角是 50 × 0.02 = 1 弧度，cos(1) = 0.54。",
      },
      slips: [
        { near: 1, tol: 0.004, say: { en: "1 is the angle in radians. Now take its cosine.", th: "1 คือมุมเป็นเรเดียน เอาไปหา cosine ต่อ", zh: "1 是弧度数，还要取余弦。" } },
        { near: 0.02, tol: 0.001, say: { en: "That is how far it turns over a single token.", th: "นั่นคือมุมที่หมุนใน token เดียว", zh: "那是一个 token 转过的角度。" } },
      ],
    },
    {
      q: {
        en: "Take the position signal away completely. Which two inputs look the same to the last token?",
        th: "ถ้าเอาสัญญาณบอกตำแหน่งออกหมด ข้อความคู่ไหนที่ token สุดท้ายมองว่าเหมือนกัน",
        zh: "把位置信号完全拿掉，对最后一个 token 来说，哪两段输入是一样的？",
      },
      options: [
        {
          text: { en: "“the cat slept” and “the dog slept”", th: "“แมว นอน แล้ว” กับ “หมา นอน แล้ว”", zh: "“猫 睡 了”和“狗 睡 了”" },
          why: { en: "Different words have different keys and values, with or without positions.", th: "คนละคำก็มี key กับ value ต่างกันอยู่แล้ว จะมีตำแหน่งหรือไม่ก็ตาม", zh: "词不同，key 和 value 就不同，和位置无关。" },
        },
        {
          text: { en: "“dog bites man today” and “man bites dog today”", th: "“หมา กัด คน วันนี้” กับ “คน กัด หมา วันนี้”", zh: "“狗 咬 人 今天”和“人 咬 狗 今天”" },
          why: { en: "The same words are there, only in another order. Attention adds up what it finds, and a sum doesn't care about order.", th: "มีคำชุดเดียวกันแค่สลับลำดับ attention เอาสิ่งที่เจอมารวมกัน และผลรวมไม่สนลำดับ", zh: "词都一样，只是顺序不同。注意力把找到的东西加起来，而求和不在乎顺序。" },
          ok: true,
        },
        {
          text: { en: "“yes” and “yes yes yes”", th: "“ใช่” กับ “ใช่ ใช่ ใช่”", zh: "“是”和“是 是 是”" },
          why: { en: "Close, and attention alone would indeed struggle here too. But the question asks about order: which pair has exactly the same words?", th: "ใกล้เคียง attention อย่างเดียวก็แยกคู่นี้ยากเหมือนกัน แต่จุดสำคัญคือลำดับ คู่ไหนมีคำครบเหมือนกันทุกคำ", zh: "有点接近，单靠注意力确实也难分辨。但这里的关键是顺序：哪一对用的词完全相同？" },
        },
      ],
    },
    {
      q: {
        en: "A model trained on 4,096 tokens gets a prompt of 8,000, and there is plenty of memory. Why does it lose the thread?",
        th: "โมเดลที่เทรนมาด้วย 4,096 token ได้พรอมต์ยาว 8,000 และ memory ก็เหลือเฟือ ทำไมมันยังหลุดประเด็น",
        zh: "模型用 4,096 个 token 训练，现在收到 8,000 个 token 的提示，显存也够。为什么它会乱？",
      },
      options: [
        {
          text: { en: "The position numbers get too big to store", th: "เลขตำแหน่งใหญ่เกินกว่าจะเก็บได้", zh: "位置数字太大，存不下" },
          why: { en: "8,000 is a small number for a computer, and a turn always lands somewhere on the circle.", th: "8,000 เป็นเลขเล็กมากสำหรับคอมพิวเตอร์ และหมุนยังไงก็อยู่บนวงกลม", zh: "8,000 对计算机来说很小，而且怎么转都在圆上。" },
        },
        {
          text: { en: "The slow pairs reach angles it never saw in training", th: "คู่ที่หมุนช้าไปถึงมุมที่ไม่เคยเห็นตอนเทรน", zh: "慢的数对转到了训练时没见过的角度" },
          why: { en: "They hadn't finished a turn by 4,096. Past that, the model reads angles it has no experience with.", th: "ตอน 4,096 คู่พวกนี้ยังหมุนไม่ครบรอบ เลยไปกว่านั้นโมเดลต้องอ่านมุมที่ไม่เคยเจอ", zh: "到 4,096 时它们还没转完一圈，再往后就是模型从没读过的角度。" },
          ok: true,
        },
        {
          text: { en: "It starts forgetting the first tokens to make room", th: "มันเริ่มลืม token แรก ๆ เพื่อให้มีที่ว่าง", zh: "它开始忘掉最前面的 token 来腾地方" },
          why: { en: "Nothing is dropped. Every token is still there. It is the distances that can't be read well.", th: "ไม่มีอะไรถูกทิ้ง ทุก token ยังอยู่ครบ แค่อ่านระยะห่างได้ไม่ดี", zh: "什么都没丢，token 都还在，只是距离读不准了。" },
        },
      ],
    },
    {
      q: {
        en: "The fastest pair turns 1 radian per token. After about how many tokens is it back where it started?",
        th: "คู่ที่เร็วที่สุดหมุน 1 เรเดียนต่อ token ผ่านไปราวกี่ token จึงกลับมาที่เดิม",
        zh: "最快的数对每个 token 转 1 弧度，大约过多少个 token 会回到原处？",
      },
      unit: { en: "tokens", th: "token", zh: "个" },
      answer: 6.28, tol: 0.3, calc: () => 2 * Math.PI,
      working: {
        en: "A full turn is 2π = 6.28 radians, so a little over 6 tokens. On its own it can't tell 1 token away from about 7.",
        th: "หนึ่งรอบคือ 2π = 6.28 เรเดียน จึงใช้ 6 token กว่า ๆ ถ้ามีแค่คู่นี้จะแยกระยะ 1 กับราว 7 ไม่ออก",
        zh: "一圈是 2π = 6.28 弧度，所以是 6 个多 token。单靠它分不清相隔 1 个还是约 7 个。",
      },
      slips: [
        { near: 360, tol: 1, say: { en: "360 is a full turn in degrees. The speed here is in radians.", th: "360 คือหนึ่งรอบในหน่วยองศา แต่ความเร็วในโจทย์เป็นเรเดียน", zh: "360 是角度制的一圈，这里的速度用的是弧度。" } },
        { near: 3.14, tol: 0.1, say: { en: "That is half a turn.", th: "นั่นคือครึ่งรอบ", zh: "那是半圈。" } },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
