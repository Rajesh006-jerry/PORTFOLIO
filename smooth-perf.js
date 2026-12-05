/* smooth-perf.js - performance only, no visual change.
   Pauses the heavy (non-GPU) infinite animations of a section while it is far off-screen and
   resumes them just before it comes back. Uses the Web Animations API, so nothing in the page's
   styles changes when you scroll (no style recalculation = no hitch). */
(function () {
  "use strict";
  if (!("IntersectionObserver" in window) || !document.getAnimations) return;
  var CHEAP = { transform: 1, opacity: 1, offset: 1, easing: 1, composite: 1, computedOffset: 1, translate: 1, rotate: 1, scale: 1 };
  var groups = window.__spGroups = [];
  function heavy(a) {
    try {
      var e = a.effect; if (!e || !e.getTiming || e.getTiming().iterations !== Infinity) return false;
      if (a.animationName === "marquee") return false;            /* GPU-only; keeps its hover pause */
      var kf = e.getKeyframes();
      for (var i = 0; i < kf.length; i++) for (var k in kf[i]) if (!CHEAP[k]) return true;
    } catch (err) {}
    return false;
  }
  function collect(g) {
    var list = [];
    try { g.el.getAnimations({ subtree: true }).forEach(function (a) { if (heavy(a)) list.push(a); }); } catch (err) {}
    g.anims = list;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var g = en.target.__sp; if (!g) return;
      g.visible = en.isIntersecting;
      g.anims.forEach(function (a) {
        try { if (g.visible) { if (a.playState === "paused" && !window.__spBusy) a.play(); } else if (a.playState === "running") a.pause(); } catch (err) {}
      });
    });
  }, { rootMargin: "400px 0px 400px 0px" });
  function scan() {
    var els = document.querySelectorAll(".hero, #mainContent > *, .contact, .footer-card-section, footer");
    Array.prototype.forEach.call(els, function (el) {
      var g = el.__sp;
      if (!g) { g = el.__sp = { el: el, anims: [], visible: true }; groups.push(g); io.observe(el); }
      collect(g);
      if (!g.visible) g.anims.forEach(function (a) { try { a.pause(); } catch (err) {} });
    });
  }
  function start() {
    scan();
    window.addEventListener("load", scan);
    setTimeout(scan, 1500); setTimeout(scan, 4000); setTimeout(scan, 9000);
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();

/* ---- skills strip: full width, endless, no gaps ---- */
(function () {
  "use strict";
  var wrap, busy = 0;
  function fit() {
    wrap = wrap || document.querySelector(".marquee-wrap");
    if (!wrap || !wrap.parentNode) return;
    var cs = getComputedStyle(wrap.parentNode);
    wrap.style.setProperty("--mq-pl", cs.paddingLeft);
    wrap.style.setProperty("--mq-pr", cs.paddingRight);
    var W = wrap.clientWidth || window.innerWidth;
    var tracks = wrap.querySelectorAll(".marquee-track");
    for (var i = 0; i < tracks.length; i++) {
      var t = tracks[i], kids = t.children;
      if (!kids.length) continue;
      if (!t.__base) { t.__base = kids.length / 4; t.__orig = null; }
      var base = Math.round(t.__base); if (base < 1) continue;
      var setW = t.scrollWidth / (kids.length / base);
      if (!setW) continue;
      var half = Math.max(2, Math.ceil((W + 20) / setW));   /* sets needed per half-loop */
      var want = half * 2 * base;
      if (kids.length < want) {
        var src = Array.prototype.slice.call(kids, 0, base);
        while (t.children.length < want) src.forEach(function (n) { t.appendChild(n.cloneNode(true)); });
        t.style.animationDuration = (30 * (want / (4 * base))) + "s";   /* same px/sec as before */
      }
    }
  }
  function soon() { clearTimeout(busy); busy = setTimeout(fit, 120); }
  window.addEventListener("resize", soon);
  window.addEventListener("load", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", function () { setTimeout(fit, 0); }) : setTimeout(fit, 0);
  setTimeout(fit, 1500);
  /* the skill rows are filled in after the intro animation - fit as soon as they appear */
  var mo = new MutationObserver(function () { soon(); });
  function watch() {
    var ts = document.querySelectorAll(".marquee-track");
    if (!ts.length) return setTimeout(watch, 300);
    for (var i = 0; i < ts.length; i++) mo.observe(ts[i], { childList: true });
  }
  watch();
})();

/* ---- phones / tablets ----
   The address bar sliding in/out fires "resize" on phones and re-runs every layout script;
   only a real width change (rotate / split-screen) should do that.
   (The old "freeze every animation while a finger is scrolling" logic is gone: pausing and
   resuming ~50 animations on every swipe caused a hitch at the end of each scroll and made the
   stars / borders stop and start. Off-screen sections still sleep via the observers above.) */
(function () {
  "use strict";
  var mq = window.matchMedia;
  if (!mq || !(mq("(hover: none)").matches || mq("(pointer: coarse)").matches || mq("(max-width: 767px)").matches)) return;
  var lastW = window.innerWidth;
  /* flag only: the canvas effects (star-border glow, metallic text) skip redraws while a finger is
     moving the page; every other animation keeps running and nothing is paused/resumed. */
  var st = 0;
  window.addEventListener("scroll", function () {
    window.__spScrolling = true; clearTimeout(st);
    st = setTimeout(function () { window.__spScrolling = false; }, 120);
  }, { passive: true });
  window.addEventListener("resize", function (e) {
    if (window.innerWidth === lastW) e.stopImmediatePropagation(); else lastW = window.innerWidth;
  }, true);
})();

/* ---- reconcile: once a scroll settles (and a few times after load), make sure every section's
   heavy animations match whether it is near the screen. One cheap pass, never during the swipe. */
(function () {
  "use strict";
  var tmr = 0;
  function near(el) { var r = el.getBoundingClientRect(); return r.bottom > -400 && r.top < window.innerHeight + 400; }
  function sync() {
    var gs = window.__spGroups || [];
    for (var i = 0; i < gs.length; i++) {
      var g = gs[i], v = near(g.el); g.visible = v;
      for (var j = 0; j < g.anims.length; j++) {
        var a = g.anims[j];
        try { if (v) { if (a.playState === "paused") a.play(); } else if (a.playState === "running") a.pause(); } catch (e) {}
      }
    }
  }
  window.addEventListener("scroll", function () { clearTimeout(tmr); tmr = setTimeout(sync, 180); }, { passive: true });
  setTimeout(sync, 2000); setTimeout(sync, 5000); setTimeout(sync, 10000);
})();

/* ---- orbit sections: sleep their CSS animations while far off screen ---- */
(function () {
  "use strict";
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle("sp-off", !e.isIntersecting); });
  }, { rootMargin: "300px 0px" });
  function scan() {
    var els = document.querySelectorAll(".orbit-stage, .ss-section, .marquee-wrap");
    for (var i = 0; i < els.length; i++) if (!els[i].__spo) { els[i].__spo = 1; io.observe(els[i]); }
  }
  scan(); setTimeout(scan, 1500); setTimeout(scan, 4000); setTimeout(scan, 9000);
  window.addEventListener("load", scan);
})();
