// Lesson 11: train a small byte-pair tokenizer on a page of text and cut a sentence with it.
(function () {
  "use strict";

  const C = window.CORPUS, MAX = 300;
  const DEF = { merges: 15, mix: "en", text: "en" };
  const st = Object.assign({}, DEF);
  const SHARE = { en: [20, 0, 0], some: [20, 2, 2], even: [20, 20, 20] };
  let now = null;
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

  show();
})();
