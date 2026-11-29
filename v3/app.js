/* Фабрикант-С, вариант 3: калькулятор-эскиз, появление, «горящее имя», панель кнопок на телефоне. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- появление при прокрутке ---------- */
  var rv = document.querySelectorAll("[data-rv]");
  rv.forEach(function (box) {
    Array.prototype.forEach.call(box.children, function (el, i) { el.style.setProperty("--i", i); });
  });
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.05 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add("in"); });
  }
  // страховка: если что-то не сработало, через 4 с показать всё
  setTimeout(function () { rv.forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); }); }, 4000);

  /* ---------- слово ФАБРИКАНТ-С: лёгкое сжатие при уходе первого экрана (если нет CSS scroll-timeline) ---------- */
  var wm = document.querySelector(".hero__wm svg:not([hidden])");
  if (wm && !reduce && !(window.CSS && CSS.supports && CSS.supports("animation-timeline: view()"))) {
    var hero = document.querySelector(".hero"), tick = false;
    addEventListener("scroll", function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        tick = false;
        var p = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight || 1)));
        document.querySelectorAll(".hero__wm svg").forEach(function (s) { s.style.transform = "scale(" + (1 - 0.07 * p) + ")"; s.style.transformOrigin = "0 100%"; });
      });
    }, { passive: true });
  }

  /* ---------- «горящее» имя заказчика ---------- */
  var nm = document.querySelectorAll(".proof .nm");
  if (nm.length && !reduce) {
    var k = 0; nm[0].classList.add("on");
    setInterval(function () { nm[k].classList.remove("on"); k = (k + 1) % nm.length; nm[k].classList.add("on"); }, 2000);
  }

  /* ---------- «Что делаем»: описание пункта справа ---------- */
  var desc = document.querySelector(".what__desc");
  if (desc) {
    var def = desc.textContent;
    document.querySelectorAll(".what li[data-d]").forEach(function (li) {
      var on = function () { desc.textContent = li.getAttribute("data-d"); };
      li.addEventListener("mouseenter", on); li.addEventListener("focusin", on);
      li.addEventListener("mouseleave", function () { desc.textContent = def; });
    });
  }

  /* ---------- кнопки внизу экрана на телефоне ---------- */
  var dock = document.querySelector(".dock"), top = document.querySelector(".hero, .ph");
  if (dock && top && "IntersectionObserver" in window) {
    // панель видна, когда первый экран ушёл и на экране нет своих кнопок (полоса-призыв, контакты, подвал)
    var seen = new Map(), ends = document.querySelectorAll(".band, .contact, .foot");
    var upd = function () { var any = false; seen.forEach(function (v) { if (v) any = true; }); dock.classList.toggle("on", !seen.get(top) && !any && seen.has(top)); };
    var dio = new IntersectionObserver(function (es) { es.forEach(function (e) { seen.set(e.target, e.isIntersecting); }); upd(); });
    dio.observe(top); ends.forEach(function (e) { dio.observe(e); });
  }

  /* ---------- калькулятор: эскиз замерщика ---------- */
  var calc = document.querySelector("[data-calc]");
  if (!calc) return;
  var T = {
    s1: { name: "1 створка", wa: "окно в 1 створку", w: [400, 1000, 700], h: [600, 1800, 1400], price: "17 000", ref: "700 × 1400 мм" },
    s2: { name: "2 створки", wa: "окно в 2 створки", w: [900, 1800, 1300], h: [600, 1800, 1400], price: "23 000", ref: "1300 × 1400 мм" },
    s3: { name: "3 створки", wa: "окно в 3 створки", w: [1500, 2700, 2100], h: [600, 1800, 1400], price: "28 000", ref: "2100 × 1400 мм" },
    bb: { name: "Балконный блок", wa: "балконный блок (дверь + окно)", w: [1600, 2400, 2000], h: [1900, 2300, 2100], price: "33 000", ref: "дверь 700 × 2100 и окно 1300 × 1400 мм" }
  };
  var svg = calc.querySelector("svg"), wIn = calc.querySelector("#cw"), hIn = calc.querySelector("#ch"),
      wOut = calc.querySelector("#cwo"), hOut = calc.querySelector("#cho"), pN = calc.querySelector(".price__n"),
      pRef = calc.querySelector("[data-ref]"), pYou = calc.querySelector("[data-you]"), wa = calc.querySelector("[data-wa]"),
      tabs = calc.querySelectorAll(".tab"), cur = "s2";
  var NS = "http://www.w3.org/2000/svg";
  function el(n, a, t) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; svg.appendChild(e); return e; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  // створка: рама, стекло, линии открывания (вершина — к петлям)
  function sash(x, y, w, h, open) {
    var m = Math.max(6, Math.min(w, h) * 0.06);
    el("rect", { x: x + m, y: y + m, width: w - 2 * m, height: h - 2 * m, "class": "sk-sash" });
    if (!open) return;
    var ix = x + m, iy = y + m, iw = w - 2 * m, ih = h - 2 * m, hinge = open === "L" ? ix : ix + iw, far = open === "L" ? ix + iw : ix;
    el("polyline", { points: far + "," + iy + " " + hinge + "," + (iy + ih / 2) + " " + far + "," + (iy + ih), "class": "sk-open" });
    el("polyline", { points: ix + "," + iy + " " + (ix + iw / 2) + "," + (iy + ih) + " " + (ix + iw) + "," + iy, "class": "sk-open" });
  }
  function dimH(x1, x2, y, label) {
    el("line", { x1: x1, y1: y, x2: x2, y2: y, "class": "sk-dim" });
    el("line", { x1: x1, y1: y - 10, x2: x1, y2: y + 10, "class": "sk-dim" });
    el("line", { x1: x2, y1: y - 10, x2: x2, y2: y + 10, "class": "sk-dim" });
    el("text", { x: (x1 + x2) / 2, y: y + 46, "text-anchor": "middle", "class": "sk-txt" }, label);
  }
  function dimV(y1, y2, x, label) {
    el("line", { x1: x, y1: y1, x2: x, y2: y2, "class": "sk-dim" });
    el("line", { x1: x - 10, y1: y1, x2: x + 10, y2: y1, "class": "sk-dim" });
    el("line", { x1: x - 10, y1: y2, x2: x + 10, y2: y2, "class": "sk-dim" });
    var cy = (y1 + y2) / 2;
    el("text", { x: x - 26, y: cy, "text-anchor": "middle", transform: "rotate(-90 " + (x - 26) + " " + cy + ")", "class": "sk-txt" }, label);
  }
  function draw() {
    var t = T[cur], W = +wIn.value, H = +hIn.value;
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var box = 740, s = box / Math.max(t.w[1], t.h[1]), pw = W * s, phh = H * s;
    var x0 = 130 + (box - pw) / 2, y0 = 60 + (box - phh) / 2;
    if (cur === "bb") {
      var dw = Math.round(W * 0.35), wh = Math.round(H * 1400 / 2100), dpx = dw * s, whp = wh * s;
      el("rect", { x: x0, y: y0, width: dpx, height: phh, "class": "sk-frame" });
      sash(x0, y0, dpx, phh, "L");
      el("rect", { x: x0 + dpx, y: y0, width: pw - dpx, height: whp, "class": "sk-frame" });
      sash(x0 + dpx, y0, (pw - dpx) / 2, whp, null);
      sash(x0 + dpx + (pw - dpx) / 2, y0, (pw - dpx) / 2, whp, "R");
      dimH(x0, x0 + pw, y0 + phh + 40, fmt(W));
      dimV(y0, y0 + phh, x0 - 44, fmt(H));
    } else {
      var n = cur === "s1" ? 1 : cur === "s2" ? 2 : 3, sw = pw / n;
      el("rect", { x: x0, y: y0, width: pw, height: phh, "class": "sk-frame" });
      for (var i = 0; i < n; i++) {
        var o = n === 1 ? "L" : n === 2 ? (i === 1 ? "R" : null) : (i === 0 ? "L" : i === 2 ? "R" : null);
        sash(x0 + i * sw, y0, sw, phh, o);
      }
      dimH(x0, x0 + pw, y0 + phh + 40, fmt(W));
      dimV(y0, y0 + phh, x0 - 44, fmt(H));
    }
    wOut.textContent = fmt(W) + " мм"; hOut.textContent = fmt(H) + " мм";
    pN.textContent = t.price + " ₽";
    pRef.textContent = t.ref;
    pYou.textContent = fmt(W) + " × " + fmt(H) + " мм";
    var msg = "Здравствуйте! Хочу " + t.wa + ", мой размер " + W + " × " + H + " мм. Нужен бесплатный замер.";
    wa.href = "https://wa.me/79033011165?text=" + encodeURIComponent(msg);
    svg.setAttribute("aria-label", "Эскиз: " + t.name + ", " + W + " на " + H + " мм");
  }
  function setType(k) {
    cur = k; var t = T[k];
    tabs.forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-t") === k ? "true" : "false"); b.tabIndex = b.getAttribute("data-t") === k ? 0 : -1; });
    wIn.min = t.w[0]; wIn.max = t.w[1]; wIn.value = t.w[2];
    hIn.min = t.h[0]; hIn.max = t.h[1]; hIn.value = t.h[2];
    draw();
  }
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () { setType(b.getAttribute("data-t")); });
    b.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
      var nb = tabs[(i + d + tabs.length) % tabs.length]; nb.focus(); nb.click(); e.preventDefault();
    });
  });
  wIn.addEventListener("input", draw); hIn.addEventListener("input", draw);
  setType("s2");
})();
