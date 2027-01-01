// Lesson 01: the bowl of slips, the sum by hand, and the bench with the three knobs.
(function () {
  "use strict";
  const S = window.SCENARIOS;
  const el = {
    scenario: $("#scenario"), temp: $("#temp"), topk: $("#topk"), topp: $("#topp"),
    tempOut: $("#tempOut"), topkOut: $("#topkOut"), toppOut: $("#toppOut"),
    chart: $("#chart"), list: $("#list"), note: $("#scenarioNote"),
    kept: $("#rKept"), top: $("#rTop"), ent: $("#rEnt"),
    sampleBtn: $("#sampleBtn"), resetBtn: $("#resetBtn"), sampleNote: $("#sampleNote"),
  };

  let counts = null;   // last "sample 200 times" result, cleared when a knob moves
  let seed = 7;
  let rows = [];       // one line per word beside the slips
  let last = null;     // what the bench shows right now, for the missions below
  let missions = null;

  S.forEach((s, i) => {
    const o = document.createElement("option");
    o.value = i;
    o.textContent = (s.source === "illustrative" ? "" : s.source + " \u00B7 ") + "\u201C" + s.prompt + " \u2026\u201D";
    el.scenario.appendChild(o);
  });

  function state() {
    return { s: S[+el.scenario.value], temperature: +el.temp.value, topK: +el.topk.value, topP: +el.topp.value };
  }

  function pct(x) {
    if (x === 0) return "0%";
    if (x < 0.001) return "<0.1%";
    return (x * 100).toFixed(x < 0.1 ? 1 : 0) + "%";
  }

  // one line per word, likeliest first: its colour, the word, how often it came up, its chance
  function buildRows(s) { rows = listRows(el.list, s); }
  function listRows(ul, s) {
    ul.replaceChildren();
    return LK.order(s.logits).map((i) => {
      const li = document.createElement("li");
      const dot = document.createElement("i"), tok = document.createElement("span"), c = document.createElement("small"), p = document.createElement("b");
      dot.style.background = Slips.COLOURS[i % Slips.COLOURS.length];
      tok.textContent = Slips.word(s.tokens[i]);
      li.append(dot, tok, c, p); ul.appendChild(li);
      return { i, li, c, p };
    });
  }

  function render() {
    const st = state();
    const { before, keep, after } = LK.samplingPipeline(st.s.logits, st);

    el.tempOut.textContent = st.temperature.toFixed(2);
    el.topkOut.textContent = st.topK === 0 ? t({ en: "off", th: "ปิด", zh: "关" }) : st.topK;
    el.toppOut.textContent = st.topP >= 1 ? t({ en: "off", th: "ปิด", zh: "关" }) : st.topP.toFixed(2);
    el.note.textContent = t(st.s.note);
    $("#sourceNote").innerHTML = sourceText(st.s);

    Slips.grid(el.chart, st.s.tokens, after);
    rows.forEach((r) => {
      const alive = keep[r.i];
      r.li.classList.toggle("cut", !alive);
      r.p.textContent = alive ? pct(after[r.i]) : t({ en: "out", th: "คัดออก", zh: "拿走" });
      r.c.textContent = counts && alive ? counts[r.i] + "\u00D7" : "";
    });

    const keptN = keep.filter(Boolean).length;
    const topIdx = LK.order(after)[0];
    el.kept.textContent = keptN + " / " + keep.length;
    el.top.textContent = pct(after[topIdx]);
    el.chart.setAttribute("aria-label", t({
      en: keptN + " of " + keep.length + " tokens can still be picked. Most likely: " + LK.order(after).slice(0, 3).filter((i) => keep[i]).map((i) => st.s.tokens[i].trim() + " " + pct(after[i])).join(", ") + ".",
      th: "ยังเลือกได้ " + keptN + " จาก " + keep.length + " token โอกาสสูงสุดคือ " + LK.order(after).slice(0, 3).filter((i) => keep[i]).map((i) => st.s.tokens[i].trim() + " " + pct(after[i])).join(", "),
      zh: keep.length + " 个 token 中还有 " + keptN + " 个可选。最可能的是：" + LK.order(after).slice(0, 3).filter((i) => keep[i]).map((i) => st.s.tokens[i].trim() + " " + pct(after[i])).join("，") + "。",
    }));
    el.ent.textContent = LK.entropyBits(after).toFixed(2) + " bits";

    if (!counts) el.sampleNote.textContent = "";
    last = { st, keep, after, keptN, topIdx };
    if (missions) missions.check();
  }

  // where this prompt's numbers come from
  function sourceText(s) {
    const script = "<code>scripts/dump_logits.py</code>";
    if (s.source === "illustrative") return t({
      en: "These logits are hand-written to look like real model output. Prompts marked GPT-2 XL in the list use real ones, and " + script + " prints them for any Hugging Face model.",
      th: "logit ชุดนี้เขียนขึ้นให้หน้าตาเหมือนของโมเดลจริง ส่วนพรอมต์ที่มีคำว่า GPT-2 XL ในรายการใช้ค่าจากโมเดลจริง และ " + script + " ดึงค่าจากโมเดลใดก็ได้บน Hugging Face",
      zh: "这些 logit 是手写的，模仿真实模型输出的形状。列表中标有 GPT-2 XL 的提示用的是真实数据，" + script + " 可以从任意 Hugging Face 模型导出。",
    });
    const share = (s.shown * 100).toFixed(s.shown > 0.99 ? 1 : 0) + "%";
    return t({
      en: "Real logits from " + s.source + ". Only its top 12 tokens are shown. At temperature 1 they hold " + share + " of the model's full probability, and the slips rescale them to add up to 100%.",
      th: "logit จริงจาก " + s.source + " แสดงเฉพาะ 12 token แรก ที่ temperature 1 ทั้ง 12 ตัวรวมกันได้ " + share + " ของความน่าจะเป็นทั้งหมด จำนวนฉลากปรับให้รวมกันเป็น 100%",
      zh: "来自 " + s.source + " 的真实 logit，只显示前 12 个 token。temperature 为 1 时，它们占模型全部概率的 " + share + "，纸签按总和 100% 重新归一化。",
    });
  }

  function sample() {
    const st = state();
    const { after } = LK.samplingPipeline(st.s.logits, st);
    const rand = LK.rng(seed++);
    counts = after.map(() => 0);
    for (let n = 0; n < 200; n++) counts[LK.sampleIndex(after, rand())]++;
    const distinct = counts.filter((c) => c > 0).length;
    render();
    el.sampleNote.textContent = t({
      en: distinct + " different words came out of 200 draws.",
      th: "จับ 200 ครั้ง ได้คำไม่ซ้ำกัน " + distinct + " แบบ",
      zh: "抽 200 次，出现了 " + distinct + " 个不同的词。",
    });
  }

  function knobMoved() { counts = null; render(); }

  [el.temp, el.topk, el.topp].forEach((i) => i.addEventListener("input", knobMoved));
  // Start on a prompt in the reader's own language, until they pick one themselves.
  let pickedByHand = false;
  const scenarioForLang = Slips.scenario;
  el.scenario.value = scenarioForLang();
  el.scenario.addEventListener("change", () => { pickedByHand = true; counts = null; buildRows(state().s); render(); });
  el.sampleBtn.addEventListener("click", sample);
  el.resetBtn.addEventListener("click", () => {
    el.temp.value = 1; el.topk.value = 0; el.topp.value = 1; syncSliders(); knobMoved();
  });
  missions = Missions.create($("#missions"), "sampling", [
    {
      text: { en: "Make the top token almost certain: 95% or more.", th: "ทำให้ token อันดับหนึ่งเกือบแน่นอน คือ 95% ขึ้นไป", zh: "让第一名的 token 几乎必选：95% 以上。" },
      hint: { en: "Lower the temperature.", th: "ลด temperature", zh: "调低 temperature。" },
      after: { en: "A low temperature widens the gaps between scores, so the favourite takes almost everything.", th: "temperature ต่ำทำให้ช่องว่างระหว่างคะแนนห่างขึ้น ตัวเต็งเลยกินเกือบหมด", zh: "温度低会拉大分数之间的差距，第一名几乎拿走全部概率。" },
      check: () => last.after[last.topIdx] >= 0.95,
    },
    {
      text: { en: "Give all 12 tokens at least a 2% chance.", th: "ทำให้ token ทั้ง 12 ตัวมีโอกาสอย่างน้อย 2%", zh: "让全部 12 个 token 都至少有 2% 的机会。" },
      hint: { en: "Turn top-k and top-p off, then raise the temperature.", th: "ปิด top-k กับ top-p แล้วเพิ่ม temperature", zh: "关掉 top-k 和 top-p，再调高 temperature。" },
      after: { en: "A high temperature squashes the scores together, so even the last token gets a real chance.", th: "temperature สูงบีบคะแนนให้ใกล้กัน ตัวท้ายสุดก็เริ่มมีลุ้นจริง ๆ", zh: "温度高会把分数挤到一起，连最后一名也有了真实的机会。" },
      check: () => last.keptN === last.after.length && Math.min(...last.after) >= 0.02,
    },
    {
      text: { en: "Leave exactly 1 token in play, using top-p but not top-k.", th: "ให้เหลือ token ที่มีสิทธิ์ถูกเลือกแค่ 1 ตัว โดยใช้ top-p ไม่ใช้ top-k", zh: "只用 top-p、不用 top-k，让可选的 token 只剩 1 个。" },
      hint: { en: "Set top-p to 0.9, then slide the temperature down slowly.", th: "ตั้ง top-p เป็น 0.9 แล้วค่อย ๆ ลด temperature", zh: "把 top-p 设为 0.9，再慢慢调低 temperature。" },
      after: { en: "Once the top token alone is over p, top-p keeps only that one. That's greedy decoding in disguise.", th: "พอ token อันดับหนึ่งตัวเดียวเกิน p แล้ว top-p ก็เหลือแค่ตัวนั้น ซึ่งก็คือการเลือกตัวท็อปทุกครั้งนั่นเอง", zh: "当第一名单独就超过 p，top-p 只会留下它，这其实就是变相的贪心解码。" },
      check: () => last.st.topK === 0 && last.st.topP < 1 && last.keptN === 1,
    },
    {
      text: { en: "Draw 200 times and get something other than the top token at least 60 times.", th: "จับ 200 ครั้ง ให้ได้ตัวที่ไม่ใช่อันดับหนึ่งอย่างน้อย 60 ครั้ง", zh: "抽 200 次，让非第一名的 token 至少出现 60 次。" },
      hint: { en: "Pick a prompt with no single right answer, or raise the temperature, then press Draw 200 times.", th: "เลือกพรอมต์ที่ไม่มีคำตอบเดียว หรือเพิ่ม temperature แล้วกดจับ 200 ครั้ง", zh: "选一个没有唯一答案的提示，或调高 temperature，然后点“抽 200 次”。" },
      after: { en: "Same prompt, same settings, different words. This is why chatbots don't repeat themselves word for word.", th: "พรอมต์เดิม ค่าเดิม แต่ได้คำต่างกัน นี่คือเหตุผลที่แชตบอตไม่ตอบซ้ำคำต่อคำ", zh: "同样的提示、同样的设置，却得到不同的词。这就是聊天机器人不会一字不差重复自己的原因。" },
      check: () => counts && counts.reduce((a, c, i) => a + (i === last.topIdx ? 0 : c), 0) >= 60,
    },
  ]);
  missions.check();
  // the guess uses the prompt that opens in the reader's own language
  Predict.create($("#guess"), "sampling", {
    q: {
      en: "\"The capital of Thailand is...\" At temperature 1, Bangkok gets 76%. What does it get at temperature 0.2?",
      th: "\"อาหารเช้าวันนี้กิน...\" ที่ temperature 1 คำว่า ข้าว ได้ 46% ถ้าลดเป็น temperature 0.2 จะได้เท่าไหร่",
      zh: "“春节我们全家一起……”在 temperature 1 时，“吃”有 31%。temperature 0.2 时呢？",
    },
    options: [
      { en: "about 50%", th: "ประมาณ 50%", zh: "约 30%" },
      { en: "about 85%", th: "ประมาณ 75%", zh: "约 60%" },
      { en: "over 99.9%", th: "เกือบ 99%", zh: "约 85%" },
    ],
    answer: 2,
    why: {
      en: "Dividing by 0.2 multiplies every gap between scores by 5, so the 2-point lead becomes a 10-point lead and the runner-up drops to about 0.005%. Check it below with the capital-city prompt.",
      th: "98.8% การหารด้วย 0.2 ทำให้ช่องว่างระหว่างคะแนนกว้างขึ้น 5 เท่า ข้าวนำโจ๊กอยู่ 0.9 แต้มจึงกลายเป็นนำ 4.5 แต้ม โจ๊กเหลือราว 1% ลองเลื่อน temperature ด้านล่างดู",
      zh: "85.5%。除以 0.2 会把分数差距放大 5 倍，“吃”领先“回”0.4 分变成领先 2 分，“回”降到约 12%。领先不多，所以还没到 99%。下面拖动 temperature 试试。",
    },
  });
  document.addEventListener("langchange", () => {
    const want = scenarioForLang();
    if (!pickedByHand && +el.scenario.value !== want) {
      el.scenario.value = want; counts = null; buildRows(state().s);
    }
    render();
  });
  buildRows(state().s);
  render();

  // ------------------------------------------- the bowl at the top of the lesson
  const draw = { slips: $("#drawSlips"), list: $("#drawList"), said: $("#drawn") };
  let owners = [], drawn = [];
  const mine = () => S[scenarioForLang()];
  function sayDrawn() {
    draw.said.textContent = drawn.length
      ? "\u201C" + mine().prompt + " \u2026\u201D " + drawn.map((i) => Slips.word(mine().tokens[i])).join(" / ")
      : t({ en: "Nothing drawn yet.", th: "ยังไม่ได้จับ", zh: "还没抽。" });
  }
  function pull(times) {
    let at = 0;
    drawn = Array.from({ length: times }, () => { at = Math.floor(Math.random() * 100); return owners[at]; });
    Array.from(draw.slips.children).forEach((el, i) => el.classList.toggle("picked", i === at));
    sayDrawn();
  }
  $("#drawOne").addEventListener("click", () => pull(1));
  $("#drawTen").addEventListener("click", () => pull(10));

  // --------------------------------------------------- the sum, by hand
  const HALF = 0.5;
  const share = (x) => (x * 100).toFixed(1) + "%";
  const cell = (tr, text, tag) => { const td = tr.insertCell(); const el = tag ? td.appendChild(document.createElement(tag)) : td; el.textContent = text; return el; };
  let answers = [];
  function topThree() {
    const s = mine();
    return LK.order(s.logits).slice(0, 3).map((i) => ({ word: Slips.word(s.tokens[i]), score: s.logits[i] }));
  }
  function buildSums() {
    const top = topThree(), now = LK.softmax(top.map((x) => x.score), 1);
    const sum = $("#sumRows"), divide = $("#divideRows");
    sum.replaceChildren(); divide.replaceChildren();
    answers = top.map((x, i) => {
      const a = sum.insertRow();
      cell(a, x.word); cell(a, x.score.toFixed(1)); cell(a, Math.exp(x.score).toFixed(0)); cell(a, share(now[i]), "b");
      const b = divide.insertRow();
      cell(b, x.word); cell(b, x.score.toFixed(1));
      const input = cell(b, "", "input");
      input.type = "text"; input.inputMode = "decimal"; input.autocomplete = "off";
      input.setAttribute("aria-label", x.word + ": " + x.score.toFixed(1) + " \u00F7 " + HALF);
      return { x, input, out: cell(b, "?", "b") };
    });
    const gap = (top[0].score - top[1].score).toFixed(1), times = (now[0] / now[1]).toFixed(1);
    $("#sumNote").textContent = t({
      en: "\u201C" + top[0].word + "\u201D is only " + gap + " points ahead of \u201C" + top[1].word + "\u201D, yet its share is " + times + " times as big. The exponent stretches small gaps.",
      th: "\u201C" + top[0].word + "\u201D นำ \u201C" + top[1].word + "\u201D อยู่แค่ " + gap + " คะแนน แต่ได้ส่วนแบ่งมากกว่า " + times + " เท่า เพราะการยกกำลังขยายช่องว่างให้กว้างขึ้น",
      zh: "\u201C" + top[0].word + "\u201D只比\u201C" + top[1].word + "\u201D高 " + gap + " 分，占比却是它的 " + times + " 倍。指数会把小差距放大。",
    });
    $("#divideSay").textContent = "";
  }
  function number(text) {
    const v = text.trim().replace(/[๐-๙]/g, (d) => d.charCodeAt(0) - 0x0e50).replace(",", ".");
    return v === "" ? NaN : Number(v);
  }
  $("#divide").addEventListener("submit", (e) => {
    e.preventDefault();
    const near = (a, b) => Math.abs(a - b) < 0.051;
    const wrong = answers.find(({ x, input }) => !near(number(input.value), x.score / HALF));
    const scores = answers.map(({ x }) => x.score), before = LK.softmax(scores, 1), after = LK.softmax(scores, HALF);
    answers.forEach(({ out }, i) => { out.textContent = wrong ? "?" : share(after[i]); });
    const say = $("#divideSay");
    if (!wrong) {
      const [a, b] = scores, g1 = (a - b).toFixed(1), g2 = ((a - b) / HALF).toFixed(1), w = answers[0].x.word;
      say.textContent = t({
        en: "All three right. The gap at the top grew from " + g1 + " to " + g2 + ", so \u201C" + w + "\u201D went from " + share(before[0]) + " to " + share(after[0]) + ".",
        th: "ถูกทั้งสามช่อง ช่องว่างระหว่างสองตัวแรกเพิ่มจาก " + g1 + " เป็น " + g2 + " \u201C" + w + "\u201D เลยขยับจาก " + share(before[0]) + " เป็น " + share(after[0]),
        zh: "三个都对。前两名的差距从 " + g1 + " 变成 " + g2 + "，\u201C" + w + "\u201D从 " + share(before[0]) + " 升到 " + share(after[0]) + "。",
      });
      return;
    }
    const v = number(wrong.input.value), w = wrong.x.word, z = wrong.x.score;
    say.textContent = isNaN(v)
      ? t({ en: "Put a number next to \u201C" + w + "\u201D first.", th: "ใส่ตัวเลขในช่อง \u201C" + w + "\u201D ก่อน", zh: "先在\u201C" + w + "\u201D那一行填个数。" })
      : near(v, z * HALF)
        ? t({ en: "That is " + z + " times 0.5. Dividing by a half makes a number bigger: how many halves fit in " + z + "?", th: "นั่นคือ " + z + " คูณ 0.5 การหารด้วยครึ่งทำให้เลขใหญ่ขึ้น ลองนึกว่าใน " + z + " มีครึ่งอยู่กี่อัน", zh: "那是 " + z + " 乘 0.5。除以一半会让数变大：" + z + " 里有几个 0.5？" })
        : t({ en: "Look at \u201C" + w + "\u201D again: " + z + " \u00F7 0.5.", th: "ช่อง \u201C" + w + "\u201D ยังไม่ตรง ลองคิด " + z + " \u00F7 0.5 อีกที", zh: "再看看\u201C" + w + "\u201D：" + z + " \u00F7 0.5。" });
    wrong.input.focus();
  });

  function startOver() {
    const s = mine(), probs = LK.softmax(s.logits, 1), n = LK.slipCounts(probs, 100);
    document.querySelectorAll("[data-prompt]").forEach((b) => { b.textContent = "\u201C" + s.prompt + " \u2026\u201D"; });
    owners = Slips.grid(draw.slips, s.tokens, probs);
    listRows(draw.list, s).forEach((r) => { r.p.textContent = n[r.i]; });
    draw.slips.setAttribute("aria-label", t({ en: "100 slips. ", th: "ฉลาก 100 ใบ ", zh: "100 张签。" }) + LK.order(probs).map((i) => Slips.word(s.tokens[i]) + " " + n[i]).join(", "));
    drawn = []; sayDrawn(); buildSums();
  }
  document.addEventListener("langchange", startOver);
  startOver();
})();
