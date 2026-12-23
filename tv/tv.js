/* وضع الشرح على التلفاز — جافاسكربت ES5 فقط: بلا ?. ولا ?? ولا وحدات ES ولا دوال سهمية */
(function () {
  'use strict';

  var B = null;
  try {
    if (window.TV_BANK) B = window.TV_BANK;
    else if (window.TV_BANK_JSON) B = JSON.parse(window.TV_BANK_JSON);
  } catch (err) { B = null; }

  function $(id) { return document.getElementById(id); }

  if (!B || !B.q || !B.q.length) {
    var boot = $('boot');
    if (boot) boot.innerHTML = '<div class="bootmsg">تعذر تحميل بنك الأسئلة.</div>';
    return;
  }

  var LETTERS = ['A', 'B', 'C', 'D'];
  var HINT_OFF = '<span class="okchip">OK · إظهار الإجابة</span> → السؤال التالي · ← السؤال السابق · رجوع للقائمة';
  var HINT_ON = '<span class="okchip">OK · إخفاء الإجابة</span> → السؤال التالي · ← السؤال السابق · رجوع للقائمة';

  var S = { screen: 'home', uSel: 0, lSel: 0, qs: [], qi: 0, rev: false, label: '', unit: -1 };

  /* حارس: التركيز الذي نضعه بأنفسنا لا يُعاد تفسيره كتنقل من المستخدم */
  var progFocus = false;
  var lastUp = 0;
  var keyCount = 0;
  var ptrAt = 0;

  function now() { return new Date().getTime(); }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function setKids(el, nodes) {
    while (el.firstChild) el.removeChild(el.firstChild);
    for (var i = 0; i < nodes.length; i++) el.appendChild(nodes[i]);
  }

  function listEl(which) { return $(which === 'u' ? 'unitList' : 'lessonList'); }
  function rowsOf(which) { return listEl(which).getElementsByTagName('button'); }

  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* سطر التشخيص: يبيّن آخر ضغطة وصلت من الريموت، لإزالة الشك في أي مفتاح يرسله الجهاز */
  function showKey(e, k, kind) {
    var d = $('diag');
    if (!d) return;
    keyCount++;
    var name = '';
    try { if (e && e.key) name = String(e.key); } catch (er) { name = ''; }
    if (!name) name = '—';
    d.innerHTML = 'آخر ضغطة: <b>' + esc(name) + '</b> · keyCode <b>' + esc(k) + '</b> · ' +
                  esc(kind) + ' · عدد ' + keyCount;
  }

  /* ===== الصفوف: أزرار حقيقية قابلة للتركيز ===== */
  function makeRow(which, i, title, count) {
    var li = document.createElement('li');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'row';
    b.setAttribute('tabindex', '0');
    b.setAttribute('data-i', String(i));
    b.innerHTML = '<span class="cnt">' + count + '</span><span class="ttl">' + title + '</span>';
    b.onclick = function (ev) { onActivate(which, i, ev); };
    b.onmouseup = function (ev) { onActivate(which, i, ev); };
    b.ontouchend = function (ev) { onActivate(which, i, ev); };
    b.onmouseover = function () { pointerTo(which, i); };
    b.onmousemove = function () { pointerTo(which, i); };
    b.onfocus = function () { onRowFocus(which, i); };
    li.appendChild(b);
    return li;
  }

  /* التمييز يتبع التركيز دائمًا، فلا يوجد اعتماد على مرور المؤشر */
  function paint(which, i, focusIt) {
    var rows = rowsOf(which), k;
    for (k = 0; k < rows.length; k++) {
      var on = (k === i);
      rows[k].className = 'row' + (on ? ' sel' : '');
      rows[k].setAttribute('aria-selected', on ? 'true' : 'false');
    }
    if (focusIt && rows[i] && rows[i].focus) {
      progFocus = true;
      try { rows[i].focus(); } catch (e) {}
      progFocus = false;
    }
  }

  function onRowFocus(which, i) {
    if (progFocus) return;
    if (which === 'u') { if (S.uSel !== i) { S.uSel = i; paint('u', i, false); } }
    else if (S.lSel !== i) { S.lSel = i; paint('l', i, false); }
  }

  /* مؤشر التلفاز: مرور المؤشر يختار الصف، والضغط يفعّله.
     الحركة داخل الصف المختار لا تفعل شيئًا، وما يقع داخل 40 مللي ثانية
     يُنفَّذ مرة واحدة في نهايتها، فتبقى الحركة رخيصة وسريعة. */
  var ptrTimer = 0, ptrPending = null;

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
    var t = now();
    if (t - ptrAt >= 40) {
      ptrAt = t;
      applyPointer(which, i);
      return;
    }
    ptrPending = { which: which, i: i };
    if (!ptrTimer) {
      ptrTimer = setTimeout(function () {
        ptrTimer = 0;
        var p = ptrPending;
        ptrPending = null;
        if (p) { ptrAt = now(); applyPointer(p.which, p.i); }
      }, 40);
    }
  }

  /* تصغير حجم صفوف القائمة حتى تدخل كلها بين العنوان وشريط التشخيص */
  function listFitsAt(el, last, size) {
    el.style.fontSize = size + 'px';
    var box = el.getBoundingClientRect();
    return last.getBoundingClientRect().bottom <= box.bottom - 2;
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
      if (listFitsAt(el, last, sizes[mid])) { best = mid; hi = mid - 1; }
      else { lo = mid + 1; }
    }
    el.style.fontSize = (best >= 0 ? sizes[best] : sizes[sizes.length - 1]) + 'px';
  }

  /* نقرة/رفع الإصبع/لمس: نفس التفعيل. مؤشر التلفاز قد لا يرسل click،
     والنقر الذي يلي رفع الإصبع يُتجاهل حتى لا يُفعّل الصف مرتين. */
  function onActivate(which, i, ev) {
    var t = now();
    if (ev && ev.type === 'touchend' && ev.preventDefault) ev.preventDefault();
    if (ev && ev.type === 'click' && t - lastUp < 900) return;
    if (ev && (ev.type === 'mouseup' || ev.type === 'touchend')) lastUp = t;
    if (which === 'u') { S.uSel = i; paint('u', i, false); unitPick(); }
    else { S.lSel = i; paint('l', i, false); lessonPick(); }
  }

  /* ===== الشاشات ===== */
  function show(name) {
    $('screenHome').className = 'screen' + (name === 'home' ? '' : ' hide');
    $('screenLessons').className = 'screen' + (name === 'lessons' ? '' : ' hide');
    $('screenQ').className = 'screen' + (name === 'q' ? '' : ' hide');
    $('boot').className = 'screen hide';
    S.screen = name;
    if (name === 'home') { fitList('u'); paint('u', S.uSel, true); }
    else if (name === 'lessons') { fitList('l'); paint('l', S.lSel, true); }
    else {
      var card = $('qCard');
      if (card && card.focus) {
        progFocus = true;
        try { card.focus(); } catch (e) {}
        progFocus = false;
      }
    }
  }

  function renderUnits() {
    var nodes = [makeRow('u', 0, 'كل البنك — كل الوحدات', B.total + ' سؤالًا')];
    for (var i = 0; i < B.units.length; i++) {
      nodes.push(makeRow('u', i + 1, B.units[i].name, B.units[i].n + ' سؤالًا'));
    }
    setKids($('unitList'), nodes);
    paint('u', S.uSel, false);
    fitList('u');
  }

  function lessonsOf(ui) {
    var out = [];
    for (var i = 0; i < B.q.length; i++) if (B.q[i].u === ui) out.push(B.q[i]);
    return out;
  }

  function renderLessons(ui) {
    var u = B.units[ui];
    var nodes = [makeRow('l', 0, 'كل دروس ' + u.name, u.n + ' سؤالًا')];
    for (var i = 0; i < u.lessons.length; i++) {
      nodes.push(makeRow('l', i + 1, u.lessons[i].name, u.lessons[i].n + ' سؤالًا'));
    }
    $('unitTitle').innerHTML = u.name;
    $('unitSub').innerHTML = 'اختر درسًا للشرح';
    setKids($('lessonList'), nodes);
    paint('l', S.lSel, false);
    fitList('l');
  }

  function lessonQuestions(ui, li) {
    var out = [];
    for (var i = 0; i < B.q.length; i++) if (B.q[i].u === ui && B.q[i].l === li) out.push(B.q[i]);
    return out;
  }

  /* ===== شاشة السؤال ===== */
  function startQuestions(list, label, ui) {
    S.qs = list;
    S.qi = 0;
    S.rev = false;
    S.label = label;
    S.unit = ui;
    show('q');
    renderQ();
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

  function renderQ() {
    var q = S.qs[S.qi];
    $('qPos').innerHTML = 'سؤال ' + (S.qi + 1) + ' من ' + S.qs.length;
    $('qMeta').innerHTML = S.label;

    var h = '<div class="qtext">' + q.h + '</div>';
    if (q.img) h += '<div class="figwrap"><img src="' + q.img + '" alt=""></div>';
    h += partsHtml(q);
    var o = q.o || [];
    for (var i = 0; i < o.length; i++) {
      h += '<div class="opt" data-i="' + i + '"><span class="ltr">' + LETTERS[i] + '</span>' + o[i] + '</div>';
    }
    $('qBody').innerHTML = h;

    /* الشكل يبقى مخفيًا حتى يجهز، فلا يظهر إطار أبيض فارغ، ثم يُعاد القياس */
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

    applyReveal();
    fit();
    preloadNext();
  }

  /* إظهار/إخفاء الإجابة لا يعيد رسم السؤال، فلا يعاد تحميل الصورة ولا القياس الكامل */
  function applyReveal() {
    var q = S.qs[S.qi];
    var divs = $('qBody').getElementsByTagName('div'), i;
    for (i = 0; i < divs.length; i++) {
      if (divs[i].className.indexOf('opt') === 0) {
        var idx = parseInt(divs[i].getAttribute('data-i'), 10);
        divs[i].className = 'opt' + (S.rev && idx === q.ai ? ' correct' : '');
      }
    }
    var box = $('answerBox');
    if (S.rev) { box.innerHTML = answerHtml(q); box.className = 'answer'; }
    else { box.innerHTML = ''; box.className = 'answer hide'; }
    $('qScroll').className = scrollClass();
    $('qHint').innerHTML = S.rev ? HINT_ON : HINT_OFF;
  }

  /* تحميل شكل السؤال التالي مسبقًا حتى لا يتأخر عند الانتقال */
  var preloaded = {};
  function preloadNext() {
    var n = S.qs[S.qi + 1];
    if (!n || !n.img || preloaded[n.img]) return;
    preloaded[n.img] = 1;
    var im = new Image();
    im.src = n.img;
  }

  /* صنف منطقة السؤال: مع الإجابة يصغر الشكل ليفسح مجالًا لخط أكبر */
  function scrollClass(extra) {
    return 'qscroll' + (S.rev ? ' reveal' : '') + (extra ? ' ' + extra : '');
  }

  function contentH() {
    var body = $('qBody'), ans = $('answerBox');
    var box = $('qScroll');
    var top = body.getBoundingClientRect().top;
    var last = (ans.className.indexOf('hide') < 0) ? ans : body;
    var bottom = last.getBoundingClientRect().bottom;
    var h = bottom - top;
    if (!h || h < 0) h = box.clientHeight;
    return h;
  }

  function fitsAt(box, size) {
    box.style.fontSize = size + 'px';
    return contentH() <= box.clientHeight - 4;
  }

  /* أكبر خط يدخل الشاشة — بحث ثنائي بدل عشرين قياسًا متتاليًا، ثم توسيط رأسي */
  function fit() {
    var box = $('qScroll');
    if (!box.clientHeight) return; /* الشاشة مخفية الآن: لا قياس */
    box.className = scrollClass();
    box.style.paddingTop = '0px';

    var sizes = [], s;
    for (s = 64; s >= 24; s -= 2) sizes.push(s);

    /* sizes من الأكبر إلى الأصغر: أول حجم يدخل هو المطلوب، فالبحث يتجه يسارًا عند النجاح */
    var lo = 0, hi = sizes.length - 1, best = -1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (fitsAt(box, sizes[mid])) { best = mid; hi = mid - 1; }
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

  function toggleAnswer() {
    S.rev = !S.rev;
    applyReveal();
    fit();
  }

  function step(d) {
    var n = clamp(S.qi + d, 0, S.qs.length - 1);
    if (n === S.qi) return;
    S.qi = n;
    S.rev = false;
    renderQ();
  }

  function back() {
    if (S.screen === 'q') {
      if (S.unit >= 0) show('lessons');
      else show('home');
      return;
    }
    if (S.screen === 'lessons') show('home');
  }

  function unitPick() {
    if (S.uSel === 0) { startQuestions(B.q, 'كل البنك', -1); return; }
    var ui = S.uSel - 1;
    S.unit = ui;
    S.lSel = 0;
    renderLessons(ui);
    show('lessons');
  }

  function lessonPick() {
    var ui = S.unit;
    var u = B.units[ui];
    if (S.lSel === 0) { startQuestions(lessonsOf(ui), u.name, ui); return; }
    var li = S.lSel - 1;
    startQuestions(lessonQuestions(ui, li), u.name + ' · ' + u.lessons[li].name, ui);
  }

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

  /* الريموت: ▲▼ بين صفوف القائمة، ◀▶ بين الأسئلة، OK اختيار، رجوع لأعلى مستوى */
  function onKey(e) {
    if (!e) return;
    var k = keyOf(e);
    showKey(e, k, 'keydown');
    if (!k) return;
    var handled = true;
    if (k === 461 || k === 8 || k === 27) { back(); }
    else if (S.screen === 'q') {
      if (k === 13 || k === 32) { toggleAnswer(); }
      else if (k === 39 || k === 40 || k === 34) { step(1); }
      else if (k === 37 || k === 38 || k === 33) { step(-1); }
      else handled = false;
    } else {
      if (k === 13 || k === 32) { if (S.screen === 'home') unitPick(); else lessonPick(); }
      else if (k === 38 || k === 37) { move(-1); }
      else if (k === 40 || k === 39) { move(1); }
      else handled = false;
    }
    if (handled) {
      if (e.preventDefault) e.preventDefault();
      if (e.stopPropagation) e.stopPropagation();
      return false;
    }
  }

  /* لو أرسل الريموت الضغطة عند رفع الإصبع فقط، يظهر ذلك في سطر التشخيص */
  function onKeyUp(e) {
    if (!e) return;
    showKey(e, keyOf(e), 'keyup');
  }

  if (document.addEventListener) {
    document.addEventListener('keydown', onKey, false);
    document.addEventListener('keyup', onKeyUp, false);
    window.onresize = function () {
      if (S.screen === 'home') fitList('u');
      else if (S.screen === 'lessons') fitList('l');
      else fit();
    };
  } else if (document.attachEvent) {
    document.attachEvent('onkeydown', onKey);
    document.attachEvent('onkeyup', onKeyUp);
  }

  renderUnits();
  show('home');

  /* إن حملت الخطوط بعد أول رسم، يُعاد القياس على المقاس الصحيح */
  try {
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(function () { try { fit(); } catch (e) {} });
    }
  } catch (e2) {}
})();
