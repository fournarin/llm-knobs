// Lesson 10 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.evals = [
    {
      q: {
        en: "With 100 questions a score can be off by about 9 points either way. How far off can it be with 400 questions?",
        th: "ถ้ามี 100 คำถาม คะแนนคลาดได้ราว 9 แต้มทั้งสองฝั่ง ถ้าเพิ่มเป็น 400 คำถามจะคลาดได้กี่แต้ม",
        zh: "100 道题时，分数可能上下偏差约 9 分。400 道题时会偏差多少？",
      },
      unit: { en: "points", th: "แต้ม", zh: "分" },
      answer: 4.5, tol: 0.1, calc: () => 9 / Math.sqrt(400 / 100),
      working: {
        en: "The margin shrinks with the square root: four times the questions, half the margin. 9 / 2 = 4.5.",
        th: "ช่วงคลาดแคบลงตามรากที่สอง คำถามสี่เท่าได้ช่วงแคบลงครึ่งหนึ่ง 9 / 2 = 4.5",
        zh: "误差按平方根缩小：题数四倍，误差减半。9 / 2 = 4.5。",
      },
      slips: [
        { near: 2.25, say: { en: "That would need 1,600 questions. The margin follows the square root, not the count.", th: "แบบนั้นต้องใช้ 1,600 คำถาม เพราะมันลดตามรากที่สอง ไม่ใช่ตามจำนวน", zh: "那要 1,600 道题。误差随平方根变化，而不是随题数。" } },
        { near: 9, say: { en: "More questions do help, just more slowly than you might hope.", th: "คำถามมากขึ้นช่วยได้ แค่ช้ากว่าที่หวัง", zh: "题多确实有用，只是比想象中慢。" } },
      ],
    },
    {
      q: {
        en: "One prompt is right 80% of the time and another 60%. The judge gives the wrong verdict 25% of the time. How big does the gap look, in points?",
        th: "พรอมต์หนึ่งตอบถูก 80% อีกอันถูก 60% แต่คนให้คะแนนตัดสินผิด 25% ช่องว่างที่เห็นจะเหลือกี่แต้ม",
        zh: "一个提示正确率 80%，另一个 60%。评委有 25% 的判定是错的。看到的差距是多少分？",
      },
      unit: { en: "points", th: "แต้ม", zh: "分" },
      answer: 10, tol: 0.1, calc: () => ((0.8 * 0.75 + 0.2 * 0.25) - (0.6 * 0.75 + 0.4 * 0.25)) * 100,
      working: {
        en: "80% becomes 0.8 × 0.75 + 0.2 × 0.25 = 65%. 60% becomes 55%. The 20 points shrink to 10.",
        th: "80% กลายเป็น 0.8 × 0.75 + 0.2 × 0.25 = 65% ส่วน 60% กลายเป็น 55% จาก 20 แต้มเหลือ 10",
        zh: "80% 变成 0.8 × 0.75 + 0.2 × 0.25 = 65%，60% 变成 55%。20 分缩成 10 分。",
      },
      slips: [
        { near: 20, say: { en: "That is the real gap. Wrong verdicts pull both scores towards 50%.", th: "นั่นคือช่องว่างจริง แต่การตัดสินผิดดึงทั้งสองคะแนนเข้าหา 50%", zh: "那是真实差距。误判会把两个分数都拉向 50%。" } },
        { near: 15, say: { en: "Right answers marked wrong are only half of it. Some wrong answers are marked right as well.", th: "ข้อถูกที่โดนตัดสินผิดเป็นแค่ครึ่งเดียว ยังมีข้อผิดที่โดนตัดสินว่าถูกด้วย", zh: "对的被判错只是一半，还有错的被判对。" } },
      ],
    },
    {
      q: {
        en: "You write ten variants of a prompt that are in fact equally good, test each on 50 questions and keep the best score. What will you see?",
        th: "คุณเขียนพรอมต์สิบแบบที่จริง ๆ แล้วดีเท่ากัน ทดสอบแบบละ 50 คำถาม แล้วเก็บอันที่คะแนนสูงสุด จะเห็นอะไร",
        zh: "你写了十个其实一样好的提示，各测 50 道题，留下得分最高的。你会看到什么？",
      },
      options: [
        {
          text: { en: "Ten nearly equal scores", th: "สิบคะแนนที่แทบเท่ากัน", zh: "十个几乎相同的分数" },
          why: { en: "With 50 questions each score wobbles by a dozen points or so.", th: "ใช้แค่ 50 คำถาม แต่ละคะแนนแกว่งได้เป็นสิบแต้ม", zh: "只有 50 道题，每个分数会波动十几分。" },
        },
        {
          text: { en: "A winner that looks clearly better", th: "มีผู้ชนะที่ดูดีกว่าชัดเจน", zh: "一个看起来明显更好的赢家" },
          why: { en: "The highest of ten random scores is high by definition. Test the winner again on new questions and the lead melts.", th: "คะแนนสูงสุดจากสิบค่าที่สุ่มมาย่อมสูงอยู่แล้ว ลองทดสอบผู้ชนะด้วยคำถามชุดใหม่ ความได้เปรียบจะหายไป", zh: "十个随机分数里最高的那个，本来就会高。换一批新题再测，领先就消失了。" },
          ok: true,
        },
        {
          text: { en: "The scores get worse with every try", th: "คะแนนแย่ลงทุกครั้งที่ลอง", zh: "越试分数越低" },
          why: { en: "The tests don't know about each other. Each one is a fresh draw.", th: "แต่ละการทดสอบไม่เกี่ยวกัน เป็นการสุ่มใหม่ทุกครั้ง", zh: "各次测试互不影响，每次都是重新抽样。" },
        },
      ],
    },
    {
      q: {
        en: "Why give both prompts the same questions instead of two random sets?",
        th: "ทำไมควรให้ทั้งสองพรอมต์ตอบคำถามชุดเดียวกัน แทนที่จะสุ่มคนละชุด",
        zh: "为什么要让两个提示做同一批题，而不是随机两批？",
      },
      options: [
        {
          text: { en: "It makes each score higher", th: "ทำให้ทั้งสองคะแนนสูงขึ้น", zh: "这样分数都会更高" },
          why: { en: "The scores stay the same on average. Only the comparison gets steadier.", th: "คะแนนเฉลี่ยเท่าเดิม แต่การเทียบนิ่งขึ้น", zh: "平均分不变，只是比较更稳定。" },
        },
        {
          text: { en: "Hard and easy questions then hit both the same way", th: "ข้อยากข้อง่ายจะส่งผลกับทั้งสองแบบเท่ากัน", zh: "难题和容易题对两边的影响就一样" },
          why: { en: "Part of the noise is which questions you happened to draw. Shared questions cancel that part.", th: "ส่วนหนึ่งของการแกว่งมาจากการบังเอิญสุ่มได้ข้อไหน ใช้ชุดเดียวกันก็ตัดส่วนนั้นออกได้", zh: "波动的一部分来自碰巧抽到哪些题，用同一批题就能抵消。" },
          ok: true,
        },
        {
          text: { en: "The model remembers the questions and gets faster", th: "โมเดลจำคำถามได้เลยเร็วขึ้น", zh: "模型记住了题目，会更快" },
          why: { en: "The model keeps nothing between calls, and speed isn't what is being measured.", th: "โมเดลไม่ได้จำอะไรข้ามการเรียก และเราไม่ได้วัดความเร็ว", zh: "模型在调用之间什么都不记得，而且这里测的不是速度。" },
        },
      ],
    },
    {
      q: {
        en: "Your bot must answer with an order number and a delivery date. What is the first check to build?",
        th: "บอตของคุณต้องตอบพร้อมเลขคำสั่งซื้อและวันส่ง ควรทำการตรวจแบบไหนก่อน",
        zh: "你的机器人回答时必须带订单号和送达日期。先做哪种检查？",
      },
      options: [
        {
          text: { en: "A model that rates each answer from 1 to 10", th: "โมเดลที่ให้คะแนนแต่ละคำตอบ 1 ถึง 10", zh: "让模型给每个回答打 1 到 10 分" },
          why: { en: "It costs money, drifts, and a 7 doesn't tell you that the date is missing.", th: "เสียเงิน ให้คะแนนไม่คงที่ และเลข 7 ไม่ได้บอกว่าวันที่หายไป", zh: "要花钱、会飘，而且一个 7 分并不能告诉你缺了日期。" },
        },
        {
          text: { en: "A program that looks up both in the answer and compares them with the database", th: "โปรแกรมที่หาทั้งสองอย่างในคำตอบแล้วเทียบกับฐานข้อมูล", zh: "用程序在回答里找出两者，并和数据库比对" },
          why: { en: "It is exact, instant and free to repeat. Keep the model judge for tone.", th: "แม่น เร็ว และทำซ้ำได้ฟรี เก็บโมเดลให้คะแนนไว้ดูเรื่องน้ำเสียง", zh: "精确、即时、可免费重复。语气之类再交给模型评委。" },
          ok: true,
        },
        {
          text: { en: "Asking users to rate the chat", th: "ให้ผู้ใช้ให้คะแนนแชต", zh: "请用户给对话打分" },
          why: { en: "Useful later, but few people answer, and they can't know that the date was wrong.", th: "มีประโยชน์ทีหลัง แต่คนตอบน้อย และเขาไม่รู้ว่าวันที่ผิด", zh: "以后有用，但回复的人少，他们也不知道日期错了。" },
        },
      ],
    },
    {
      q: {
        en: "A model compares two answers and picks A 70% of the time. How do you find out whether it just likes whatever comes first?",
        th: "โมเดลเทียบสองคำตอบแล้วเลือก A 70% ของครั้ง จะรู้ได้ยังไงว่ามันแค่ชอบอันที่มาก่อน",
        zh: "模型比较两个回答，70% 选 A。怎么判断它是不是只是偏爱先出现的？",
      },
      options: [
        {
          text: { en: "Swap the two and ask again", th: "สลับสองคำตอบแล้วถามใหม่", zh: "交换顺序再问一次" },
          why: { en: "A fair judge then picks B's place 70% of the time. Count only the verdicts that survive the swap.", th: "ถ้ามันยุติธรรม พอสลับแล้วจะเลือกตำแหน่งของ B 70% ให้นับเฉพาะผลที่สลับแล้วยังเหมือนเดิม", zh: "公平的评委换序后会有 70% 选 B 的位置。只统计换序后仍一致的判定。" },
          ok: true,
        },
        {
          text: { en: "Ask it to explain its choice", th: "ให้มันอธิบายเหตุผล", zh: "让它解释理由" },
          why: { en: "It will give a good reason either way, and the reason won't mention the order.", th: "มันจะมีเหตุผลดี ๆ ให้เสมอ แต่จะไม่พูดถึงลำดับ", zh: "无论选哪个它都能给出好理由，却不会提到顺序。" },
        },
        {
          text: { en: "Raise the number of tests", th: "เพิ่มจำนวนเทสต์", zh: "增加测试数量" },
          why: { en: "More tests measure the habit more exactly. They don't remove it.", th: "เทสต์มากขึ้นแค่วัดนิสัยนี้ได้แม่นขึ้น ไม่ได้ทำให้หายไป", zh: "题多只会把这个习惯测得更准，并不能去掉它。" },
        },
      ],
    },
    {
      q: {
        en: "For three months you tuned the prompt against the same 100 questions. The score is now 97%, but users complain as before. What happened?",
        th: "คุณปรับพรอมต์กับคำถาม 100 ข้อเดิมมาสามเดือน ตอนนี้ได้ 97% แต่ผู้ใช้ยังบ่นเหมือนเดิม เกิดอะไรขึ้น",
        zh: "三个月来你一直对着同样的 100 道题调提示，现在得分 97%，用户却照样抱怨。发生了什么？",
      },
      options: [
        {
          text: { en: "Users expect more than before", th: "ผู้ใช้คาดหวังมากขึ้น", zh: "用户期望更高了" },
          why: { en: "Maybe, but check the test first. It has been seen a hundred times.", th: "อาจใช่ แต่ให้ดูชุดทดสอบก่อน เพราะเห็นซ้ำมาเป็นร้อยรอบแล้ว", zh: "也许，但先看看测试集，它已经被反复看过上百次了。" },
        },
        {
          text: { en: "The prompt now fits those 100 questions, not the job", th: "พรอมต์เข้ากับ 100 ข้อนั้น ไม่ใช่กับงานจริง", zh: "提示适应了那 100 道题，而不是真实任务" },
          why: { en: "Keep some questions you never tune against, and add fresh ones from real chats every month.", th: "เก็บคำถามบางส่วนไว้ไม่ใช้ปรับ และเติมข้อใหม่จากแชตจริงทุกเดือน", zh: "留一些从不拿来调整的题，并每月从真实对话里补充新题。" },
          ok: true,
        },
        {
          text: { en: "97% is within the margin of the old score", th: "97% อยู่ในช่วงคลาดของคะแนนเดิม", zh: "97% 在旧分数的误差范围内" },
          why: { en: "The rise is probably real for these questions. It just doesn't carry over to others.", th: "คะแนนที่เพิ่มน่าจะจริงสำหรับข้อชุดนี้ แค่ไม่ได้ส่งต่อไปถึงข้ออื่น", zh: "对这些题来说提升多半是真的，只是没有推广到别的题。" },
        },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
