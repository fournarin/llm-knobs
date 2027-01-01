// Lesson 12: one word looks back at a sentence. The scores are set by hand, the rest is the real formula.
(function () {
  "use strict";

  const WORDS = ["The", "cat", "did", "not", "cross", "the", "street", "because", "it", "was"];
  // (living, place): what each word offers, and what it asks for
  const KEY = { cat: [2, 0], street: [0, 2], it: [0.8, 0.8], tired: [1, 0], wide: [0, 1] };
  const ASK = { tired: [2, 0], wide: [0, 2], it: [1.4, 1.4], cross: [1, 1], was: [0.7, 0.7], because: [0.5, 0.5] };
  const DEF = { end: "tired", word: "10", head: "who", scale: 40, mask: "on" };
  const st = Object.assign({}, DEF);
  let now = null, missions = null;
  const a3d = window.Arcs3D && $("#arcs3d") ? Arcs3D.create($("#arcs3d")) : null;
  const scaleOf = (v) => Math.round(0.25 * Math.pow(16, v / 50) * 100) / 100 / 2.3;      // middle of the slider is close to 1
  const pct = (x) => (x * 100).toFixed(x > 0 && x < 0.0995 ? 1 : 0) + "%";
  const sentence = () => WORDS.concat(st.end);
  const line = $("#line");

  function scoresFor(words, at) {
    return words.map((w, j) => {
      if (st.head === "prev") return j === at - 1 ? 4 : 0;
      if (st.head === "same") return j !== at && w.toLowerCase() === words[at].toLowerCase() ? 4 : j === at ? 1 : 0;
      const q = ASK[words[at]] || [0, 0], k = KEY[w] || [0, 0];
      return q[0] * k[0] + q[1] * k[1];
    });
  }

  function draw() {
    const words = sentence(), at = +st.word, scale = scaleOf(st.scale), raw = scoresFor(words, at);
    const w = LK.attend(raw, at, { causal: st.mask === "on", scale });
    const top = w.indexOf(Math.max(...w));
    now = { words, at, w, top, topWord: words[top], weight: w[top], scale };
    $("#tTop").textContent = "“" + words[top] + "”";
    $("#tWeight").textContent = pct(w[top]);
    $("#tHidden").textContent = st.mask === "on" ? words.length - 1 - at : 0;
    $("#benchNote").textContent = note();
    $("#benchFormula").innerHTML = "softmax(" + scale.toFixed(2) + " × [" + raw.map((x) => +x.toFixed(1)).join(", ") + "])";
    line.replaceChildren(...words.map((x, i) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = x;
      b.style.setProperty("--w", w[i].toFixed(3));
      b.className = (i === at ? "at" : "") + (st.mask === "on" && i > at ? " off" : "");
      b.setAttribute("aria-pressed", String(i === at));
      b.addEventListener("click", () => { st.word = String(i); show(); line.children[i].focus(); });
      return b;
    }));
    drawScores(words, raw.map((x) => x * scale), w);
    if (a3d) a3d.update({ words, at, w });
    if (missions) missions.check();
  }

  function note() {
    const me = "“" + now.words[now.at] + "”", you = "“" + now.topWord + "”";
    if (now.weight < 0.25) return t({
      en: me + " has no clear favourite. Its look is spread over many words.",
      th: me + " ไม่มีคำที่สนใจเป็นพิเศษ น้ำหนักกระจายไปหลายคำ",
      zh: me + "没有明显的偏好，注意力分散在许多词上。",
    });
    return t({
      en: me + " looks at " + you + " with " + pct(now.weight) + " of its attention.",
      th: me + " มองไปที่ " + you + " ด้วยน้ำหนัก " + pct(now.weight),
      zh: me + "把 " + pct(now.weight) + " 的注意力放在" + you + "上。",
    });
  }

  function drawScores(words, scores, w) {
    const el = $("#scores"), W = el.clientWidth || 700, small = W < 520, row = 24, padL = small ? 76 : 104, padR = 52, H = words.length * row + 22;
    el.setAttribute("viewBox", "0 0 " + W + " " + H); el.setAttribute("height", H); el.replaceChildren();
    el.appendChild(svg("text", { x: padL, y: 12, "font-size": 11.5, class: "muted" }, t({ en: "score, then its share", th: "คะแนน แล้วเป็นสัดส่วน", zh: "分数，以及所占份额" })));
    words.forEach((x, i) => {
      const y = 22 + i * row, hid = st.mask === "on" && i > now.at;
      el.appendChild(svg("text", { x: padL - 34, y: y + 14, "text-anchor": "end", "font-size": small ? 11.5 : 12.5, fill: i === now.at ? "var(--blue)" : null, class: i === now.at ? null : "muted" }, x.length > 6 && small ? x.slice(0, 5) + "…" : x));
      el.appendChild(svg("text", { x: padL - 6, y: y + 14, "text-anchor": "end", "font-size": 11, class: "muted" }, hid ? "−∞" : scores[i].toFixed(1)));
      el.appendChild(svg("rect", { x: padL, y: y + 3, width: W - padL - padR, height: 15, rx: 4, fill: "var(--ghost)" }));
      if (w[i] > 0.001) el.appendChild(svg("rect", { x: padL, y: y + 3, width: Math.max(2, (W - padL - padR) * w[i]), height: 15, rx: 4, fill: "var(--accent)" }));
      el.appendChild(svg("text", { x: W, y: y + 14, "text-anchor": "end", "font-size": 12, class: w[i] > 0.1 ? null : "muted" }, pct(w[i])));
    });
    el.setAttribute("aria-label", t({ en: "Most of the weight: ", th: "น้ำหนักมากสุด: ", zh: "权重最高：" }) + words.map((x, i) => [x, w[i]]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([x, v]) => x + " " + pct(v)).join(", "));
  }

  const show = Knobs.bind(st, DEF, {
    end: {}, head: {}, mask: {}, scale: { out: (v) => scaleOf(v).toFixed(2) },
    word: { options: WORDS.concat("…").map((x, i) => i < 10 ? { v: String(i), en: x, th: x, zh: x } : { v: "10", en: "the last word", th: "คำสุดท้าย", zh: "最后一个词" }) },
  }, draw);

  missions = Missions.create($("#missions"), "attention", [
    {
      text: { en: "Change one word so that the last word looks at the street instead of the cat.", th: "เปลี่ยนคำเดียวให้คำสุดท้ายมองไปที่ street แทน cat", zh: "只改一个词，让最后一个词看向 street 而不是 cat。" },
      hint: { en: "A street can't be tired.", th: "ถนนเหนื่อยไม่ได้", zh: "街道不会累。" },
      after: { en: "“wide” asks for a place, so it fits the key of “street”.", th: "“wide” มองหาสถานที่ จึงเข้ากับ key ของ “street”", zh: "“wide”要找的是地点，正好对上“street”的 key。" },
      check: () => now.at === 10 && now.topWord === "street" && now.weight > 0.3,
    },
    {
      text: { en: "Let “it” find out what it refers to.", th: "ทำให้ “it” รู้ว่าตัวเองหมายถึงอะไร", zh: "让“it”弄清自己指的是什么。" },
      hint: { en: "The clue comes after it. Pick “it”, then show the later words (on phones, under More).", th: "คำใบ้อยู่ข้างหลังมัน เลือก “it” แล้วเปิดให้เห็นคำข้างหลัง (บนมือถือ กดปุ่ม \"ปุ่มอื่น\")", zh: "线索在它后面。选中“it”，再让后面的词可见（手机上在“更多”里）。" },
      after: { en: "Now it can read the ending. A model that writes text never gets this.", th: "ตอนนี้มันอ่านตอนจบได้แล้ว แต่โมเดลที่เขียนข้อความไม่เคยได้โอกาสนี้", zh: "现在它能读到结尾了。而负责写作的模型永远没有这个机会。" },
      check: () => now.words[now.at] === "it" && st.mask === "off",
    },
    {
      text: { en: "Push over 99% of the weight onto a single word.", th: "ดันน้ำหนักเกิน 99% ไปไว้ที่คำเดียว", zh: "把 99% 以上的权重压到一个词上。" },
      hint: { en: "Make the scores bigger, as if nobody had divided them.", th: "ทำให้คะแนนใหญ่ขึ้น เหมือนตอนที่ไม่มีใครหารให้", zh: "把分数放大，就像没人去除它一样。" },
      after: { en: "This is what √d prevents: one winner, and nothing left to learn from the rest.", th: "นี่คือสิ่งที่ √d ช่วยกันไว้ มีผู้ชนะคนเดียวจนคำอื่นไม่เหลืออะไรให้เรียน", zh: "这正是 √d 要防止的：一家独大，其他词再也教不了什么。" },
      check: () => now.weight > 0.99 && now.at > 0,
    },
    {
      text: { en: "Find a head and a word where “the” looks back at “The”.", th: "หา head กับคำที่ทำให้ “the” มองย้อนไปที่ “The”", zh: "找到一个头和一个词，让“the”回头看“The”。" },
      hint: { en: "Try the head that looks for the same word.", th: "ลอง head ที่มองหาคำเดียวกัน", zh: "试试寻找相同词的那个头。" },
      after: { en: "Heads like this help a model carry on a pattern it has seen before.", th: "head แบบนี้ช่วยให้โมเดลเขียนต่อตามรูปแบบที่เคยเห็น", zh: "这样的头帮助模型延续之前见过的模式。" },
      check: () => st.head === "same" && now.at === 5 && now.top === 0,
    },
  ]);

  Coach.attach($("#end").closest(".control"), {
    en: "Start here: swap the last word and see who it looks at.",
    th: "เริ่มตรงนี้ สลับคำสุดท้ายแล้วดูว่ามันมองใคร",
    zh: "从这里开始：换掉最后一个词，看它在看谁。",
  }, $("#attBench"));

  Predict.create($("#guess"), "attention", {
    q: { en: "“The cat did not cross the street because it was tired.” The model has just read “it”. Which word can it NOT look at yet?", th: "“The cat did not cross the street because it was tired.” โมเดลเพิ่งอ่านถึง “it” คำไหนที่มันยังมองไม่ได้", zh: "“The cat did not cross the street because it was tired.” 模型刚读到“it”，哪个词它还不能看？" },
    options: [{ en: "cat", th: "cat", zh: "cat" }, { en: "street", th: "street", zh: "street" }, { en: "tired", th: "tired", zh: "tired" }],
    answer: 2,
    why: { en: "A model that writes text only looks back. At “it” the ending is still unknown, so the connection to the cat is made later, by “tired” looking back. Try it below.", th: "โมเดลที่เขียนข้อความมองได้แค่ย้อนหลัง ตอนถึง “it” ยังไม่รู้ตอนจบ การเชื่อมไปหาแมวจึงเกิดทีหลัง เมื่อ “tired” มองย้อนกลับมา ลองดูด้านล่าง", zh: "负责写作的模型只能往回看。读到“it”时结尾还未知，所以和猫的联系是后来由“tired”回头看时建立的。在下面试试。" },
  });

  show();
})();
