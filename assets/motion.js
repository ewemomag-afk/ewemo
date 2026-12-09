/* ewemo 모션 (애플 느낌 시안): 스크롤 등장, 흐린 상단바, 문항 전환. 모션 줄이기 설정을 존중함 */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.querySelector(".site-header");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 4); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // 히어로: 줄 단위로 올라오게
  var hero = document.querySelector(".hero, .tool-head");
  if (hero && !reduce) {
    var h1 = hero.querySelector("h1");
    if (h1 && !h1.querySelector(".line")) {
      var parts = h1.innerHTML.split(/<br\s*\/?>/i);
      h1.innerHTML = parts.map(function (p, i) { return '<span class="line"><span style="--d:' + (0.08 + i * 0.09) + 's">' + p + "</span></span>"; }).join("");
    }
    Array.prototype.forEach.call(hero.querySelectorAll("p"), function (p) { p.classList.add("fade"); });
    hero.classList.add("hero");
    requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add("in"); }); });
  }

  if (reduce || !("IntersectionObserver" in window)) return;

  // 스크롤 등장: 카드·문항·결과 블록
  var SEL = ".grid .card, .section-title, .q, .sec, .stat, .block, details.cat, .result, .rule, .formula, .soon-box";
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  function tag(root) {
    var groups = new Map();
    Array.prototype.forEach.call((root || document).querySelectorAll(SEL), function (el) {
      if (el.classList.contains("reveal") || el.closest(".res-card")) return;
      // 같은 부모 안에서 순서대로 조금씩 늦게 (최대 0.36초)
      var p = el.parentNode, n = groups.get(p) || 0; groups.set(p, n + 1);
      el.style.setProperty("--d", Math.min(n * 0.06, 0.36) + "s");
      el.classList.add("reveal"); io.observe(el);
    });
  }
  tag(document);
  // 테스트 문항 전환 애니메이션
  var q = document.getElementById("question"), a = document.getElementById("answers");
  if (q && a) {
    var swap = function () { [q, a].forEach(function (el) { el.classList.remove("swap"); void el.offsetWidth; el.classList.add("swap"); }); };
    new MutationObserver(swap).observe(q, { childList: true, characterData: true, subtree: true });
  }
})();
