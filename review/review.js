// Mixed practice: a round of questions from every lesson, weakest first.
(function () {
  "use strict";
  const ROUND = 6;
  const all = [];
  // the lesson links in the header are in the same order as the question files were loaded
  const links = Array.from(document.querySelectorAll(".nav-links a"));
  Object.keys(window.QUESTIONS).forEach((key, n) => {
    window.QUESTIONS[key].forEach((item, i) => all.push({ key, i, item, link: links[n] }));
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
        a.href = set[i].link.getAttribute("href") + "#check-yourself";
        a.append(...Array.from(set[i].link.querySelectorAll(".n, .nm")).map((n) => n.cloneNode(true)));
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
