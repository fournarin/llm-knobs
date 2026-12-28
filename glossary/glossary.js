// The glossary page: every entry in assets/glossary.js, A to Z, with a filter.
(function () {
  "use strict";
  const LANG = () => document.documentElement.getAttribute("data-lang") || "en";
  const box = $("#words"), find = $("#find"), found = $("#found");

  // lesson names come from the header, so they are only written once
  const lessons = {};
  document.querySelectorAll(".nav-links a").forEach((a) => {
    const dir = a.getAttribute("href").split("/").slice(-2)[0];
    lessons[dir] = { href: a.getAttribute("href"), n: a.querySelector(".n").textContent, name: a.querySelector(".nm") };
  });
  const lessonName = (l) => { const s = l.name.querySelector('[lang="' + LANG() + '"]'); return (s || l.name).textContent; };

  // words from a lesson that isn't in the menu yet wait until it is
  const rows = window.GLOSSARY.filter((g) => lessons[g.at]).sort((a, b) => a.name.en.localeCompare(b.name.en)).map((g) => {
    const row = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
    const def = document.createElement("p"), a = document.createElement("a");
    row.id = g.id;
    a.href = lessons[g.at].href;
    dd.append(def, a); row.append(dt, dd); box.appendChild(row);
    return { g, row, dt, def, a };
  });

  function paint() {
    const lang = LANG(), q = find.value.trim().toLowerCase();
    let n = 0;
    rows.forEach(({ g, row, dt, def, a }) => {
      dt.textContent = t(g.name);
      def.textContent = g[lang].def;
      a.textContent = lessons[g.at].n + " " + lessonName(lessons[g.at]);
      // search the names in every language, and the explanation in the one on screen
      const hay = [g.name.en, g.name.th, g.name.zh, g.en.match, g.th.match, g.zh.match, g[lang].def].join(" ").toLowerCase();
      row.hidden = !!q && !hay.includes(q);
      if (!row.hidden) n++;
    });
    found.textContent = q && !n ? t({
      en: "Nothing here for “" + find.value + "”.", th: "ไม่มีคำว่า “" + find.value + "” ในหน้านี้", zh: "这里没有“" + find.value + "”。",
    }) : "";
  }
  find.addEventListener("input", paint);
  document.addEventListener("langchange", paint);
  paint();
})();
