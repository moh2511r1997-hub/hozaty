"use strict";
(function () {
  var APK = "https://github.com/moh2511r1997-hub/hozaty/releases/latest/download/hozaty.apk";
  var SITE = "https://moh2511r1997-hub.github.io/hozaty/";
  var isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  var onPages = /github\.io$/.test(location.hostname);
  var BOOKS_BASE = onPages ? "books/" : SITE + "books/";
  var D = null, root = document.getElementById("app");
  var LOGO = "img/logo.png";

  /* ---------- helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} return null; }
  function getDone() { try { return JSON.parse(ls("hz:done") || "{}"); } catch (e) { return {}; } }
  function setDone(o) { ls("hz:done", JSON.stringify(o)); }
  function key(sid, cid, lid) { return sid + "|" + cid + "|" + lid; }
  function toast(m) { var o = document.querySelector(".toast"); if (o) o.remove(); var n = document.createElement("div"); n.className = "toast"; n.textContent = m; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 3200); }
  function sub(id) { return D.subjects.filter(function (s) { return s.id === id; })[0]; }
  function bookUrl(f) { return BOOKS_BASE + f.split("/").map(encodeURIComponent).join("/"); }
  function yt(id) { return "https://www.youtube.com/watch?v=" + id; }
  function plUrl(id) { return "https://www.youtube.com/playlist?list=" + id; }
  function archive(q) { return "https://archive.org/search?query=" + encodeURIComponent(q); }
  function bookTitle(file) { var t = ""; D.subjects.forEach(function (s) { s.books.forEach(function (b) { if (b.file === file) t = b.title; }); }); return t; }

  /* ---------- city (Najaf / Qom) ---------- */
  function city() { return ls("hz:city") === "qom" ? "qom" : "najaf"; }
  function okCity(x) { return !x.city || x.city === city(); }
  function visibleCourses(s) { return s.courses.filter(okCity); }
  function count(s, done) { var t = 0, d = 0; visibleCourses(s).forEach(function (c) { c.lessons.forEach(function (l) { t++; if (done[key(s.id, c.id, l.id)]) d++; }); }); return [d, t]; }

  /* ---------- themes: day themes for light mode, night themes for dark mode ---------- */
  var THEMES = {
    light: [["mihrab", "المحراب", "#102D55", "#08B8C5"], ["makhtut", "المخطوط", "#3B2A1A", "#A8761F"], ["naqaa", "النقاء", "#0039FD", "#01BBA5"]],
    dark: [["mihrab-night", "المحراب ليلاً", "#0B1A30", "#2FD3DF"], ["makhtut-night", "المخطوط ليلاً", "#18120B", "#D9A94A"], ["naqaa-night", "النقاء ليلاً", "#070B1F", "#17D9C2"]]
  };
  var DEF = { light: "mihrab", dark: "mihrab-night" };
  function mode() { var m = ls("hz:mode"); if (m === "light" || m === "dark") return m; return matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light"; }
  function applyTheme() {
    var m = mode(), t = ls("hz:th-" + m); if (!THEMES[m].some(function (x) { return x[0] === t; })) t = DEF[m];
    var h = document.documentElement; h.setAttribute("data-mode", m); h.setAttribute("data-theme", t);
    var mc = document.querySelector('meta[name="theme-color"]'); if (mc) mc.setAttribute("content", getComputedStyle(h).getPropertyValue("--bg").trim() || "#102D55");
  }

  /* ---------- icons ---------- */
  var P = {
    nahw: '<path d="M4 6h16M4 12h10M4 18h16"/><path d="M17 10l3 2-3 2"/>',
    sarf: '<path d="M4 8h12l-3-3M20 16H8l3 3"/><circle cx="12" cy="12" r="0.8"/>',
    mantiq: '<path d="M12 3l8 5v8l-8 5-8-5V8z"/><path d="M12 3v18M4 8l16 8M20 8L4 16"/>',
    balagha: '<path d="M7 7h4v5H7zM13 7h4v5h-4z"/><path d="M9 12c0 3-1 4-3 5M15 12c0 3-1 4-3 5"/>',
    aqaid: '<path d="M12 3a8 8 0 1 0 8 9 6 6 0 1 1-8-9z"/><path d="M17 4l.7 1.8L19.5 6l-1.8.7L17 8.5l-.7-1.8L14.5 6l1.8-.2z"/>',
    fiqh: '<path d="M12 3v18M5 7h14"/><path d="M5 7l-2 6a3 3 0 0 0 4 0zM19 7l-2 6a3 3 0 0 0 4 0z"/><path d="M8 21h8"/>',
    usul: '<path d="M4 20V6a2 2 0 0 1 2-2h12v14H6a2 2 0 0 0-2 2z"/><path d="M9 8h6M9 12h6"/>',
    kharij: '<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5"/>',
    home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
    books: '<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    pdf: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/>',
    link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
    cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + P[n] + "</svg>"; }

  /* ---------- layout ---------- */
  function shell(inner, tab) {
    var nav = [["#/", "الدروس", "home"], ["#/chat", "المباحثة", "chat"], ["#/plan", "الجدول", "cal"], ["#/books", "الكتب", "books"], ["#/about", "حول", "info"]];
    root.innerHTML = '<div class="wrap"><header class="top"><img src="' + LOGO + '" alt="شعار حوزتي"><div class="name">حوزتي</div><button class="iconbtn" id="modebtn" aria-label="تبديل الوضع النهاري والليلي">' + svg(mode() === "dark" ? "sun" : "moon") + "</button></header>" + inner + "</div>" +
      '<nav class="bottom" aria-label="التنقل">' + nav.map(function (n) { return '<a href="' + n[0] + '"' + (n[0] === tab ? ' aria-current="page"' : "") + ">" + svg(n[2]) + "<span>" + n[1] + "</span></a>"; }).join("") + "</nav>";
    document.getElementById("modebtn").onclick = function () { ls("hz:mode", mode() === "dark" ? "light" : "dark"); applyTheme(); route(); };
    window.scrollTo(0, 0);
  }

  /* ---------- video and books stay inside the app ---------- */
  function ytFrame(src, title) { return '<iframe class="ytf" src="' + src + '" title="' + esc(title) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>'; }
  function readHref(url, title) { return "#/read/" + encodeURIComponent(url) + "/" + encodeURIComponent(title || "كتاب"); }
  document.addEventListener("click", function (e) {
    var v = e.target.closest && e.target.closest("[data-yt]"), l = e.target.closest && e.target.closest("[data-ytl]");
    if (v) { var box = document.getElementById("vbox"); if (box) box.innerHTML = ytFrame("https://www.youtube-nocookie.com/embed/" + v.getAttribute("data-yt") + "?autoplay=1&rel=0&playsinline=1", "فيديو الشرح"); return; }
    if (l) { var tgt = document.getElementById("pl-" + l.getAttribute("data-ytl")); if (!tgt) return; tgt.innerHTML = tgt.innerHTML ? "" : ytFrame("https://www.youtube-nocookie.com/embed/videoseries?list=" + l.getAttribute("data-ytl") + "&rel=0&playsinline=1", "قائمة الشرح"); }
  });

  /* ---------- book reader (pdf.js, cached for offline reading after the first open) ---------- */
  var RD = { url: null, doc: null, page: 1, zoom: 1, task: null };
  function loadScript(src) { return new Promise(function (ok, no) { if (window.pdfjsLib) return ok(); var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function pdfSource(u) { return u.replace("https://archive.org/download/", "https://archive.org/cors/"); }
  async function fetchBook(u, onPct) {
    var cache = null; try { cache = await caches.open("hz-books"); var hit = await cache.match(u); if (hit) return await hit.arrayBuffer(); } catch (e) {}
    var r = await fetch(u); if (!r.ok) throw new Error("http " + r.status);
    var total = +r.headers.get("content-length") || 0, got = 0, parts = [], rd = r.body.getReader();
    for (;;) { var x = await rd.read(); if (x.done) break; parts.push(x.value); got += x.value.length; onPct(total ? Math.min(99, Math.round(got * 100 / total)) + "%" : Math.round(got / 1e6) + " م.ب"); }
    var blob = new Blob(parts, { type: "application/pdf" });
    try { if (cache) await cache.put(u, new Response(blob)); } catch (e) {}
    return await blob.arrayBuffer();
  }
  function pageRead(url, title) {
    var embed = url.match(/^https:\/\/archive\.org\/details\/([^\/?#]+)/);
    var h = '<div class="crumb"><a href="#/books">الكتب</a> › <span>' + esc(title) + "</span></div><h2>" + esc(title) + "</h2>";
    if (embed) { shell(h + '<iframe class="bookframe" src="https://archive.org/embed/' + encodeURIComponent(embed[1]) + '" title="' + esc(title) + '" allowfullscreen></iframe>', "#/books"); return; }
    if (!/^(https:\/\/(moh2511r1997-hub\.github\.io\/hozaty\/books\/|archive\.org\/)|books\/)/.test(url)) { location.hash = "#/books"; return; }
    h += '<div class="rbar"><button class="btn" id="rprev">→</button><label class="row small" style="gap:6px">صفحة <input id="rnum" type="number" min="1" value="1" style="width:84px"> <span id="rtot"></span></label><button class="btn" id="rnext">←</button><button class="btn" id="rzo">−</button><button class="btn" id="rzi">+</button></div><div id="rmsg" class="muted">جارٍ فتح الكتاب…</div><div class="rwrap"><canvas id="rcv"></canvas></div>';
    shell(h, "#/books");
    var msg = document.getElementById("rmsg"), cv = document.getElementById("rcv"), num = document.getElementById("rnum");
    async function draw() {
      if (!RD.doc || !document.body.contains(cv)) return;
      RD.page = Math.max(1, Math.min(RD.doc.numPages, RD.page)); num.value = RD.page; ls("hz:pg:" + url, String(RD.page));
      var pg = await RD.doc.getPage(RD.page), base = pg.getViewport({ scale: 1 }), w = cv.parentNode.clientWidth || 360;
      var dpr = Math.min(2, window.devicePixelRatio || 1), vp = pg.getViewport({ scale: (w / base.width) * RD.zoom * dpr });
      if (RD.task) { try { RD.task.cancel(); } catch (e) {} }
      cv.width = vp.width; cv.height = vp.height; cv.style.width = (vp.width / dpr) + "px";
      RD.task = pg.render({ canvasContext: cv.getContext("2d"), viewport: vp }); RD.task.promise.catch(function () {});
    }
    document.getElementById("rprev").onclick = function () { RD.page--; draw(); };
    document.getElementById("rnext").onclick = function () { RD.page++; draw(); };
    document.getElementById("rzi").onclick = function () { RD.zoom = Math.min(3, RD.zoom + 0.25); draw(); };
    document.getElementById("rzo").onclick = function () { RD.zoom = Math.max(0.75, RD.zoom - 0.25); draw(); };
    num.onchange = function () { RD.page = parseInt(num.value, 10) || 1; draw(); };
    var full = /^books\//.test(url) ? url : pdfSource(url);
    loadScript("vendor/pdf.min.js").then(function () {
      pdfjsLib.GlobalWorkerOptions.workerSrc = "vendor/pdf.worker.min.js";
      if (RD.url === url && RD.doc) return RD.doc;
      return fetchBook(full, function (p) { msg.textContent = "جارٍ تنزيل الكتاب… " + p; }).then(function (buf) { msg.textContent = "جارٍ تجهيز الصفحات…"; return pdfjsLib.getDocument({ data: buf, isEvalSupported: false }).promise; });
    }).then(function (doc) {
      RD.url = url; RD.doc = doc; RD.page = parseInt(ls("hz:pg:" + url) || "1", 10); RD.zoom = 1;
      msg.textContent = ""; document.getElementById("rtot") && (document.getElementById("rtot").textContent = "من " + doc.numPages); draw();
    }).catch(function () { msg.textContent = "تعذّر فتح الكتاب. تحقق من الإنترنت ثم أعد المحاولة."; });
  }

  /* ---------- pages ---------- */
  function pageHome() {
    var done = getDone(), name = ls("hz:name") || "";
    var h = '<div class="hero"><h1>السلام عليكم' + (name ? " يا " + esc(name) : "") + '</h1><p>اختر مرحلتك ومادتك. كل درس يفتح شرحه على يوتيوب، وكل مادة مربوطة بكتابها.</p></div>';
    h += '<div class="seg" role="tablist" aria-label="الحوزة"><button role="tab" data-city="najaf" aria-selected="' + (city() === "najaf") + '">حوزة النجف</button><button role="tab" data-city="qom" aria-selected="' + (city() === "qom") + '">حوزة قم</button></div>';
    var last = ls("hz:last");
    if (last) { var p = last.split("|"); if (sub(p[0])) h += '<a class="btn accent" href="#/l/' + esc(last) + '" style="margin-bottom:14px">' + svg("link") + "تابع من حيث توقفت</a>"; }
    var ORDER = ["المقدمات", "السطوح", "بحث الخارج"], groups = {};
    D.subjects.forEach(function (s) { if (visibleCourses(s).length) (groups[s.dept] = groups[s.dept] || []).push(s); });
    ORDER.filter(function (d) { return groups[d]; }).forEach(function (dep) {
      h += '<div class="sec"><h2>' + esc(dep) + '</h2><small>' + groups[dep].length + ' مواد</small></div><div class="grid">' + groups[dep].map(function (s) {
        var c = count(s, done), pc = visibleCourses(s).filter(function (x) { return x.playlist; }).length, pct = c[1] ? Math.round(c[0] * 100 / c[1]) : 0;
        var sm = (c[1] ? c[1] + " درساً" : "") + (c[1] && pc ? " · " : "") + (pc ? pc + " دورة" : "");
        return '<a class="tile" href="#/s/' + s.id + '"><img class="wm" src="' + LOGO + '" alt=""><span class="ic">' + svg(s.icon) + "</span><b>" + esc(s.name) + "</b><small>" + sm + "</small>" +
          (c[1] ? '<div class="bar" title="' + pct + '%"><i style="width:' + pct + '%"></i></div>' : "") + "</a>";
      }).join("") + "</div>";
    });
    shell(h, "#/");
    [].forEach.call(document.querySelectorAll(".seg button"), function (b) { b.onclick = function () { ls("hz:city", b.getAttribute("data-city")); pageHome(); }; });
  }

  var SUBJ_OF_COURSE = null;
  function courseCard(c) {
    var chips = '<span class="chip">' + c.count + " فيديو</span>" + (c.city === "qom" ? ' <span class="chip alt">منهج قم</span>' : "");
    var bk = c.book ? '<a class="btn" href="' + readHref(bookUrl(c.book), bookTitle(c.book)) + '">' + svg("pdf") + "الكتاب PDF</a>" : c.bookUrl ? '<a class="btn" href="' + readHref(c.bookUrl, c.name) + '">' + svg("pdf") + "الكتاب (أرشيف الإنترنت)</a>" : (c.q ? '<a class="btn" target="_blank" rel="noopener" href="' + archive(c.q) + '">' + svg("pdf") + "ابحث عن الكتاب</a>" : "");
    var au = (D.audio && D.audio.courses.some(function (x) { return x[0] === SUBJ_OF_COURSE; })) ? '<a class="btn" href="#/audio/' + SUBJ_OF_COURSE + '">🎧 صوتيات</a>' : "";
    return '<div class="card cc"><div class="row" style="justify-content:space-between"><h3>' + esc(c.name) + "</h3><span>" + chips + '</span></div><p class="muted" style="margin:6px 0 10px">' + esc(c.ch) + (c.note ? " · " + esc(c.note) : "") + '</p><div class="row"><button class="btn primary" data-ytl="' + c.playlist + '">▶ شاهد الدروس هنا</button>' + au + bk + '</div><div class="vbox" id="pl-' + c.playlist + '"></div></div>';
  }

  function pageSubject(sid) {
    var s = sub(sid); if (!s) return pageHome(); var done = getDone();
    var h = '<div class="crumb"><a href="#/">الدروس</a> › <span>' + esc(s.name) + '</span></div><div class="hero"><h1>' + esc(s.name) + '</h1><p class="muted">' + esc(s.dept) + " · " + (city() === "qom" ? "حوزة قم" : "حوزة النجف") + "</p></div>";
    visibleCourses(s).forEach(function (c) {
      if (c.playlist && !c.lessons.length) { SUBJ_OF_COURSE = s.id; h += courseCard(c); return; }
      h += '<div class="sec"><h2>' + esc(c.name) + "</h2><small>" + esc(c.note || "") + '</small></div>' +
        (c.book ? '<div class="row" style="margin-bottom:10px"><a class="btn" href="' + readHref(bookUrl(c.book), bookTitle(c.book)) + '">' + svg("pdf") + "كتاب الدورة PDF: " + esc(bookTitle(c.book)) + "</a></div>" : "") +
        '<div class="lessons">' + c.lessons.map(function (l) {
          var d = done[key(s.id, c.id, l.id)];
          return '<a class="les' + (d ? " done" : "") + '" href="#/l/' + s.id + "|" + c.id + "|" + l.id + '"><span class="num">' + (d ? '<img src="' + LOGO + '" alt="">' : l.n) + "</span><small>" + (d ? "تم" : "الدرس") + "</small></a>";
        }).join("") + "</div>";
    });
    if (D.audio && D.audio.courses.some(function (c) { return c[0] === s.id; })) h += '<a class="btn accent" style="margin-block:10px" href="#/audio/' + s.id + '">🎧 صوتيات أساتذة الحوزة لهذه المادة</a>';
    if (s.books.length) h += '<div class="sec"><h2>كتب المادة</h2></div><div class="card"><div class="list">' + s.books.map(bookRow).join("") + "</div></div>";
    shell(h, "#/");
  }

  function bookRow(b) { var ext = !!b.url; return '<div class="item"><span class="pdf"' + (ext ? ' style="background:var(--navy);color:var(--on-navy)"' : '') + '>PDF</span><div class="grow"><b>' + esc(b.title) + '</b>' + (ext ? '<div class="muted small">أرشيف الإنترنت' + (b.mb ? ' · ' + b.mb + ' م.ب' : '') + '</div>' : '') + '</div><a class="btn" href="' + readHref(ext ? b.url : bookUrl(b.file), b.title) + '">قراءة</a></div>'; }

  function find(sid, cid, lid) {
    var s = sub(sid); if (!s) return null; var c = s.courses.filter(function (x) { return x.id === cid; })[0]; if (!c) return null;
    var i = -1; c.lessons.forEach(function (l, k) { if (l.id === lid) i = k; }); if (i < 0) return null; return { s: s, c: c, i: i, l: c.lessons[i] };
  }

  var LAMAP = { "nahw-ajr": 10092, "nahw-tamhidi": 10092, "nahw-tuhfa": 9044, "nahw-qatr": 9732, "aqaid-tamhidi": 8936, "aqaid-first": 9486 };
  function lessonAudioCard(f) {
    if (!D.audio) return "";
    var list = []; D.audio.courses.forEach(function (c, i) { if (c[0] === f.s.id) list.push(i); });
    if (!list.length) return "";
    var pref = LAMAP[f.c.id], sel = list[0]; list.forEach(function (i) { if (D.audio.courses[i][1] === pref) sel = i; });
    var exact = pref && D.audio.courses[sel][1] === pref;
    var opts = list.map(function (i) { var c = D.audio.courses[i]; return '<option value="' + i + '"' + (i === sel ? " selected" : "") + ">" + esc(c[2]) + " (" + c[4] + ")</option>"; }).join("");
    return '<div class="card" style="margin-top:8px"><h3>🎧 الصوت</h3><p class="muted small" style="margin:4px 0 8px">' + (exact ? "الدورة الصوتية لنفس الكتاب بصوت أحد أساتذة الحوزة." : "دورة صوتية في المادة نفسها لأستاذ من الحوزة، وقد يختلف الكتاب أو ترتيب الدروس.") + " الأرقام قد لا تطابق الفيديو تمامًا، فاضبط رقم الملف.</p>" +
      '<select id="lasel" style="width:100%">' + opts + '</select><div class="row" style="margin-top:8px"><label class="row small" style="gap:6px">رقم الملف <input id="lanum" type="number" min="1" value="' + Math.max(1, f.l.n) + '" style="width:90px"></label><button class="btn primary" id="laplay">▶ شغّل</button></div>' +
      '<audio id="laau" controls preload="none" style="width:100%;margin-top:8px"></audio><div class="muted small" id="lat"></div></div>';
  }
  function bindLessonAudio() {
    var sel = document.getElementById("lasel"); if (!sel) return;
    var au = document.getElementById("laau"), num = document.getElementById("lanum"), t = document.getElementById("lat");
    function play() { var c = D.audio.courses[parseInt(sel.value, 10)], i = Math.max(1, Math.min(c[4], parseInt(num.value, 10) || 1)); num.value = i; au.src = audioUrl(c, i); au.playbackRate = parseFloat(ls("hz:rate") || "1"); au.play().catch(function () {}); t.textContent = c[2] + " — الملف " + i + " من " + c[4]; }
    document.getElementById("laplay").onclick = play; sel.onchange = function () { var c = D.audio.courses[parseInt(sel.value, 10)]; num.max = c[4]; };
    au.onended = function () { num.value = (parseInt(num.value, 10) || 1) + 1; play(); };
    au.onerror = function () { if (au.src) toast("تعذّر هذا الملف، جرّب رقمًا آخر."); };
  }
  function pageLesson(ref) {
    var p = ref.split("|"), f = find(p[0], p[1], p[2]); if (!f) return pageHome();
    ls("hz:last", ref); var done = getDone(), k = key(f.s.id, f.c.id, f.l.id), isDone = !!done[k];
    var prev = f.c.lessons[f.i - 1], next = f.c.lessons[f.i + 1];
    var h = '<div class="crumb"><a href="#/">الدروس</a> › <a href="#/s/' + f.s.id + '">' + esc(f.s.name) + "</a> › <span>" + esc(f.c.name) + "</span></div>";
    h += '<div class="hero"><h1>' + esc(f.l.title) + '</h1><p class="muted">' + esc(f.c.name) + "</p></div>";
    h += '<div id="vbox" class="vbox"><button class="thumb" data-yt="' + f.l.id + '" aria-label="شغّل الشرح"><img src="https://i.ytimg.com/vi/' + f.l.id + '/hqdefault.jpg" alt="" loading="lazy"><span class="play"><span><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></span></span></button></div>';
    h += '<p class="muted" style="margin-top:8px">شرح الدرس: <b>' + esc(f.l.ch) + "</b></p>";
    h += '<div class="row" style="margin-block:12px"><button class="btn primary" data-yt="' + f.l.id + '">▶ شاهد الشرح</button>' +
      (f.c.book ? '<a class="btn" href="' + readHref(bookUrl(f.c.book), bookTitle(f.c.book)) + '">' + svg("pdf") + "ملف الدرس: " + esc(bookTitle(f.c.book) || "الكتاب") + " (PDF)</a>" : "") +
      '<button class="btn ' + (isDone ? "ok" : "accent") + '" id="done">' + svg("check") + (isDone ? "تم الدرس (إلغاء)" : "أتممتُ الدرس") + "</button></div>";
    h += lessonAudioCard(f);
    h += '<div class="row" style="margin-top:16px;justify-content:space-between">' + (prev ? '<a class="btn" href="#/l/' + f.s.id + "|" + f.c.id + "|" + prev.id + '">→ السابق</a>' : "<span></span>") + (next ? '<a class="btn" href="#/l/' + f.s.id + "|" + f.c.id + "|" + next.id + '">التالي ←</a>' : "") + "</div>";
    shell(h, "#/");
    bindLessonAudio();
    document.getElementById("done").onclick = function () { var d = getDone(); if (d[k]) delete d[k]; else d[k] = 1; setDone(d); pageLesson(ref); toast(d[k] ? "أحسنت، أُضيف إلى المنجَز." : "أُلغي الإنجاز."); };
  }

  function pageBooks() {
    var h = '<div class="hero"><h1>الكتب</h1><p>كتب المنهج بصيغة PDF بحسب المادة.</p></div>' + tabsBooksAudio("books");
    D.subjects.filter(function (s) { return s.books.length; }).forEach(function (s) {
      h += '<div class="sec"><h2>' + esc(s.name) + '</h2><small>' + s.books.length + ' كتاب</small></div><div class="card"><div class="list">' + s.books.map(bookRow).join("") + "</div></div>";
    });
    h += '<div class="note">كتب مستضافة هنا (PDF) وأخرى من أرشيف الإنترنت العام (كثير منها رُفع من مكتبة مؤمن قريش). نسخ ممسوحة ضوئيًا، فتحقق من الطبعة المعتمدة عند أستاذك.</div>';
    shell(h, "#/books");
  }

  function pageAbout() {
    var m = mode(), cur = document.documentElement.getAttribute("data-theme");
    var h = '<div class="hero landing"><img src="img/logo-wide.png" alt="شعار حوزتي" width="320" style="max-width:80%;height:auto"><h1>حوزتي</h1><p>دروس المقدمات والسطوح وبحث الخارج لحوزتي النجف وقم. كل درس مربوط بشرحه على يوتيوب، وكتب المنهج بصيغة PDF.</p></div>';
    h += '<div class="card"><h3>المظهر</h3><div class="row" style="margin:8px 0"><button class="btn' + (m === "light" ? " primary" : "") + '" data-mode="light">' + svg("sun") + 'الوضع النهاري</button><button class="btn' + (m === "dark" ? " primary" : "") + '" data-mode="dark">' + svg("moon") + 'الوضع الليلي</button></div>' +
      '<p class="muted" style="margin:10px 0 6px">' + (m === "light" ? "ثيمات النهار" : "ثيمات الليل") + '</p><div class="swatches">' + THEMES[m].map(function (t) {
        return '<button class="sw" data-th="' + t[0] + '" aria-pressed="' + (cur === t[0]) + '"><i style="background:linear-gradient(135deg,' + t[2] + " 50%," + t[3] + ' 50%)"></i><span>' + t[1] + "</span></button>";
      }).join("") + "</div></div>";
    h += '<div class="card" style="margin-top:12px"><h3>اسم طالب العلم</h3><div class="row"><input id="nm" type="text" maxlength="40" value="' + esc(ls("hz:name") || "") + '" placeholder="اكتب اسمك"><button class="btn primary" id="svn">حفظ</button></div></div>';
    h += '<div class="card" style="margin-top:12px"><h3>مصادر الشروح</h3><p>المقدمات: قناة <b>معهد تراث الأنبياء للدراسات الحوزوية</b>. السطوح وبحث الخارج: قوائم دروس لأساتذة ومراجع يُذكر اسم كل منهم. التطبيق لا ينتج الشروح ولا يعدّلها، وإنما يرتّبها ويربطها، والحقوق لأصحابها.</p><p class="muted" style="margin:0">ترتيب المراحل المعروض شائع ومقرّب بين النجف وقم، وتختلف المدارس في تفاصيله، فراجع أستاذك. لا يقدّم التطبيق فتاوى.</p></div>';
    if (!isNative) h += '<div class="card" style="margin-top:12px"><h3>تطبيق أندرويد</h3><p>ثبّت التطبيق ليصلك تذكير الثامنة صباحًا من السبت إلى الأربعاء.</p><a class="btn primary" href="' + APK + '">تحميل التطبيق (APK)</a></div>';
    h += '<div class="card" style="margin-top:12px"><h3>بياناتك</h3><p class="muted">تقدّمك محفوظ على هذا الجهاز فقط، ولا حاجة لتسجيل دخول.</p><button class="btn" id="reset">امسح تقدّمي</button></div>';
    h += '<div class="card" style="margin-top:12px;text-align:center"><h3>تابع تحديثات التطبيق</h3><p class="muted">انضم إلى قناتنا على تيليغرام ليصلك كل جديد.</p><a class="btn accent" target="_blank" rel="noopener" href="https://t.me/almnadhri">قناتنا على تيليغرام</a><p class="muted small" style="margin:8px 0 0" dir="ltr">t.me/almnadhri</p></div>';
    shell(h, "#/about");
    [].forEach.call(document.querySelectorAll("button[data-mode]"), function (b) { b.onclick = function () { ls("hz:mode", b.getAttribute("data-mode")); applyTheme(); pageAbout(); }; });
    [].forEach.call(document.querySelectorAll("button[data-th]"), function (b) { b.onclick = function () { ls("hz:th-" + mode(), b.getAttribute("data-th")); applyTheme(); pageAbout(); }; });
    document.getElementById("svn").onclick = function () { var v = document.getElementById("nm").value.trim(); if (v) { ls("hz:name", v); toast("حُفظ الاسم."); } };
    document.getElementById("reset").onclick = function () { if (confirm("سيُمسح تقدّمك في كل الدروس. متأكد؟")) { setDone({}); ls("hz:last", null); toast("تم المسح."); pageAbout(); } };
  }

  /* ---------- audio: howza.net lessons (streamed from the site) ---------- */
  var AU = { sid: null, open: null, cur: null };
  function audioUrl(c, i) { return "https://howza.net/Sounds/" + c[3].split("/").map(encodeURIComponent).join("/") + "/" + String(i).padStart(3, "0") + ".mp3"; }
  function catUrl(p) { return "https://howza.net/archives/category/" + p.split("/").map(encodeURIComponent).join("/"); }
  function subName(id) { var s = sub(id); return s ? s.name : id; }
  function tabsBooksAudio(active) { return '<div class="seg" style="margin-bottom:12px"><a class="segl" href="#/books" aria-selected="' + (active === "books") + '">الكتب</a><a class="segl" href="#/audio" aria-selected="' + (active === "audio") + '">الصوتيات</a></div>'; }
  function playLesson(ci, i) {
    var c = D.audio.courses[ci], au = document.getElementById("au"); if (!au) return;
    AU.cur = [ci, i]; au.src = audioUrl(c, i); au.playbackRate = parseFloat(ls("hz:rate") || "1"); au.play().catch(function () {});
    document.getElementById("aut").textContent = c[2] + " — الملف " + i + " من " + c[4];
    [].forEach.call(document.querySelectorAll(".fb"), function (b) { b.classList.toggle("on", b.getAttribute("data-c") == ci && b.getAttribute("data-i") == i); });
  }
  function pageAudio(sid) {
    AU.sid = sid || null; var A = D.audio, list = A.courses.map(function (c, i) { return [c, i]; }).filter(function (x) { return !AU.sid || x[0][0] === AU.sid; });
    var h = '<div class="hero"><h1>الصوتيات</h1><p>دروس صوتية لأساتذة الحوزة العلمية من «' + esc(A.credit) + '». تُبثّ من موقعهم وتحتاج إنترنتًا.</p></div>' + tabsBooksAudio("audio");
    h += '<div class="card aucard"><div id="aut" class="muted">اختر درسًا للتشغيل</div><audio id="au" controls preload="none" style="width:100%;margin-top:8px"></audio><div class="row" style="margin-top:8px"><button class="btn" id="aprev">→ السابق</button><button class="btn" id="anext">التالي ←</button><label class="row small" style="gap:6px">السرعة <select id="arate"><option>0.75</option><option>1</option><option>1.25</option><option>1.5</option><option>2</option></select></label></div></div>';
    h += '<div class="chips" style="margin-top:12px"><button class="cp" data-s="" aria-pressed="' + (!AU.sid) + '">الكل</button>' + [].concat(["nahw", "sarf", "mantiq", "balagha", "aqaid", "fiqh0", "fiqh", "usul", "falsafa"]).filter(function (s) { return A.courses.some(function (c) { return c[0] === s; }); }).map(function (s) { return '<button class="cp" data-s="' + s + '" aria-pressed="' + (AU.sid === s) + '">' + esc(subName(s)) + "</button>"; }).join("") + "</div>";
    h += list.map(function (x) {
      var c = x[0], ci = x[1], isOpen = AU.open === ci, nums = "";
      if (isOpen) { for (var i = 1; i <= c[4]; i++) nums += '<button class="fb" data-c="' + ci + '" data-i="' + i + '">' + i + "</button>"; }
      return '<div class="card cc"><div class="row" style="justify-content:space-between"><h3>' + esc(c[2]) + '</h3><span class="chip">' + c[4] + ' ملفًا</span></div><p class="muted small" style="margin:4px 0 8px">' + esc(subName(c[0])) + '</p><div class="row"><button class="btn primary" data-open="' + ci + '">' + (isOpen ? "إخفاء الملفات" : "🎧 اختر الملف") + '</button><a class="btn" target="_blank" rel="noopener" href="https://howza.net/archives/' + c[1] + '">صفحة الدورة</a></div>' + (isOpen ? '<div class="files">' + nums + "</div>" : "") + "</div>";
    }).join("");
    h += '<div class="sec"><h2>كل كتب الموقع</h2><small>' + A.cats.length + ' كتابًا</small></div><div class="card"><div class="list">' + A.cats.map(function (k) { return '<div class="item"><div class="grow"><b>' + esc(k[0]) + '</b><div class="muted small">' + k[1] + ' دورة</div></div><a class="btn" target="_blank" rel="noopener" href="' + catUrl(k[2]) + '">افتح</a></div>'; }).join("") + "</div></div>";
    h += '<div class="note">الأصوات لأصحابها وللموقع، والتطبيق يفتحها منه مباشرة ولا يعدّلها. إن توقف ملف فتخطّاه التطبيق إلى التالي.</div>';
    shell(h, "#/books");
    var au = document.getElementById("au"), rate = document.getElementById("arate"); rate.value = ls("hz:rate") || "1";
    rate.onchange = function () { ls("hz:rate", rate.value); au.playbackRate = parseFloat(rate.value); };
    function step(d) { if (!AU.cur) return; var c = D.audio.courses[AU.cur[0]], n = AU.cur[1] + d; if (n >= 1 && n <= c[4]) playLesson(AU.cur[0], n); }
    document.getElementById("aprev").onclick = function () { step(-1); }; document.getElementById("anext").onclick = function () { step(1); };
    au.onended = function () { step(1); }; au.onerror = function () { if (AU.cur) { toast("تعذّر هذا الملف، ننتقل إلى التالي."); step(1); } };
    [].forEach.call(document.querySelectorAll("[data-open]"), function (b) { b.onclick = function () { var v = parseInt(b.getAttribute("data-open"), 10); AU.open = AU.open === v ? null : v; pageAudio(AU.sid); }; });
    [].forEach.call(document.querySelectorAll(".fb"), function (b) { b.onclick = function () { playLesson(parseInt(b.getAttribute("data-c"), 10), parseInt(b.getAttribute("data-i"), 10)); }; });
    [].forEach.call(document.querySelectorAll(".cp[data-s]"), function (b) { b.onclick = function () { AU.open = null; pageAudio(b.getAttribute("data-s") || null); }; });
  }

  /* ---------- editable timetable ---------- */
  var DEFPLAN = { start: "08:00", end: "11:00", gap: 5, days: [6, 0, 1, 2, 3], subs: ["nahw", "sarf", "mantiq", "balagha", "aqaid"] };
  function getPlan() { var p = null; try { p = JSON.parse(ls("hz:plan") || "null"); } catch (e) {} if (!p || !p.start || !p.end) return JSON.parse(JSON.stringify(DEFPLAN)); p.gap = isFinite(p.gap) ? p.gap : 5; p.days = p.days || DEFPLAN.days; p.subs = (p.subs && p.subs.length) ? p.subs : DEFPLAN.subs; return p; }
  function mins(t) { var m = /^(\d{1,2}):(\d\d)$/.exec(t); return m ? (+m[1]) * 60 + (+m[2]) : 0; }
  function fmtT(m) { var h = Math.floor(m / 60) % 24, mm = m % 60; return h + ":" + (mm < 10 ? "0" : "") + mm; }
  function slotsFor(p) {
    var a = mins(p.start), b = mins(p.end), n = p.subs.length; if (b <= a || !n) return [];
    var each = Math.floor(((b - a) - p.gap * (n - 1)) / n); if (each < 5) return [];
    var t = a; return p.subs.map(function (sid) { var s = fmtT(t) + " – " + fmtT(t + each); t += each + p.gap; return [s, sid]; });
  }
  var DAYN = [[6, "السبت"], [0, "الأحد"], [1, "الاثنين"], [2, "الثلاثاء"], [3, "الأربعاء"], [4, "الخميس"], [5, "الجمعة"]];
  var PLANSUBS = ["nahw", "sarf", "mantiq", "balagha", "aqaid", "fiqh0", "fiqh", "usul", "falsafa", "hadith"];
  function nextLesson(s, done) {
    for (var i = 0; i < s.courses.length; i++) { var c = s.courses[i]; for (var j = 0; j < c.lessons.length; j++) { if (!done[key(s.id, c.id, c.lessons[j].id)]) return { c: c, l: c.lessons[j] }; } }
    return null;
  }
  function pagePlan() {
    var p = getPlan(), done = getDone(), today = new Date().getDay(), off = p.days.indexOf(today) < 0, slots = slotsFor(p);
    var h = '<div class="hero"><h1>الجدول اليومي</h1><p>من ' + esc(fmtT(mins(p.start))) + ' إلى ' + esc(fmtT(mins(p.end))) + '، وتقدر تعدّله ليلائم وقتك.</p></div>';
    h += '<div class="days">' + DAYN.map(function (d) { return '<span class="day' + (d[0] === today ? " now" : "") + (p.days.indexOf(d[0]) < 0 ? " off" : "") + '">' + d[1] + "</span>"; }).join("") + "</div>";
    if (off) h += '<div class="card"><h3>اليوم خارج جدولك</h3><p style="margin:0">استرح، أو تصفّح الدروس من قسم الدروس.</p></div>';
    else if (!slots.length) h += '<div class="card"><h3>الوقت لا يكفي</h3><p style="margin:0">قلّل عدد المواد أو وسّع الوقت في «تعديل الأوقات» أدناه.</p></div>';
    else h += '<div class="card"><h3>درس اليوم</h3><div class="list">' + slots.map(function (sl) {
      var s = sub(sl[1]); if (!s) return "";
      var n = nextLesson(s, done);
      return '<div class="slot"><span class="t">' + sl[0] + '</span><div class="grow"><b>' + esc(s.name) + "</b>" + (n ? '<div class="muted" style="font-size:15px">' + esc(n.c.name) + " · " + esc(n.l.title) + "</div>" : '<div class="muted">افتح المادة لتصفّح دوراتها</div>') + "</div>" +
        (n ? '<a class="btn primary" href="#/l/' + s.id + "|" + n.c.id + "|" + n.l.id + '">ابدأ</a>' : '<a class="btn" href="#/s/' + s.id + '">افتح</a>') + "</div>";
    }).join("") + "</div></div>";
    h += '<div class="card" style="margin-top:12px"><h3>تعديل الأوقات</h3><div class="grid g2f"><label class="field">البداية<input id="pst" type="time" value="' + esc(p.start) + '"></label><label class="field">النهاية<input id="pen" type="time" value="' + esc(p.end) + '"></label><label class="field">الاستراحة بين المواد (دقائق)<input id="pgp" type="number" min="0" max="30" value="' + p.gap + '"></label></div>' +
      '<p class="muted small" style="margin:12px 0 6px">أيام الدراسة</p><div class="chips wrap2">' + DAYN.map(function (d) { return '<button class="cp" data-day="' + d[0] + '" aria-pressed="' + (p.days.indexOf(d[0]) >= 0) + '">' + d[1] + "</button>"; }).join("") + "</div>" +
      '<p class="muted small" style="margin:12px 0 6px">المواد (بالترتيب الذي تختاره)</p><div class="chips wrap2">' + PLANSUBS.filter(sub).map(function (sid) { var k = p.subs.indexOf(sid); return '<button class="cp" data-psub="' + sid + '" aria-pressed="' + (k >= 0) + '">' + (k >= 0 ? (k + 1) + ". " : "") + esc(sub(sid).name) + "</button>"; }).join("") + "</div>" +
      '<div class="row" style="margin-top:14px"><button class="btn primary" id="psave">حفظ</button><button class="btn" id="preset">إعادة الضبط</button></div><p class="muted small" style="margin:8px 0 0">يُضبط تذكير الإشعار على وقت البداية وعلى الأيام التي تختارها.</p></div>';
    h += '<div class="note">الدرس التالي لكل مادة هو أول درس لم تُتمّه. إن غبتَ لا يتقدم المؤشر، فتبدأ بالدرس الفائت.</div>';
    shell(h, "#/plan");
    var draft = JSON.parse(JSON.stringify(p));
    function readInputs() { draft.start = document.getElementById("pst").value || draft.start; draft.end = document.getElementById("pen").value || draft.end; draft.gap = Math.max(0, Math.min(30, parseInt(document.getElementById("pgp").value, 10) || 0)); }
    [].forEach.call(document.querySelectorAll("[data-day]"), function (b) { b.onclick = function () { readInputs(); var d = parseInt(b.getAttribute("data-day"), 10), k = draft.days.indexOf(d); if (k >= 0) draft.days.splice(k, 1); else draft.days.push(d); ls("hz:plan", JSON.stringify(draft)); pagePlan(); }; });
    [].forEach.call(document.querySelectorAll("[data-psub]"), function (b) { b.onclick = function () { readInputs(); var s = b.getAttribute("data-psub"), k = draft.subs.indexOf(s); if (k >= 0) { if (draft.subs.length > 1) draft.subs.splice(k, 1); } else draft.subs.push(s); ls("hz:plan", JSON.stringify(draft)); pagePlan(); }; });
    document.getElementById("psave").onclick = function () { readInputs(); if (mins(draft.end) <= mins(draft.start)) { toast("وقت النهاية يجب أن يكون بعد البداية."); return; } ls("hz:plan", JSON.stringify(draft)); schedule(); toast("حُفظ جدولك."); pagePlan(); };
    document.getElementById("preset").onclick = function () { ls("hz:plan", null); schedule(); toast("أُعيد الجدول الافتراضي."); pagePlan(); };
  }

  /* ---------- internal discussion (retrieval from the attached books only, no AI, no network) ---------- */
  var CH = { sid: null, mode: window.HZ_AI ? "ai" : "talk", idx: {}, msgs: [], current: null, loading: false };
  var STOP = {};
  "من في على الى عن ما هو هي هذا هذه ذلك التي الذي ان كان لا لم لن قد كل اي او ثم بين مع هل كيف لماذا ماذا متي اين اذا حتي بعد قبل عند منه فيه عليه له لها لهم وهو وهي وما ولا وان انه انها كما بل لكن ايضا غير ذلك".split(" ").forEach(function (w) { STOP[w] = 1; });
  function normAr(s) { return String(s).replace(/[ً-ٰٟـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^ء-ي0-9]+/g, " ").trim(); }
  function stem(w) {
    w = w.replace(/^(وال|بال|كال|فال|لل|ال)/, ""); if (w.length > 4) w = w.replace(/^(و|ف)/, "");
    if (w.length > 4) w = w.replace(/(ها|هم|ات|ون|ين|ان)$/, ""); if (w.length > 3) w = w.replace(/(ه|ي)$/, "");
    return w;
  }
  function toks(s) { return normAr(s).split(" ").filter(function (w) { return w.length > 1 && !STOP[w]; }).map(stem).filter(function (w) { return w.length > 1; }); }

  function buildIndex(data) {
    var inv = {}, len = [], tot = 0;
    data.chunks.forEach(function (c, i) {
      var t = toks(c[2]), tf = {}; t.forEach(function (w) { tf[w] = (tf[w] || 0) + 1; });
      len[i] = t.length; tot += t.length;
      Object.keys(tf).forEach(function (w) { (inv[w] = inv[w] || []).push([i, tf[w]]); });
    });
    return { data: data, inv: inv, len: len, avg: tot / Math.max(1, data.chunks.length), N: data.chunks.length };
  }
  function idf(ix, w) { var n = (ix.inv[w] || []).length; return Math.log(1 + (ix.N - n + 0.5) / (n + 0.5)); }
  function search(ix, q, k) {
    var qt = toks(q), sc = {}; if (!qt.length) return [];
    var seenT = {}; qt.forEach(function (w) {
      if (seenT[w]) return; seenT[w] = 1; var post = ix.inv[w]; if (!post) return; var id = idf(ix, w);
      post.forEach(function (p) { var i = p[0], tf = p[1], d = 1.2 * (0.25 + 0.75 * ix.len[i] / ix.avg); sc[i] = (sc[i] || 0) + id * (tf * 2.2) / (tf + d); });
    });
    var arr = Object.keys(sc).map(function (i) { return [+i, sc[i]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var out = [], perBook = {};
    for (var j = 0; j < arr.length && out.length < k; j++) { var c = ix.data.chunks[arr[j][0]], b = c[0]; if ((perBook[b] || 0) >= 2) continue; perBook[b] = (perBook[b] || 0) + 1; out.push({ i: arr[j][0], score: arr[j][1] }); }
    return out;
  }
  function highlight(text, qt) {
    var set = {}; qt.forEach(function (w) { set[w] = 1; });
    return esc(text).replace(/[ء-يً-ٰٟـ]+/g, function (word) { var st = stem(normAr(word)); return set[st] ? "<mark>" + word + "</mark>" : word; });
  }
  function loadCorpus(sid) {
    if (CH.idx[sid]) return Promise.resolve(CH.idx[sid]);
    return fetch("corpus/" + sid + ".json").then(function (r) { return r.json(); }).then(function (d) { CH.idx[sid] = buildIndex(d); return CH.idx[sid]; });
  }
  var CSUBJ = [["nahw", "النحو"], ["sarf", "الصرف"], ["mantiq", "المنطق"], ["balagha", "البلاغة"], ["aqaid", "العقائد"], ["fiqh0", "الفقه"], ["fiqh", "الفقه الاستدلالي"], ["usul", "الأصول"], ["falsafa", "الفلسفة"], ["hadith", "الحديث"]];

  function passageHtml(ix, p, qt) {
    var c = ix.data.chunks[p.i], b = ix.data.books[c[0]];
    return '<div class="quote"><div class="qt">' + highlight(c[2], qt) + '</div><div class="qsrc">' + esc(b.title) + " · ص " + c[1] + " (تقريبية)</div></div>";
  }
  function addMsg(who, html) { CH.msgs.push({ who: who, html: html }); }
  function renderChat() {
    var box = document.getElementById("chatbox"); if (!box) return;
    box.innerHTML = CH.msgs.map(function (m) { return '<div class="msg ' + m.who + '">' + m.html + "</div>"; }).join("");
    box.scrollTop = box.scrollHeight;
  }
  function clean(ix, text) { var t = toks(text); if (t.length < 12) return 0; var ok = t.filter(function (w) { return (ix.inv[w] || []).length >= 4; }).length; return ok / t.length; }
  function pickDiscuss(ix) {
    var best = null, bs = -1;
    for (var t = 0; t < 120; t++) { var c = ix.data.chunks[Math.floor(Math.random() * ix.N)]; var n = c[2].length; if (n < 320 || n > 760 || /d{3,}/.test(c[2])) continue; var s = clean(ix, c[2]); if (s > bs) { bs = s; best = c; } if (s >= 0.9) break; }
    return best || ix.data.chunks[Math.floor(Math.random() * ix.N)];
  }
  function keyTerms(ix, text) {
    var seen = {}, arr = []; toks(text).forEach(function (w) { var df = (ix.inv[w] || []).length; if (!seen[w] && w.length > 2 && df >= 4 && df < ix.N * 0.04) { seen[w] = 1; arr.push([w, idf(ix, w)]); } });
    return arr.sort(function (a, b) { return b[1] - a[1]; }).slice(0, 8).map(function (x) { return x[0]; });
  }
  function startDiscuss() {
    var ix = CH.idx[CH.sid]; if (!ix) return; var c = pickDiscuss(ix), b = ix.data.books[c[0]];
    CH.current = { text: c[2], terms: keyTerms(ix, c[2]) };
    addMsg("bot", "لنتباحث في هذا النص من «" + esc(b.title) + "». اقرأه ثم اكتب بأسلوبك: ما الفكرة التي يقررها؟ وما الألفاظ المهمة فيه؟<div class=\"quote\"><div class=\"qt\">" + esc(c[2]) + "</div><div class=\"qsrc\">" + esc(b.title) + " · ص " + c[1] + " (تقريبية)</div></div>");
  }
  function evalAnswer(text) {
    var cur = CH.current, mine = {}; toks(text).forEach(function (w) { mine[w] = 1; });
    var hit = cur.terms.filter(function (w) { return mine[w]; }), miss = cur.terms.filter(function (w) { return !mine[w]; });
    var pct = Math.round(hit.length * 100 / cur.terms.length), verdict = pct >= 70 ? "أحسنت، غطّيتَ أغلب مفاتيح النص." : pct >= 40 ? "جيد، لكن بقيت نقاط مهمة." : "راجع النص ثم أعد الكتابة، فقد فاتتك مفاتيح كثيرة.";
    var html = "<b>" + verdict + "</b><br>تقدير تقريبي بالكلمات المفتاحية: " + hit.length + " من " + cur.terms.length + " (" + pct + "%).";
    if (hit.length) html += '<div class="muted small">وردت عندك: ' + esc(hit.join("، ")) + "</div>";
    if (miss.length) html += '<div class="muted small">لم ترد: ' + esc(miss.join("، ")) + "</div>";
    html += '<div class="row" style="margin-top:8px"><button class="btn primary" id="nextd">نص آخر</button><button class="btn" id="toask">إلى وضع السؤال</button></div><div class="muted small" style="margin-top:6px">هذا مقياس آلي بسيط للكلمات، وليس تقييمًا علميًا. اعرض إجابتك على أستاذك.</div>';
    return html;
  }
  function answerAsk(q) {
    var g = normAr(q);
    if (/^(السلام عليكم|سلام|مرحبا|اهلا|هلو|صباح|مساء)/.test(g)) { addMsg("bot", "وعليكم السلام ورحمة الله. أهلاً بك يا طالب العلم. اكتب المسألة أو المصطلح الذي تريد أن نبحثه في كتب هذه المادة، مثل: «تعريف الفاعل»."); return; }
    if (/^(شكرا|احسنت|جزاك|رحم الله)/.test(g)) { addMsg("bot", "وإياك. وفقك الله. هل من مسألة أخرى؟"); return; }
    if (/(من انت|شنو انت|ما انت|شتسوي|ماذا تفعل)/.test(g)) { addMsg("bot", "أنا مساعد المباحثة في حوزتي: أبحث في كتب المادة وأنقل لك مقاطع منها، أو أعرض عليك نصاً لتشرحه. لا أفتي، ولا أؤلف كلاماً من عندي."); return; }
    var ix = CH.idx[CH.sid], qt = toks(q), res = search(ix, q, 3);
    if (!res.length || res[0].score < 1.2) { addMsg("bot", "لم أجد في الكتب المرفقة لهذه المادة ما يجيب عن سؤالك. جرّب كلمات أخرى أو مادة أخرى."); return; }
    addMsg("bot", "وجدتُ هذه المقاطع في الكتب المرفقة (نقلٌ حرفي من نص مستخرج آليًا، فقد تظهر فيه أخطاء):" + res.map(function (p) { return passageHtml(ix, p, qt); }).join(""));
  }
  /* ---------- peer discussion session (as seminary students do): report, probe, objection, swap roles ---------- */
  var PS = { s: "nahw", i: null, msgs: [], step: null, got: {}, probes: [], cur: null };
  var PSUB = [["nahw", "النحو"], ["sarf", "الصرف"], ["mantiq", "المنطق"], ["balagha", "البلاغة"], ["aqaid", "العقائد"]];
  function hasKey(mine, k) { var t = toks(k); if (!t.length) return (" " + mine.raw + " ").indexOf(" " + normAr(k) + " ") >= 0; return t.every(function (w) { return mine.set[w]; }); }
  function words(v) { var set = {}; toks(v).forEach(function (w) { set[w] = 1; }); return { set: set, raw: normAr(v) }; }
  function anyKey(mine, list) { return list.some(function (k) { return hasKey(mine, k); }); }
  function notes() { try { return JSON.parse(ls("hz:ishkal") || "[]"); } catch (e) { return []; } }
  function say(who, html) { PS.msgs.push({ who: who, html: html }); }
  function startSession(i) {
    var m = window.HZ_MB[i]; PS.i = i; PS.msgs = []; PS.step = "taqrir"; PS.got = {}; PS.probes = []; PS.cur = null; PS.saved = 0;
    say("bot", "السلام عليكم أخي. مباحثتنا اليوم في «" + esc(m.t) + "». أنت تقرّر أولاً وأنا أستمع:<br><b>" + esc(m.q) + "</b>");
  }
  function raiseIshkal(m) { PS.step = "ishkal"; say("bot", "طيّب، خلّني أُشكل عليك:<br><b>" + esc(m.ishkal) + "</b><br>ما جوابك؟"); }
  function nextProbe(m) {
    while (PS.probes.length) { var k = PS.probes.shift(); if (!PS.got[k]) { PS.cur = k; PS.step = "probe"; say("bot", esc(m.points[k][2])); return; } }
    raiseIshkal(m);
  }
  function peerReply(v) {
    var m = window.HZ_MB[PS.i], mine = words(v);
    say("me", esc(v));
    if (PS.step === "taqrir") {
      var got = [];
      m.points.forEach(function (p, k) { if (anyKey(mine, p[1])) { PS.got[k] = 1; got.push(p[0]); } });
      PS.probes = m.points.map(function (p, k) { return k; }).filter(function (k) { return !PS.got[k]; }).slice(0, 2);
      say("bot", got.length ? "أحسنت، ذكرتَ: " + esc(got.join("، ")) + "." + (PS.probes.length ? " لكن عندي استيضاح." : " تقريرك وافٍ.") : "ما التقطتُ من تقريرك النقاط الأساسية، دعني أسألك.");
      nextProbe(m);
    } else if (PS.step === "probe") {
      var p = m.points[PS.cur];
      if (anyKey(mine, p[1])) { PS.got[PS.cur] = 1; say("bot", "نعم، هذا هو: " + esc(p[0]) + "."); }
      else say("bot", "الذي في المقرّر هنا: <b>" + esc(p[0]) + "</b>. ارجع إليه في كتابك بعد المباحثة.");
      nextProbe(m);
    } else if (PS.step === "ishkal") {
      var near = anyKey(mine, m.keys);
      say("bot", (near ? "جوابك يلامس المطلوب. " : "ربما، لكن اسمع ما يقال في الجواب. ") + "<br>" + esc(m.jawab) + "<br><br>الآن انقلبت الأدوار: <b>اسألني أنت أو أَشكِل عليّ</b> في المسألة، واكتب «خلاص» حين نختم.");
      PS.step = "swap";
    } else if (PS.step === "swap") {
      if (/^(خلاص|انتهي|ختام|كفي|تم)/.test(normAr(v))) return finishSession();
      var ans = null; m.qa.forEach(function (x) { if (!ans && anyKey(mine, x[0])) ans = x[1]; });
      if (ans) say("bot", esc(ans) + "<br>هل بقي عندك شيء؟ أو اكتب «خلاص».");
      else {
        var n = notes(); n.unshift({ t: m.t, q: v }); ls("hz:ishkal", JSON.stringify(n.slice(0, 50))); PS.saved++;
        say("bot", "سؤال يستحق الوقوف، وما عندي له جواب حاضر. سجّلتُه في «إشكالاتي للأستاذ» لتعرضه عليه. هل بقي شيء؟");
      }
    }
  }
  function finishSession() {
    var m = window.HZ_MB[PS.i], g = Object.keys(PS.got).length;
    PS.step = "done";
    say("bot", "تقبّل الله منك. حصيلة الجلسة: استحضرتَ <b>" + g + " من " + m.points.length + "</b> من نقاط المسألة" + (PS.saved ? "، وسجّلنا " + PS.saved + " إشكالاً للأستاذ" : "") + ". " + (g === m.points.length ? "أحسنت كثيرًا." : "أعد قراءة المسألة ثم نتباحث فيها ثانية.") + "<br><button class=\"btn primary\" id=\"psnext\" style=\"margin-top:8px\">مسألة أخرى</button>");
  }
  function drawSession() {
    var box = document.getElementById("chatbox"); if (!box) return;
    box.innerHTML = PS.msgs.map(function (x) { return '<div class="msg ' + x.who + '">' + x.html + "</div>"; }).join("");
    box.scrollTop = box.scrollHeight;
    var nx = document.getElementById("psnext");
    if (nx) nx.onclick = function () { var l = []; window.HZ_MB.forEach(function (m, i) { if (m.s === PS.s) l.push(i); }); startSession(l[(l.indexOf(PS.i) + 1) % l.length]); pagePeer(); };
  }
  function chatTabs() { return '<div class="seg" style="margin-bottom:10px">' + (window.HZ_AI ? '<button data-m="ai" aria-selected="' + (CH.mode === "ai") + '">حاور زميلك</button>' : "") + '' + (window.HZ_AI ? "" : '<button data-m="talk" aria-selected="' + (CH.mode === "talk") + '">حاور زميلك</button>') + '<button data-m="peer" aria-selected="' + (CH.mode === "peer") + '">مباحثة زميلين</button><button data-m="discuss" aria-selected="' + (CH.mode === "discuss") + '">باحثني في نص</button></div>'; }
  function bindTabs() { [].forEach.call(document.querySelectorAll(".seg [data-m]"), function (b) { b.onclick = function () { CH.mode = b.getAttribute("data-m"); CH.msgs = []; CH.current = null; pageChat(); }; }); }
  function pagePeer() {
    var list = []; window.HZ_MB.forEach(function (m, i) { if (m.s === PS.s) list.push(i); });
    if (PS.i === null || window.HZ_MB[PS.i].s !== PS.s) startSession(list[0]);
    var n = notes();
    var h = '<div class="hero"><h1>المباحثة</h1><p>كما يتباحث طلبة العلم: تقرّر المسألة، يستوضح زميلك ويُشكل، ثم تنقلب الأدوار.</p></div>' + chatTabs();
    h += '<div class="chips">' + PSUB.map(function (s) { return '<button class="cp" data-ps="' + s[0] + '" aria-pressed="' + (s[0] === PS.s) + '">' + s[1] + "</button>"; }).join("") + "</div>";
    h += '<div class="chips">' + list.map(function (i) { return '<button class="cp" data-pt="' + i + '" aria-pressed="' + (i === PS.i) + '">' + esc(window.HZ_MB[i].t) + "</button>"; }).join("") + "</div>";
    h += '<div id="chatbox" class="chatbox" aria-live="polite"></div><form class="chatform" id="chatform"><textarea id="chatin" rows="2" placeholder="اكتب جوابك أو إشكالك…"></textarea><button class="btn primary" type="submit">إرسال</button></form>';
    if (n.length) h += '<div class="card" style="margin-top:12px"><div class="row" style="justify-content:space-between"><h3>إشكالاتي للأستاذ (' + n.length + ')</h3><button class="btn" id="clr">امسحها</button></div><div class="list">' + n.map(function (x) { return '<div class="item"><div class="grow"><b>' + esc(x.q) + '</b><div class="muted small">' + esc(x.t) + "</div></div></div>"; }).join("") + "</div></div>";
    h += '<div class="note">زميل المباحثة يسير على مسائل مُعدّة مسبقًا ويلتقط الكلمات المفتاحية في جوابك، فليس محاورًا حرًّا ولا يحكم على صحة استدلالك. المسائل تحتاج مراجعة أستاذ.</div>';
    shell(h, "#/chat"); bindTabs(); drawSession();
    [].forEach.call(document.querySelectorAll("[data-ps]"), function (b) { b.onclick = function () { PS.s = b.getAttribute("data-ps"); PS.i = null; pagePeer(); }; });
    [].forEach.call(document.querySelectorAll("[data-pt]"), function (b) { b.onclick = function () { startSession(parseInt(b.getAttribute("data-pt"), 10)); pagePeer(); }; });
    var clr = document.getElementById("clr"); if (clr) clr.onclick = function () { if (confirm("تُمسح كل الإشكالات المسجّلة. متأكد؟")) { ls("hz:ishkal", null); pagePeer(); } };
    document.getElementById("chatform").onsubmit = function (e) {
      e.preventDefault(); var inp = document.getElementById("chatin"), v = inp.value.trim(); if (!v || PS.step === "done") return; inp.value = "";
      var had = notes().length; peerReply(v); if (notes().length !== had) pagePeer(); else drawSession();
    };
  }

  /* ---------- free discussion (AI through our own relay; shown only when configured) ---------- */
  var AI = { s: "", hist: [], msgs: [], busy: false };
  var AIERR = { quota: "انتهت حصة اليوم المجانية للمحاورة. حاول غدًا، أو استعمل «مباحثة زميلين».", busy: "طلبات كثيرة متتابعة. انتظر دقيقة ثم أعد.", upstream: "تعذّر الوصول إلى خدمة المحاورة. حاول بعد قليل.", empty: "لم يصل جواب. أعد صياغة سؤالك.", net: "لا يوجد اتصال بالإنترنت." };
  function rich(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>"); }
  function drawAI() {
    var box = document.getElementById("chatbox"); if (!box) return;
    box.innerHTML = AI.msgs.map(function (m) { return '<div class="msg ' + m.who + '">' + m.html + "</div>"; }).join("") + (AI.busy ? '<div class="msg bot muted">يتأمّل في المسألة…</div>' : "");
    box.scrollTop = box.scrollHeight;
  }
  async function askAI(v) {
    AI.msgs.push({ who: "me", html: esc(v) }); AI.hist.push({ role: "user", text: v }); AI.busy = true; drawAI();
    var passages = [];
    if (AI.s) { try { var ix = await loadCorpus(AI.s); passages = search(ix, v, 4).map(function (p) { var c = ix.data.chunks[p.i]; return { book: ix.data.books[c[0]].title, text: c[2] }; }); } catch (e) {} }
    var name = (CSUBJ.filter(function (x) { return x[0] === AI.s; })[0] || [0, ""])[1], code = "net";
    try {
      var r = await fetch(window.HZ_AI, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: AI.hist.slice(-12), passages: passages, subject: name }) });
      var j = await r.json().catch(function () { return {}; });
      if (r.ok && j.text) { AI.hist.push({ role: "model", text: j.text }); AI.msgs.push({ who: "bot", html: rich(j.text) }); code = ""; }
      else code = AIERR[j.error] ? j.error : "upstream";
    } catch (e) { code = "net"; }
    if (code) { AI.hist.pop(); AI.msgs.push({ who: "bot", html: AIERR[code] }); }
    AI.busy = false; drawAI();
  }
  function pageAI() {
    if (!AI.msgs.length) AI.msgs.push({ who: "bot", html: "السلام عليكم أخي. اطرح أي مسألة تريد أن نتباحث فيها، أو قرّر لي ما فهمته من درسك وأناقشك فيه." });
    var h = '<div class="hero"><h1>المباحثة</h1><p>حاور زميلك في أي مسألة من دروسك.</p></div>' + chatTabs();
    h += '<div class="chips"><button class="cp" data-ai="" aria-pressed="' + (!AI.s) + '">عام</button>' + CSUBJ.map(function (s) { return '<button class="cp" data-ai="' + s[0] + '" aria-pressed="' + (s[0] === AI.s) + '">' + s[1] + "</button>"; }).join("") + "</div>";
    h += '<div id="chatbox" class="chatbox" aria-live="polite"></div><form class="chatform" id="chatform"><textarea id="chatin" rows="2" maxlength="2000" placeholder="اكتب سؤالك أو تقريرك…"></textarea><button class="btn primary" type="submit">إرسال</button></form>';
    h += '<div class="row" style="margin-top:8px"><button class="btn" id="aiclr">مباحثة جديدة</button></div>';
    h += '<div class="note">المحاور برنامج ذكاء اصطناعي وليس عالمًا ولا مرجعًا، وقد يخطئ في القول والنسبة. لا يفتي. تحقق من المصدر وراجع أستاذك. ما تكتبه يُرسل إلى خدمة Google لتوليد الجواب، فلا تكتب معلومات شخصية.</div>';
    shell(h, "#/chat"); bindTabs(); drawAI();
    [].forEach.call(document.querySelectorAll("[data-ai]"), function (b) { b.onclick = function () { AI.s = b.getAttribute("data-ai"); pageAI(); }; });
    document.getElementById("aiclr").onclick = function () { AI.hist = []; AI.msgs = []; pageAI(); };
    document.getElementById("chatform").onsubmit = function (e) { e.preventDefault(); var inp = document.getElementById("chatin"), v = inp.value.trim(); if (!v || AI.busy) return; inp.value = ""; askAI(v); };
  }

  /* ---------- in-app companion: converses using the attached books and prepared discussion topics (no AI, works offline) ---------- */
  var TK = { s: "", last: null, msgs: [], busy: false };
  var ROUTE = {
    nahw: "فاعل مفعول مبتدا خبر اعراب مبني معرب مرفوع منصوب مجرور مجزوم حال تمييز نعت عطف بدل مضاف نحو كلام اسم فعل حرف ضمير نواسخ كان ان اشتغال تنازع استثناء منادي",
    sarf: "صرف تصريف وزن ميزان مجرد مزيد معتل صحيح ادغام اعلال ابدال مصدر مشتق تصغير نسب",
    mantiq: "منطق تصور تصديق دلاله كلي جزئي جنس فصل نوع قضيه قياس استقراء تمثيل برهان جدل مغالطه تناقض عكس موضوع محمول",
    balagha: "بلاغه فصاحه تشبيه استعاره كنايه مجاز بيان بديع معاني خبر انشاء قصر وصل فصل ايجاز اطناب جناس طباق",
    aqaid: "توحيد عدل نبوه امامه معاد عصمه صفات واجب الوجود عقيده اعتقاد شفاعه بداء تقيه رجعه جبر تفويض",
    fiqh0: "طهاره وضوء غسل تيمم صلاه صوم خمس زكاه حج نجاسه",
    fiqh: "بيع خيار مكاسب عقد ايجاب قبول معاطاه ولايه رهن اجاره نكاح طلاق",
    usul: "اصول حجيه استصحاب براءه احتياط تخيير ظهور امر نهي مفهوم منطوق عام خاص مطلق مقيد اجماع سيره قطع ظن اماره تعارض",
    falsafa: "وجود ماهيه عله معلول جوهر عرض امكان ضروره حركه قوه حكمه",
    hadith: "حديث روايه راوي سند متن صحيح حسن موثق ضعيف دراية رجال متواتر اجازه"
  };
  function guessSubject(q) {
    var t = words(q).set, best = "", n = 0;
    Object.keys(ROUTE).forEach(function (s) { var hit = 0; toks(ROUTE[s]).forEach(function (w) { if (t[w]) hit++; }); if (hit > n) { n = hit; best = s; } });
    return best;
  }
  function subjName(s) { return (CSUBJ.filter(function (x) { return x[0] === s; })[0] || [0, ""])[1]; }
  function intent(q) {
    var n = normAr(q);
    if (/^(وضح|زد|اكثر|فصل|اشرح اكثر|كمل|اكمل|ثم ماذا)/.test(n)) return "more";
    if (/(مثال|مثل لي|مثلا)/.test(n) && n.split(" ").length < 6) return "example";
    if (/(الفرق|فرق بين|يختلف)/.test(n)) return "diff";
    if (/(دليل|لماذا|ليش|علي اي اساس|ما وجه)/.test(n)) return "why";
    if (/(ما هو|ما هي|ماهو|ماهي|عرف|تعريف|ما معني|شنو|معني)/.test(n)) return "define";
    if (/(\?|؟)$/.test(q.trim()) || /^(هل|كيف|ما |من |متي|اين|كم )/.test(n)) return "ask";
    return "say";
  }
  var MARK = { define: /(هو |هي |عباره عن|تعريف|يطلق|اصطلاح|معناه|المراد)/, diff: /(الفرق|بخلاف|اما |فانه|يفترق|دون )/, why: /(لان|الدليل|يدل|وجه|بدليل|اذ |فلو |لكونه)/, example: /(مثل|نحو|كقول|كما في|مثاله)/, ask: /./, more: /./ };
  function sentences(text) { return text.split(/(?<=[.؟!؛])\s+|(?<=:)\s+(?=«)/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 35; }); }
  function bestSentences(ix, hits, qt, kind) {
    var set = {}; qt.forEach(function (w) { set[w] = 1; });
    var all = [];
    hits.forEach(function (h, rank) {
      var c = ix.data.chunks[h.i], list = sentences(c[2]);
      list.forEach(function (sn, k) {
        if (/[A-Za-z]/.test(sn) || /\.{4,}|…{2,}/.test(sn) || (sn.match(/المبحث|التنبيه|الباب|الدرس|الفصل الأول|أسئلة/g) || []).length >= 2 || (sn.match(/[0-9٠-٩۰-۹]/g) || []).length > 6) return;
        var tk = toks(sn); if (tk.length < 6) return;
        var good = tk.filter(function (w) { return (ix.inv[w] || []).length >= 4; }).length / tk.length; if (good < 0.85) return;
        var seen = {}, sc = 0; tk.forEach(function (w) { if (set[w] && !seen[w]) { seen[w] = 1; sc += idf(ix, w); } });
        if (!sc) return;
        if (MARK[kind] && MARK[kind].test(normAr(sn) + " ")) sc *= 1.6;
        all.push({ s: sn + (list[k + 1] && sn.length < 160 ? " " + list[k + 1] : ""), sc: sc * good / (1 + rank * 0.15), b: ix.data.books[c[0]].title, p: c[1], i: h.i });
      });
    });
    all.sort(function (a, b) { return b.sc - a.sc; });
    var out = [], used = {};
    for (var j = 0; j < all.length && out.length < 2; j++) { if (!used[all[j].i]) { used[all[j].i] = 1; out.push(all[j]); } }
    return out;
  }
  function findDef(q) {
    var set = words(q).set, found = null;
    var content = toks(q).filter(function (w) { return !/^(تعريف|عرف|معني|شنو|ماهو|مقصود|مراد|اصطلاح|حج|حجي|حجيه)$/.test(w); }).length;
    (window.HZ_DEF || []).forEach(function (d) { var t = toks(d[1]); if (t.length && content <= t.length && t.every(function (w) { return set[w]; }) && (!found || t.length > found.n)) found = { d: d, n: t.length }; });
    return found && (!TK.s || TK.s === found.d[0]) ? found.d : null;
  }
  function prepared(q) {
    var mine = words(q), found = null;
    (window.HZ_MB || []).forEach(function (m) {
      var title = toks(m.t), hit = title.filter(function (w) { return mine.set[w]; }).length;
      if (hit && hit >= Math.min(2, title.length) && (!found || hit > found.n)) found = { m: m, n: hit };
    });
    return found && found.m;
  }
  function tkSay(who, html) { TK.msgs.push({ who: who, html: html }); }
  function drawTalk() {
    var box = document.getElementById("chatbox"); if (!box) return;
    box.innerHTML = TK.msgs.map(function (m) { return '<div class="msg ' + m.who + '">' + m.html + "</div>"; }).join("") + (TK.busy ? '<div class="msg bot muted">أراجع الكتب…</div>' : "");
    box.scrollTop = box.scrollHeight;
  }
  function srcLine(x) { return '<details class="srcd"><summary>المصدر</summary>' + esc(x.b) + " · ص " + x.p + " تقريبًا</details>"; }
  function follow(kind) { return kind === "define" ? "قرّر لي الآن هذا المعنى بعبارتك، أو قل «مثال»." : kind === "diff" ? "فما الجامع بينهما في رأيك؟" : kind === "why" ? "هل ترى هذا الدليل تامًّا؟ إن كان عندك إشكال فاطرحه." : "هل اتضح؟ قل «وضّح أكثر» أو قرّر ما فهمت."; }
  async function talk(q) {
    tkSay("me", esc(q));
    var g = normAr(q), kind = intent(q);
    if (/^(السلام|سلام|مرحبا|اهلا|هلو|صباح|مساء)/.test(g)) { tkSay("bot", "وعليكم السلام ورحمة الله. بأي مسألة نتباحث اليوم؟"); return drawTalk(); }
    if (/^(شكرا|احسنت|جزاك|رحم)/.test(g)) { tkSay("bot", "وإياك. هل من مسألة أخرى؟"); return drawTalk(); }
    if (/(من انت|شنو انت|ما انت)/.test(g)) { tkSay("bot", "أنا زميل مباحثة داخل التطبيق: أرجع إلى كتب المنهج وأنقل منها ما يتصل بسؤالك، وأسألك وأناقش تقريرك. لست عالمًا ولا مرجعًا ولا أفتي."); return drawTalk(); }
    if (/(حكم|يجوز|حلال|حرام|فتوي)/.test(g) && /(^| )(لي|انا|صلاتي|صومي|وضوئي|زوجتي|مالي)( |$)/.test(g)) { tkSay("bot", "هذا سؤال عن حكم عملي يخصّك، ولا أفتي فيه. ارجع إلى رسالة مرجعك أو وكيله. وإن أردتَ بحث المسألة علميًا فاسألني عنها بصيغة عامة."); return drawTalk(); }

    if (kind === "say" && TK.last) {
      var mine = words(q), terms = keyTerms(TK.last.ix, TK.last.text), hit = terms.filter(function (w) { return mine.set[w]; });
      if (q.split(" ").length >= 4) {
        var part = terms.length ? hit.length / terms.length : 0;
        tkSay("bot", (part >= 0.5 ? "أحسنت، تقريرك قريب من عبارة الكتاب. " : part > 0 ? "فيه ما يوافق العبارة، لكن بقي منها شيء. " : "لا أجد في كلامك ألفاظ العبارة، فلعلّك عبّرت بغيرها أو ذهبتَ إلى مطلب آخر. ") + "قارنه بهذا:<blockquote>" + esc(TK.last.text) + "</blockquote>ما الذي تراه قيدًا لا يمكن حذفه منها؟");
        TK.last = null; return drawTalk();
      }
    }
    var more = kind === "more" || kind === "example";
    var def = findDef(q);
    if (def && (kind === "define" || (kind === "ask" && q.split(" ").length <= 4) || (kind === "say" && q.split(" ").length <= 2))) {
      TK.def = def; TK.q = def[1]; TK.auto = def[0]; TK.used = {};
      tkSay("bot", esc(def[2]) + "<div style=\"margin-top:6px\">قرّره لي الآن بعبارتك، أو قل «مثال» أو «وضّح أكثر».</div>");
      loadCorpus(def[0]).then(function (ix) { TK.last = { ix: ix, text: def[2] }; }).catch(function () {});
      return drawTalk();
    }
    if (kind === "example" && TK.def) { tkSay("bot", "مثاله: " + esc(TK.def[3]) + "<br>هات مثالًا من عندك."); return drawTalk(); }
    if (!more) TK.def = null;
    var query = more && TK.q ? TK.q : q;
    if (more && !TK.q) { tkSay("bot", "عن أي مسألة؟ اذكرها أولًا."); return drawTalk(); }
    var m = !more && prepared(q);
    if (m) {
      TK.q = q;
      var extra = null; var w = words(q); m.qa.forEach(function (x) { if (!extra && anyKey(w, x[0])) extra = x[1]; });
      var body = extra ? esc(extra) : "في «" + esc(m.t) + "» أمور: " + esc(m.points.map(function (p) { return p[0]; }).join("، ")) + ".";
      tkSay("bot", body + "<br><br>ودعني أُشكل عليك: <b>" + esc(m.ishkal) + "</b><br><button class=\"btn\" data-jawab=\"" + window.HZ_MB.indexOf(m) + "\" style=\"margin-top:6px\">ما الجواب؟</button>");
    }
    var sid = TK.s || guessSubject(query) || TK.auto || "nahw"; TK.auto = sid;
    TK.busy = true; drawTalk();
    try {
      var ix = await loadCorpus(sid), qt = toks(query).filter(function (x) { return !/^(مثال|فرق|دليل|تعريف|معني|وضح|اكثر)$/.test(x); });
      var hits = search(ix, kind === "define" ? query + " تعريف" : query, 30), want = kind === "more" ? "ask" : kind === "say" ? "ask" : kind;
      if (more) hits = hits.filter(function (h) { return !(TK.used || {})[h.i]; }); else TK.used = {};
      var best = bestSentences(ix, hits, qt, want);
      if (kind === "example") { var ex = best.filter(function (x) { return MARK.example.test(normAr(x.s)); }); if (ex.length) best = ex; }
      TK.busy = false;
      if (!best.length) { if (!m) tkSay("bot", "لم أجد في كتب «" + esc(subjName(sid)) + "» ما يتصل بهذا اتصالًا واضحًا. أعد صياغته بمصطلح الكتاب، أو اختر المادة من الأعلى."); }
      else {
        best.forEach(function (x) { TK.used[x.i] = 1; });
        var lead = m ? "ومن عبارة الكتب في الباب:" : kind === "diff" ? "في الفرق، مما في كتب " + esc(subjName(sid)) + ":" : kind === "why" ? "في وجهه، تقول كتب " + esc(subjName(sid)) + ":" : kind === "example" ? "ومن أمثلتهم:" : more ? "وزيادة على ما مضى:" : "في كتب " + esc(subjName(sid)) + " ما نصّه:";
        tkSay("bot", lead + best.map(function (x) { return "<blockquote>" + esc(x.s) + "</blockquote>" + srcLine(x); }).join("") + (m ? "" : "<div style=\"margin-top:6px\">" + follow(kind) + "</div>"));
        TK.q = query; TK.last = { ix: ix, text: best[0].s };
      }
    } catch (e) { TK.busy = false; tkSay("bot", "تعذّر تحميل كتب المادة. تحقق من الاتصال في أول مرة."); }
    drawTalk();
  }
  function pageTalk() {
    if (!TK.msgs.length) tkSay("bot", "السلام عليكم أخي. اسألني عن أي مسألة من دروسك، وقل بعدها «وضّح أكثر» أو «مثال»، أو قرّر لي ما فهمت فأناقشك.");
    var h = '<div class="hero"><h1>المباحثة</h1><p>حاور زميلك من داخل التطبيق، ومادته كتب المنهج.</p></div>' + chatTabs();
    h += '<div class="chips"><button class="cp" data-tk="" aria-pressed="' + (!TK.s) + '">يختار المادة بنفسه</button>' + CSUBJ.map(function (s) { return '<button class="cp" data-tk="' + s[0] + '" aria-pressed="' + (s[0] === TK.s) + '">' + s[1] + "</button>"; }).join("") + "</div>";
    h += '<div id="chatbox" class="chatbox" aria-live="polite"></div><form class="chatform" id="chatform"><textarea id="chatin" rows="2" maxlength="1000" placeholder="اسأل أو قرّر…"></textarea><button class="btn primary" type="submit">إرسال</button></form>';
    h += '<div class="row" style="margin-top:8px"><button class="btn" data-q="وضّح أكثر">وضّح أكثر</button><button class="btn" data-q="مثال">مثال</button><button class="btn" id="tkclr">مباحثة جديدة</button></div>';
    h += '<div class="note">الأجوبة منقولة من كتب المنهج (نص مستخرج آليًا قد يحوي أخطاء) ومن مسائل مباحثة مُعدّة. ليس عالمًا ولا مرجعًا، وقد ينقل ما لا يطابق سؤالك. لا يفتي. راجع أستاذك.</div>';
    shell(h, "#/chat"); bindTabs(); drawTalk();
    [].forEach.call(document.querySelectorAll("[data-tk]"), function (b) { b.onclick = function () { TK.s = b.getAttribute("data-tk"); pageTalk(); }; });
    [].forEach.call(document.querySelectorAll("button[data-q]"), function (b) { b.onclick = function () { if (!TK.busy) talk(b.getAttribute("data-q")); }; });
    document.getElementById("tkclr").onclick = function () { TK.msgs = []; TK.last = null; TK.q = null; TK.auto = null; TK.def = null; pageTalk(); };
    document.getElementById("chatbox").onclick = function (e) { var j = e.target.closest("[data-jawab]"); if (!j) return; var m = window.HZ_MB[+j.getAttribute("data-jawab")]; j.remove(); var host = TK.msgs[TK.msgs.length - 1]; TK.msgs.forEach(function (x) { x.html = x.html.replace(/<br><button class="btn" data-jawab="\d+"[^>]*>[^<]*<\/button>/, ""); }); tkSay("bot", esc(m.jawab)); drawTalk(); };
    document.getElementById("chatform").onsubmit = function (e) { e.preventDefault(); var inp = document.getElementById("chatin"), v = inp.value.trim(); if (!v || TK.busy) return; inp.value = ""; talk(v); };
  }

  function pageChat() {
    if (CH.mode === "talk") return pageTalk();
    if (CH.mode === "ai" && window.HZ_AI) return pageAI();
    if (CH.mode === "peer" && window.HZ_MB) return pagePeer();
    var sid = CH.sid || "nahw";
    var h = '<div class="hero"><h1>المباحثة</h1><p>ناقش الكتب المرفقة: اسأل فتأتيك مقاطع منها، أو اطلب أن نتباحث في نص ويُقاس فهمك.</p></div>';
    h += chatTabs() + '<div class="chips">' + CSUBJ.map(function (s) { return '<button class="cp" data-sid="' + s[0] + '" aria-pressed="' + (s[0] === sid) + '">' + s[1] + "</button>"; }).join("") + "</div>";
    h += '<div id="chatbox" class="chatbox" aria-live="polite"></div>';
    h += '<form class="chatform" id="chatform"><input id="chatin" type="text" autocomplete="off" placeholder="' + (CH.mode === "ask" ? "اكتب سؤالك من الكتاب…" : "اكتب شرحك للنص…") + '"><button class="btn primary" type="submit" id="chatsend">إرسال</button></form>';
    h += '<div class="note">المحتوى كله مقتطف حرفيًا من الكتب المرفقة (' + CSUBJ.length + ' مواد)، بلا توليد ولا اتصال بأي خدمة ذكاء. النص مستخرج آليًا من مسوحات وقد يحوي أخطاء.</div>';
    shell(h, "#/chat");
    [].forEach.call(document.querySelectorAll(".cp"), function (b) { b.onclick = function () { CH.sid = b.getAttribute("data-sid"); CH.msgs = []; CH.current = null; pageChat(); }; });
    bindTabs();
    var ready = function () {
      if (!CH.msgs.length) { addMsg("bot", CH.mode === "ask" ? "السلام عليكم. اسألني عن أي مسألة في كتب «" + esc((CSUBJ.filter(function (s) { return s[0] === sid; })[0] || [0, ""])[1]) + "» وأنقل لك ما ورد فيها." : "سأعرض عليك نصًا من الكتب، اشرحه لي بأسلوبك ثم أقيس أهم مفاتيحه."); if (CH.mode === "discuss") startDiscuss(); }
      renderChat(); bindChat();
    };
    CH.sid = sid;
    if (CH.idx[sid]) ready(); else { addMsg("bot", "جارٍ تحميل كتب المادة…"); renderChat(); loadCorpus(sid).then(function () { CH.msgs = []; ready(); }).catch(function () { CH.msgs = []; addMsg("bot", "تعذّر تحميل كتب هذه المادة. تحقق من الاتصال."); renderChat(); }); }
  }
  function bindChat() {
    var f = document.getElementById("chatform"); if (!f) return;
    f.onsubmit = function (e) {
      e.preventDefault(); var inp = document.getElementById("chatin"), v = inp.value.trim(); if (!v || !CH.idx[CH.sid]) return; inp.value = "";
      addMsg("me", esc(v));
      if (CH.mode === "ask") answerAsk(v);
      else if (CH.current) { addMsg("bot", evalAnswer(v)); renderChat(); var nx = document.getElementById("nextd"), ta = document.getElementById("toask"); if (nx) nx.onclick = function () { CH.current = null; startDiscuss(); renderChat(); }; if (ta) ta.onclick = function () { CH.mode = "ask"; CH.msgs = []; pageChat(); }; return; }
      renderChat();
    };
  }


  /* ---------- router ---------- */
  function route() {
    if (!D) return;
    var h = location.hash || "#/", m;
    if ((m = h.match(/^#\/s\/(.+)$/))) return pageSubject(decodeURIComponent(m[1]));
    if ((m = h.match(/^#\/l\/(.+)$/))) return pageLesson(decodeURIComponent(m[1]));
    if ((m = h.match(/^#\/audio(?:\/(.+))?$/))) return pageAudio(m[1] ? decodeURIComponent(m[1]) : null);
    if ((m = h.match(/^#\/read\/([^\/]+)\/(.*)$/))) return pageRead(decodeURIComponent(m[1]), decodeURIComponent(m[2]));
    if (h === "#/chat") return pageChat();
    if (h === "#/plan") return pagePlan();
    if (h === "#/books") return pageBooks();
    if (h === "#/about") return pageAbout();
    pageHome();
  }

  /* ---------- daily reminder (Android), Saturday to Wednesday ---------- */
  async function schedule() {
    var LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications; if (!isNative || !LN) return;
    try {
      var p = await LN.requestPermissions(); if (p.display !== "granted") return;
      var pl = getPlan(), t = mins(pl.start);
      await LN.cancel({ notifications: [1, 2, 3, 4, 5, 6, 7].map(function (d) { return { id: 800 + d }; }) });
      await LN.schedule({ notifications: pl.days.map(function (d) { return { id: 800 + d + 1, title: "حوزتي", smallIcon: "ic_stat_hozaty", largeIcon: "ic_large_hozaty", iconColor: "#0A4C98", body: "حان موعد درس اليوم. افتح التطبيق وتابع من حيث توقفت.", schedule: { on: { weekday: d + 1, hour: Math.floor(t / 60), minute: t % 60 }, allowWhileIdle: true } }; }) });
    } catch (e) {}
  }

  /* ---------- start: Basmala (3 s) -> student name -> content ---------- */
  function showName(done) {
    var el = document.getElementById("welcome"); if (!el) return done();
    var saved = ls("hz:name") || "";
    if (saved) { el.remove(); return done(); }
    el.innerHTML = '<div class="wbox"><img src="img/logo-wide.png" alt="حوزتي" class="wlogo"><h1>أهلاً بطالب العلم</h1><p class="muted">اكتب اسمك لنبدأ. لا حاجة لتسجيل دخول.</p><input id="stn" type="text" maxlength="40" autocomplete="off" placeholder="اسم طالب العلم" value="' + esc(saved) + '"><button class="btn primary" id="go" style="width:100%;margin-top:12px">' + (saved ? "ادخل" : "ابدأ") + "</button></div>";
    el.classList.add("on");
    var inp = document.getElementById("stn"), go = document.getElementById("go");
    function sync() { go.disabled = !inp.value.trim(); } sync(); inp.oninput = sync;
    function enter() { var v = inp.value.trim(); if (!v) return; ls("hz:name", v); el.classList.remove("on"); setTimeout(function () { el.remove(); }, 400); done(); }
    go.onclick = enter; inp.onkeydown = function (e) { if (e.key === "Enter") enter(); };
    setTimeout(function () { inp.focus(); }, 300);
  }

  applyTheme();
  var dataP = fetch("data.json").then(function (r) { return r.json(); });
  var basmalaP = new Promise(function (res) {
    setTimeout(function () { var s = document.getElementById("splash"); if (s) s.remove(); res(); }, Math.max(0, 3000 - performance.now()));
  });
  Promise.all([dataP, basmalaP]).then(function (r) {
    D = r[0];
    showName(function () { route(); window.addEventListener("hashchange", route); setTimeout(schedule, 1500); });
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !isNative) navigator.serviceWorker.register("sw.js").catch(function () {});
  }).catch(function () { var s = document.getElementById("splash"); if (s) s.remove(); root.innerHTML = '<div class="wrap"><div class="card" style="margin-top:30px">تعذّر تحميل البيانات. تحقق من الاتصال ثم أعد المحاولة.</div></div>'; });
})();
