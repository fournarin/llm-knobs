// Next-token logits for the sampling lesson.
//
// source: "illustrative"  hand-written numbers shaped like real model output.
//                         The lesson text and the tests quote these.
// source: a model name    real logits, top 12 tokens. "shown" is the share of the
//                         model's full probability those 12 hold at temperature 1.
//
// The page names the source under figure 3. To add more real ones:
//
//   python scripts/dump_logits.py --model gpt2-xl --prompt "The capital of Thailand is"
//
// and paste the printed object into this list.
window.SCENARIOS = [
  {
    id: "capital",
    prompt: "The capital of Thailand is",
    note: { en: "One obvious answer, plus a few other words that could still start a correct sentence.", th: "มีคำตอบที่ชัดมากหนึ่งคำ ที่เหลือเป็นคำที่ขึ้นต้นประโยคที่ถูกได้เหมือนกัน", zh: "一个明显的答案，另外几个词也能开头说出正确的句子。" },
    source: "illustrative",
    tokens: [" Bangkok", " the", " a", " located", " also", " not", " Krung", " home", " one", " known", " situated", " in"],
    logits: [7.6, 5.6, 4.9, 4.3, 3.6, 3.4, 3.1, 2.8, 2.6, 2.4, 2.2, 1.9],
  },
  {
    id: "colour",
    prompt: "My favourite colour is",
    note: { en: "No right answer. The model spreads its bets.", th: "ไม่มีคำตอบที่ถูก โมเดลเลยกระจายความน่าจะเป็นไปหลายคำ", zh: "没有标准答案，模型把概率分散开。" },
    source: "illustrative",
    tokens: [" blue", " green", " purple", " red", " black", " yellow", " orange", " pink", " probably", " white", " grey", " teal"],
    logits: [6.2, 5.8, 5.6, 5.4, 5.1, 4.6, 4.3, 4.2, 3.9, 3.6, 3.3, 2.9],
  },
  {
    id: "breakfast",
    lang: "th",
    prompt: "อาหารเช้าวันนี้กิน",
    note: { en: "Thai prompt: \"For breakfast today I ate...\"", th: "พรอมต์ภาษาไทย คำถัดไปมีหลายตัวเลือกที่ฟังดูเป็นธรรมชาติ", zh: "泰语提示：“今天早餐我吃了……”" },
    source: "illustrative",
    tokens: ["ข้าว", "โจ๊ก", "ขนมปัง", "ไข่", "ข้าวต้ม", "กาแฟ", "ก๋วยเตี๋ยว", "ปาท่องโก๋", "แซนด์วิช", "ผลไม้", "สลัด", "อะไร"],
    logits: [7.0, 6.1, 5.6, 5.2, 4.9, 4.4, 4.0, 3.8, 3.5, 3.3, 2.9, 2.6],
  },
  {
    id: "spring",
    lang: "zh",
    prompt: "春节我们全家一起",
    note: {
      en: "Chinese prompt: \"For Spring Festival our whole family will...\". Here the next token is often a single character, like 吃 (eat) or 回 (go back home).",
      th: "พรอมต์ภาษาจีน แปลว่า \"ตรุษจีนนี้ทั้งบ้านเราจะ...\" token ถัดไปมักเป็นอักษรตัวเดียว เช่น 吃 (กิน) หรือ 回 (กลับบ้าน)",
      zh: "中文提示：下一个 token 常常只是一个字，比如“吃”或“回”。",
    },
    source: "illustrative",
    tokens: ["吃", "回", "包", "看", "去", "过年", "守岁", "放", "贴", "拜年", "团聚", "旅游"],
    logits: [6.4, 6.0, 5.7, 5.3, 4.9, 4.4, 4.0, 3.8, 3.5, 3.3, 3.0, 2.7],
  },
  // ---- real model output below: GPT-2 XL (1.5B), float32
  {
    id: "capital-gpt2xl",
    prompt: "The capital of Thailand is",
    note: {
      en: "The same prompt, asked of a real model from 2019. Bangkok still leads, but by far less than in the hand-written version.",
      th: "พรอมต์เดิม แต่ถามโมเดลจริงจากปี 2019 Bangkok ยังนำอยู่ แต่นำน้อยกว่าชุดที่เขียนขึ้นเองมาก",
      zh: "同一个提示，换成 2019 年的真实模型。Bangkok 仍然领先，但优势比手写的那组小得多。",
    },
    source: "GPT-2 XL", shown: 0.571,
    tokens: [" Bangkok", " the", " also", " a", " Ch", " located", " often", " not", " known", " considered", " in", " always"],
    logits: [9.98, 8.89, 8.43, 8.26, 8.07, 7.73, 7.49, 7.46, 7.09, 7.08, 7.07, 6.89],
  },
  {
    id: "colour-gpt2xl",
    prompt: "My favourite colour is",
    note: {
      en: "A real model has no favourite either: green and blue are almost tied.",
      th: "โมเดลจริงก็ไม่มีสีโปรดเหมือนกัน green กับ blue แทบจะเสมอกัน",
      zh: "真实模型也没有偏爱的颜色：green 和 blue 几乎打平。",
    },
    source: "GPT-2 XL", shown: 0.555,
    tokens: [" green", " blue", " red", " purple", " pink", " black", " orange", " the", " white", " a", " yellow", " grey"],
    logits: [8.55, 8.46, 8.26, 8.12, 8.02, 7.97, 7.58, 7.14, 7.13, 7.1, 7.09, 6.91],
  },
  {
    id: "hamlet-gpt2xl",
    prompt: "To be or not to",
    note: {
      en: "A line the model has seen many times. One token holds almost everything, so the knobs barely matter until the temperature gets high.",
      th: "ประโยคที่โมเดลเคยเห็นมาหลายครั้ง token เดียวกินเกือบหมด หมุนปุ่มไหนก็แทบไม่เปลี่ยน จนกว่า temperature จะสูงมาก",
      zh: "模型见过很多次的句子。一个 token 几乎占满全部概率，温度不够高时，旋钮几乎不起作用。",
    },
    source: "GPT-2 XL", shown: 0.998,
    tokens: [" be", " to", " have", " become", " do", " BE", "be", " Be", " bee", "\n", " exist", " burn"],
    logits: [15.01, 6.86, 6.8, 6.24, 5.94, 5.85, 5.43, 5.34, 5.23, 5.22, 4.88, 4.88],
  },
  // the same scores as the Thai breakfast prompt, so the sums in the lesson hold in all three languages
  {
    id: "breakfast-en",
    lang: "en",
    prompt: "For breakfast today I had",
    note: { en: "Several words fit here, and a few are clearly more likely.", th: "พรอมต์ภาษาอังกฤษ แปลว่า \"มื้อเช้าวันนี้ฉันกิน...\"", zh: "英文提示：“今天早餐我吃了……”" },
    source: "illustrative",
    tokens: [" eggs", " toast", " cereal", " oatmeal", " pancakes", " coffee", " yogurt", " fruit", " bagels", " soup", " rice", " leftovers"],
    logits: [7.0, 6.1, 5.6, 5.2, 4.9, 4.4, 4.0, 3.8, 3.5, 3.3, 2.9, 2.6],
  },
  {
    id: "breakfast-zh",
    lang: "zh",
    prompt: "今天早餐我吃了",
    note: { en: "Chinese prompt: \"For breakfast today I had...\"", th: "พรอมต์ภาษาจีน แปลว่า \"มื้อเช้าวันนี้ฉันกิน...\"", zh: "好几个词都说得通，其中几个明显更常见。" },
    source: "illustrative",
    tokens: ["包子", "油条", "面包", "鸡蛋", "粥", "饺子", "面条", "馒头", "煎饼", "水果", "麦片", "饭团"],
    logits: [7.0, 6.1, 5.6, 5.2, 4.9, 4.4, 4.0, 3.8, 3.5, 3.3, 2.9, 2.6],
  },
];
