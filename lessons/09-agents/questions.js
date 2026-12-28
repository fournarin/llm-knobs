// Lesson 09 questions. Format: see assets/quiz.js. Checked in tests/questions.test.js.
(function (root) {
  root.QUESTIONS = root.QUESTIONS || {};
  root.QUESTIONS.agents = [
    {
      q: {
        en: "A job takes 10 steps and each one goes right 90% of the time. How often does the whole job go right?",
        th: "งานหนึ่งมี 10 ขั้น แต่ละขั้นถูก 90% ของครั้ง ทั้งงานจะถูกหมดบ่อยแค่ไหน",
        zh: "一项任务有 10 步，每步有 90% 的机会做对。整项任务全对的概率是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 34.9, tol: 0.6, calc: () => 0.9 ** 10 * 100,
      working: {
        en: "All ten have to go right: 0.9 multiplied by itself ten times is 0.349, about 35%.",
        th: "ต้องถูกครบสิบขั้น 0.9 คูณกันสิบครั้งได้ 0.349 หรือราว 35%",
        zh: "十步都得对：0.9 自乘十次是 0.349，约 35%。",
      },
      slips: [
        { near: 90, say: { en: "That is one step.", th: "นั่นคือขั้นเดียว", zh: "那是一步的概率。" } },
        { near: 0, say: { en: "Ten times 10% isn't 100% failure. Some jobs are lucky all the way.", th: "10% สิบครั้งไม่ได้แปลว่าพลาดแน่ 100% บางงานก็โชคดีตลอดทาง", zh: "十个 10% 不等于必定失败，有些任务一路都运气好。" } },
      ],
    },
    {
      q: {
        en: "A step fails 10% of the time. A test catches every failure and the step is tried once more. How often does the step still fail?",
        th: "ขั้นหนึ่งพลาด 10% ของครั้ง มีเทสต์จับได้ทุกครั้งแล้วลองใหม่อีกหนึ่งครั้ง ขั้นนี้ยังพลาดบ่อยแค่ไหน",
        zh: "某一步有 10% 的概率失败。测试能发现每次失败，并重试一次。这一步最终仍失败的概率是多少？",
      },
      unit: { en: "%", th: "%", zh: "%" },
      answer: 1, tol: 0.02, calc: () => 0.1 * 0.1 * 100,
      working: {
        en: "Both tries have to fail: 0.1 × 0.1 = 1%.",
        th: "ต้องพลาดทั้งสองครั้ง 0.1 × 0.1 = 1%",
        zh: "要两次都失败：0.1 × 0.1 = 1%。",
      },
      slips: [
        { near: 5, say: { en: "A second try doesn't halve the failures. Only one in ten of them fails again.", th: "ลองครั้งที่สองไม่ได้ลดความผิดพลาดแค่ครึ่ง มีแค่หนึ่งในสิบที่พลาดซ้ำ", zh: "重试不是把失败减半，其中只有十分之一会再次失败。" } },
        { near: 20, say: { en: "Trying again can't make it fail more often.", th: "ลองใหม่ไม่มีทางทำให้พลาดบ่อยขึ้น", zh: "重试不会让失败变多。" } },
      ],
    },
    {
      q: {
        en: "Instructions take 1,000 tokens. Each step adds a decision of 100 and a tool result of 900. How long is the prompt at step 4?",
        th: "คำสั่งยาว 1,000 token แต่ละขั้นเพิ่มการตัดสินใจ 100 กับผลลัพธ์จาก tool 900 พรอมต์ในขั้นที่ 4 ยาวเท่าไหร่",
        zh: "指令占 1,000 个 token，每一步增加 100 的决定和 900 的工具结果。第 4 步的提示有多长？",
      },
      unit: { en: "tokens", th: "token", zh: "个" },
      answer: 4000, tol: 5, calc: () => 1000 + 3 * (100 + 900),
      working: {
        en: "Three steps are already in it: 1,000 + 3 × 1,000 = 4,000.",
        th: "มีสามขั้นก่อนหน้าอยู่ในนั้นแล้ว 1,000 + 3 × 1,000 = 4,000",
        zh: "里面已经有前三步：1,000 + 3 × 1,000 = 4,000。",
      },
      slips: [
        { near: 5000, say: { en: "The result of step 4 comes after this prompt, not in it.", th: "ผลลัพธ์ของขั้นที่ 4 มาทีหลังพรอมต์นี้ ยังไม่อยู่ในนั้น", zh: "第 4 步的结果在这个提示之后才有。" } },
        { near: 1000, say: { en: "The model remembers nothing, so the earlier steps have to be sent again.", th: "โมเดลไม่จำอะไรเลย จึงต้องส่งขั้นก่อนหน้าไปใหม่", zh: "模型什么都不记得，前面的步骤要重新发送。" } },
      ],
    },
    {
      q: {
        en: "An agent keeps every tool result. You let it take 40 steps instead of 20. What happens to the prompt tokens you pay for?",
        th: "agent เก็บผลลัพธ์ของ tool ไว้ทุกอัน คุณให้มันทำ 40 ขั้นแทน 20 พรอมต์ token ที่ต้องจ่ายจะเป็นยังไง",
        zh: "智能体保留所有工具结果。你让它走 40 步而不是 20 步，付费的提示 token 会怎样？",
      },
      options: [
        {
          text: { en: "They double", th: "เพิ่มเป็นสองเท่า", zh: "翻倍" },
          why: { en: "They would if every prompt were the same length. The later ones are much longer.", th: "จะเป็นแบบนั้นถ้าพรอมต์ทุกขั้นยาวเท่ากัน แต่ขั้นหลัง ๆ ยาวกว่ามาก", zh: "如果每步提示一样长就会翻倍，但后面的要长得多。" },
        },
        {
          text: { en: "They grow almost four times", th: "เพิ่มเกือบสี่เท่า", zh: "变成将近四倍" },
          why: { en: "Twice as many prompts, and on average nearly twice as long.", th: "จำนวนพรอมต์เป็นสองเท่า และยาวเฉลี่ยเกือบสองเท่า", zh: "提示数量翻倍，平均长度也几乎翻倍。" },
          ok: true,
        },
        {
          text: { en: "They stay the same, since only the new part is sent", th: "เท่าเดิม เพราะส่งแค่ส่วนใหม่", zh: "不变，因为只发送新增的部分" },
          why: { en: "The model has no memory between calls. Every step sends everything again.", th: "โมเดลไม่มีความจำข้ามการเรียก ทุกขั้นต้องส่งทั้งหมดใหม่", zh: "模型在两次调用之间没有记忆，每一步都要全部重发。" },
        },
      ],
    },
    {
      q: {
        en: "Your agent edits code. Which check after each edit catches the most mistakes?",
        th: "agent ของคุณแก้โค้ด หลังแก้แต่ละครั้งควรตรวจแบบไหนถึงจะจับความผิดพลาดได้มากที่สุด",
        zh: "你的智能体会改代码。每次修改后，哪种检查能发现最多错误？",
      },
      options: [
        {
          text: { en: "Asking the model whether the edit is correct", th: "ถามโมเดลว่าแก้ถูกไหม", zh: "问模型改得对不对" },
          why: { en: "It tends to agree with what it just wrote.", th: "มันมักเห็นด้วยกับสิ่งที่เพิ่งเขียนไป", zh: "它往往会赞同自己刚写的东西。" },
        },
        {
          text: { en: "Running the tests", th: "รันเทสต์", zh: "运行测试" },
          why: { en: "A test doesn't care who wrote the code. It fails or it passes, and the error says where to look.", th: "เทสต์ไม่สนว่าใครเขียน ผ่านก็คือผ่าน ไม่ผ่านก็บอกว่าต้องดูตรงไหน", zh: "测试不管代码是谁写的，过就是过，不过就会指出该看哪里。" },
          ok: true,
        },
        {
          text: { en: "Checking that the file was saved", th: "ดูว่าไฟล์ถูกบันทึกแล้ว", zh: "检查文件是否已保存" },
          why: { en: "Good to know, but broken code saves just as well.", th: "ก็ดี แต่โค้ดที่พังก็บันทึกได้เหมือนกัน", zh: "这也有用，但坏掉的代码同样能保存。" },
        },
      ],
    },
    {
      q: {
        en: "You turned on prompt caching, then started deleting old tool results at every step. The bill went up. Why?",
        th: "คุณเปิด prompt caching แล้วเริ่มลบผลลัพธ์เก่าทิ้งทุกขั้น ค่าใช้จ่ายกลับเพิ่มขึ้น เพราะอะไร",
        zh: "你开了提示缓存，然后开始每一步都删掉旧的工具结果，费用反而涨了。为什么？",
      },
      options: [
        {
          text: { en: "Deleting text costs tokens too", th: "การลบข้อความก็เสีย token", zh: "删除文字也要花 token" },
          why: { en: "Your own code does the deleting. No tokens are used for it.", th: "โค้ดของคุณเป็นคนลบ ไม่ได้ใช้ token", zh: "删除是你自己的代码做的，不消耗 token。" },
        },
        {
          text: { en: "The model now needs more steps", th: "โมเดลต้องใช้หลายขั้นขึ้น", zh: "模型需要更多步骤" },
          why: { en: "That can happen, but the bill rises even with the same number of steps.", th: "เป็นไปได้ แต่ถึงจำนวนขั้นเท่าเดิมค่าใช้จ่ายก็ยังเพิ่ม", zh: "有可能，但即使步数不变，费用也会上升。" },
        },
        {
          text: { en: "The prompt changes in the middle, so what follows is written to the cache again", th: "กลางพรอมต์เปลี่ยน ส่วนที่ตามมาจึงต้องเขียนแคชใหม่", zh: "提示中段变了，后面的内容要重新写入缓存" },
          why: { en: "Only the part before the first change is read back. Trim rarely and in big pieces, or not at all.", th: "อ่านกลับได้แค่ส่วนก่อนจุดแรกที่เปลี่ยน ให้ตัดนาน ๆ ครั้งทีละก้อนใหญ่ หรือไม่ตัดเลย", zh: "只有第一处变动之前的部分能读回。要么少删、一次多删一些，要么不删。" },
          ok: true,
        },
      ],
    },
    {
      q: {
        en: "Every invoice needs the same four steps: read it, look up the supplier, check the total, file it. What do you build?",
        th: "ใบแจ้งหนี้ทุกใบต้องทำสี่ขั้นเหมือนกัน คืออ่าน หาผู้ขาย ตรวจยอด แล้วจัดเก็บ คุณจะสร้างอะไร",
        zh: "每张发票都要做同样的四步：读取、查供应商、核对金额、归档。你会怎么做？",
      },
      options: [
        {
          text: { en: "Code that calls the model where it is needed, in a fixed order", th: "โค้ดที่เรียกโมเดลเฉพาะจุดที่ต้องใช้ ตามลำดับที่กำหนด", zh: "用代码按固定顺序执行，只在需要时调用模型" },
          why: { en: "The order never changes, so there is nothing for a loop to decide. Each step can be tested alone.", th: "ลำดับไม่เคยเปลี่ยน จึงไม่มีอะไรให้วนตัดสินใจ และทดสอบแต่ละขั้นแยกกันได้", zh: "顺序从不改变，循环没有什么可决定的；每一步都能单独测试。" },
          ok: true,
        },
        {
          text: { en: "An agent with four tools", th: "agent ที่มี tool สี่ตัว", zh: "带四个工具的智能体" },
          why: { en: "It would work, but it may skip a step or repeat one, and it costs more to find out.", th: "ทำได้ แต่มันอาจข้ามหรือทำบางขั้นซ้ำ และกว่าจะรู้ก็เสียเงินมากกว่า", zh: "能用，但它可能漏掉或重复某一步，而且要花更多钱才能发现。" },
        },
        {
          text: { en: "One prompt that asks for everything at once", th: "พรอมต์เดียวที่สั่งทุกอย่างรวดเดียว", zh: "一个提示一次做完" },
          why: { en: "The model can't look up the supplier from inside a prompt, and a wrong total is hard to trace.", th: "โมเดลค้นข้อมูลผู้ขายจากในพรอมต์ไม่ได้ และถ้ายอดผิดก็ตามหาสาเหตุยาก", zh: "模型没法在提示里查供应商，金额错了也很难追查。" },
        },
      ],
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
