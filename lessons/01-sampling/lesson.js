// Lesson 01: the sampler bench.
(function () {
  "use strict";
  const S = window.SCENARIOS;
  const el = {
    scenario: $("#scenario"), temp: $("#temp"), topk: $("#topk"), topp: $("#topp"),
    tempOut: $("#tempOut"), topkOut: $("#topkOut"), toppOut: $("#toppOut"),
    chart: $("#chart"), note: $("#scenarioNote"), formula: $("#formula"),
    kept: $("#rKept"), top: $("#rTop"), ent: $("#rEnt"),
    sampleBtn: $("#sampleBtn"), resetBtn: $("#resetBtn"), sampleNote: $("#sampleNote"),
  };

  let counts = null;   // last "sample 200 times" result, cleared when a knob moves
  let seed = 7;
  let rows = [];       // DOM rows for the current prompt, reused so widths can animate
  let last = null;     // what the bench shows right now, for the missions below
  let missions = null;
  // the 3D fan under the bars; dragging it moves the temperature slider
  const fan = window.TokenFan3D && $("#fan3d") ? TokenFan3D.create($("#fan3d"), {
    camPos: [-3.3, 1.3, 9.6], target: [0.65, 0, 0], fitWidth: 7.5,
    onTemp: (tt) => { el.temp.value = (Math.round(tt * 20) / 20).toFixed(2); syncSliders(); knobMoved(); },
  }) : null;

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

  // one row per candidate token, in logit order so nothing jumps while you drag
  function buildRows(s) {
    el.chart.replaceChildren();
    const order = s.tokens.map((tok, i) => i).sort((a, b) => s.logits[b] - s.logits[a]);
    $("#lgSpace").hidden = !s.tokens.some((tk) => tk.startsWith(" "));
    rows = order.map((i) => {
      const row = document.createElement("div");
      row.className = "bar-row";
      const tok = document.createElement("div");
      tok.className = "tok";
      const t0 = s.tokens[i];
      if (t0.startsWith(" ")) {           // show a leading space as a faint dot
        const sp = document.createElement("span"); sp.className = "sp"; sp.textContent = "\u00B7";
        tok.append(sp, document.createTextNode(t0.slice(1)));
      } else tok.textContent = t0 === "\n" ? "\u21B5" : t0;
      tok.title = JSON.stringify(t0);
      const track = document.createElement("div"); track.className = "bar-track";
      const fill = document.createElement("div"); fill.className = "bar-fill";
      const before = document.createElement("div"); before.className = "bar-before";
      const sampled = document.createElement("div"); sampled.className = "bar-sampled";
      track.append(fill, before, sampled);
      const p = document.createElement("div"); p.className = "pct";
      const c = document.createElement("div"); c.className = "cnt";
      row.append(tok, track, p, c);
      el.chart.appendChild(row);
      return { i, row, fill, before, sampled, p, c };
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

    const maxCount = counts ? Math.max(...counts) : 0;
    rows.forEach((r) => {
      const alive = keep[r.i];
      r.row.classList.toggle("cut", !alive);
      r.fill.style.width = (after[r.i] * 100).toFixed(3) + "%";
      const changed = Math.abs(after[r.i] - before[r.i]) > 1e-9;
      r.before.classList.toggle("on", changed && before[r.i] > 0.002);
      r.before.style.left = "calc(" + (before[r.i] * 100).toFixed(3) + "% - 1px)";
      r.sampled.style.width = counts ? ((counts[r.i] / maxCount) * 100).toFixed(1) + "%" : "0";
      r.p.textContent = alive ? pct(after[r.i]) : t({ en: "cut", th: "ตัด", zh: "剔除" });
      r.c.textContent = counts ? counts[r.i] + "\u00D7" : "";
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

    // the formula with this prompt's top logit plugged in
    const first = rows[0].i, z = st.s.logits[first];
    const label = st.s.tokens[first].trim();
    el.formula.innerHTML =
      "p(" + escapeHtml(label) + ") = exp(" + z + " / <span class=hl>" + st.temperature.toFixed(2) +
      "</span>) / \u03A3 exp(z\u1D62 / <span class=hl>" + st.temperature.toFixed(2) + "</span>) = " + pct(before[first]) +
      " &nbsp;\u2192&nbsp; " + t({ en: "after top-k / top-p: ", th: "หลัง top-k / top-p: ", zh: "经过 top-k / top-p 后：" }) + pct(after[first]);

    if (!counts) el.sampleNote.textContent = "";
    // only explain the marks that are on screen right now
    $("#lgTick").hidden = !(st.topK > 0 || st.topP < 1);
    $("#lgDrawn").hidden = !counts;
    last = { st, keep, after, keptN, topIdx };
    if (fan) fan.set({ tokens: st.s.tokens, probs: after, temp: st.temperature });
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
      en: "Real logits from " + s.source + ". Only its top 12 tokens are shown. At temperature 1 they hold " + share + " of the model's full probability, and the bars rescale them to add up to 100%.",
      th: "logit จริงจาก " + s.source + " แสดงเฉพาะ 12 token แรก ที่ temperature 1 ทั้ง 12 ตัวรวมกันได้ " + share + " ของความน่าจะเป็นทั้งหมด กราฟปรับให้รวมกันเป็น 100%",
      zh: "来自 " + s.source + " 的真实 logit，只显示前 12 个 token。temperature 为 1 时，它们占模型全部概率的 " + share + "，图中按总和 100% 重新归一化。",
    });
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  function sample() {
    const st = state();
    const { after } = LK.samplingPipeline(st.s.logits, st);
    const rand = LK.rng(seed++);
    counts = after.map(() => 0);
    let lastDraw = 0;
    for (let n = 0; n < 200; n++) { lastDraw = LK.sampleIndex(after, rand()); counts[lastDraw]++; }
    if (fan) fan.pulse(lastDraw);
    const distinct = counts.filter((c) => c > 0).length;
    render();
    el.sampleNote.textContent = t({
      en: distinct + " different tokens came out of 200 draws.",
      th: "สุ่ม 200 ครั้ง ได้ token ไม่ซ้ำกัน " + distinct + " แบบ",
      zh: "200 次采样中出现了 " + distinct + " 种不同的 token。",
    });
  }

  function knobMoved() { counts = null; render(); }

  [el.temp, el.topk, el.topp].forEach((i) => i.addEventListener("input", knobMoved));
  // Start on a prompt in the reader's own language, until they pick one themselves.
  let pickedByHand = false;
  function scenarioForLang() {
    const lang = document.documentElement.getAttribute("data-lang");
    const i = S.findIndex((s) => s.lang === lang);
    return i >= 0 ? i : 0;
  }
  el.scenario.value = scenarioForLang();
  el.scenario.addEventListener("change", () => { pickedByHand = true; counts = null; buildRows(state().s); render(); });
  el.sampleBtn.addEventListener("click", sample);
  el.resetBtn.addEventListener("click", () => {
    el.temp.value = 1; el.topk.value = 0; el.topp.value = 1; syncSliders(); knobMoved();
  });
  missions = Missions.create($("#missions"), "sampling", [
    {
      text: { en: "Make the top token almost certain: 95% or more.", th: "ทำให้ token อันดับหนึ่งเกือบแน่นอน คือ 95% ขึ้นไป", zh: "让第一名的 token 几乎必选：95% 以上。" },
      hint: { en: "Hint: lower the temperature.", th: "คำใบ้: ลด temperature", zh: "提示：调低 temperature。" },
      after: { en: "A low temperature widens the gaps between scores, so the favourite takes almost everything.", th: "temperature ต่ำทำให้ช่องว่างระหว่างคะแนนห่างขึ้น ตัวเต็งเลยกินเกือบหมด", zh: "温度低会拉大分数之间的差距，第一名几乎拿走全部概率。" },
      check: () => last.after[last.topIdx] >= 0.95,
    },
    {
      text: { en: "Give all 12 tokens at least a 2% chance.", th: "ทำให้ token ทั้ง 12 ตัวมีโอกาสอย่างน้อย 2%", zh: "让全部 12 个 token 都至少有 2% 的机会。" },
      hint: { en: "Hint: turn top-k and top-p off, then raise the temperature.", th: "คำใบ้: ปิด top-k กับ top-p แล้วเพิ่ม temperature", zh: "提示：关掉 top-k 和 top-p，再调高 temperature。" },
      after: { en: "A high temperature squashes the scores together, so even the last token gets a real chance.", th: "temperature สูงบีบคะแนนให้ใกล้กัน ตัวท้ายสุดก็เริ่มมีลุ้นจริง ๆ", zh: "温度高会把分数挤到一起，连最后一名也有了真实的机会。" },
      check: () => last.keptN === last.after.length && Math.min(...last.after) >= 0.02,
    },
    {
      text: { en: "Leave exactly 1 token in play, using top-p but not top-k.", th: "ให้เหลือ token ที่มีสิทธิ์ถูกเลือกแค่ 1 ตัว โดยใช้ top-p ไม่ใช้ top-k", zh: "只用 top-p、不用 top-k，让可选的 token 只剩 1 个。" },
      hint: { en: "Hint: set top-p to 0.9, then slide the temperature down slowly.", th: "คำใบ้: ตั้ง top-p เป็น 0.9 แล้วค่อย ๆ ลด temperature", zh: "提示：把 top-p 设为 0.9，再慢慢调低 temperature。" },
      after: { en: "Once the top token alone is over p, top-p keeps only that one. That's greedy decoding in disguise.", th: "พอ token อันดับหนึ่งตัวเดียวเกิน p แล้ว top-p ก็เหลือแค่ตัวนั้น ซึ่งก็คือการเลือกตัวท็อปทุกครั้งนั่นเอง", zh: "当第一名单独就超过 p，top-p 只会留下它，这其实就是变相的贪心解码。" },
      check: () => last.st.topK === 0 && last.st.topP < 1 && last.keptN === 1,
    },
    {
      text: { en: "Sample 200 times and get something other than the top token at least 60 times.", th: "สุ่ม 200 ครั้ง ให้ได้ตัวที่ไม่ใช่อันดับหนึ่งอย่างน้อย 60 ครั้ง", zh: "采样 200 次，让非第一名的 token 至少出现 60 次。" },
      hint: { en: "Hint: pick a prompt with no single right answer, or raise the temperature, then press Sample.", th: "คำใบ้: เลือกพรอมต์ที่ไม่มีคำตอบเดียว หรือเพิ่ม temperature แล้วกดสุ่ม", zh: "提示：选一个没有唯一答案的提示，或调高 temperature，然后点采样。" },
      after: { en: "Same prompt, same settings, different words. This is why chatbots don't repeat themselves word for word.", th: "พรอมต์เดิม ค่าเดิม แต่ได้คำต่างกัน นี่คือเหตุผลที่แชตบอตไม่ตอบซ้ำคำต่อคำ", zh: "同样的提示、同样的设置，却得到不同的词。这就是聊天机器人不会一字不差重复自己的原因。" },
      check: () => counts && counts.reduce((a, c, i) => a + (i === last.topIdx ? 0 : c), 0) >= 60,
    },
  ]);
  missions.check();
  Coach.attach($("#temp").closest(".control"), {
    en: "Try this first: drag temperature down to 0.2 and watch the top token take over.",
    th: "ลองอันนี้ก่อน: ลาก temperature ลงไปที่ 0.2 แล้วดูตัวอันดับหนึ่งกินเปอร์เซ็นต์เกือบหมด",
    zh: "先试这个：把 temperature 拖到 0.2，看第一名几乎拿走全部概率。",
  }, $("#bench"));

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
})();
