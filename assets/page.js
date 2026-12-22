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
})();
