/* وضع الشرح على التلفاز — جافاسكربت ES5 فقط: بلا ?. ولا ?? ولا وحدات ES ولا دوال سهمية */
(function () {
  'use strict';

  var B = window.TV_BANK;
  if (!B || !B.q || !B.q.length) {
    var boot = document.getElementById('boot');
    if (boot) boot.innerHTML = '<div class="bootmsg">تعذر تحميل بنك الأسئلة.</div>';
    return;
  }

  var LETTERS = ['A', 'B', 'C', 'D'];
  var S = { screen: 'home', uSel: 0, lSel: 0, qs: [], qi: 0, rev: false, label: '', unit: -1 };

  function $(id) { return document.getElementById(id); }

  function show(name) {
    $('screenHome').className = 'screen' + (name === 'home' ? '' : ' hide');
    $('screenLessons').className = 'screen' + (name === 'lessons' ? '' : ' hide');
    $('screenQ').className = 'screen' + (name === 'q' ? '' : ' hide');
    $('boot').className = 'screen hide';
    S.screen = name;
  }

  function rowHtml(isSel, title, count) {
    return '<li class="row' + (isSel ? ' sel' : '') + '"><span class="cnt">' + count + '</span>' + title + '</li>';
  }

  /* ===== شاشة الوحدات ===== */
  function renderUnits() {
    var html = rowHtml(S.uSel === 0, 'كل البنك — كل الوحدات', B.total + ' سؤالًا');
    for (var i = 0; i < B.units.length; i++) {
      html += rowHtml(S.uSel === i + 1, B.units[i].name, B.units[i].n + ' سؤالًا');
    }
    $('unitList').innerHTML = html;
  }

  /* ===== شاشة الدروس داخل الوحدة ===== */
  function lessonsOf(ui) {
    var out = [];
    for (var i = 0; i < B.q.length; i++) if (B.q[i].u === ui) out.push(B.q[i]);
    return out;
  }

  function renderLessons(ui) {
    var u = B.units[ui];
    var html = rowHtml(S.lSel === 0, 'كل دروس ' + u.name, u.n + ' سؤالًا');
    for (var i = 0; i < u.lessons.length; i++) {
      html += rowHtml(S.lSel === i + 1, u.lessons[i].name, u.lessons[i].n + ' سؤالًا');
    }
    $('unitTitle').innerHTML = u.name;
    $('unitSub').innerHTML = 'اختر درسًا للشرح';
    $('lessonList').innerHTML = html;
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
    if (!q.st.length) return '';
    var h = '<div class="parts">';
    for (var i = 0; i < q.st.length; i++) {
      h += '<div class="part"><span class="pnum">(' + (i + 1) + ')</span> ' + q.st[i].p + '</div>';
    }
    return h + '</div>';
  }

  function answerHtml(q) {
    var h = '<div class="lbl">الإجابة النموذجية</div>';
    if (q.a.length) h += '<div class="ans">' + q.a.join('<br>') + '</div>';
    for (var i = 0; i < q.st.length; i++) {
      h += '<div class="step"><span class="p">(' + (i + 1) + ') ' + q.st[i].p + '</span><br>' +
           '<span class="a">' + q.st[i].a + '</span></div>';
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
    if (q.o.length) {
      for (var i = 0; i < q.o.length; i++) {
        var cls = 'opt' + (S.rev && i === q.ai ? ' correct' : '');
        h += '<div class="' + cls + '"><span class="ltr">' + LETTERS[i] + '</span>' + q.o[i] + '</div>';
      }
    }
    $('qBody').innerHTML = h;
    /* الشكل يحتاج إعادة قياس بعد تحميله، وإخفاؤه إن فشل تحميله */
    var fig = $('qBody').getElementsByTagName('img')[0];
    if (fig) {
      fig.onload = function () { fit(); };
      fig.onerror = function () {
        var wrap = fig.parentNode;
        if (wrap && wrap.className.indexOf('figwrap') >= 0) wrap.style.display = 'none';
        fit();
      };
    }

    var box = $('answerBox');
    if (S.rev) {
      box.innerHTML = answerHtml(q);
      box.className = 'answer';
    } else {
      box.innerHTML = '';
      box.className = 'answer hide';
    }
    $('qHint').innerHTML = S.rev
      ? 'OK لإخفاء الإجابة · → السؤال التالي · ← السؤال السابق · رجوع للقائمة'
      : 'OK لإظهار الإجابة · → السؤال التالي · ← السؤال السابق · رجوع للقائمة';
    fit();
  }

  /* تصغير الخط حتى يدخل المحتوى كله في الشاشة */
  /* ارتفاع المحتوى الفعلي داخل منطقة السؤال */
  function contentH() {
    var body = $('qBody'), ans = $('answerBox'), box = $('qScroll');
    var top = body.getBoundingClientRect().top;
    var last = (ans.className.indexOf('hide') < 0) ? ans : body;
    var bottom = last.getBoundingClientRect().bottom;
    var h = bottom - top;
    if (!h || h < 0) h = box.clientHeight;
    return h;
  }

  /* تصغير الخط حتى يدخل المحتوى كله في الشاشة، ثم توسيطه رأسيًا */
  function fit() {
    var box = $('qScroll');
    if (!box.clientHeight) return; /* الشاشة مخفية الآن: لا قياس */
    box.className = 'qscroll';
    box.style.paddingTop = '0px';
    var size = 64;
    box.style.fontSize = size + 'px';
    var guard = 0;
    var h = contentH();
    while (size > 24 && h > box.clientHeight - 4 && guard < 60) {
      size -= 2;
      box.style.fontSize = size + 'px';
      h = contentH();
      guard++;
    }
    if (h > box.clientHeight - 4) {
      box.className = 'qscroll scroll';
      return;
    }
    var spare = box.clientHeight - h;
    if (spare > 4) box.style.paddingTop = Math.floor(spare / 2) + 'px';
  }

  function toggleAnswer() {
    S.rev = !S.rev;
    renderQ();
  }

  function step(d) {
    var n = S.qi + d;
    if (n < 0) n = 0;
    if (n > S.qs.length - 1) n = S.qs.length - 1;
    if (n === S.qi) return;
    S.qi = n;
    S.rev = false;
    renderQ();
  }

  function back() {
    if (S.screen === 'q') {
      if (S.unit >= 0) { renderLessons(S.unit); show('lessons'); }
      else { show('home'); }
      return;
    }
    if (S.screen === 'lessons') { show('home'); return; }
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
      S.uSel += d;
      if (S.uSel < 0) S.uSel = 0;
      if (S.uSel > B.units.length) S.uSel = B.units.length;
      renderUnits();
      return;
    }
    if (S.screen === 'lessons') {
      var max = B.units[S.unit].lessons.length;
      S.lSel += d;
      if (S.lSel < 0) S.lSel = 0;
      if (S.lSel > max) S.lSel = max;
      renderLessons(S.unit);
    }
  }

  function onKey(e) {
    var k = e.keyCode || e.which;
    if (!k) return;
    var done = true;
    if (k === 461 || k === 8 || k === 27) { back(); }
    else if (S.screen === 'q') {
      if (k === 13) toggleAnswer();
      else if (k === 39 || k === 40 || k === 34) step(1);
      else if (k === 37 || k === 38 || k === 33) step(-1);
      else done = false;
    } else {
      if (k === 13) { if (S.screen === 'home') unitPick(); else lessonPick(); }
      else if (k === 38 || k === 37) move(-1);
      else if (k === 40 || k === 39) move(1);
      else done = false;
    }
    if (done) { if (e.preventDefault) e.preventDefault(); }
  }

  /* لمس/فأرة للاختبار على الحاسب: نفس الاختيار بالنقر */
  function wireClicks() {
    $('unitList').onclick = function (ev) {
      var t = ev.target;
      while (t && t.tagName !== 'LI') t = t.parentNode;
      if (!t) return;
      var i = 0, n = t;
      while ((n = n.previousSibling)) if (n.tagName === 'LI') i++;
      S.uSel = i;
      unitPick();
    };
    $('lessonList').onclick = function (ev) {
      var t = ev.target;
      while (t && t.tagName !== 'LI') t = t.parentNode;
      if (!t) return;
      var i = 0, n = t;
      while ((n = n.previousSibling)) if (n.tagName === 'LI') i++;
      S.lSel = i;
      lessonPick();
    };
  }

  if (document.addEventListener) document.addEventListener('keydown', onKey, false);
  else if (document.attachEvent) document.attachEvent('onkeydown', onKey);

  renderUnits();
  wireClicks();
  show('home');
})();
