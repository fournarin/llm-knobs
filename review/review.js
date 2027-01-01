// Mixed practice: a round of questions from every lesson, weakest first.
(function () {
  "use strict";
  const ROUND = 6;
  const all = [];
  // the question files are loaded in the order of the folder numbers
  const lessons = window.CHAPTERS.flatMap((c) => c.lessons).sort((a, b) => a.dir.localeCompare(b.dir));
  Object.keys(window.QUESTIONS).forEach((key, n) => {
    window.QUESTIONS[key].forEach((item, i) => all.push({ key, i, item, lesson: lessons[n] }));
  });

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // missed before, then never tried, then right first time
  const rank = (x) => ({ later: 0, first: 2 })[Quiz.results.read(x.key)[x.i]] ?? 1;

  function round() {
    const set = shuffle(shuffle(all.slice()).sort((a, b) => rank(a) - rank(b)).slice(0, ROUND));
    const host = $("#round"), fresh = host.cloneNode(false);
    host.replaceWith(fresh);
    Quiz.mount(fresh, null, set.map((x) => x.item), {
      from(i) {
        const a = document.createElement("a");
        const l = set[i].lesson;
        a.href = "../lessons/" + l.dir + "/index.html#check-yourself";
        a.innerHTML = '<span class="n">' + l.no + "</span>" + ["en", "th", "zh"].map((x) => '<span lang="' + x + '">' + l.name[x] + "</span>").join("");
        return a;
      },
      solved(i, how) {
        const saved = Quiz.results.read(set[i].key);
        saved[set[i].i] = how;
        Quiz.results.write(set[i].key, saved);
      },
      again() { round(); window.scrollTo(0, 0); },
    });
  }
  round();
})();
