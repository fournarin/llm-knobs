// Lesson 08: search a small help page by words, by meaning or by both, and see what reaches the model.
(function () {
  "use strict";

  const H = window.HANDBOOK, ASKED = H.questions.filter((q) => q.need).length;
  const DEF = { q: 1, how: "words", k: 1, size: 1 };
  const st = Object.assign({}, DEF);
  const lang = () => document.documentElement.getAttribute("data-lang") || "en";
  const joiner = () => (lang() === "zh" ? "" : " ");
  let now = null, missions = null;
  const s3d = window.Meaning3D && $("#find3d") ? Meaning3D.create($("#find3d")) : null;

  const run = (over) => H.search(Object.assign({ q: st.q, how: st.how, k: st.k, size: st.size, lang: lang() }, over), LK);
  const say = (ids) => ids.map((i) => H.sentences[i].s[lang()]).join(joiner());
  const make = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text !== undefined) el.textContent = text; return el; };

  function draw() {
    const r = run(), card = H.questions.map((q, i) => run({ q: i }).found), right = card.filter(Boolean).length;
    now = { q: st.q, how: st.how, k: st.k, size: st.size, found: r.found, sent: r.sent.length, right, top: r.top.length, none: !r.q.need };
    $("#kOut").textContent = st.k;
    $("#fSent").textContent = r.sent.length + " / " + H.sentences.length;
    $("#fRight").textContent = right + " / " + ASKED;
    const ok = $("#fFound");
    ok.textContent = !r.q.need ? t({ en: "not on the page", th: "ไม่มีในหน้านี้", zh: "页面里没有" }) : r.found ? t({ en: "yes", th: "อยู่", zh: "在" }) : t({ en: "no", th: "ไม่อยู่", zh: "不在" });
    ok.style.color = r.found ? "" : "var(--bad)";
    $("#findNote").textContent = note(r);
    drawPage(r); drawPrompt(r); drawCard(card);
    $("#findFormula").innerHTML = formula(r);
    if (s3d) s3d.update({ r, how: st.how, sentences: H.sentences, sections: H.sections });
    if (missions) missions.check();
  }

  function note(r) {
    if (!r.top.length) return t({
      en: "No chunk contains any word from the question, so keyword search returns nothing.",
      th: "ไม่มีชิ้นไหนมีคำที่ตรงกับคำถามเลย การค้นด้วยคำจึงไม่ได้อะไรกลับมา",
      zh: "没有一块包含问题里的词，关键词搜索什么都没找到。",
    });
    if (!r.q.need) return t({
      en: "The page never answers this, but the search still hands over its best guess. The prompt has to tell the model it may say “I don't know”.",
      th: "หน้านี้ไม่มีคำตอบของข้อนี้ แต่การค้นก็ยังส่งอันที่ใกล้ที่สุดมาให้อยู่ดี พรอมต์จึงต้องบอกโมเดลว่าตอบว่า “ไม่รู้” ได้",
      zh: "页面里没有这个问题的答案，但搜索照样会交出最接近的内容。提示里必须告诉模型可以回答“不知道”。",
    });
    const miss = r.q.need.filter((i) => !r.sent.includes(i)).length;
    const extra = r.sent.length - r.q.need.length;
    if (r.found && !extra) return t({ en: "The answer made it into the prompt, and nothing else did.", th: "คำตอบเข้าไปอยู่ในพรอมต์แล้ว และไม่มีอย่างอื่นปนไปด้วย", zh: "答案进了提示，没有夹带别的内容。" });
    if (r.found) return t({
      en: "The answer made it into the prompt, along with " + extra + (extra === 1 ? " sentence that wasn't needed." : " sentences that weren't needed."),
      th: "คำตอบเข้าไปอยู่ในพรอมต์แล้ว พร้อมกับประโยคที่ไม่จำเป็นอีก " + extra + " ประโยค",
      zh: "答案进了提示，同时带上了 " + extra + " 句用不到的内容。",
    });
    if (miss < r.q.need.length) return t({
      en: "This answer needs two sentences and only one of them was sent. The model would answer half the question.",
      th: "คำตอบข้อนี้ต้องใช้สองประโยค แต่ส่งไปแค่ประโยคเดียว โมเดลจะตอบได้แค่ครึ่งคำถาม",
      zh: "这个回答需要两句话，只送出了一句。模型只能答对一半。",
    });
    return t({
      en: "The answer is on the page but it wasn't sent, so the model can only guess.",
      th: "คำตอบอยู่ในหน้านี้แต่ไม่ได้ถูกส่งไป โมเดลจึงทำได้แค่เดา",
      zh: "答案就在页面里，但没有送出去，模型只能猜。",
    });
  }

  // the help page, cut into chunks; the ones that were sent are lit and numbered
  function drawPage(r) {
    const box = $("#page"); box.replaceChildren();
    H.sections.forEach((sec, si) => {
      const el = make("section"); el.appendChild(make("h4", "", t(sec)));
      r.chunks.forEach((c, i) => {
        if (c.sec !== si) return;
        const at = r.top.indexOf(i), p = make("p", at >= 0 ? "sent" : "");
        if (at >= 0) p.appendChild(make("b", "", String(at + 1)));
        c.ids.forEach((id) => {
          const need = r.q.need && r.q.need.includes(id), s = make("span", need ? "need" : "", H.sentences[id].s[lang()]);
          if (need) { const m = make("em", "", t({ en: "answer", th: "คำตอบ", zh: "答案" })); s.append(" ", m); }
          p.append(s, joiner());
        });
        el.appendChild(p);
      });
      box.appendChild(el);
    });
  }

  function drawPrompt(r) {
    const L = [t({ en: "Answer from the notes below. If they don't say, answer “I don't know”.", th: "ตอบจากข้อมูลด้านล่าง ถ้าในนั้นไม่มี ให้ตอบว่า “ไม่รู้”", zh: "根据下面的资料回答。如果资料里没有，就回答“不知道”。" }), ""];
    r.top.forEach((i, n) => L.push("[" + (n + 1) + "] " + t(H.sections[r.chunks[i].sec]) + ": " + say(r.chunks[i].ids)));
    if (!r.top.length) L.push(t({ en: "(nothing found)", th: "(ไม่พบอะไรเลย)", zh: "（什么都没找到）" }));
    L.push("", t({ en: "Question: ", th: "คำถาม: ", zh: "问题：" }) + t(r.q.q));
    $("#prompt").textContent = L.join("\n");
  }

  // every question under the current settings: one good result proves little
  function drawCard(card) {
    const box = $("#scorecard");
    if (!box.children.length) H.questions.forEach((q, i) => {
      const li = make("li"), b = make("button"); b.type = "button";
      b.append(make("span", "mark"), make("span", "ask"));
      b.addEventListener("click", () => { st.q = i; $("#question").value = i; draw(); });
      li.appendChild(b); box.appendChild(li);
    });
    H.questions.forEach((q, i) => {
      const b = box.children[i].firstChild, state = !q.need ? "none" : card[i] ? "ok" : "miss";
      b.className = state; b.setAttribute("aria-pressed", String(i === st.q));
      b.firstChild.textContent = state === "ok" ? t({ en: "sent", th: "ส่งแล้ว", zh: "已送出" }) : state === "miss" ? t({ en: "missed", th: "พลาด", zh: "漏掉" }) : t({ en: "no answer", th: "ไม่มีคำตอบ", zh: "无答案" });
      b.lastChild.textContent = t(q.q);
    });
  }

  function formula(r) {
    const i = r.top[0], lab = t({ en: "best chunk: ", th: "ชิ้นอันดับแรก: ", zh: "排第一的块：" });
    if (i === undefined) return lab + t({ en: "none, every score is 0", th: "ไม่มี ทุกชิ้นได้ 0 คะแนน", zh: "没有，全部是 0 分" });
    const n = (x) => x.toFixed(2);
    if (st.how === "words") return lab + "BM25 = <span class=hl>" + n(r.words[i]) + "</span>";
    if (st.how === "meaning") return lab + "cos(" + r.q.v.map(n).join(", ") + " ; " + r.chunks[i].v.map(n).join(", ") + ") = <span class=hl>" + n(r.meaning[i]) + "</span>";
    const a = LK.ranks(r.words)[i], b = LK.ranks(r.meaning)[i];
    return lab + (a ? "1/(60+" + a + ")" : "0") + " + " + (b ? "1/(60+" + b + ")" : "0") + " = <span class=hl>" + r.score[i].toFixed(4) + "</span>";
  }

  // ------------------------------------------------------------ wiring
  const press = (sel, v) => $(sel).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === String(v))));
  const sel = $("#question");
  H.questions.forEach((q, i) => { const op = make("option"); op.value = i; sel.appendChild(op); });
  const names = () => H.questions.forEach((q, i) => { sel.options[i].textContent = t(q.q); });
  function show() { names(); sel.value = st.q; $("#k").value = st.k; press("#how", st.how); press("#chunk", st.size); syncSliders(); draw(); }
  sel.addEventListener("change", () => { st.q = +sel.value; draw(); });
  $("#k").addEventListener("input", (e) => { st.k = +e.target.value; draw(); });
  seg($("#how"), (v) => { st.how = v; draw(); });
  seg($("#chunk"), (v) => { st.size = +v; draw(); });
  $("#findReset").addEventListener("click", () => { Object.assign(st, DEF); show(); });

  missions = Missions.create($("#missions"), "retrieval", [
    {
      text: { en: "Get the answer to “How do I get a refund?” into the prompt.", th: "ทำให้คำตอบของ “ขอรีฟันด์ยังไง” เข้าไปอยู่ในพรอมต์", zh: "让“怎么申请退款？”的答案进入提示。" },
      hint: { en: "The page never uses that word. Search by something else.", th: "หน้านี้ไม่ได้ใช้คำนั้นเลย ลองค้นด้วยวิธีอื่น", zh: "页面里没用过这个词，换一种方式搜索。" },
      after: { en: "The page talks about money going back to a card. No shared word, but nearly the same meaning.", th: "หน้านี้พูดถึงเงินที่กลับเข้าบัตร ไม่มีคำซ้ำกันเลย แต่ความหมายเกือบเหมือนกัน", zh: "页面写的是钱回到卡上。没有相同的词，意思却几乎一样。" },
      check: () => now.q === 1 && now.found,
    },
    {
      text: { en: "Find a question that meaning gets wrong and words get right, sending one chunk.", th: "หาคำถามที่ค้นด้วยความหมายแล้วผิด แต่ค้นด้วยคำแล้วถูก โดยส่งแค่ชิ้นเดียว", zh: "找一个按意思搜会错、按词搜却对的问题，只送一块。" },
      hint: { en: "Look for a question with an exact code in it, and search it by words.", th: "มองหาคำถามที่มีรหัสเฉพาะ แล้วค้นด้วยคำ", zh: "找带有具体代码的问题，然后按词搜索。" },
      after: { en: "To the meaning search E-42 and E-24 are the same kind of thing. A word match tells them apart.", th: "สำหรับการค้นด้วยความหมาย E-42 กับ E-24 คือเรื่องแบบเดียวกัน แต่การเทียบคำแยกสองอันนี้ออก", zh: "对按意思搜索来说，E-42 和 E-24 是同一类东西。按词匹配才能分清。" },
      check: () => now.q === 0 && now.how === "words" && now.k === 1 && now.size === 1 && now.found,
    },
    {
      text: { en: "Answer all 6 questions while sending no more than 4 sentences.", th: "ตอบให้ได้ครบทั้ง 6 คำถาม โดยส่งไม่เกิน 4 ประโยค", zh: "回答全部 6 个问题，送出的句子不超过 4 句。" },
      hint: { en: "Try chunks of 2 sentences, or more chunks of 1. The list of questions shows the score.", th: "ลองใช้ชิ้นละ 2 ประโยค หรือส่งชิ้นละ 1 ประโยคหลายชิ้น ดูผลได้ที่รายการคำถาม", zh: "试试每块 2 句，或者多送几块 1 句的。问题列表会显示结果。" },
      after: { en: "You just tuned a retriever the way teams do it: change one setting, then run every test question again.", th: "คุณเพิ่งปรับตัวค้นแบบเดียวกับที่ทีมจริงทำ คือเปลี่ยนทีละค่า แล้วรันคำถามทดสอบใหม่ทั้งชุด", zh: "你刚才的做法和真实团队一样：改一个设置，再把所有测试问题重跑一遍。" },
      check: () => now.right === 6 && now.sent <= 4 && !now.none,
    },
    {
      text: { en: "Ask about a shop in Phuket and see what the search sends.", th: "ถามเรื่องหน้าร้านที่ภูเก็ต แล้วดูว่าการค้นส่งอะไรไป", zh: "问问普吉有没有门店，看看搜索送出了什么。" },
      hint: { en: "Search by meaning. The page doesn't mention a shop at all.", th: "ค้นด้วยความหมาย หน้านี้ไม่ได้พูดถึงหน้าร้านเลย", zh: "按意思搜索。页面里根本没提到门店。" },
      after: { en: "It scores above 0.9 and still isn't an answer. A high score means “closest”, not “correct”.", th: "ได้คะแนนเกิน 0.9 แต่ก็ยังไม่ใช่คำตอบ คะแนนสูงแปลว่า “ใกล้ที่สุด” ไม่ได้แปลว่า “ถูก”", zh: "得分超过 0.9，却不是答案。分高只说明“最接近”，不代表“正确”。" },
      check: () => now.none && now.how === "meaning" && now.top > 0,
    },
  ]);

  Coach.attach($("#how").closest(".control"), {
    en: "Start here: words find nothing, so try meaning.",
    th: "เริ่มตรงนี้ ค้นด้วยคำแล้วไม่เจอ ลองค้นด้วยความหมาย",
    zh: "从这里开始：按词搜不到，试试按意思搜。",
  }, $("#findBench"));

  Predict.create($("#guess"), "retrieval", {
    q: { en: "A help page says “The money goes to the card you paid with.” A customer asks “How do I get a refund?” Will a keyword search find that sentence?", th: "หน้าช่วยเหลือเขียนว่า “เงินจะกลับเข้าบัตรที่ใช้จ่าย” แล้วลูกค้าถามว่า “ขอรีฟันด์ยังไง” การค้นด้วยคำจะเจอประโยคนี้ไหม", zh: "帮助页写着“钱会回到你付款用的卡上。”顾客问“怎么申请退款？”关键词搜索能找到这句话吗？" },
    options: [{ en: "yes, it is clearly the answer", th: "เจอ เพราะเป็นคำตอบชัด ๆ", zh: "能，这显然就是答案" }, { en: "no", th: "ไม่เจอ", zh: "不能" }, { en: "yes, but ranked low", th: "เจอ แต่อยู่อันดับท้าย ๆ", zh: "能，但排名很靠后" }],
    answer: 1,
    why: { en: "No. The two share no words that count, so the score is exactly zero. A person sees the link at once because they know what a refund is. The bench below starts on this question.", th: "ไม่เจอ สองประโยคนี้ไม่มีคำสำคัญตรงกันเลย คะแนนจึงเป็นศูนย์พอดี คนอ่านเชื่อมได้ทันทีเพราะรู้ว่ารีฟันด์คืออะไร เครื่องทดลองด้านล่างเริ่มที่คำถามนี้", zh: "不能。两句话没有一个相同的关键词，得分正好是零。人一眼就能看出联系，因为知道退款是什么。下面的实验台就从这个问题开始。" },
  });

  document.addEventListener("langchange", () => { names(); draw(); });
  show();
})();
