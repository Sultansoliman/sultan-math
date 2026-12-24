/* وضع الشرح على التلفاز — ES5 فقط.
   التنقل كله عبر روابط حقيقية و location.hash، فلا يعتمد على أي مستمع أحداث:
   الضغط على صف يغيّر العنوان، والصفحة ترسم من العنوان، مع فحص دوري للعنوان
   كخطة احتياطية لو لم يصل حدث hashchange أصلًا. */
(function () {
  'use strict';

  var B = null;
  try {
    if (window.TV_BANK) B = window.TV_BANK;
    else if (window.TV_BANK_JSON) B = JSON.parse(window.TV_BANK_JSON);
  } catch (err) { B = null; }

  var SUM = null;
  try {
    if (window.TV_SUM_JSON) SUM = JSON.parse(window.TV_SUM_JSON);
  } catch (err2) { SUM = null; }

  function $(id) { return document.getElementById(id); }

  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  var LETTERS = ['أ', 'ب', 'ج', 'د'];

  /* كل الحالة مشتقة من العنوان */
  var S = { screen: 'home', uSel: 0, lSel: 0, unit: -1, lesson: -1, list: [], qi: 0, rev: false, label: '',
            sumKey: '', sumPage: 0, sumPages: 0 };

  /* ===== العناوين ===== */
  function hash() {
    var h = location.hash || '';
    if (h.charAt(0) === '#') h = h.substring(1);
    if (h.charAt(0) === '/') h = h.substring(1);
    return h;
  }

  function parse() {
    var parts = hash().split('/'), i, clean = [];
    for (i = 0; i < parts.length; i++) if (parts[i].length) clean.push(parts[i]);
    var r = { view: 'home', unit: -1, lesson: -1, qi: 0, rev: false };
    if (clean.length && clean[clean.length - 1] === 'a') { r.rev = true; clean.pop(); }
    if (!clean.length) return r;
    if (clean[0] === 'all' && clean[1] === 'q') {
      r.view = 'q';
      r.qi = (parseInt(clean[2], 10) || 1) - 1;
      return r;
    }
    if (clean[0] === 'u') {
      r.unit = (parseInt(clean[1], 10) || 1) - 1;
      if (clean[2] === 'l' && clean[4] === 's') {
        r.lesson = (parseInt(clean[3], 10) || 1) - 1;
        r.view = 'sum';
        r.page = (parseInt(clean[5], 10) || 1) - 1;
        return r;
      }
      if (clean[2] === 'l' && clean[4] === 'q') {
        r.lesson = (parseInt(clean[3], 10) || 1) - 1;
        r.view = 'q';
        r.qi = (parseInt(clean[5], 10) || 1) - 1;
        return r;
      }
      if (clean[2] === 'q') {
        r.view = 'q';
        r.qi = (parseInt(clean[3], 10) || 1) - 1;
        return r;
      }
      r.view = 'lessons';
      return r;
    }
    return r;
  }

  function hHome() { return '#'; }
  function hLessons(u) { return '#u/' + (u + 1); }
  function hUnitQ(u, qi, rev) { return '#u/' + (u + 1) + '/q/' + (qi + 1) + (rev ? '/a' : ''); }
  function hLessonQ(u, l, qi, rev) { return '#u/' + (u + 1) + '/l/' + (l + 1) + '/q/' + (qi + 1) + (rev ? '/a' : ''); }
  function hAllQ(qi, rev) { return '#all/q/' + (qi + 1) + (rev ? '/a' : ''); }
  function hSum(u, l, page) { return '#u/' + (u + 1) + '/l/' + (l + 1) + '/s/' + ((page || 0) + 1); }

  function qHref(qi, rev) {
    if (S.unit < 0) return hAllQ(qi, rev);
    if (S.lesson < 0) return hUnitQ(S.unit, qi, rev);
    return hLessonQ(S.unit, S.lesson, qi, rev);
  }

  /* ===== الشاشات ===== */
  function showScreen(name) {
    $('screenHome').className = 'screen' + (name === 'home' ? '' : ' hide');
    $('screenLessons').className = 'screen' + (name === 'lessons' ? '' : ' hide');
    $('screenQ').className = 'screen' + (name === 'q' ? '' : ' hide');
    $('screenSum').className = 'screen' + (name === 'sum' ? '' : ' hide');
    $('boot').className = 'screen hide';
    S.screen = name;
  }

  function setKids(el, nodes) {
    while (el.firstChild) el.removeChild(el.firstChild);
    for (var i = 0; i < nodes.length; i++) el.appendChild(nodes[i]);
  }

  function listEl(which) { return $(which === 'u' ? 'unitList' : 'lessonList'); }
  function rowsOf(which) {
    var all = listEl(which).getElementsByTagName('a'), out = [], i;
    for (i = 0; i < all.length; i++) if (all[i].getAttribute('data-i') !== null) out.push(all[i]);
    return out;
  }

  /* ===== صفوف القوائم: روابط حقيقية ===== */
  function makeRow(which, i, href, title, count, sumHref) {
    var li = document.createElement('li');
    var wrap = document.createElement('div');
    wrap.className = 'rowwrap';
    var a = document.createElement('a');
    a.className = 'row' + (sumHref ? ' withsum' : '');
    if (sumHref) a.setAttribute('data-sum', '1');
    a.setAttribute('href', href);
    a.setAttribute('data-i', String(i));
    a.innerHTML = '<span class="cnt">' + count + '</span><span class="ttl">' + title + '</span>';
    a.onmouseover = function () { pointerTo(which, i); };
    a.onmousemove = function () { pointerTo(which, i); };
    a.onfocus = function () { onRowFocus(which, i); };
    wrap.appendChild(a);
    if (sumHref) {
      var sc = document.createElement('a');
      sc.className = 'sumchip';
      sc.setAttribute('href', sumHref);
      sc.innerHTML = 'الملخص';
      wrap.appendChild(sc);
    }
    li.appendChild(wrap);
    return li;
  }

  function paint(which, i, focusIt) {
    var rows = rowsOf(which), k;
    for (k = 0; k < rows.length; k++) {
      var on = (k === i);
      rows[k].className = 'row' + (rows[k].getAttribute('data-sum') ? ' withsum' : '') + (on ? ' sel' : '');
      rows[k].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    if (focusIt && rows[i] && rows[i].focus) {
      try { rows[i].focus(); } catch (e) {}
    }
  }

  function onRowFocus(which, i) {
    if (which === 'u') { if (S.uSel !== i) { S.uSel = i; paint('u', i, false); } }
    else if (S.lSel !== i) { S.lSel = i; paint('l', i, false); }
  }

  /* مؤشر التلفاز: المرور يختار الصف، والضغط يفتح رابطه بنفسه */
  var ptrAt = 0, ptrTimer = 0, ptrPending = null;

  function applyPointer(which, i) {
    if (which === 'u') {
      if (i === S.uSel) return;
      S.uSel = i;
      paint('u', i, false);
      return;
    }
    if (i === S.lSel) return;
    S.lSel = i;
    paint('l', i, false);
  }

  function pointerTo(which, i) {
    var cur = (which === 'u') ? S.uSel : S.lSel;
    if (i === cur) return;
    var t = new Date().getTime();
    if (t - ptrAt >= 40) { ptrAt = t; applyPointer(which, i); return; }
    ptrPending = { which: which, i: i };
    if (!ptrTimer) {
      ptrTimer = setTimeout(function () {
        ptrTimer = 0;
        var p = ptrPending;
        ptrPending = null;
        if (p) { ptrAt = new Date().getTime(); applyPointer(p.which, p.i); }
      }, 40);
    }
  }

  /* ===== رسم القوائم ===== */
  function renderUnits() {
    var nodes = [makeRow('u', 0, '#all/q/1', 'كل البنك — كل الوحدات', B.total + ' سؤالًا')];
    for (var i = 0; i < B.units.length; i++) {
      nodes.push(makeRow('u', i + 1, hLessons(i), B.units[i].name, B.units[i].n + ' سؤالًا'));
    }
    setKids($('unitList'), nodes);
    paint('u', clamp(S.uSel, 0, B.units.length), false);
    fitList('u');
  }

  function renderLessons(ui) {
    var u = B.units[ui];
    var nodes = [makeRow('l', 0, hUnitQ(ui, 0, false), 'كل دروس ' + u.name, u.n + ' سؤالًا')];
    for (var i = 0; i < u.lessons.length; i++) {
      var sh = hasSum(ui, i) ? hSum(ui, i, 0) : null;
      nodes.push(makeRow('l', i + 1, hLessonQ(ui, i, 0, false), u.lessons[i].name, u.lessons[i].n + ' سؤالًا', sh));
    }
    $('unitTitle').innerHTML = u.name;
    $('unitSub').innerHTML = 'اختر درسًا للشرح';
    setKids($('lessonList'), nodes);
    paint('l', clamp(S.lSel, 0, u.lessons.length), false);
    fitList('l');
  }

  function fitList(which) {
    var el = listEl(which);
    if (!el.clientHeight) return;
    var rows = el.getElementsByTagName('li');
    if (!rows.length) return;
    var last = rows[rows.length - 1];
    var sizes = [], s;
    for (s = 43; s >= 16; s -= 1) sizes.push(s);
    var lo = 0, hi = sizes.length - 1, best = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      el.style.fontSize = sizes[mid] + 'px';
      if (last.getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom - 2) { best = mid; hi = mid - 1; }
      else { lo = mid + 1; }
    }
    el.style.fontSize = (best >= 0 ? sizes[best] : sizes[sizes.length - 1]) + 'px';
  }

  /* ===== الأسئلة ===== */
  function lessonsOf(ui) {
    var out = [];
    for (var i = 0; i < B.q.length; i++) if (B.q[i].u === ui) out.push(B.q[i]);
    return out;
  }

  function lessonQuestions(ui, li) {
    var out = [];
    for (var i = 0; i < B.q.length; i++) if (B.q[i].u === ui && B.q[i].l === li) out.push(B.q[i]);
    return out;
  }

  function partsHtml(q) {
    var st = q.st || [];
    if (!st.length) return '';
    var h = '<div class="parts">';
    for (var i = 0; i < st.length; i++) {
      h += '<div class="part"><span class="pnum">(' + (i + 1) + ')</span> ' + st[i].p + '</div>';
    }
    return h + '</div>';
  }

  function answerHtml(q) {
    var a = q.a || [], st = q.st || [];
    var h = '<div class="lbl">الإجابة النموذجية</div>';
    if (a.length) h += '<div class="ans">' + a.join('<br>') + '</div>';
    for (var i = 0; i < st.length; i++) {
      h += '<div class="step"><span class="p">(' + (i + 1) + ') ' + st[i].p + '</span><br>' +
           '<span class="a">' + st[i].a + '</span></div>';
    }
    if (q.e) h += '<div class="expl"><b>التفسير:</b> ' + q.e + '</div>';
    return h;
  }

  /* جدول السؤال: بيانات السؤال تُعرض جدولًا حقيقيًا فوق النص، وخلية المجموعة «10 –» تُعزل LTR */
  function tableHtml(t) {
    if (!t || !t.head || !t.rows) return '';
    var h = '<div class="qtable"><table dir="rtl"><thead><tr>';
    for (var i = 0; i < t.head.length; i++) {
      var hv = String(t.head[i]);
      h += '<th>' + (/[\u0600-\u06ff]/.test(hv) ? esc(hv) : '<span class="ltr">' + esc(hv) + '</span>') + '</th>';
    }
    h += '</tr></thead><tbody>';
    for (var r = 0; r < t.rows.length; r++) {
      h += '<tr>';
      for (var c = 0; c < t.rows[r].length; c++) {
        var v = String(t.rows[r][c]);
        /* خلية رياضية: تُعزل LTR حتى لا يعكس ترتيب الرموز (−4√3 لا تصبح 3√4−) */
        var ltr = !/[\u0600-\u06ff]/.test(v);
        h += '<td>' + (ltr ? '<span class="ltr">' + esc(v) + '</span>' : esc(v)) + '</td>';
      }
      h += '</tr>';
    }
    return h + '</tbody></table></div>';
  }

  function renderQ() {
    var q = S.list[S.qi];
    if (!q) return;
    $('qPos').innerHTML = 'سؤال ' + (S.qi + 1) + ' من ' + S.list.length;
    $('qMeta').innerHTML = S.label;

    var h = (q.t ? tableHtml(q.t) : '') + '<div class="qtext">' + q.h + '</div>';
    if (q.img) h += '<div class="figwrap"><img src="' + q.img + '" alt=""></div>';
    h += partsHtml(q);
    var o = q.o || [];
    for (var i = 0; i < o.length; i++) {
      h += '<div class="opt" data-i="' + i + '"><span class="ltr">' + LETTERS[i] + '</span>' + o[i] + '</div>';
    }
    $('qBody').innerHTML = h;

    var fig = $('qBody').getElementsByTagName('img')[0];
    if (fig) {
      fig.style.visibility = 'hidden';
      fig.onload = function () { fig.style.visibility = 'visible'; fit(); };
      fig.onerror = function () {
        var wrap = fig.parentNode;
        if (wrap && wrap.className.indexOf('figwrap') >= 0) wrap.style.display = 'none';
        fit();
      };
    }

    /* البطاقة نفسها رابط: ضغطة واحدة تكشف الإجابة أو تخفيها */
    $('qCard').setAttribute('href', qHref(S.qi, !S.rev));

    var opts = $('qBody').getElementsByTagName('div');
    for (i = 0; i < opts.length; i++) {
      if (opts[i].className.indexOf('opt') === 0) {
        var idx = parseInt(opts[i].getAttribute('data-i'), 10);
        opts[i].className = 'opt' + (S.rev && idx === q.ai ? ' correct' : '');
      }
    }

    var box = $('answerBox');
    if (S.rev) { box.innerHTML = answerHtml(q); box.className = 'answer'; }
    else { box.innerHTML = ''; box.className = 'answer hide'; }

    var prev = qHref(clamp(S.qi - 1, 0, S.list.length - 1), false);
    var next = qHref(clamp(S.qi + 1, 0, S.list.length - 1), false);
    var up = S.unit >= 0 ? hLessons(S.unit) : hHome();
    $('qHint').innerHTML =
      '<a class="okchip" href="' + qHref(S.qi, !S.rev) + '">OK · ' + (S.rev ? 'إخفاء الإجابة' : 'إظهار الإجابة') + '</a>' +
      '<a class="navchip" href="' + next + '">→ السؤال التالي</a>' +
      '<a class="navchip" href="' + prev + '">← السؤال السابق</a>' +
      '<a class="navchip" href="' + up + '">رجوع للقائمة</a>';

    fit();
    preloadNext();
  }

  var preloaded = {};
  function preloadNext() {
    var n = S.list[S.qi + 1];
    if (!n || !n.img || preloaded[n.img]) return;
    preloaded[n.img] = 1;
    var im = new Image();
    im.src = n.img;
  }

  function scrollClass(extra) {
    return 'qscroll' + (S.rev ? ' reveal' : '') + (extra ? ' ' + extra : '');
  }

  function contentH() {
    var body = $('qBody'), ans = $('answerBox'), box = $('qScroll');
    var top = body.getBoundingClientRect().top;
    var last = (ans.className.indexOf('hide') < 0) ? ans : body;
    var h = last.getBoundingClientRect().bottom - top;
    if (!h || h < 0) h = box.clientHeight;
    return h;
  }

  /* أكبر حجم خط يدخل الشاشة، ثم توسيط رأسي */
  function fit() {
    var box = $('qScroll');
    if (!box.clientHeight) return;
    box.className = scrollClass();
    box.style.paddingTop = '0px';
    var sizes = [], s;
    for (s = 64; s >= 24; s -= 2) sizes.push(s);
    var lo = 0, hi = sizes.length - 1, best = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      box.style.fontSize = sizes[mid] + 'px';
      if (contentH() <= box.clientHeight - 4) { best = mid; hi = mid - 1; }
      else { lo = mid + 1; }
    }
    if (best < 0) {
      box.style.fontSize = '24px';
      box.className = scrollClass('scroll');
      return;
    }
    box.style.fontSize = sizes[best] + 'px';
    var spare = box.clientHeight - contentH();
    if (spare > 4) box.style.paddingTop = Math.floor(spare / 2) + 'px';
  }

  /* ===== ملخص الدرس ===== */
  var sumCache = {};

  function hasSum(ui, li) { return !!(SUM && SUM.lessons && SUM.lessons[ui + ':' + li]); }
  function sumLesson(ui, li) { return hasSum(ui, li) ? SUM.lessons[ui + ':' + li] : null; }

  var SUM_CLASS = { lead: 'sumlead', h: 'sumh', p: 'sump', ex: 'sumex', tbl: 'sumfig', fig: 'sumfig',
                    term: 'sumterm', q: 'sumq' };

  function blockHtml(b) {
    return '<div class="' + (SUM_CLASS[b.k] || 'sump') + '">' + b.html + '</div>';
  }

  /* تقسيم الملخص إلى صفحات بحجم ثابت، فلا حاجة للتمرير الحر */
  function sumPages(key) {
    if (sumCache[key]) return sumCache[key];
    var les = SUM.lessons[key];
    if (!les) return [];
    var body = $('sumBody'), box = $('sumScroll');
    var html = '', i;
    for (i = 0; i < les.blocks.length; i++) html += blockHtml(les.blocks[i]);
    body.innerHTML = html;
    /* القياس الفعلي: كل كتلة لها أعلى وأسفل حقيقيان، فتُحسب الصفحة من الفرق بينهما
       ولا تُقطع كتلة أبدًا */
    var avail = box.clientHeight, kids = body.childNodes, rects = [], el = [], i2;
    for (i2 = 0; i2 < kids.length; i2++) {
      if (kids[i2].nodeType !== 1) continue;
      var r = kids[i2].getBoundingClientRect();
      el.push(i2);
      rects.push({ t: r.top, b: r.bottom });
    }
    var pages = [], start = 0;
    while (start < el.length) {
      var end = start;
      while (end + 1 < el.length && rects[end + 1].b - rects[start].t <= avail) end++;
      var cur = [];
      for (i2 = start; i2 <= end; i2++) cur.push(el[i2]);
      pages.push(cur);
      start = end + 1;
    }
    sumCache[key] = pages;
    return pages;
  }

  function fitSum() {
    var box = $('sumScroll');
    if (!box.clientHeight) return;
    box.className = 'qscroll';
    box.style.paddingTop = '0px';
    var sizes = [], s;
    for (s = 40; s >= 20; s -= 2) sizes.push(s);
    var lo = 0, hi = sizes.length - 1, best = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      box.style.fontSize = sizes[mid] + 'px';
      if ($('sumBody').getBoundingClientRect().bottom <= box.getBoundingClientRect().bottom - 4) { best = mid; hi = mid - 1; }
      else { lo = mid + 1; }
    }
    box.style.fontSize = (best >= 0 ? sizes[best] : sizes[sizes.length - 1]) + 'px';
    /* حارس أخير: آخر كتلة يجب أن تكون داخل الصندوق كاملة */
    var body = $('sumBody'), guard = 0;
    while (guard < 12 && body.getBoundingClientRect().bottom > box.getBoundingClientRect().bottom - 2) {
      var cur = parseFloat(box.style.fontSize) || 20;
      if (cur <= 20) break;
      box.style.fontSize = (cur - 2) + 'px';
      guard++;
    }
  }

  function renderSum(ui, li, page) {
    var key = ui + ':' + li;
    var les = sumLesson(ui, li);
    if (!les) { location.hash = hLessons(ui); return; }
    showScreen('sum');
    var box = $('sumScroll');
    box.style.fontSize = '30px';
    box.className = 'qscroll';
    box.style.paddingTop = '0px';
    var pages = sumPages(key);
    if (!pages.length) { location.hash = hLessons(ui); return; }
    var p = clamp(page, 0, pages.length - 1);
    var html = '', i;
    for (i = 0; i < pages[p].length; i++) html += blockHtml(les.blocks[pages[p][i]]);
    $('sumBody').innerHTML = html;

    S.sumKey = key;
    S.sumPage = p;
    S.sumPages = pages.length;
    $('sumPos').innerHTML = 'صفحة ' + (p + 1) + ' من ' + pages.length;
    $('sumMeta').innerHTML = les.title;

    var next = p < pages.length - 1 ? hSum(ui, li, p + 1) : hLessonQ(ui, li, 0, false);
    var prev = p > 0 ? hSum(ui, li, p - 1) : hLessons(ui);
    $('sumCard').setAttribute('href', next);
    $('sumHint').innerHTML =
      '<a class="okchip" href="' + next + '">OK · ' + (p < pages.length - 1 ? 'الصفحة التالية' : 'إلى الأسئلة') + '</a>' +
      '<a class="navchip" href="' + prev + '">← الصفحة السابقة</a>' +
      '<a class="navchip" href="' + hLessonQ(ui, li, 0, false) + '">أسئلة الدرس</a>' +
      '<a class="navchip" href="' + hLessons(ui) + '">رجوع للدروس</a>';

    fitSum();
    var fig = $('sumBody').getElementsByTagName('img')[0];
    var figs = $('sumBody').getElementsByTagName('img'), fi;
    for (fi = 0; fi < figs.length; fi++) {
      figs[fi].onload = function () { fitSum(); };
    }
  }

  /* ===== التوجيه ===== */
  function render() {
    var r = parse();
    if (r.view === 'home') {
      S.unit = -1; S.lesson = -1;
      renderUnits();
      showScreen('home');
      return;
    }
    if (r.view === 'lessons') {
      S.unit = clamp(r.unit, 0, B.units.length - 1);
      S.lesson = -1;
      renderLessons(S.unit);
      showScreen('lessons');
      return;
    }
    if (r.view === 'sum') {
      S.unit = clamp(r.unit, 0, B.units.length - 1);
      S.lesson = clamp(r.lesson, 0, B.units[S.unit].lessons.length - 1);
      renderSum(S.unit, S.lesson, r.page || 0);
      return;
    }
    var list, label;
    if (r.unit < 0) { list = B.q; label = 'كل البنك'; }
    else if (r.lesson < 0) { list = lessonsOf(r.unit); label = B.units[r.unit].name; }
    else {
      list = lessonQuestions(r.unit, r.lesson);
      label = B.units[r.unit].name + ' · ' + B.units[r.unit].lessons[r.lesson].name;
    }
    if (!list.length) { location.hash = hHome(); return; }
    S.list = list;
    S.unit = r.unit;
    S.lesson = r.lesson;
    S.qi = clamp(r.qi, 0, list.length - 1);
    S.rev = r.rev;
    S.label = label;
    showScreen('q');
    renderQ();
  }

  var lastHash = null;
  function sync() {
    var h = hash();
    if (h === lastHash) return;
    lastHash = h;
    try { render(); } catch (e) { fallback(); }
  }

  /* إن فشل أي شيء: قوائم روابط عادية تعمل بلا جافاسكربت */
  function fallback() {
    try {
      var ul = $('unitList');
      if (!ul || !B || !B.units) return;
      var h = '<li><a class="row" href="#all/q/1">كل البنك — كل الوحدات</a></li>', i;
      for (i = 0; i < B.units.length; i++) {
        h += '<li><a class="row" href="#u/' + (i + 1) + '">' + esc(B.units[i].name) + '</a></li>';
      }
      ul.innerHTML = h;
      showScreen('home');
    } catch (e2) {}
  }

  /* ===== لوحة المفاتيح: مسار إضافي فقط ===== */
  var KEYMAP = {
    ArrowUp: 38, Up: 38, ArrowDown: 40, Down: 40, ArrowLeft: 37, Left: 37,
    ArrowRight: 39, Right: 39, Enter: 13, ' ': 32, Spacebar: 32,
    Backspace: 8, Escape: 27, Esc: 27, GoBack: 461
  };

  function keyOf(e) {
    var k = e.keyCode || e.which || 0;
    if (!k && e.key && KEYMAP[e.key]) k = KEYMAP[e.key];
    return k;
  }

  function go(h) { location.hash = h; sync(); }

  function move(d) {
    if (S.screen === 'home') {
      var n = clamp(S.uSel + d, 0, B.units.length);
      if (n === S.uSel) return;
      S.uSel = n;
      paint('u', n, true);
      return;
    }
    if (S.screen === 'lessons') {
      var m = clamp(S.lSel + d, 0, B.units[S.unit].lessons.length);
      if (m === S.lSel) return;
      S.lSel = m;
      paint('l', m, true);
    }
  }

  function activateSel() {
    var rows = rowsOf(S.screen === 'home' ? 'u' : 'l');
    var i = S.screen === 'home' ? S.uSel : S.lSel;
    var row = rows[i];
    if (row) go(row.getAttribute('href'));
  }

  function onKey(e) {
    if (!e) return;
    var k = keyOf(e);
    if (!k) return;
    var handled = true;
    if (k === 461 || k === 8 || k === 27) {
      if (S.screen === 'q' || S.screen === 'sum') go(S.unit >= 0 ? hLessons(S.unit) : hHome());
      else if (S.screen === 'lessons') go(hHome());
    } else if (S.screen === 'sum') {
      if (k === 13 || k === 32 || k === 39 || k === 40 || k === 34) {
        go($('sumCard').getAttribute('href'));
      } else if (k === 37 || k === 38 || k === 33) {
        go(S.sumPage > 0 ? hSum(S.unit, S.lesson, S.sumPage - 1) : hLessons(S.unit));
      } else handled = false;
    } else if (S.screen === 'q') {
      if (k === 13 || k === 32) go(qHref(S.qi, !S.rev));
      else if (k === 39 || k === 40 || k === 34) go(qHref(clamp(S.qi + 1, 0, S.list.length - 1), false));
      else if (k === 37 || k === 38 || k === 33) go(qHref(clamp(S.qi - 1, 0, S.list.length - 1), false));
      else handled = false;
    } else {
      if (k === 13 || k === 32) activateSel();
      else if (k === 38 || k === 37) move(-1);
      else if (k === 40 || k === 39) move(1);
      else handled = false;
    }
    if (handled) { if (e.preventDefault) e.preventDefault(); }
  }

  /* ===== الإقلاع ===== */
  try {
    if (!B || !B.q || !B.q.length) {
      var boot = $('boot');
      if (boot) boot.innerHTML = '<div class="bootmsg">تعذر تحميل بنك الأسئلة.</div>';
      return;
    }
    if (document.addEventListener) document.addEventListener('keydown', onKey, false);
    else if (document.attachEvent) document.attachEvent('onkeydown', onKey);

    /* إن حملت الخطوط بعد أول رسم، تُعاد القياسات كلها على المقاس الصحيح:
       تقسيم صفحات الملخص يُحسب من جديد لأن مقاسات الخط البديل تختلف */
    try {
      if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
        document.fonts.ready.then(function () {
          try {
            sumCache = {};
            if (S.screen === 'sum') renderSum(S.unit, S.lesson, S.sumPage);
            else if (S.screen === 'q') fit();
            else if (S.screen === 'lessons') fitList('l');
            else if (S.screen === 'home') fitList('u');
          } catch (e) {}
        });
      }
    } catch (e2) {}

    /* hashchange أسرع، والفحص الدوري يعمل حتى لو لم يصل أي حدث */
    try { if (window.addEventListener) window.addEventListener('hashchange', sync, false); } catch (e1) {}
    try { setInterval(sync, 120); } catch (e2) {}

    sync();
  } catch (err) {
    fallback();
  }
})();
