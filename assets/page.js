// Shared page behaviour: the EN / ไทย / 中文 switch and a couple of tiny DOM helpers.
(function () {
  "use strict";
  const KEY = "llm-knobs-lang";
  const LANGS = ["en", "th", "zh"];

  function pickLang() {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(q)) return q;
    try {
      const saved = localStorage.getItem(KEY);
      if (LANGS.includes(saved)) return saved;
    } catch (e) { /* file:// in some browsers blocks storage, that's fine */ }
    const nav = (navigator.language || "").toLowerCase();
    if (nav.startsWith("th")) return "th";
    if (nav.startsWith("zh")) return "zh";
    return "en";
  }

  function setLang(lang) {
    document.documentElement.setAttribute("data-lang", lang);
    document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
    document.querySelectorAll(".langswitch button").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    // the tab title follows the language too: "ชื่อบท · llm-knobs"
    const h1 = document.querySelector("main h1");
    if (h1 && !document.querySelector(".hero")) {
      const own = h1.querySelector('[lang="' + lang + '"]');
      const at = location.pathname.match(/\/lessons\/(\d\d)-/);
      document.title = (at ? at[1] + " · " : "") + (own || h1).textContent.trim() + " · llm-knobs";
    }
    document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }

  // run as early as possible to avoid a flash of both languages
  document.documentElement.setAttribute("data-lang", pickLang());

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".langswitch button").forEach((b) => {
      b.addEventListener("click", () => setLang(b.dataset.lang));
    });
    setLang(document.documentElement.getAttribute("data-lang"));
  });

  // t({en, th, zh}) -> string in the current language, for text built in JS
  window.t = function (s) {
    const lang = document.documentElement.getAttribute("data-lang");
    return s[lang] !== undefined ? s[lang] : s.en;
  };

  window.$ = (sel, el) => (el || document).querySelector(sel);

  // Sliders paint their filled part from --fill. Call syncSliders() after
  // changing a value from code; user drags are picked up automatically.
  function fill(el) {
    const min = +el.min || 0, max = +el.max || 100;
    el.style.setProperty("--fill", ((+el.value - min) / (max - min)) * 100 + "%");
  }
  window.syncSliders = function () { document.querySelectorAll('input[type="range"]').forEach(fill); };
  document.addEventListener("input", (e) => { if (e.target.matches && e.target.matches('input[type="range"]')) fill(e.target); }, true);
  document.addEventListener("DOMContentLoaded", window.syncSliders);

  // Screen readers get the number shown next to a slider ("32k", "off"), not its raw position.
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll('.control input[type="range"]').forEach((el) => {
      const out = el.closest(".control").querySelector("output");
      if (!out) return;
      const say = () => { if (out.textContent) el.setAttribute("aria-valuetext", out.textContent); };
      new MutationObserver(say).observe(out, { childList: true, characterData: true, subtree: true });
      say();
    });
  });
  // button groups carry the name of the label above them
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".control .seg[id]").forEach((el) => {
      const label = el.closest(".control").querySelector("label");
      if (!label) return;
      if (!label.id) label.id = el.id + "Label";
      el.setAttribute("role", "group");
      el.setAttribute("aria-labelledby", label.id);
    });
  });
  // phones: a docked panel shows only its main knobs; this button shows the rest
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".panel").forEach((panel) => {
      const hidden = panel.querySelectorAll(".control:not([data-dock])").length;
      if (!panel.querySelector("[data-dock]") || !hidden) return;
      const b = document.createElement("button");
      panel.classList.add("has-more");
      b.type = "button"; b.className = "dock-more";
      const paint = () => {
        const open = panel.classList.contains("open");
        // name what's folded away, so a goal that needs it can be found
        const lang = document.documentElement.getAttribute("data-lang") || "en";
        const names = Array.from(panel.querySelectorAll(".control:not([data-dock]) > label")).map((l) => {
          const short = l.parentElement.getAttribute("data-short");   // "en|th|zh", for labels that only make sense next to their buttons
          if (short) return short.split("|")[["en", "th", "zh"].indexOf(lang)] || short.split("|")[0];
          const sp = l.querySelector('[lang="' + lang + '"]');
          return (sp ? sp.textContent : l.childNodes[0].textContent).trim();
        }).filter(Boolean);
        b.textContent = open ? t({ en: "Fewer knobs", th: "ซ่อนปุ่มอื่น", zh: "收起" }) : t({ en: "More: ", th: "ปุ่มอื่น: ", zh: "更多：" }) + names.join(" · ");
        b.setAttribute("aria-expanded", String(open));
      };
      b.addEventListener("click", () => { panel.classList.toggle("open"); paint(); });
      document.addEventListener("langchange", paint);
      panel.appendChild(b); paint();
    });
  });

  // phones: a one-line copy of the bench's key numbers inside the dock, so the
  // dock never hides the result you're moving the knobs for
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".panel[data-read]").forEach((panel) => {
      const line = document.createElement("div"); line.className = "dock-read";
      panel.insertBefore(line, panel.firstChild);
      // data-read="#id:en label:th label:zh label,..." (short labels written for the dock)
      const items = panel.getAttribute("data-read").split(",").map((part) => {
        const [sel, en, th, zh] = part.split(":");
        return { el: document.querySelector(sel), lab: { en, th, zh } };
      }).filter((x) => x.el);
      const els = items.map((x) => x.el);
      const paint = () => {
        line.replaceChildren();
        items.forEach(({ el, lab }) => {
          const item = document.createElement("span");
          const k = document.createElement("i"); k.textContent = t(lab);
          const v = document.createElement("b"); v.textContent = el.textContent;
          item.append(k, v); line.appendChild(item);
        });
      };
      els.forEach((el) => new MutationObserver(paint).observe(el, { childList: true, characterData: true, subtree: true }));
      document.addEventListener("langchange", paint); paint();
    });
  });

  // phones: the lesson strip in the header folds away while you scroll down
  let lastY = 0;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (Math.abs(y - lastY) < 8) return;
    document.documentElement.classList.toggle("nav-tuck", y > lastY && y > 160);
    lastY = y;
  }, { passive: true });

  // home: how far you are in the whole course, and a way to start over
  document.addEventListener("DOMContentLoaded", () => {
    const at = document.getElementById("lessons");
    if (!at) return;
    const row = document.createElement("div"), text = document.createElement("p"), btn = document.createElement("button");
    row.className = "so-far"; btn.type = "button"; btn.className = "quiz-show";
    row.append(text, btn); at.before(row);
    let sure = false;
    const mine = () => { try { return Object.keys(localStorage).filter((k) => /^llm-knobs-(missions|quiz|guess|last)/.test(k)); } catch (e) { return []; } };
    const paint = () => {
      const all = COURSE.map(goalsDone), done = all.reduce((a, x) => a + x.done, 0), total = all.reduce((a, x) => a + x.total, 0), full = all.filter((x) => x.all).length;
      row.hidden = !done;
      text.textContent = t({
        en: done + " of " + total + " goals done, " + full + " of " + COURSE.length + " lessons finished.",
        th: "ทำเป้าหมายได้ " + done + " จาก " + total + " ข้อ จบแล้ว " + full + " จาก " + COURSE.length + " บท",
        zh: "完成了 " + total + " 个目标中的 " + done + " 个，学完 " + full + " / " + COURSE.length + " 课。",
      });
      btn.textContent = sure ? t({ en: "Yes, clear my progress", th: "ยืนยัน ล้างความคืบหน้า", zh: "确定，清除进度" }) : t({ en: "Start over", th: "เริ่มใหม่ทั้งหมด", zh: "重新开始" });
    };
    btn.addEventListener("click", () => {
      if (!sure) { sure = true; paint(); return; }
      mine().forEach((k) => localStorage.removeItem(k));
      sure = false; paint(); paintTicks(); paintProgress();
    });
    btn.addEventListener("blur", () => { sure = false; paint(); });
    document.addEventListener("langchange", paint); paint();
  });

  // home cards: how many "Try it" goals you've finished in each lesson
  function paintProgress() {
    document.querySelectorAll("[data-mission]").forEach((el) => {
      let done = 0, total = 0;
      el.getAttribute("data-mission").split(",").forEach((part) => {
        const [key, n] = part.split(":");
        total += +n;
        try { done += JSON.parse(localStorage.getItem("llm-knobs-missions-" + key) || "[]").length; } catch (e) {}
      });
      el.textContent = done ? t({ en: done + " / " + total + " goals done", th: "ทำได้ " + done + " / " + total + " ข้อ", zh: "完成 " + done + " / " + total }) : "";
      el.classList.toggle("all", done >= total);
    });
  }
  document.addEventListener("DOMContentLoaded", paintProgress);
  document.addEventListener("langchange", paintProgress);

  // "en|th|zh" in an attribute, for text that CSS or a screen reader takes from there
  const SAY = { "data-fallback": "data-fallback", "data-say": "aria-label", "data-alt": "alt" };
  function paintAttributes() {
    const at = LANGS.indexOf(document.documentElement.getAttribute("data-lang"));
    for (const from in SAY) document.querySelectorAll("[" + from + "]").forEach((el) => {
      const all = el["_" + from] || (el["_" + from] = el.getAttribute(from).split("|"));
      if (all.length === LANGS.length) el.setAttribute(SAY[from], all[at]);
    });
  }
  document.addEventListener("DOMContentLoaded", paintAttributes);
  document.addEventListener("langchange", paintAttributes);

  // pictures with words in them come in each language
  function swapImages() {
    const l = document.documentElement.getAttribute("data-lang") || "en";
    document.querySelectorAll("img[data-src-en]").forEach((im) => { const src = im.getAttribute("data-src-" + l) || im.getAttribute("data-src-en"); if (im.getAttribute("src") !== src) im.setAttribute("src", src); });
  }
  document.addEventListener("DOMContentLoaded", swapImages);
  document.addEventListener("langchange", swapImages);

  // Which goal lists belong to which lesson, so any page can tell how far you got.
  const COURSE = [
    { dir: "01-sampling", goals: { sampling: 4 } },
    { dir: "02-kv-cache", goals: { "kv-cache": 4 } },
    { dir: "03-speculative-decoding", goals: { "spec-race": 3, "spec-exact": 2 } },
    { dir: "04-quantization", goals: { quantization: 4 } },
    { dir: "05-mixture-of-experts", goals: { moe: 4 } },
    { dir: "06-rope", goals: { rope: 4 } },
    { dir: "07-prompt-caching", goals: { "prompt-caching": 4 } },
    { dir: "08-retrieval", goals: { retrieval: 4 } },
    { dir: "09-agents", goals: { agents: 4 } },
    { dir: "10-evals", goals: { evals: 4 } },
    { dir: "11-tokens", goals: { tokens: 4 } },
    { dir: "12-attention", goals: { attention: 4 } },
    { dir: "13-serving", goals: { serving: 4 } },
    { dir: "14-vector-search", goals: { vectors: 4 } },
    { dir: "15-lora", goals: { lora: 4 } },
    { dir: "16-structured-output", goals: { structured: 4 } },
    { dir: "17-thinking", goals: { thinking: 4 } },
    { dir: "18-sizing", goals: { sizing: 4 } },
  ];
  function goalsDone(lesson) {
    let done = 0, total = 0;
    for (const key in lesson.goals) {
      total += lesson.goals[key];
      try { done += JSON.parse(localStorage.getItem("llm-knobs-missions-" + key) || "[]").length; } catch (e) {}
    }
    return { done, total, all: done >= total };
  }

  // remember the lesson you opened last, and offer it on the home page
  const HERE = COURSE.findIndex((l) => location.pathname.includes("/" + l.dir + "/"));
  if (HERE >= 0) { try { localStorage.setItem("llm-knobs-last", COURSE[HERE].dir); } catch (e) {} }
  document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("startBtn");
    if (!btn) return;
    let last = -1;
    try { last = COURSE.findIndex((l) => l.dir === localStorage.getItem("llm-knobs-last")); } catch (e) {}
    if (last < 0) return;
    // finished that one? then the next lesson that still has goals left
    let to = last;
    for (let i = 0; i < COURSE.length && goalsDone(COURSE[to]).all; i++) to = (to + 1) % COURSE.length;
    if (goalsDone(COURSE[to]).all) return;
    const n = COURSE[to].dir.slice(0, 2);
    btn.href = "lessons/" + COURSE[to].dir + "/index.html";
    btn.innerHTML = '<span lang="en">Continue with lesson ' + n + '</span><span lang="th">เรียนต่อบทที่ ' + n + '</span><span lang="zh">继续第 ' + n + ' 课</span> →';
  });

  // a tick next to every lesson whose goals are all done
  function paintTicks() {
    document.querySelectorAll(".nav-links a").forEach((a, i) => {
      const lesson = COURSE[i];
      let tick = a.querySelector(".tick");
      if (!lesson || !goalsDone(lesson).all) { if (tick) tick.remove(); return; }
      if (!tick) { tick = document.createElement("span"); tick.className = "tick"; tick.setAttribute("role", "img"); a.appendChild(tick); }
      tick.setAttribute("aria-label", t({ en: "done", th: "เรียนจบแล้ว", zh: "已完成" }));
    });
  }
  document.addEventListener("DOMContentLoaded", paintTicks);
  document.addEventListener("langchange", paintTicks);
  document.addEventListener("goalschange", paintTicks);

  // wide screens: the lesson links fold into a menu that shows their names
  document.addEventListener("DOMContentLoaded", () => {
    const links = document.querySelector(".nav-links");
    if (!links) return;
    links.id = "lessonMenu";
    // after the lessons: the three pages that cover the whole course
    const root = document.querySelector(".nav .brand").getAttribute("href").replace(/index\.html$/, "");
    const more = document.createElement("span"); more.className = "more";
    more.innerHTML = [
      ["cheatsheet", "Cheat sheet", "สรุปสั้น", "速查表"],
      ["review", "Mixed practice", "ทบทวนรวม", "混合练习"],
      ["glossary", "Glossary", "คำศัพท์", "词汇表"],
    ].map(([dir, en, th, zh]) => '<a href="' + root + dir + '/index.html"' + (location.pathname.includes("/" + dir + "/") ? ' aria-current="page"' : "") +
      '><span lang="en">' + en + '</span><span lang="th">' + th + '</span><span lang="zh">' + zh + "</span></a>").join("");
    links.append(more);
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "nav-menu";
    btn.setAttribute("aria-controls", "lessonMenu");
    const cur = links.querySelector("a[aria-current]");
    if (cur) btn.append(...Array.from(cur.childNodes).map((n) => n.cloneNode(true)));
    else btn.innerHTML = '<span lang="en">Lessons</span><span lang="th">บทเรียน</span><span lang="zh">课程</span>';
    links.before(btn);
    const box = links.parentNode;
    const set = (open) => { links.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open)); };
    set(false);
    btn.addEventListener("click", () => set(!links.classList.contains("open")));
    document.addEventListener("click", (e) => { if (!btn.contains(e.target) && !links.contains(e.target)) set(false); });
    box.addEventListener("keydown", (e) => { if (e.key === "Escape" && links.classList.contains("open")) { set(false); btn.focus(); } });
    box.addEventListener("focusout", (e) => { if (e.relatedTarget && !btn.contains(e.relatedTarget) && !links.contains(e.relatedTarget)) set(false); });
  });

  // on phones the lesson links are a sideways strip: start it at the current lesson
  document.addEventListener("DOMContentLoaded", () => {
    const a = document.querySelector(".nav-links a[aria-current]");
    const strip = a && a.closest(".nav-links");
    if (strip && strip.scrollWidth > strip.clientWidth) strip.scrollLeft = a.offsetLeft - strip.offsetLeft - 24;
  });

  // end of a lesson: how to help, in one line
  document.addEventListener("DOMContentLoaded", () => {
    const pager = document.querySelector("nav.pager");
    if (!pager) return;
    const p = document.createElement("p"); p.className = "helpline";
    const repo = "https://github.com/fournarin/llm-knobs";
    const paint = () => {
      p.innerHTML = t({
        en: 'Found this useful? <a href="' + repo + '">Star it on GitHub</a> so others can find it. Spotted a wrong number? <a href="' + repo + '/issues/new/choose">Tell us</a>.',
        th: 'ถ้ามีประโยชน์ <a href="' + repo + '">กดดาวบน GitHub</a> ให้คนอื่นหาเจอง่ายขึ้น เจอตัวเลขผิด <a href="' + repo + '/issues/new/choose">บอกเราได้เลย</a>',
        zh: '觉得有用？<a href="' + repo + '">在 GitHub 上点个 star</a>，让更多人看到。发现数字有误？<a href="' + repo + '/issues/new/choose">告诉我们</a>。',
      });
    };
    document.addEventListener("langchange", paint); paint();
    pager.after(p);
  });

  // the sections of a lesson: folded up under the intro, or down the side on a wide screen
  document.addEventListener("DOMContentLoaded", () => {
    const heads = Array.from(document.querySelectorAll("main.lesson > h2[id]"));
    const at = document.querySelector("main.lesson > .brief") || document.querySelector("main.lesson > .page-head");
    if (heads.length < 3 || !at) return;
    const nav = document.createElement("nav"), box = document.createElement("details"), sum = document.createElement("summary"), ul = document.createElement("ul");
    nav.className = "toc"; nav.setAttribute("aria-labelledby", "tocTitle");
    sum.id = "tocTitle"; sum.innerHTML = '<span lang="en">On this page</span><span lang="th">ในหน้านี้</span><span lang="zh">本页内容</span>';
    const links = heads.map((h) => {
      const li = document.createElement("li"), a = document.createElement("a");
      a.href = "#" + h.id;
      a.append(...Array.from(h.childNodes).map((n) => n.cloneNode(true)));
      li.appendChild(a); ul.appendChild(li);
      return a;
    });
    box.append(sum, ul); nav.appendChild(box); at.after(nav);
    const wide = window.matchMedia("(min-width: 1500px)");
    const fit = () => { box.open = wide.matches; };
    wide.addEventListener("change", fit); fit();
    ul.addEventListener("click", () => { if (!wide.matches) box.open = false; });
    const mark = () => {
      let cur = -1;
      heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 140) cur = i; });
      links.forEach((a, i) => { if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    };
    window.addEventListener("scroll", mark, { passive: true }); mark();
  });

  // printing: open the interview answers, and close them again afterwards
  let opened = [];
  window.addEventListener("beforeprint", () => { opened = Array.from(document.querySelectorAll("details.qa:not([open])")); opened.forEach((d) => { d.open = true; }); });
  window.addEventListener("afterprint", () => { opened.forEach((d) => { d.open = false; }); opened = []; });

  // every heading in a lesson has a link to itself, for sending someone to one section
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("main.lesson > :is(h2, h3)[id]").forEach((h) => {
      const a = document.createElement("a");
      a.className = "anchor"; a.href = "#" + h.id;
      const paint = () => a.setAttribute("aria-label", t({ en: "Link to this section", th: "ลิงก์มาที่หัวข้อนี้", zh: "本节链接" }));
      document.addEventListener("langchange", paint); paint();
      h.appendChild(a);
    });
  });

  // a copy button on every code block
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".snippet").forEach((fig) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "btn";
      const rest = { en: "Copy", th: "คัดลอก", zh: "复制" };
      const paint = (s) => { b.textContent = t(s); };
      b.addEventListener("click", () => {
        const ok = () => { paint({ en: "Copied", th: "คัดลอกแล้ว", zh: "已复制" }); setTimeout(() => paint(rest), 1600); };
        const pick = () => { const r = document.createRange(); r.selectNodeContents(fig.querySelector("pre")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
        if (navigator.clipboard) navigator.clipboard.writeText(fig.querySelector("pre").textContent + "\n").then(ok, pick); else pick();
      });
      document.addEventListener("langchange", () => paint(rest));
      paint(rest); fig.prepend(b);
    });
  });

  // svg("rect", {x: 1}) -> SVG element
  window.svg = function (name, attrs, text) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const k in attrs || {}) if (attrs[k] != null) el.setAttribute(k, attrs[k]);
    if (text !== undefined) el.textContent = text;
    return el;
  };

  // Wire a segmented button group: <div class="seg" data-name="x"><button data-v=..>
  window.seg = function (el, onChange) {
    el.querySelectorAll("button").forEach((b) => {
      b.addEventListener("click", () => {
        el.querySelectorAll("button").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
        onChange(b.dataset.v);
      });
    });
  };

  // ------------------------------------------------------------ glossary
  // Underline the first time each hard word appears in the lesson text, per
  // language, and show a short definition on hover, focus or tap.
  const SKIP = "code, pre, samp, a, button, h1, nav, svg, select, label, .bench, .formula, .where, .pager, .term, footer, .missions";
  function linkTerms() {
    const G = window.GLOSSARY;
    const root = document.querySelector("main");
    if (!G || !root) return;
    const used = { en: new Set(), th: new Set(), zh: new Set() };
    const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pats = {};
    LANGS.forEach((lang) => {
      pats[lang] = [];
      G.forEach((g) => (g[lang] ? g[lang].match : []).forEach((m) => {
        const ascii = /^[\x00-\x7f]+$/.test(m);
        const cs = /^[A-Z]{2,}$/.test(m);   // GQA, MHA stay case-sensitive
        pats[lang].push({ id: g.id, re: new RegExp(ascii ? "\\b" + esc(m) + "\\b" : esc(m), cs || !ascii ? "" : "i") });
      }));
    });
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        const p = n.parentElement;
        const l = p && p.closest("[lang]");
        if (!p || p.closest(SKIP) || !l || l === document.documentElement) return NodeFilter.FILTER_REJECT;
        return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const lang = node.parentElement.closest("[lang]").getAttribute("lang").slice(0, 2);
      if (!pats[lang]) return;
      let cur = node;
      for (;;) {
        let best = null;
        for (const pt of pats[lang]) {
          if (used[lang].has(pt.id)) continue;
          const m = pt.re.exec(cur.nodeValue);
          if (m && (!best || m.index < best.m.index)) best = { m, id: pt.id };
        }
        if (!best) break;
        used[lang].add(best.id);
        const mid = cur.splitText(best.m.index);
        const rest = mid.splitText(best.m[0].length);
        const b = document.createElement("button");
        b.type = "button"; b.className = "term"; b.dataset.term = best.id; b.textContent = mid.nodeValue;
        mid.replaceWith(b);
        cur = rest;
      }
    });
  }

  let tip = null, tipFor = null;
  function showTip(btn) {
    const g = (window.GLOSSARY || []).find((x) => x.id === btn.dataset.term);
    if (!g) return;
    if (!tip) {
      tip = document.createElement("div"); tip.className = "term-tip"; tip.setAttribute("role", "tooltip"); tip.id = "termTip";
      document.body.appendChild(tip);
    }
    const lang = document.documentElement.getAttribute("data-lang");
    tip.innerHTML = "";
    const h = document.createElement("b"); h.textContent = btn.textContent;
    const d = document.createElement("span"); d.textContent = (g[lang] || g.en).def;
    tip.append(h, d);
    tip.classList.add("on");
    btn.setAttribute("aria-describedby", "termTip");
    const r = btn.getBoundingClientRect(), tw = Math.min(320, window.innerWidth - 24);
    tip.style.width = tw + "px";
    let left = r.left + r.width / 2 - tw / 2 + window.scrollX;
    left = Math.max(12 + window.scrollX, Math.min(left, window.scrollX + window.innerWidth - tw - 12));
    tip.style.left = left + "px";
    const below = r.bottom + 10 + tip.offsetHeight < window.innerHeight;
    tip.style.top = (below ? r.bottom + 8 : r.top - tip.offsetHeight - 8) + window.scrollY + "px";
    tipFor = btn;
  }
  function hideTip() { if (tip) tip.classList.remove("on"); if (tipFor) tipFor.removeAttribute("aria-describedby"); tipFor = null; }
  document.addEventListener("mouseover", (e) => { const b = e.target.closest && e.target.closest(".term"); if (b) showTip(b); });
  document.addEventListener("mouseout", (e) => { if (e.target.closest && e.target.closest(".term") && !e.relatedTarget?.closest?.(".term")) hideTip(); });
  document.addEventListener("focusin", (e) => { if (e.target.classList && e.target.classList.contains("term")) showTip(e.target); });
  document.addEventListener("focusout", (e) => { if (e.target.classList && e.target.classList.contains("term")) hideTip(); });
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(".term");
    if (b) { if (tipFor === b && tip.classList.contains("on")) hideTip(); else showTip(b); return; }
    hideTip();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hideTip(); });
  window.addEventListener("scroll", hideTip, { passive: true });
  document.addEventListener("DOMContentLoaded", linkTerms);

  // ------------------------------------------------------------ knobs
  // Wires the controls of a bench to its state, once for sliders, dropdowns and button groups.
  //   const show = Knobs.bind(st, DEF, { size: { get: sizeOf, out: (v) => fmt(sizeOf(v)) }, mode: {}, ... }, draw)
  // Each name is both the element's id and the key in st. "out" writes the value next to a slider's
  // label, "options" fills a dropdown. The bench's reset button, language and window size are handled too.
  window.Knobs = {
    bind(st, def, map, draw) {
      const parts = Object.keys(map).map((key) => {
        const el = $("#" + key), m = map[key], out = $("#" + key + "Out"), num = typeof def[key] === "number";
        const set = (v) => { st[key] = num ? +v : v; tell(); draw(); };
        const tell = () => { if (out) out.textContent = m.out ? m.out(st[key]) : st[key]; };
        const names = () => { if (m.options) m.options.forEach((o, i) => { el.options[i].textContent = t(o); }); };
        if (m.options) m.options.forEach((o) => { const op = document.createElement("option"); op.value = o.v; el.appendChild(op); });
        const isSeg = el.classList.contains("seg");
        if (isSeg) seg(el, set); else el.addEventListener(m.options ? "change" : "input", () => set(el.value));
        return () => {
          names(); tell();
          if (isSeg) el.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === String(st[key]))));
          else el.value = st[key];
        };
      });
      const show = () => { parts.forEach((p) => p()); syncSliders(); draw(); };
      $("#benchReset").addEventListener("click", () => { Object.assign(st, def); show(); });
      document.addEventListener("langchange", show);
      window.addEventListener("resize", draw);
      return show;
    },
  };

  // ------------------------------------------------------------ missions
  // A short list of "try this" goals under a bench. Each one ticks itself
  // the moment its check() passes. Progress is kept per page in localStorage.
  //   Missions.create(hostEl, "lesson1", [{ text: {en,th,zh}, hint: {en,th,zh}, check: () => bool }])
  window.Missions = {
    create(host, key, list) {
      const store = "llm-knobs-missions-" + key;
      let done = [];
      try { done = JSON.parse(localStorage.getItem(store) || "[]"); } catch (e) {}
      host.classList.add("missions");
      const head = document.createElement("div"); head.className = "missions-head";
      const title = document.createElement("span"); title.className = "missions-title";
      const count = document.createElement("span"); count.className = "missions-count";
      const bar = document.createElement("span"); bar.className = "missions-bar"; const barFill = document.createElement("i"); bar.appendChild(barFill);
      head.append(title, bar, count);
      const ol = document.createElement("ol");
      host.append(head, ol);
      const items = list.map((m, i) => {
        const li = document.createElement("li");
        const box = document.createElement("span"); box.className = "mbox"; box.setAttribute("aria-hidden", "true");
        const body = document.createElement("div");
        const txt = document.createElement("p"); txt.className = "mtext";
        const hint = document.createElement("p"); hint.className = "mhint";
        body.append(txt, hint);
        li.append(box, body);
        ol.appendChild(li);
        return { m, li, txt, hint, done: done.includes(i) };
      });
      function paint() {
        title.textContent = t({ en: "Try it", th: "ลองทำดู", zh: "动手试试" });
        const n = items.filter((x) => x.done).length;
        count.textContent = n + " / " + items.length;
        barFill.style.width = (n / items.length) * 100 + "%";
        host.classList.toggle("all-done", n === items.length);
        const cur = items.find((x) => !x.done);
        items.forEach((x) => {
          x.li.classList.toggle("done", x.done);
          x.li.classList.toggle("current", x === cur);
          x.txt.textContent = t(x.m.text);
          x.hint.textContent = x.done && x.m.after ? t(x.m.after) : t(x.m.hint);
        });
      }
      function check() {
        let changed = false;
        items.forEach((x, i) => {
          if (x.done) return;
          let ok = false;
          try { ok = !!x.m.check(); } catch (e) {}
          if (ok) {
            x.done = true; changed = true;
            x.li.classList.add("just");
            setTimeout(() => x.li.classList.remove("just"), 1200);
          }
        });
        if (changed) {
          try { localStorage.setItem(store, JSON.stringify(items.map((x, i) => (x.done ? i : -1)).filter((i) => i >= 0))); } catch (e) {}
          document.dispatchEvent(new CustomEvent("goalschange"));
        }
        paint();
      }
      function reset() { items.forEach((x) => (x.done = false)); try { localStorage.removeItem(store); } catch (e) {} paint(); }
      document.addEventListener("langchange", paint);
      paint();
      return { check, reset };
    },
  };

  // ------------------------------------------------------------ coach mark
  // A pulsing ring and a one-line bubble on the first thing to touch. It goes
  // away for good the first time the reader uses anything in that bench.
  window.Coach = {
    attach(target, text, scope) {
      if (!target) return;
      const key = "llm-knobs-coach-" + location.pathname.split("/").slice(-2).join("/") + "-" + (target.id || target.className);
      try { if (localStorage.getItem(key)) return; } catch (e) {}
      target.classList.add("coach-target");
      const bub = document.createElement("div");
      bub.className = "coach-bubble"; bub.setAttribute("role", "note");
      const paint = () => { bub.textContent = t(text); };
      paint(); document.addEventListener("langchange", paint);
      const after = target.parentElement && target.parentElement.classList.contains("btnrow") ? target.parentElement : target;
      after.insertAdjacentElement("afterend", bub);
      const done = () => {
        target.classList.remove("coach-target"); bub.remove();
        try { localStorage.setItem(key, "1"); } catch (e) {}
        (scope || target).removeEventListener("input", done, true);
        (scope || target).removeEventListener("click", done, true);
      };
      (scope || target).addEventListener("input", done, true);
      (scope || target).addEventListener("click", done, true);
    },
  };

  // ------------------------------------------------------------ guess first
  // One question before the bench: pick an answer, then see if you were right
  // and why. Guessing first makes the bench's answer stick.
  //   Predict.create(hostEl, "key", { q: {en,th,zh}, options: [{en,th,zh}, ...], answer: 2, why: {en,th,zh} })
  window.Predict = {
    create(host, key, cfg) {
      if (!host) return;
      const store = "llm-knobs-guess-" + key;
      let picked = null;
      try { const v = localStorage.getItem(store); if (v !== null) picked = +v; } catch (e) {}
      host.classList.add("predict");
      const label = document.createElement("div"); label.className = "predict-label";
      const q = document.createElement("p"); q.className = "predict-q";
      const row = document.createElement("div"); row.className = "predict-opts";
      const res = document.createElement("p"); res.className = "predict-res";
      host.append(label, q, row, res);
      const btns = cfg.options.map((o, i) => {
        const b = document.createElement("button"); b.type = "button"; b.className = "predict-opt";
        b.addEventListener("click", () => {
          if (picked !== null) return;
          picked = i;
          try { localStorage.setItem(store, String(i)); } catch (e) {}
          paint();
        });
        row.appendChild(b);
        return b;
      });
      function paint() {
        label.textContent = t({ en: "Guess first", th: "ลองเดาก่อน", zh: "先猜一猜" });
        q.textContent = t(cfg.q);
        btns.forEach((b, i) => {
          b.textContent = t(cfg.options[i]);
          b.disabled = picked !== null;
          b.classList.toggle("right", picked !== null && i === cfg.answer);
          b.classList.toggle("wrong", picked === i && i !== cfg.answer);
        });
        if (picked === null) { res.textContent = ""; host.classList.remove("answered"); return; }
        host.classList.add("answered");
        const lead = picked === cfg.answer
          ? t({ en: "Right. ", th: "ถูกต้อง ", zh: "猜对了。" })
          : t({ en: "Not quite. ", th: "ยังไม่ใช่ ", zh: "不太对。" });
        res.textContent = lead + t(cfg.why);
      }
      document.addEventListener("langchange", paint);
      paint();
    },
  };

  // ------------------------------------------------------------- share links
  // A bench marked data-share keeps its knobs in the address bar, so a link opens the
  // lesson exactly as the sender left it: sliders, dropdowns and button groups, by id.
  //   lessons/06-rope/?dist=140&stretch=4#ropeBench
  function shareKnobs(bench) {
    return Array.from(bench.querySelectorAll('input[type="range"][id], select[id], .seg[id]'));
  }
  function knobValue(el) {
    if (el.classList.contains("seg")) { const b = el.querySelector('[aria-pressed="true"]'); return b ? b.dataset.v : null; }
    return el.value;
  }
  function applyKnob(el, v) {
    if (el.classList.contains("seg")) {
      const b = Array.from(el.querySelectorAll("button")).find((x) => x.dataset.v === v);
      if (b && b.getAttribute("aria-pressed") !== "true") b.click();
    } else if (el.tagName === "SELECT") {
      if (Array.from(el.options).some((o) => o.value === v)) { el.value = v; el.dispatchEvent(new Event("change", { bubbles: true })); }
    } else if (v !== "" && !isNaN(+v) && +v >= +el.min && +v <= +el.max) {
      el.value = v; el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }
  function initShare(bench) {
    const head = bench.querySelector(".bench-head");
    const btn = document.createElement("button");
    btn.className = "btn ghost share-btn"; btn.type = "button";
    btn.innerHTML = '<span lang="en">Copy link</span><span lang="th">คัดลอกลิงก์</span><span lang="zh">复制链接</span>';
    const reset = head.querySelector(".btn");
    head.insertBefore(btn, reset || null);

    let touched = false;
    function write() {
      const q = new URLSearchParams(location.search);
      shareKnobs(bench).forEach((el) => { const v = knobValue(el); if (v != null) q.set(el.id, v); });
      history.replaceState(null, "", location.pathname + "?" + q.toString() + "#" + bench.id);
    }
    bench.addEventListener("input", () => { touched = true; write(); });
    bench.addEventListener("change", () => { touched = true; write(); });
    bench.addEventListener("click", (e) => {
      if (e.target.closest(".seg button")) { touched = true; setTimeout(write, 0); }
    });
    btn.addEventListener("click", () => {
      write();
      const old = btn.innerHTML;
      const done = () => { btn.textContent = t({ en: "Link copied", th: "คัดลอกแล้ว", zh: "已复制" }); setTimeout(() => { btn.innerHTML = old; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done); else done();
    });

    // apply a shared link once the lesson has wired up its knobs
    const q = new URLSearchParams(location.search);
    const mine = shareKnobs(bench).filter((el) => q.has(el.id));
    if (mine.length) {
      mine.forEach((el) => applyKnob(el, q.get(el.id)));
      if (window.syncSliders) window.syncSliders();
    }
    void touched;
  }
  window.addEventListener("load", () => {
    document.querySelectorAll(".bench[data-share][id]").forEach((b) => { try { initShare(b); } catch (e) { /* a broken link should never break the page */ } });
  });
})();
