// Problems with a code box. Each one is a function to write, checked against "tests".
// The first `shown` tests are the examples on the page; Submit runs all of them.
// tests/problems.test.js runs every solution here and compares it with assets/math.js.
(function (root) {
  const P = [
    {
      id: "softmax", fn: "softmax", args: ["scores", "T"], lesson: "01-sampling", at: "temperature", level: "easy",
      name: { en: "Scores to chances", th: "เปลี่ยนคะแนนเป็นโอกาส", zh: "从分数到概率" },
      text: [
        { en: "You get an array <code>scores</code>, one score per word, and a temperature <code>T</code>. Return an array with the chance of each word.", th: "ให้อาร์เรย์ <code>scores</code> เป็นคะแนนของแต่ละคำ และ temperature <code>T</code> จงคืนอาร์เรย์ที่เป็นโอกาสของแต่ละคำ", zh: "给你数组 <code>scores</code>（每个词一个分数）和温度 <code>T</code>，返回每个词的概率组成的数组。" },
        { en: "Divide each score by <code>T</code>, raise <i>e</i> to it, then divide by the total. The chances must add up to 1.", th: "หารคะแนนแต่ละตัวด้วย <code>T</code> เอาไปเป็นเลขชี้กำลังของ <i>e</i> แล้วหารด้วยผลรวม โอกาสทั้งหมดต้องรวมกันได้ 1", zh: "把每个分数除以 <code>T</code>，求 <i>e</i> 的这个次方，再除以总和。所有概率加起来必须是 1。" },
      ],
      limits: ["1 ≤ scores.length ≤ 100", "-20 ≤ scores[i] ≤ 20", "0.05 ≤ T ≤ 2"],
      start: "function softmax(scores, T) {\n  \n}\n",
      shown: 2,
      tests: [[[7.0, 6.1, 5.6], 1], [[7.0, 6.1, 5.6], 0.5], [[3], 1], [[2, 2, 2, 2], 0.3], [[-4, 0, 4], 2], [[20, 19.5, -20], 0.05]],
      hint: { en: "<code>Math.exp(x)</code> gives <i>e</i> to the power <i>x</i>. Work out all the powers first, because you need their total.", th: "<code>Math.exp(x)</code> คือ <i>e</i> ยกกำลัง <i>x</i> คำนวณค่ายกกำลังให้ครบก่อน เพราะต้องใช้ผลรวม", zh: "<code>Math.exp(x)</code> 就是 <i>e</i> 的 <i>x</i> 次方。先把所有次方算完，因为要用它们的总和。" },
      solution: "function softmax(scores, T) {\n  const powers = scores.map((z) => Math.exp(z / T));\n  const total = powers.reduce((a, b) => a + b, 0);\n  return powers.map((x) => x / total);\n}\n",
    },
    {
      id: "pick", fn: "pick", args: ["chances", "u"], lesson: "01-sampling", at: "a-hundred-draws", level: "easy",
      name: { en: "Spin the wheel", th: "หมุนวงล้อ", zh: "转动转盘" },
      text: [
        { en: "The slots of a wheel have the widths <code>chances</code>, in order, starting from 0. The pointer stops at <code>u</code>. Return the index of the slot it points at.", th: "ช่องบนวงล้อกว้างตาม <code>chances</code> เรียงต่อกันเริ่มจาก 0 เข็มหยุดที่ตำแหน่ง <code>u</code> จงคืนลำดับของช่องที่เข็มชี้", zh: "转盘上的格子从 0 开始依次排列，宽度是 <code>chances</code>。指针停在 <code>u</code>，返回它所指格子的下标。" },
        { en: "A slot includes its left edge but not its right edge. In a real program <code>u</code> would be <code>Math.random()</code>.", th: "แต่ละช่องนับขอบซ้าย แต่ไม่นับขอบขวา ในโปรแกรมจริง <code>u</code> คือ <code>Math.random()</code>", zh: "每个格子包含左边界，不包含右边界。在真实程序里，<code>u</code> 就是 <code>Math.random()</code>。" },
      ],
      limits: ["1 ≤ chances.length ≤ 100", "0 ≤ u < 1"],
      start: "function pick(chances, u) {\n  \n}\n",
      shown: 2,
      tests: [[[0.5, 0.25, 0.25], 0.6], [[0.5, 0.25, 0.25], 0.5], [[1], 0.99], [[0.5, 0.25, 0.25], 0], [[0, 0.25, 0.75], 0], [[0.25, 0.25, 0.5], 0.999]],
      hint: { en: "Keep taking the width of each slot away from <code>u</code>. The slot where it drops below 0 is the answer.", th: "เอาความกว้างของแต่ละช่องลบออกจาก <code>u</code> ไปเรื่อย ๆ ช่องที่ทำให้ค่าติดลบคือคำตอบ", zh: "从 <code>u</code> 里依次减去每个格子的宽度，减到小于 0 的那个格子就是答案。" },
      solution: "function pick(chances, u) {\n  for (let i = 0; i < chances.length; i++) {\n    u -= chances[i];\n    if (u < 0) return i;\n  }\n  return chances.length - 1;\n}\n",
    },
    {
      id: "top-k", fn: "topK", args: ["chances", "k"], lesson: "01-sampling", at: "top-k-and-top-p", level: "easy",
      name: { en: "Keep the top k", th: "เก็บ k อันดับแรก", zh: "保留前 k 个" },
      text: [
        { en: "Keep the <code>k</code> largest chances, set the others to 0, and scale the ones you kept so they add up to 1. Every chance stays in its own place in the array.", th: "เก็บโอกาสที่มากที่สุด <code>k</code> ตัว ตัวอื่นให้เป็น 0 แล้วขยายตัวที่เก็บไว้ให้รวมกันได้ 1 แต่ละตัวต้องอยู่ตำแหน่งเดิมในอาร์เรย์", zh: "保留最大的 <code>k</code> 个概率，其余设为 0，再把留下的放大到总和为 1。每个概率在数组中的位置不变。" },
        { en: "No two chances are equal.", th: "ไม่มีโอกาสสองตัวที่เท่ากัน", zh: "不会有两个相同的概率。" },
      ],
      limits: ["1 ≤ k ≤ chances.length ≤ 100"],
      start: "function topK(chances, k) {\n  \n}\n",
      shown: 2,
      tests: [[[0.5, 0.3, 0.15, 0.05], 2], [[0.1, 0.6, 0.3], 1], [[0.1, 0.6, 0.3], 3], [[0.05, 0.1, 0.2, 0.25, 0.4], 3], [[1], 1]],
      hint: { en: "Sort a copy to find the smallest chance that still gets in. <code>[...chances]</code> makes the copy.", th: "เรียงสำเนาของอาร์เรย์เพื่อหาโอกาสที่น้อยที่สุดที่ยังผ่าน <code>[...chances]</code> ใช้ทำสำเนา", zh: "把数组复制一份再排序，找出还能留下的最小概率。<code>[...chances]</code> 可以复制数组。" },
      solution: "function topK(chances, k) {\n  const limit = [...chances].sort((a, b) => b - a)[k - 1];\n  const kept = chances.map((p) => (p >= limit ? p : 0));\n  const total = kept.reduce((a, b) => a + b, 0);\n  return kept.map((p) => p / total);\n}\n",
    },
    {
      id: "top-p", fn: "topP", args: ["chances", "p"], lesson: "01-sampling", at: "top-k-and-top-p", level: "medium",
      name: { en: "Keep the top p", th: "เก็บจนครบ p", zh: "累计到 p 为止" },
      text: [
        { en: "Go through the chances from the largest down and add them up. Stop as soon as the total is at least <code>p</code>. The chance that crosses the line is kept too.", th: "ไล่โอกาสจากมากไปน้อยแล้วบวกกันไปเรื่อย ๆ หยุดทันทีที่ผลรวมถึง <code>p</code> ตัวที่ทำให้ถึงเส้นก็เก็บไว้ด้วย", zh: "从大到小依次累加概率，总和一达到 <code>p</code> 就停。让总和达到 <code>p</code> 的那个也要保留。" },
        { en: "Set the rest to 0 and scale the ones you kept so they add up to 1. Every chance stays in its own place. No two chances are equal.", th: "ตัวที่เหลือให้เป็น 0 แล้วขยายตัวที่เก็บไว้ให้รวมกันได้ 1 แต่ละตัวอยู่ตำแหน่งเดิม และไม่มีโอกาสสองตัวที่เท่ากัน", zh: "其余设为 0，再把留下的放大到总和为 1。位置不变，不会有两个相同的概率。" },
      ],
      limits: ["1 ≤ chances.length ≤ 100", "0 < p < 1"],
      start: "function topP(chances, p) {\n  \n}\n",
      shown: 2,
      tests: [[[0.5, 0.3, 0.15, 0.05], 0.9], [[0.1, 0.65, 0.25], 0.6], [[0.1, 0.65, 0.25], 0.7], [[0.02, 0.08, 0.2, 0.3, 0.4], 0.95], [[1], 0.5]],
      hint: { en: "Sort the positions instead of the chances, so you still know where each one came from.", th: "เรียงลำดับตำแหน่งแทนการเรียงโอกาส จะได้ยังรู้ว่าแต่ละตัวมาจากช่องไหน", zh: "对下标排序，而不是对概率排序，这样就知道每个概率原来在哪里。" },
      solution: "function topP(chances, p) {\n  const order = chances.map((_, i) => i).sort((a, b) => chances[b] - chances[a]);\n  const kept = chances.map(() => 0);\n  let total = 0;\n  for (const i of order) {\n    kept[i] = chances[i];\n    total += chances[i];\n    if (total >= p) break;\n  }\n  return kept.map((x) => x / total);\n}\n",
    },
  ];
  // within 0.001 counts as right, for a number or a list of numbers
  const same = (a, b) => Array.isArray(b) ? Array.isArray(a) && a.length === b.length && b.every((x, i) => same(a[i], x)) : typeof a === "number" && Math.abs(a - b) <= 0.001;
  if (typeof module !== "undefined" && module.exports) module.exports = { PROBLEMS: P, same };
  else { root.PROBLEMS = P; root.sameAnswer = same; }
})(this);
