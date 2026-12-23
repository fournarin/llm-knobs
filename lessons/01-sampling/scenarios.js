// Next-token logits for the sampling lesson.
//
// These are hand-written, illustrative numbers shaped like real model output
// (one strong favourite, a long tail). They are NOT from a real model, and the
// page says so. To swap in real ones, run:
//
//   python scripts/dump_logits.py --model gpt2 --prompt "The capital of Thailand is" > out.js
//
// and paste the printed object into this list (same shape).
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
];
