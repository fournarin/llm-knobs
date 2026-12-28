// Lesson 11: train a small byte-pair tokenizer on a page of text and cut a sentence with it.
(function () {
  "use strict";

  const C = window.CORPUS, MAX = 300;
  const DEF = { merges: 15, mix: "en", text: "en" };
  const st = Object.assign({}, DEF);
  const SHARE = { en: [20, 0, 0], some: [20, 2, 2], even: [20, 20, 20] };
  let now = null, missions = null;
  const cache = {};
  const trained = (mix) => cache[mix] || (cache[mix] = LK.bpeTrain(["en", "th", "zh"].map((l, i) => ({ text: C.pages[l], times: SHARE[mix][i] })).filter((x) => x.times), MAX));

  const strict = new TextDecoder("utf-8", { fatal: true });
  // what a piece looks like: its text, or its bytes when it is only part of a character
  function face(id, m) {
    const b = new Uint8Array(LK.bpeBytes(id, m));
    try { return { s: strict.decode(b).replace(/ /g, "·"), part: false }; }
    catch (e) { return { s: Array.from(b).map((x) => x.toString(16).toUpperCase()).join(" "), part: true }; }
  }
  const chip = (id, m, cls) => { const f = face(id, m), el = document.createElement("span"); el.textContent = f.s; el.className = f.part ? "part" : cls; return el; };

  function draw() {
    const all = trained(st.mix), m = all.slice(0, st.merges);
    const text = C.samples[st.text].s, ids = LK.bpeEncode(text, m), chars = Array.from(text).length;
    const en = LK.bpeEncode(C.samples.en.s, m).length;
    const parts = ids.filter((id) => face(id, m).part).length;
    now = { n: ids.length, per: ids.length / chars, ratio: ids.length / en, parts, joined: m.length };
    $("#kCount").textContent = ids.length;
    $("#kPer").textContent = now.per.toFixed(2);
    $("#kRatio").textContent = C.samples[st.text].same ? now.ratio.toFixed(1) + "×" : "-";
    $("#kRatio").style.color = C.samples[st.text].same && now.ratio >= 2 ? "var(--bad)" : "";
    $("#chips").replaceChildren(...ids.map((id, i) => chip(id, m, "c" + (i % 4))));
    $("#last").replaceChildren(...m.slice(-8).reverse().map((x) => chip(x[2], m, "")));
    $("#benchNote").textContent = note(m, parts);
    $("#benchFormula").innerHTML = "256 + " + m.length + " = <span class=hl>" + (256 + m.length) + "</span> " + t({ en: "pieces in the vocabulary", th: "ชิ้นในคลัง", zh: "块组成的词表" });
    if (missions) missions.check();
  }

  function note(m, parts) {
    if (!m.length) return t({
      en: "Nothing has been joined yet, so every byte is a token of its own.",
      th: "ยังไม่ได้รวมอะไรเลย ทุกไบต์จึงเป็นหนึ่ง token",
      zh: "还没有合并任何东西，每个字节都是一个 token。",
    });
    if (parts > now.n / 2) return t({
      en: "Most of these tokens are only a piece of a character. The tokenizer has hardly seen this language.",
      th: "token ส่วนใหญ่ตรงนี้เป็นแค่เศษของตัวอักษร tokenizer แทบไม่เคยเห็นภาษานี้",
      zh: "这里大多数 token 只是半个字符。这个 tokenizer 几乎没见过这种语言。",
    });
    return t({
      en: "The sentence is " + now.n + " tokens. Join more pairs, or change what it learns from.",
      th: "ประโยคนี้มี " + now.n + " token ลองรวมคู่เพิ่ม หรือเปลี่ยนข้อความที่ใช้เรียน",
      zh: "这句话有 " + now.n + " 个 token。试试合并更多，或换掉训练文本。",
    });
  }

  const show = Knobs.bind(st, DEF, {
    merges: {}, mix: {}, text: { options: Object.keys(C.samples).map((v) => Object.assign({ v }, C.samples[v].name)) },
  }, draw);

  missions = Missions.create($("#missions"), "tokens", [
    {
      text: { en: "Cut the English sentence into fewer than 12 tokens.", th: "ตัดประโยคภาษาอังกฤษให้เหลือไม่ถึง 12 token", zh: "把英语句子切到少于 12 个 token。" },
      hint: { en: "Every pair you join makes some word shorter.", th: "ทุกคู่ที่รวมจะทำให้บางคำสั้นลง", zh: "每合并一对，就有词变短。" },
      after: { en: "Common words are now one token each.", th: "คำที่ใช้บ่อยเหลือคำละหนึ่ง token แล้ว", zh: "常用词现在各占一个 token。" },
      check: () => st.text === "en" && now.n < 12,
    },
    {
      text: { en: "Show the Thai sentence costing more than 5 times the English one.", th: "ทำให้ประโยคไทยใช้ token มากกว่าภาษาอังกฤษเกิน 5 เท่า", zh: "让泰语句子的花费超过英语的 5 倍。" },
      hint: { en: "Let it learn from English only, and give it plenty of pairs.", th: "ให้เรียนจากอังกฤษล้วน และรวมหลาย ๆ คู่", zh: "只用英语训练，并多合并一些。" },
      after: { en: "Same meaning, same model, several times the bill.", th: "ความหมายเดียวกัน โมเดลเดียวกัน แต่จ่ายมากกว่าหลายเท่า", zh: "同样的意思，同样的模型，账单却是好几倍。" },
      check: () => st.text === "th" && now.ratio > 5,
    },
    {
      text: { en: "Now bring Thai under twice the English count.", th: "ทีนี้ทำให้ภาษาไทยใช้ไม่ถึงสองเท่าของอังกฤษ", zh: "现在把泰语降到英语的两倍以下。" },
      hint: { en: "Change what the tokenizer reads, not the sentence.", th: "เปลี่ยนสิ่งที่ tokenizer อ่าน ไม่ใช่เปลี่ยนประโยค", zh: "改变 tokenizer 读的内容，而不是句子。" },
      after: { en: "The language was never the problem. Its share of the training text was.", th: "ปัญหาไม่ได้อยู่ที่ภาษา แต่อยู่ที่ว่ามันมีในข้อความเทรนมากแค่ไหน", zh: "问题从来不在语言，而在它占训练文本的份额。" },
      check: () => st.text === "th" && now.ratio < 2,
    },
    {
      text: { en: "Find a text where one character takes three tokens on average.", th: "หาข้อความที่ตัวอักษรหนึ่งตัวใช้เฉลี่ยสาม token", zh: "找出平均每个字符要三个 token 的文本。" },
      hint: { en: "Start before anything is joined.", th: "เริ่มจากตอนที่ยังไม่ได้รวมอะไรเลย", zh: "从什么都没合并的时候开始。" },
      after: { en: "Three bytes per character, and each byte is a token.", th: "ตัวละสามไบต์ และแต่ละไบต์คือหนึ่ง token", zh: "每个字符三个字节，而每个字节就是一个 token。" },
      check: () => now.per >= 2.9,
    },
  ]);

  Coach.attach($("#merges").closest(".control"), {
    en: "Start here: join more pairs and watch the pieces grow.",
    th: "เริ่มตรงนี้ รวมคู่เพิ่มแล้วดูชิ้นส่วนใหญ่ขึ้น",
    zh: "从这里开始：多合并几对，看碎片变大。",
  }, $("#tokBench"));

  Predict.create($("#guess"), "tokens", {
    q: { en: "A tokenizer learned from English text only. You give it “แมว” (cat in Thai, three characters). How many tokens?", th: "tokenizer ตัวหนึ่งเรียนจากข้อความอังกฤษล้วน คุณใส่คำว่า “แมว” ซึ่งมีสามตัวอักษร จะได้กี่ token", zh: "某个 tokenizer 只从英语文本学习。给它“แมว”（泰语的“猫”，三个字符），会得到几个 token？" },
    options: [{ en: "1", th: "1", zh: "1" }, { en: "3", th: "3", zh: "3" }, { en: "9", th: "9", zh: "9" }],
    answer: 2,
    why: { en: "Each Thai character is stored as three bytes, and this tokenizer never saw them side by side, so nothing was joined: 3 × 3 = 9. “cat” is one token. Pick the Thai sentence below and see.", th: "ตัวอักษรไทยหนึ่งตัวเก็บเป็นสามไบต์ และ tokenizer นี้ไม่เคยเห็นไบต์พวกนี้อยู่ติดกันเลยไม่ได้รวมอะไรไว้ 3 × 3 = 9 ส่วน “cat” ใช้แค่หนึ่ง token ลองเลือกประโยคไทยด้านล่างดู", zh: "每个泰文字符存成三个字节，而这个 tokenizer 从没见过它们挨在一起，所以什么都没合并：3 × 3 = 9。“cat”只要一个 token。在下面选泰语句子看看。" },
  });

  show();
})();
