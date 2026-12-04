/* Ocean Star Restaurant: concept site behavior. No build step, no dependencies. Data lives in data.js. */
(function () {
  "use strict";
  var OS = window.OS;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "$" + Number(n).toFixed(2); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/['’]/g, "").replace(/&/g, " and "); }
  function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  function icon(id) { return '<svg class="icon" aria-hidden="true"><use href="#' + id + '"/></svg>'; }

  var SOURCES = {
    "FB": "Ocean Star's Facebook page",
    "FB-0502": "Ocean Star on Facebook, May 2, 2026",
    "FB-0428": "Ocean Star on Facebook, Apr 28, 2025",
    "FB-0619": "Ocean Star on Facebook, Jun 19, 2025",
    "MENU-23": "In-house menu, photographed July 2023",
    "ST-0121": "Saipan Tribune, Jan 20, 2021",
    "ST-0321": "Saipan Tribune, Mar 23, 2021",
    "TA": "Tripadvisor reviews (2023–2025)",
    "WL": "Wanderlog review summary",
    "GMAPS": "Google Maps listing"
  };
  var TAGS = { chinese: "Chinese", filipino: "Filipino", seafood: "Seafood", noodles: "Noodles", house: "House specialty", "guest-favorite": "Guest favorite", spicy: "Spicy", island: "Island", american: "American", "vegetarian-friendly": "Veg-friendly" };
  function sourceText(src) { return String(src || "").split(/,\s*/).map(function (k) { return SOURCES[k] || k; }).join(" · "); }

  // Items get ids + category names once
  var CATS = {};
  OS.categories.forEach(function (c) { CATS[c.id] = c; });
  var ITEMS = OS.items.map(function (it, i) {
    it.id = "dish-" + slug(it.name); it.order = i; it.catName = CATS[it.cat].name; return it;
  });
  function findItem(name) { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].name === name) return ITEMS[i]; return null; }
  function priceLabel(it) {
    if (it.price == null) return null;
    if (it.variants && it.variants.length > 1) return it.variants.map(function (v) { return v.label + " " + money(v.price); }).join(" · ");
    return money(it.price);
  }

  /* ---------- Saipan time & hours ---------- */
  function saipanNow() { var t = new Date(Date.now() + 10 * 3600 * 1000); return { h: t.getUTCHours(), m: t.getUTCMinutes(), s: t.getUTCSeconds(), wd: t.getUTCDay(), y: t.getUTCFullYear(), mo: t.getUTCMonth(), d: t.getUTCDate() }; }
  function toMin(hhmm) { var p = hhmm.split(":"); return (+p[0]) * 60 + (+p[1]); }
  function fmtTime(hhmm) { var m = toMin(hhmm), h = Math.floor(m / 60), mm = m % 60, ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12; return h + ":" + pad(mm) + " " + ap; }
  function dayHours(wd) { for (var i = 0; i < OS.hours.length; i++) if (OS.hours[i].day === wd) return OS.hours[i].sessions; return []; }
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function getStatus() {
    var n = saipanNow(), now = n.h * 60 + n.m, ss = dayHours(n.wd);
    for (var i = 0; i < ss.length; i++) {
      var o = toMin(ss[i].open), c = toMin(ss[i].close);
      if (now >= o && now < c) {
        var left = c - now;
        return { open: true, text: left <= 45 ? "Closing soon" : "Open now", next: "Open until " + fmtTime(ss[i].close) + (left <= 45 ? " · " + left + " min left" : "") };
      }
      if (now < o) return { open: false, text: "Closed", next: "Opens today at " + fmtTime(ss[i].open) };
    }
    for (var k = 1; k <= 7; k++) {
      var wd = (n.wd + k) % 7, s2 = dayHours(wd);
      if (s2.length) return { open: false, text: "Closed", next: "Opens " + (k === 1 ? "tomorrow" : DAYS[wd]) + " at " + fmtTime(s2[0].open) };
    }
    return { open: false, text: "Closed", next: "Call for hours" };
  }

  function initClock() {
    var clock = $("[data-clock]"); if (!clock) return;
    var day = $("[data-clock-day]"), pill = $("[data-status-pill]"), pillText = $("[data-status-text]"), next = $("[data-next-session]");
    function tick() {
      var n = saipanNow(), h = n.h % 12 || 12, ap = n.h >= 12 ? "PM" : "AM";
      clock.innerHTML = h + ":" + pad(n.m) + "<small>" + ap + "</small>";
      day.textContent = DAYS[n.wd] + ", " + MONTHS[n.mo] + " " + n.d + " · Garapan";
      var st = getStatus();
      pill.classList.toggle("is-open", st.open); pill.classList.toggle("is-closed", !st.open);
      pillText.textContent = st.text; next.textContent = st.next;
    }
    tick(); setInterval(tick, 15000);
  }

  function initHours() {
    var table = $("[data-hours-table]"), today = saipanNow().wd;
    if (table) {
      var order = [1, 2, 3, 4, 5, 6, 0];
      table.innerHTML = "<tbody>" + order.map(function (wd) {
        var ss = dayHours(wd);
        return '<tr class="' + (wd === today ? "is-today" : "") + '"><th scope="row">' + DAYS[wd] + "</th><td>" + (ss.length ? ss.map(function (s) { return fmtTime(s.open) + " – " + fmtTime(s.close); }).join(", ") : "Closed") + "</td></tr>";
      }).join("") + "</tbody>";
    }
    var fh = $("[data-footer-hours]");
    if (fh) {
      var s = dayHours(1)[0];
      fh.innerHTML = "<li><span>Mon – Sun</span><span>" + fmtTime(s.open) + " – " + fmtTime(s.close) + "</span></li><li><span>Dine-in</span><span>Take-out</span></li><li><span>Party trays</span><span>Call ahead</span></li>";
    }
  }

  /* ---------- Header, progress, active nav ---------- */
  function initHeader() {
    var header = $("[data-header]"), bar = $("[data-progress]"), ticking = false;
    function onScroll() {
      var y = window.scrollY;
      header.classList.toggle("is-condensed", y > 40);
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
      ticking = false;
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
    var links = $$(".primary-nav a");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id); });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      links.forEach(function (a) { var t = $(a.getAttribute("href")); if (t) io.observe(t); });
    }
  }

  /* ---------- Hero: split headline, stars, tilt ---------- */
  function initSplit() {
    var el = $("[data-split]"); if (!el || reduceMotion) return;
    var i = 0;
    function wrap(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var o = document.createElement("span"); o.className = "split-word";
            var inner = document.createElement("span"); inner.style.setProperty("--i", i++); inner.textContent = w;
            o.appendChild(inner); frag.appendChild(o);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) { wrap(n); }
      });
    }
    el.setAttribute("aria-label", el.textContent);
    wrap(el);
    $$(".split-word", el).forEach(function (w) { w.setAttribute("aria-hidden", "true"); });
  }

  function initStars() {
    var c = $("[data-stars]"); if (!c || !c.getContext) return;
    var ctx = c.getContext("2d"), stars = [], shoot = null, w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), visible = true, raf;
    function resize() {
      var r = c.getBoundingClientRect(); w = r.width; h = r.height;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(w * h / 5200);
      stars = [];
      for (var i = 0; i < count; i++) {
        var gold = Math.random() < .22;
        stars.push({ x: Math.random() * w, y: Math.random() * h * .85, r: Math.random() * 1.3 + .25, a: Math.random() * Math.PI * 2, s: .004 + Math.random() * .018, gold: gold, big: Math.random() < .04 });
      }
      if (reduceMotion) draw(0);
    }
    function drawStar(x, y, r, alpha, gold) {
      ctx.fillStyle = gold ? "rgba(241,214,146," + alpha + ")" : "rgba(251,246,236," + alpha + ")";
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    function sparkle(x, y, size, alpha) {
      ctx.strokeStyle = "rgba(241,214,146," + alpha + ")"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x - size, y); ctx.lineTo(x + size, y); ctx.moveTo(x, y - size); ctx.lineTo(x, y + size); ctx.stroke();
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i]; s.a += s.s;
        var al = .25 + (Math.sin(s.a) + 1) * .35;
        drawStar(s.x, s.y, s.r, al, s.gold);
        if (s.big) sparkle(s.x, s.y, 3 + Math.sin(s.a) * 2.5, al * .8);
      }
      if (!shoot && Math.random() < .004) shoot = { x: Math.random() * w * .7 + w * .2, y: Math.random() * h * .35, vx: -6 - Math.random() * 3, vy: 2.2 + Math.random(), life: 1 };
      if (shoot) {
        var g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 14, shoot.y - shoot.vy * 14);
        g.addColorStop(0, "rgba(241,214,146," + shoot.life + ")"); g.addColorStop(1, "rgba(241,214,146,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x - shoot.vx * 14, shoot.y - shoot.vy * 14); ctx.stroke();
        shoot.x += shoot.vx; shoot.y += shoot.vy; shoot.life -= .018;
        if (shoot.life <= 0) shoot = null;
      }
    }
    function loop(t) { if (visible) draw(t); raf = requestAnimationFrame(loop); }
    resize(); window.addEventListener("resize", resize);
    if (reduceMotion) return;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(c);
    document.addEventListener("visibilitychange", function () { visible = !document.hidden; });
    raf = requestAnimationFrame(loop);
  }

  function initTilt() {
    var scene = $("[data-tilt-scene]"); if (!scene || reduceMotion || !finePointer) return;
    var layers = $$("[data-depth]", scene), hero = scene.closest(".hero"), raf = null, tx = 0, ty = 0;
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    hero.addEventListener("mouseleave", function () { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(apply); });
    function apply() {
      raf = null;
      layers.forEach(function (l) {
        var d = +l.getAttribute("data-depth"), r = getComputedStyle(l).getPropertyValue("--r") || "0deg";
        l.style.transform = "translate3d(" + (-tx * d) + "px," + (-ty * d) + "px,0) rotate(" + r.trim() + ") rotateY(" + (tx * 6) + "deg) rotateX(" + (-ty * 6) + "deg)";
      });
    }
  }

  function initMagnetic() {
    if (reduceMotion || !finePointer) return;
    document.addEventListener("mousemove", function (e) {
      var b = e.target.closest && e.target.closest(".magnetic"); if (!b) return;
      var r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      b.style.transform = "translate(" + x * .18 + "px," + y * .28 + "px)";
    });
    document.addEventListener("mouseout", function (e) {
      var b = e.target.closest && e.target.closest(".magnetic");
      if (b && !b.contains(e.relatedTarget)) b.style.transform = "";
    });
  }

  function initSpot() {
    if (!finePointer) return;
    document.addEventListener("pointermove", function (e) {
      var el = e.target.closest && e.target.closest(".spot"); if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px"); el.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  }

  /* ---------- Reveal, counters, ticker ---------- */
  var revealIO = null;
  function observeReveal(root) {
    var els = $$(".reveal:not(.is-in)", root || document);
    if (!("IntersectionObserver" in window) || reduceMotion) { els.forEach(function (el) { el.classList.add("is-in"); }); return; }
    if (!revealIO) {
      revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target, sibs = el.parentElement ? $$(":scope > .reveal", el.parentElement) : [el];
          el.style.setProperty("--rd", Math.max(0, sibs.indexOf(el)) % 6 * 90 + "ms");
          el.classList.add("is-in"); revealIO.unobserve(el);
          el.dispatchEvent(new CustomEvent("revealed"));
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
    }
    els.forEach(function (el) { revealIO.observe(el); });
  }

  function initCounters() {
    $$("[data-count]").forEach(function (el) {
      var target = +el.getAttribute("data-count"), done = false;
      function run() {
        if (done) return; done = true;
        if (reduceMotion) { el.textContent = target; return; }
        var start = performance.now(), dur = target > 100 ? 1800 : 1200, from = target > 100 ? target - 60 : 0;
        (function step(now) {
          var p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(from + (target - from) * e);
          if (p < 1) requestAnimationFrame(step);
        })(start);
      }
      if (!("IntersectionObserver" in window)) return run();
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { run(); io.disconnect(); } }, { threshold: .6 });
      io.observe(el);
    });
  }

  function initTicker() {
    var t = $("[data-ticker]"); if (!t) return;
    var clone = t.innerHTML; t.innerHTML = clone + clone;
    $$("span", t).slice(t.children.length / 2).forEach(function (s) { s.setAttribute("aria-hidden", "true"); });
  }

  /* ---------- Specials ---------- */
  function initSpecials() {
    var wrap = $("[data-specials]"); if (!wrap) return;
    var badge = { current: "Current", ask: "Call to order", past: "Past promo · ask" };
    wrap.innerHTML = OS.specials.map(function (s) {
      var media = s.img
        ? '<div class="special-media"><span class="badge ' + s.status + '">' + badge[s.status] + '</span><img src="' + s.img + '" alt="' + esc(s.alt) + '" loading="lazy"></div>'
        : '<div class="special-media is-type"><span class="badge ' + s.status + '">' + badge[s.status] + '</span><svg class="bg" aria-hidden="true" preserveAspectRatio="none"><rect width="100%" height="100%" fill="url(#waves-dark)"/></svg><div><span class="big">' + esc(s.price) + '</span><span class="small">' + esc(s.priceNote) + "</span></div></div>";
      var ext = /^https?:/.test(s.cta.href);
      return '<article class="special-card reveal">' + media +
        '<div class="special-body"><p class="kicker">' + esc(s.kicker) + "</p><h3>" + esc(s.title) + "</h3><p>" + esc(s.body) + "</p>" +
        '<a class="text-link" href="' + esc(s.cta.href) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + (s.id === "party-trays" ? ' data-plan-type="tray"' : "") + ">" + esc(s.cta.label) + " " + icon("i-arrow") + "</a></div></article>";
    }).join("");
  }

  /* ---------- Carousel ---------- */
  function initCarousel() {
    var root = $("[data-carousel]"); if (!root) return;
    var track = $("[data-car-track]", root), tabs = $("[data-car-tabs]", root), vp = $("[data-car-viewport]", root), prog = $("[data-car-progress]", root);
    var count = $("[data-car-count]"), list = OS.signatures, i = 0, timer = null, MS = 6500, paused = false;
    track.innerHTML = list.map(function (s, k) {
      var it = s.item ? findItem(s.item) : null, pl = it ? priceLabel(it) : null;
      return '<div class="slide" role="tabpanel" id="slide-' + k + '" aria-roledescription="slide" aria-label="' + (k + 1) + " of " + list.length + ": " + esc(s.title) + '">' +
        '<div class="slide-media"><img src="' + s.img + '" alt="' + esc(s.alt) + '" loading="' + (k ? "lazy" : "eager") + '" draggable="false"></div>' +
        '<div class="slide-body"><span class="slide-zh" lang="zh" aria-hidden="true">' + esc(s.zh) + "</span>" +
        '<p class="label">' + pad(k + 1) + " · From the kitchen</p><h3>" + esc(s.title) + "</h3><p>" + esc(s.body) + "</p>" +
        (it ? '<div class="slide-price">' + (pl ? "<b>" + esc(pl) + "</b><span>" + esc(it.name) + ", house menu (Jul 2023)</span>" : '<span class="price-ask">Ask</span><span>Price not published</span>') + "</div>" : '<div class="slide-price"><span class="price-ask">Party tray</span><span>Call (670) 233-1555</span></div>') +
        (it ? '<div><button class="btn btn-gold btn-sm" type="button" data-qv="' + it.id + '">Dish details ' + icon("i-arrow") + "</button></div>" : '<div><a class="btn btn-gold btn-sm" href="#trays">See party trays ' + icon("i-arrow") + "</a></div>") +
        "</div></div>";
    }).join("");
    tabs.innerHTML = list.map(function (s, k) { return '<button class="car-tab" role="tab" type="button" aria-controls="slide-' + k + '" id="tab-' + k + '">' + esc(s.tab) + "</button>"; }).join("");
    var slides = $$(".slide", track), tabBtns = $$(".car-tab", tabs);
    function go(n, focusTab) {
      i = (n + list.length) % list.length;
      track.style.transform = "translateX(" + (-i * 100) + "%)";
      slides.forEach(function (s, k) { s.classList.toggle("is-active", k === i); s.setAttribute("aria-hidden", k !== i); s.inert = k !== i; });
      tabBtns.forEach(function (b, k) { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
      // scroll only the tab strip (scrollIntoView would also scroll the page)
      var tb = tabBtns[i];
      if (tabs.scrollTo) tabs.scrollTo({ left: tb.offsetLeft - (tabs.clientWidth - tb.offsetWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
      if (focusTab) tabBtns[i].focus();
      count.textContent = pad(i + 1) + " / " + pad(list.length);
      restart();
    }
    function restart() {
      clearTimeout(timer);
      if (prog) { prog.classList.remove("run"); void prog.offsetWidth; }
      if (reduceMotion || paused) return;
      if (prog) { prog.style.setProperty("--car-ms", MS + "ms"); prog.classList.add("run"); }
      timer = setTimeout(function () { go(i + 1); }, MS);
    }
    function setPaused(p) { paused = p; if (p) { clearTimeout(timer); if (prog) prog.classList.remove("run"); } else restart(); }
    $("[data-car-prev]").addEventListener("click", function () { go(i - 1); });
    $("[data-car-next]").addEventListener("click", function () { go(i + 1); });
    tabBtns.forEach(function (b, k) { b.addEventListener("click", function () { go(k); }); });
    tabs.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1, true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1, true); }
    });
    vp.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); });
    root.addEventListener("mouseenter", function () { setPaused(true); });
    root.addEventListener("mouseleave", function () { setPaused(false); });
    root.addEventListener("focusin", function () { setPaused(true); });
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) setPaused(false); });
    // drag / swipe
    var startX = null, dx = 0, startY = 0, dragging = false;
    vp.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || e.target.closest("button, a")) return;
      startX = e.clientX; startY = e.clientY; dx = 0; dragging = false;
    });
    window.addEventListener("pointermove", function (e) {
      if (startX == null) return;
      dx = e.clientX - startX;
      if (!dragging && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - startY)) { dragging = true; track.classList.add("no-anim"); vp.classList.add("is-dragging"); }
      if (dragging) track.style.transform = "translateX(calc(" + (-i * 100) + "% + " + dx + "px))";
    });
    window.addEventListener("pointerup", function () {
      if (startX == null) return;
      track.classList.remove("no-anim"); vp.classList.remove("is-dragging");
      if (dragging && Math.abs(dx) > 60) go(dx < 0 ? i + 1 : i - 1); else if (dragging) go(i);
      startX = null; dragging = false;
    });
    // only autoplay while on screen
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { setPaused(!e[0].isIntersecting); }, { threshold: .3 }).observe(root);
    go(0);
  }

  /* ---------- Menu ---------- */
  var menuState = { cat: "all", q: "", sort: "menu" };
  function dishCard(it, k) {
    var lead = it.img ? '<img class="dish-thumb" src="' + it.img + '" alt="" loading="lazy">' : (it.no ? '<span class="dish-no" aria-label="Menu number ' + it.no + '">' + it.no + "</span>" : '<span class="dish-no is-star" aria-hidden="true">★</span>');
    var pl = priceLabel(it);
    return '<button type="button" class="dish" id="' + it.id + '" data-qv="' + it.id + '" style="animation-delay:' + Math.min(k, 12) * 35 + 'ms">' + lead +
      '<span class="dish-main"><span class="dish-top"><span class="dish-name">' + esc(it.name) + '</span><span class="dish-dots" aria-hidden="true"></span>' +
      (pl ? '<span class="dish-price">' + esc(it.variants ? money(it.price) + "+" : pl) + "</span>" : '<span class="price-ask" title="Price not published">Ask</span>') + "</span>" +
      '<span class="dish-desc">' + esc(it.desc) + "</span>" +
      '<span class="tags">' + it.tags.map(function (t) { return '<span class="tag t-' + t + '">' + esc(TAGS[t] || t) + "</span>"; }).join("") + "</span></span></button>";
  }
  function matches(it) {
    if (menuState.cat !== "all" && it.cat !== menuState.cat) return false;
    if (!menuState.q) return true;
    var hay = norm([it.name, it.desc, it.catName, it.tags.map(function (t) { return TAGS[t] || t; }).join(" ")].join(" "));
    return norm(menuState.q).split(/\s+/).every(function (w) { return hay.indexOf(w) !== -1; });
  }
  function sorter(a, b) {
    var s = menuState.sort;
    if (s === "name") return a.name.localeCompare(b.name);
    if (s === "price-asc" || s === "price-desc") {
      if (a.price == null && b.price == null) return a.order - b.order;
      if (a.price == null) return 1; if (b.price == null) return -1;
      return s === "price-asc" ? a.price - b.price : b.price - a.price;
    }
    return a.order - b.order;
  }
  function renderMenu() {
    var board = $("[data-menu-board]"), meta = $("[data-menu-meta]");
    var list = ITEMS.filter(matches).sort(sorter), priced = list.filter(function (i) { return i.price != null; }).length;
    meta.textContent = list.length + " dish" + (list.length === 1 ? "" : "es") + " · " + priced + " with a published price" + (menuState.q ? " · matching “" + menuState.q + "”" : "");
    if (!list.length) { board.innerHTML = '<div class="empty">Nothing on the menu matches “' + esc(menuState.q) + '”. Try “shrimp”, “noodles” or “pancit”, or call (670) 233-1555 to ask.</div>'; return; }
    var groups = [];
    if (menuState.sort === "menu") {
      OS.categories.forEach(function (c) { var g = list.filter(function (i) { return i.cat === c.id; }); if (g.length) groups.push({ c: c, items: g }); });
    } else {
      groups.push({ c: { name: "Sorted results", zh: "★", blurb: "Dishes without a published price are listed last." }, items: list });
    }
    var k = 0;
    board.innerHTML = groups.map(function (g) {
      return '<section class="menu-cat" aria-label="' + esc(g.c.name) + '"><header class="menu-cat-head"><span class="zh" lang="zh" aria-hidden="true">' + esc(g.c.zh) + "</span><h3>" + esc(g.c.name) + "</h3><p>" + esc(g.c.blurb) + '</p></header><div class="menu-items">' +
        g.items.map(function (it) { return dishCard(it, k++); }).join("") + "</div></section>";
    }).join("");
  }
  function setCat(cat) {
    menuState.cat = cat;
    $$("[data-menu-chips] .chip").forEach(function (c) { c.setAttribute("aria-pressed", c.getAttribute("data-cat") === cat); });
    renderMenu();
  }
  function searchMenu(q, scroll) {
    var input = $("[data-menu-filter]");
    menuState.q = q; menuState.cat = "all"; if (input) input.value = q;
    setCat("all");
    if (scroll !== false) $("#menu").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }
  function initMenu() {
    var chips = $("[data-menu-chips]"); if (!chips) return;
    chips.innerHTML = '<button type="button" class="chip" data-cat="all" aria-pressed="true">All <span class="count">' + ITEMS.length + "</span></button>" +
      OS.categories.map(function (c) {
        var n = ITEMS.filter(function (i) { return i.cat === c.id; }).length;
        return '<button type="button" class="chip" data-cat="' + c.id + '" aria-pressed="false"><span class="zh" lang="zh" aria-hidden="true">' + esc(c.zh) + "</span>" + esc(c.name) + ' <span class="count">' + n + "</span></button>";
      }).join("");
    chips.addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (b) setCat(b.getAttribute("data-cat")); });
    var input = $("[data-menu-filter]"), t;
    input.addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { menuState.q = input.value.trim(); renderMenu(); }, 120); });
    $("[data-menu-sort]").addEventListener("change", function (e) { menuState.sort = e.target.value; renderMenu(); });
    renderMenu();
    // footer category links
    var fm = $("[data-footer-menu]");
    if (fm) fm.innerHTML = OS.categories.map(function (c) { return '<li><a href="#menu" data-cat-link="' + c.id + '">' + esc(c.name) + "</a></li>"; }).join("");
    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-cat-link]"); if (a) { menuState.q = ""; input.value = ""; setCat(a.getAttribute("data-cat-link")); }
      var term = e.target.closest("[data-search-term]"); if (term) searchMenu(term.getAttribute("data-search-term"));
    });
    var hs = $("[data-hero-search]");
    if (hs) hs.addEventListener("submit", function (e) { e.preventDefault(); searchMenu(hs.q.value.trim()); });
  }

  /* ---------- Modal (dish quick view) ---------- */
  var modal = $("[data-modal]");
  function openModal(html) {
    if (!modal) return;
    $("[data-modal-body]", modal).innerHTML = html;
    if (modal.showModal) { if (!modal.open) modal.showModal(); } else modal.setAttribute("open", "");
  }
  function closeModal() { if (modal && modal.open) modal.close ? modal.close() : modal.removeAttribute("open"); }
  function quickView(it) {
    var pl = priceLabel(it), c = CATS[it.cat];
    var media = it.img ? '<div class="qv-media"><img src="' + it.img + '" alt="' + esc(it.name) + ', from Ocean Star\'s party-tray post"></div>'
      : '<div class="qv-media is-type"><svg aria-hidden="true" preserveAspectRatio="none"><rect width="100%" height="100%" fill="url(#waves-dark)"/></svg><span class="zh" lang="zh" aria-hidden="true">' + esc(c.zh) + "</span></div>";
    openModal(media + '<div class="qv-body"><p class="label"><span class="num">' + (it.no ? "#" + it.no : "★") + "</span>" + esc(c.name) + '</p><h3 id="modal-title">' + esc(it.name) + "</h3>" +
      (pl ? '<p class="qv-price">' + esc(pl) + "</p>" : '<p><span class="price-ask">Ask</span> <span class="muted">Price not published. Call (670) 233-1555 for today\'s price.</span></p>') +
      "<p>" + esc(it.desc) + '</p><div class="tags">' + it.tags.map(function (t) { return '<span class="tag t-' + t + '">' + esc(TAGS[t] || t) + "</span>"; }).join("") + "</div>" +
      '<div class="btn-row"><a class="btn btn-red" href="tel:+16702331555">' + icon("i-phone") + " Call to order</a>" +
      '<a class="btn btn-outline" href="#plan" data-close-then>' + icon("i-calendar") + " Plan a visit</a></div>" +
      '<p class="qv-src">Source: ' + esc(sourceText(it.src)) + (it.img ? " · Photo: Ocean Star on Facebook, Apr 28, 2025" : "") + "</p></div>");
  }
  function initModal() {
    if (!modal) return;
    $("[data-modal-close]", modal).addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); if (e.target.closest("[data-close-then]")) closeModal(); });
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-qv]"); if (!b) return;
      var it = ITEMS.filter(function (i) { return i.id === b.getAttribute("data-qv"); })[0];
      if (it) quickView(it);
    });
  }

  /* ---------- Trays, gallery, lightbox ---------- */
  var lb = $("[data-lightbox]"), lbIndex = 0, lbList = OS.gallery;
  function lbShow(n) {
    lbIndex = (n + lbList.length) % lbList.length;
    var g = lbList[lbIndex], img = $("[data-lb-img]", lb);
    img.src = g.src; img.alt = g.alt; img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
    $("[data-lb-cap]", lb).textContent = g.cap + "  ·  " + (lbIndex + 1) + " / " + lbList.length;
  }
  function lbOpen(n) { if (!lb) return; lbShow(n); if (lb.showModal) lb.showModal(); else lb.setAttribute("open", ""); }
  function initGallery() {
    var grid = $("[data-gallery]");
    if (grid) {
      grid.innerHTML = OS.gallery.map(function (g, k) {
        return '<button type="button" class="g-item reveal" data-lb="' + k + '" aria-label="Open photo: ' + esc(g.cap) + '"><img src="' + g.src + '" alt="' + esc(g.alt) + '" width="' + g.w + '" height="' + g.h + '" loading="lazy"><span class="g-cap"><span>' + esc(g.cap) + "</span>" + icon("i-expand") + "</span></button>";
      }).join("");
    }
    var mosaic = $("[data-tray-mosaic]");
    if (mosaic) {
      var picks = ["Spring rolls", "Sweet & sour", "Beef with broccoli", "Kare-kare", "Shrimp & vegetables", "Fried chicken"];
      mosaic.innerHTML = picks.map(function (cap) {
        var k = -1; OS.gallery.forEach(function (g, j) { if (g.cap === cap) k = j; });
        var g = OS.gallery[k];
        return '<button type="button" class="tray-tile" data-lb="' + k + '" aria-label="Open photo: ' + esc(cap) + ' tray"><img src="' + g.src + '" alt="' + esc(g.alt) + '" loading="lazy"><span>' + esc(cap) + "</span></button>";
      }).join("");
    }
    document.addEventListener("click", function (e) { var b = e.target.closest("[data-lb]"); if (b) lbOpen(+b.getAttribute("data-lb")); });
    if (!lb) return;
    $("[data-lb-close]", lb).addEventListener("click", function () { lb.close(); });
    $("[data-lb-prev]", lb).addEventListener("click", function () { lbShow(lbIndex - 1); });
    $("[data-lb-next]", lb).addEventListener("click", function () { lbShow(lbIndex + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") lbShow(lbIndex + 1); if (e.key === "ArrowLeft") lbShow(lbIndex - 1); });
    var sx = null;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) { if (sx == null) return; var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) lbShow(lbIndex + (d < 0 ? 1 : -1)); sx = null; });
  }

  /* ---------- Plan form ---------- */
  function initPlan() {
    var form = $("[data-plan-form]"); if (!form) return;
    var success = $("[data-plan-success]"), err = $("[data-form-error]"), date = form.date, time = form.time, size = form.size, sizeLabel = $("[data-size-label]");
    var trayPicker = $("[data-tray-picker]"), trayChips = $("[data-tray-chips]");
    var trays = OS.gallery.filter(function (g) { return g.src.indexOf("tray-") !== -1; }).map(function (g) { return g.cap; });
    trayChips.innerHTML = trays.map(function (t) { return '<label class="chip"><input type="checkbox" name="trays" value="' + esc(t) + '"><span>' + esc(t) + "</span></label>"; }).join("");
    var n = saipanNow(); date.min = n.y + "-" + pad(n.mo + 1) + "-" + pad(n.d);
    var slots = [];
    for (var m = toMin("10:30"); m <= toMin("20:00"); m += 30) slots.push(pad(Math.floor(m / 60)) + ":" + pad(m % 60));
    time.innerHTML = '<option value="">Choose</option>' + slots.map(function (s) { return '<option value="' + s + '">' + fmtTime(s) + "</option>"; }).join("");
    function setType(type) {
      var opts;
      if (type === "tray") { sizeLabel.textContent = "People to feed"; opts = ["10", "15", "20", "30", "40", "50+"]; }
      else if (type === "room") { sizeLabel.textContent = "Guests"; opts = ["6", "8", "10", "12", "15", "20", "25+"]; }
      else { sizeLabel.textContent = "Guests"; opts = ["1", "2", "3", "4", "5", "6", "7", "8", "10", "12+"]; }
      size.innerHTML = opts.map(function (o) { return '<option value="' + o + '"' + (o === (type === "table" ? "2" : opts[1]) ? " selected" : "") + ">" + o + "</option>"; }).join("");
      trayPicker.hidden = type !== "tray";
      $("label[for='p-time']", form).textContent = type === "tray" ? "Pick-up time" : "Time";
    }
    form.addEventListener("change", function (e) { if (e.target.name === "type") setType(e.target.value); if (e.target.classList.contains("is-invalid")) e.target.classList.remove("is-invalid"); });
    setType("table");
    document.addEventListener("click", function (e) {
      var a = e.target.closest("[data-plan-type]"); if (!a) return;
      var r = form.querySelector('input[name="type"][value="' + a.getAttribute("data-plan-type") + '"]');
      if (r) { r.checked = true; setType(r.value); }
    });
    function fail(msg, field) { err.textContent = msg; err.hidden = false; if (field) { field.classList.add("is-invalid"); field.focus(); } }
    form.addEventListener("submit", function (e) {
      e.preventDefault(); err.hidden = true;
      $$(".is-invalid", form).forEach(function (f) { f.classList.remove("is-invalid"); });
      var type = form.type.value, name = form.name.value.trim(), phone = form.phone.value.trim();
      if (!name) return fail("Please add your name.", form.name);
      if (phone.replace(/\D/g, "").length < 7) return fail("Please add a phone number so Ocean Star can call you back.", form.phone);
      if (!date.value) return fail("Please pick a date.", date);
      if (date.value < date.min) return fail("That date has already passed in Saipan.", date);
      if (!time.value) return fail("Please pick a time.", time);
      var picked = $$('input[name="trays"]:checked', form).map(function (c) { return c.value; });
      if (type === "tray" && !picked.length) return fail("Pick at least one tray (you can change it on the phone).", null);
      var d = new Date(date.value + "T12:00:00Z"), when = DAYS[d.getUTCDay()] + ", " + MONTHS[d.getUTCMonth()] + " " + d.getUTCDate() + " at " + fmtTime(time.value);
      var title = { table: "Table for " + size.value, tray: "Party trays for " + size.value + " people", room: "Private room for " + size.value }[type];
      var lines = [
        "Hello Ocean Star, I'd like to request:",
        title + " · " + when,
        type === "tray" ? "Trays: " + picked.join(", ") : null,
        form.notes.value.trim() ? "Notes: " + form.notes.value.trim() : null,
        "Name: " + name + " · Phone: " + phone
      ].filter(Boolean);
      var text = lines.join("\n");
      $("[data-plan-summary]").textContent = title;
      $("[data-plan-text]").textContent = text;
      $("[data-plan-sms]").href = "sms:+16702331555?&body=" + encodeURIComponent(text);
      $("[data-plan-mailto]").href = "mailto:" + OS.email + "?subject=" + encodeURIComponent(title + " · " + when) + "&body=" + encodeURIComponent(text);
      form.hidden = true; success.hidden = false; success.focus();
    });
    $("[data-plan-reset]").addEventListener("click", function () { form.reset(); setType("table"); success.hidden = true; form.hidden = false; form.name.focus(); });
  }

  /* ---------- Map (loads only on request) ---------- */
  function initMap() {
    var btn = $("[data-map-load]"); if (!btn) return;
    btn.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = "https://maps.google.com/maps?q=" + OS.geo.lat + "," + OS.geo.lng + "&z=17&output=embed";
      f.title = "Map: Ocean Star Restaurant, Garapan"; f.loading = "lazy"; f.referrerPolicy = "no-referrer-when-downgrade";
      btn.replaceWith(f);
    });
  }

  /* ---------- Ratings ---------- */
  function initRatings() {
    var wrap = $("[data-ratings]"); if (!wrap) return;
    var stars = [0, 1, 2, 3, 4].map(function () { return icon("i-star"); }).join("");
    wrap.innerHTML = OS.ratings.map(function (r) {
      return '<a class="rating-card reveal" href="' + r.href + '" target="_blank" rel="noopener"><span class="src">' + esc(r.source) + '</span><span class="score">' + r.score.toFixed(1) + "</span>" +
        '<span class="stars" role="img" aria-label="' + r.score + ' out of 5 stars">' + stars + '<span class="fill" data-fill="' + (r.score / 5 * 100) + '%">' + stars + "</span></span>" +
        '<span class="count">' + r.count + " review" + (r.count === 1 ? "" : "s") + '</span><span class="checked">Checked ' + esc(r.checked) + "</span></a>";
    }).join("");
    $$(".rating-card", wrap).forEach(function (card) {
      var f = $(".fill", card);
      card.addEventListener("revealed", function () { f.style.width = f.getAttribute("data-fill"); });
      if (reduceMotion) f.style.width = f.getAttribute("data-fill");
    });
  }

  /* ---------- Command palette ---------- */
  function initPalette() {
    var pal = $("[data-palette]"); if (!pal) return;
    var input = $("[data-palette-input]"), list = $("[data-palette-list]"), results = [], sel = 0;
    var LINKS = [
      { name: "Hours & directions", sub: "Visit", href: "#visit" },
      { name: "Call (670) 233-1555", sub: "Main line · party trays", href: "tel:+16702331555" },
      { name: "Call (670) 788-6686", sub: "Second line", href: "tel:+16707886686" },
      { name: "Party trays", sub: "Order ahead for a crowd", href: "#trays" },
      { name: "Order & reserve", sub: "Prepare a request", href: "#plan" },
      { name: "Gallery", sub: "Photos", href: "#gallery" },
      { name: "Our story", sub: "About Ocean Star", href: "#story" },
      { name: "Facebook page", sub: "Latest posts & promos", href: OS.links.facebook }
    ];
    function hl(text, q) {
      if (!q) return esc(text);
      var i = norm(text).indexOf(norm(q).split(/\s+/)[0]);
      if (i < 0) return esc(text);
      var w = norm(q).split(/\s+/)[0].length;
      return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + w)) + "</mark>" + esc(text.slice(i + w));
    }
    function score(text, q) { var t = norm(text), w = norm(q).split(/\s+/); if (!w.every(function (x) { return t.indexOf(x) !== -1; })) return -1; return t.indexOf(w[0]) === 0 ? 2 : 1; }
    function render() {
      var q = input.value.trim(), out = [];
      var dishes = ITEMS.map(function (it) { return { it: it, s: q ? Math.max(score(it.name, q), score(it.desc + " " + it.catName, q) > 0 ? .5 : -1) : 1 }; })
        .filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, q ? 12 : 6);
      var links = LINKS.filter(function (l) { return !q || score(l.name + " " + l.sub, q) > 0; });
      results = [];
      if (dishes.length) {
        out.push('<li class="palette-group" role="presentation">Dishes</li>');
        dishes.forEach(function (r) {
          var it = r.it, pl = priceLabel(it), k = results.length; results.push({ dish: it });
          out.push('<li class="palette-item" role="option" id="pi-' + k + '" data-k="' + k + '"><span><span>' + hl(it.name, q) + '</span><br><span class="sub">' + esc(it.catName) + '</span></span><span class="pr">' + (pl ? esc(it.variants ? money(it.price) + "+" : pl) : "Ask") + "</span></li>");
        });
      }
      if (links.length) {
        out.push('<li class="palette-group" role="presentation">Go to</li>');
        links.forEach(function (l) { var k = results.length; results.push({ link: l }); out.push('<li class="palette-item" role="option" id="pi-' + k + '" data-k="' + k + '"><span><span>' + hl(l.name, q) + '</span><br><span class="sub">' + esc(l.sub) + "</span></span>" + icon("i-arrow") + "</li>"); });
      }
      if (!results.length) out.push('<li class="palette-empty">No match for “' + esc(q) + '”. Call (670) 233-1555 and ask. The kitchen cooks more than is listed here.</li>');
      list.innerHTML = out.join(""); sel = 0; mark();
    }
    function mark() {
      $$(".palette-item", list).forEach(function (el) { var on = +el.getAttribute("data-k") === sel; el.setAttribute("aria-selected", on); if (on) { el.scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", el.id); } });
    }
    function choose(k) {
      var r = results[k]; if (!r) return;
      pal.close();
      if (r.dish) { quickView(r.dish); return; }
      var h = r.link.href;
      if (h.charAt(0) === "#") { var t = $(h); if (t) t.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); }
      else if (/^tel:/.test(h)) location.href = h; else window.open(h, "_blank", "noopener");
    }
    function open(q) { input.value = q || ""; render(); if (pal.showModal) pal.showModal(); else pal.setAttribute("open", ""); input.focus(); }
    $$("[data-palette-open]").forEach(function (b) { b.addEventListener("click", function () { open(); }); });
    input.addEventListener("input", render);
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(results.length - 1, sel + 1); mark(); }
      if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
      if (e.key === "Enter") { e.preventDefault(); choose(sel); }
    });
    list.addEventListener("click", function (e) { var el = e.target.closest(".palette-item"); if (el) choose(+el.getAttribute("data-k")); });
    list.addEventListener("mousemove", function (e) { var el = e.target.closest(".palette-item"); if (el && +el.getAttribute("data-k") !== sel) { sel = +el.getAttribute("data-k"); mark(); } });
    pal.addEventListener("click", function (e) { if (e.target === pal) pal.close(); });
    var isMac = /Mac|iPhone|iPad/.test(navigator.platform || "");
    $$("[data-kbd]").forEach(function (k) { k.textContent = isMac ? "⌘ K" : "Ctrl K"; });
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.open ? pal.close() : open(); }
      else if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName) && !pal.open) { e.preventDefault(); open(); }
    });
  }

  /* ---------- Boot ---------- */
  function boot() {
    initSplit(); initHeader(); initClock(); initHours(); initStars(); initTilt(); initMagnetic(); initSpot();
    initTicker(); initSpecials(); initCarousel(); initMenu(); initModal(); initGallery(); initPlan(); initMap(); initRatings(); initPalette();
    observeReveal(); initCounters();
    var y = $("[data-year]"); if (y) y.textContent = saipanNow().y;
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
