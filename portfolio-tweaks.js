/* portfolio-tweaks.js
   - sizes the theme lamp so its top lines up with the top of the PORTFOLIO letters
   - reveals the "Get in touch" block when it scrolls into view            */
(function () {
  "use strict";
  var root = document.documentElement;

  /* ---- lamp geometry (see lamp-theme.css / lamp-theme.js) ----
     box 112x300, SVG viewBox 120x300 ("meet"): drawing is 112x280, 10px air top/bottom,
     shade top at y=18 -> 273.2px above the box bottom, shade right edge ~97px from box left */
  var SHADE_TOP = 273.2, SHADE_RIGHT = 97.07, LEFT = 6, LAMP_SMALL = 1.16;

  function capTopDoc(h) {
    var cs = getComputedStyle(h), ctx = document.createElement("canvas").getContext("2d");
    ctx.font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
    var m = ctx.measureText("PORTFOLIO");
    var fa = m.fontBoundingBoxAscent, fd = m.fontBoundingBoxDescent, ca = m.actualBoundingBoxAscent;
    if (!(fa >= 0) || !(ca > 0)) return null;
    var lh = parseFloat(cs.lineHeight);
    if (isNaN(lh)) lh = 1.2 * parseFloat(cs.fontSize);
    var r = h.getBoundingClientRect(), sy = window.scrollY || 0;
    var cap = r.top + (lh - (fa + fd)) / 2 + fa - ca + sy;
    /* the painted word is stretched upward from the h1's bottom edge by --hero-k */
    var k = parseFloat(getComputedStyle(root).getPropertyValue("--hero-k")) || 1;
    var bottom = r.bottom + sy;
    /* painted glyphs sit ~0.09em lower than the font-metric cap line */
    cap += 0.09 * parseFloat(cs.fontSize);
    return bottom - (bottom - cap) * k;
  }

  var lastS = null, baseS = null;
  function setLampScale(v) {
    /* set on the lamp element itself (not <html>) so no global style/attribute churn */
    var lamp = document.querySelector(".lamp");
    if (!lamp) return false;
    if (v === null) { if (lastS !== null) lamp.style.removeProperty("--lamp-s"); lastS = null; return true; }
    if (v !== lastS) { lamp.style.setProperty("--lamp-s", v); lastS = v; }
    return true;
  }

  function updateLamp() {
    var h = document.getElementById("heroTitle");
    if (!h || window.innerWidth < 768) { setLampScale(null); return; }
    var top = capTopDoc(h);
    if (top == null) return;
    var s = (window.innerHeight - top) / SHADE_TOP;
    window.__lampFull = true;
    /* keep the lamp inside the left gutter the sections reserve for it */
    var gutter = Math.max(128, (window.innerWidth - 1280) / 2);
    var sMax = (gutter + 24 - LEFT) / SHADE_RIGHT;
    s = Math.max(1, Math.min(s, sMax, 2.2));
    baseS = s;
    /* once the hero is scrolled away the lamp shrinks to its compact size */
    var hero = document.getElementById("home");
    var away = (window.scrollY || 0) > (hero ? hero.offsetHeight : window.innerHeight) * 0.5;
    if (away) s = Math.min(s, LAMP_SMALL);
    setLampScale(s.toFixed(3));
  }

  var raf = 0, heroH = 0;
  window.addEventListener("resize", function () { heroH = 0; });
  window.addEventListener("scroll", function () {
    if (raf) return; raf = requestAnimationFrame(function () {
      raf = 0;
      if (baseS === null) { updateLamp(); return; }
      /* cheap path: geometry is cached, only the scrolled-away flag can change */
      var hero = document.getElementById("home");
      var away = (window.scrollY || 0) > (hero ? (heroH || (heroH = hero.offsetHeight)) : window.innerHeight) * 0.5;
      setLampScale((away ? Math.min(baseS, LAMP_SMALL) : baseS).toFixed(3));
    });
  }, { passive: true });

  var t;
  function schedule() { clearTimeout(t); t = setTimeout(updateLamp, 120); }
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  var hc = document.getElementById("heroCenter");
  if (hc) {
    hc.addEventListener("transitionend", schedule);
    if (window.ResizeObserver) new ResizeObserver(schedule).observe(hc);
  }
  /* hero settles ~1s after the loader finishes */
  (window.siteLoaderReady || Promise.resolve()).then(function () {
    [60, 700, 1300, 2500].forEach(function (d) { setTimeout(updateLamp, d); });
  });
  updateLamp();


  /* ---- footer card: 4 MERN skill chips (icons from orbit-skills) ---- */
  var SKILLS = {"React": ["61DAFB", "M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z", "0"], "Node.js": ["5FA04E", "M11.998,24c-0.321,0-0.641-0.084-0.922-0.247l-2.936-1.737c-0.438-0.245-0.224-0.332-0.08-0.383 c0.585-0.203,0.703-0.25,1.328-0.604c0.065-0.037,0.151-0.023,0.218,0.017l2.256,1.339c0.082,0.045,0.197,0.045,0.272,0l8.795-5.076 c0.082-0.047,0.134-0.141,0.134-0.238V6.921c0-0.099-0.053-0.192-0.137-0.242l-8.791-5.072c-0.081-0.047-0.189-0.047-0.271,0 L3.075,6.68C2.99,6.729,2.936,6.825,2.936,6.921v10.15c0,0.097,0.054,0.189,0.139,0.235l2.409,1.392 c1.307,0.654,2.108-0.116,2.108-0.89V7.787c0-0.142,0.114-0.253,0.256-0.253h1.115c0.139,0,0.255,0.112,0.255,0.253v10.021 c0,1.745-0.95,2.745-2.604,2.745c-0.508,0-0.909,0-2.026-0.551L2.28,18.675c-0.57-0.329-0.922-0.945-0.922-1.604V6.921 c0-0.659,0.353-1.275,0.922-1.603l8.795-5.082c0.557-0.315,1.296-0.315,1.848,0l8.794,5.082c0.57,0.329,0.924,0.944,0.924,1.603 v10.15c0,0.659-0.354,1.273-0.924,1.604l-8.794,5.078C12.643,23.916,12.324,24,11.998,24z M19.099,13.993 c0-1.9-1.284-2.406-3.987-2.763c-2.731-0.361-3.009-0.548-3.009-1.187c0-0.528,0.235-1.233,2.258-1.233 c1.807,0,2.473,0.389,2.747,1.607c0.024,0.115,0.129,0.199,0.247,0.199h1.141c0.071,0,0.138-0.031,0.186-0.081 c0.048-0.054,0.074-0.123,0.067-0.196c-0.177-2.098-1.571-3.076-4.388-3.076c-2.508,0-4.004,1.058-4.004,2.833 c0,1.925,1.488,2.457,3.895,2.695c2.88,0.282,3.103,0.703,3.103,1.269c0,0.983-0.789,1.402-2.642,1.402 c-2.327,0-2.839-0.584-3.011-1.742c-0.02-0.124-0.126-0.215-0.253-0.215h-1.137c-0.141,0-0.254,0.112-0.254,0.253 c0,1.482,0.806,3.248,4.655,3.248C17.501,17.007,19.099,15.91,19.099,13.993z", "0"], "Express": ["0A0A0A", "M12.262 16.666h1.146l6.975-9.325H19.22zm9.778 1.441v.004l-4.334-5.706-.557.74 4.873 6.682H.945V4.173h9.505l5.026 6.7.574-.772-4.374-5.928h.003l-.719-.945H0v17.544h24zM10.917 8.705a3.8 3.8 0 0 0-1.292-1.183q-.796-.45-1.916-.45c-.746 0-1.37.14-1.906.424a3.76 3.76 0 0 0-1.31 1.12 4.9 4.9 0 0 0-.75 1.581 7.17 7.17 0 0 0 0 3.696c.148.567.402 1.101.75 1.573a3.5 3.5 0 0 0 1.31 1.066q.803.39 1.906.389 1.77 0 2.739-.868.966-.867 1.328-2.457h-1.139q-.271 1.084-.977 1.734-.704.651-1.952.65-.812 0-1.392-.342a3.1 3.1 0 0 1-.957-.869 3.5 3.5 0 0 1-.551-1.182 5 5 0 0 1-.17-1.133 9 9 0 0 0-.015-.286 4.5 4.5 0 0 1 .015-.829c.047-.418.147-.83.296-1.223A3.7 3.7 0 0 1 5.54 9.05a2.9 2.9 0 0 1 .922-.742q.541-.28 1.246-.28c.47 0 .869.093 1.23.28q.541.281.922.742.379.461.587 1.057t.225 1.246H5.625l.004.957h6.182a7.3 7.3 0 0 0-.18-1.924 4.9 4.9 0 0 0-.715-1.68z", "0"], "MongoDB": ["47A248", "M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 003.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z", "0"]};
  function addSkills() {
    var role = document.querySelector(".mb-intro-copy .mb-role");
    if (!role) return false;
    if (document.querySelector(".mb-skills")) return true;
    var wrap = document.createElement("div");
    wrap.className = "mb-skills"; wrap.setAttribute("role", "list");
    Object.keys(SKILLS).forEach(function (name) {
      var s = SKILLS[name], c = document.createElement("span");
      c.className = "mb-skill"; c.setAttribute("role", "listitem"); c.title = name;
      c.setAttribute("aria-label", name);
      c.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#' + s[0] + '"' +
        (s[2] === "1" ? ' fill-rule="evenodd"' : "") + ' d="' + s[1] + '"/></svg>';
      wrap.appendChild(c);
    });
    role.insertAdjacentElement("afterend", wrap);
    return true;
  }

  /* ---- footer card: size the portrait to the card height ---- */
  var RATIO = 633 / 900;          /* index.webp width / height */
  function fitPortrait() {
    var intro = document.querySelector(".mb-intro");
    if (!intro) return false;
    if (window.innerWidth <= 600) { intro.style.removeProperty("--mb-pw"); return true; }
    var w = intro.clientWidth, h = intro.clientHeight;
    if (!w || !h) return true;
    var byHeight = (h - 26) * RATIO;              /* fills the card top to bottom */
    var byWidth = w - 44 - 40 - 205;              /* leave room for the name/quote column */
    var pw = Math.max(120, Math.min(byHeight, byWidth, 320));
    intro.style.setProperty("--mb-pw", pw.toFixed(1) + "px");
    return true;
  }
  var fitT;
  function fitSoon() { clearTimeout(fitT); fitT = setTimeout(fitPortrait, 60); }
  var tries = 0, poll = setInterval(function () {
    var intro = document.querySelector(".mb-intro");
    if (intro || ++tries > 60) {
      clearInterval(poll);
      if (intro) { addSkills(); fitPortrait(); if (window.ResizeObserver) new ResizeObserver(fitSoon).observe(intro); }
    }
  }, 250);
  window.addEventListener("resize", fitSoon);

  /* ---- contact reveal ---- */
  function initContact() {
    return; /* everything is shown at once - no scroll-triggered reveal */
    var info = document.querySelector(".contact-info");
    if (!info) return;
    if (!("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    info.classList.add("cc-anim");
    new IntersectionObserver(function (es, ob) {
      es.forEach(function (e) {
        if (e.isIntersecting) { info.classList.add("cc-in"); ob.disconnect(); }
      });
    }, { threshold: 0.2 }).observe(info);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initContact);
  else initContact();
})();

/* ---- load everything once, up-front (no work waiting for the first scroll) ---- */
(function () {
  "use strict";
  function warm() {
    /* decode every image now so none is first painted/decoded while scrolling */
    Array.prototype.forEach.call(document.images, function (img) {
      if (img.loading === "lazy") img.loading = "eager";
      if (img.decode) img.decode().catch(function () {});
    });
    /* safety net: anything that still waits for a scroll-reveal is shown now */
    Array.prototype.forEach.call(document.querySelectorAll(".jr-item,.e-reveal"), function (el) { el.classList.add("in"); });
    Array.prototype.forEach.call(document.querySelectorAll(".about-intro-mobile,.about-intro-desktop"), function (el) { el.classList.add("in-view"); });
    var ci = document.querySelector(".contact-info");
    if (ci) { ci.classList.remove("cc-anim"); ci.classList.add("cc-in"); }
    var mb = document.querySelector(".magic-bento[data-intro]");
    if (mb) mb.removeAttribute("data-intro");
  }
  var go = function () { warm(); setTimeout(warm, 1200); };
  (window.siteLoaderReady || Promise.resolve()).then(function () { setTimeout(go, 800); });
})();
