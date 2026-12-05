/* Site themes. Lamp order:
   lavender -> black -> sage serenity -> ocean blue -> white -> lavender -> black ...
   lavender / sage / ocean : whole site in that palette (light base + data-palette)
   black : black + gold      white : white + gold
   The load-bar screen always shows the white theme (html[data-loading]). */
(function () {
  "use strict";
  var K = "rajesh-site-theme-v3", TK = "rajesh-theme-v2", h = document.documentElement;
  var ORDER = ["lavender", "black", "sage", "ocean", "white"];
  var PAL = {
    lavender: ["#302B4D", "#625B8C", "#A9A1D1", "#E8E4F3"],
    sage:     ["#243B35", "#5C7A6A", "#B7C9B1", "#F1E9D2"],
    ocean:    ["#0B2545", "#134074", "#5B9BD5", "#DCEAF7"]
  };
  var META = { lavender: "#E8E4F3", black: "#050505", sage: "#F1E9D2", ocean: "#DCEAF7", white: "#e9ebee" };
  var cur;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function meta(c) { var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", c); }

  h.setAttribute("data-loading", "");
  function loaded() { h.removeAttribute("data-loading"); }
  document.addEventListener("DOMContentLoaded", function () {
    (window.siteLoaderReady || Promise.resolve()).then(loaded, loaded);
  });
  setTimeout(loaded, 15000);

  /* The portfolio always opens in the white theme; the lamp still cycles themes. */
  cur = "white";

  function hexRgb(x) { x = x.replace("#", ""); return [0, 2, 4].map(function (i) { return parseInt(x.substr(i, 2), 16); }); }
  window.sitePaletteHex = function () { var p = h.getAttribute("data-palette"); return PAL[p] ? PAL[p].slice() : null; };
  window.sitePaletteRgb255 = function () { var p = window.sitePaletteHex(); return p ? p.map(hexRgb) : null; };
  window.sitePaletteRgb = function () { var p = window.sitePaletteRgb255(); return p ? p.slice(0, 3).map(function (c) { return c.map(function (v) { return v / 255; }); }) : null; };

  function apply(name) {
    cur = name;
    put(K, name);
    if (PAL[name]) h.setAttribute("data-palette", name); else h.removeAttribute("data-palette");
    var base = name === "black" ? "dark" : "light";
    put(TK, base);
    if (window.siteSetTheme) window.siteSetTheme(base); else h.setAttribute("data-theme", base);
    meta(META[name]);
  }
  apply(cur);

  window.siteThemeName = function () { return cur; };
  window.siteNextTheme = function () { return ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length]; };
  window.siteCycleTheme = function () { apply(window.siteNextTheme()); };
})();
