/* ============================================================
   منصة السلطان التعليمية — شريط المنصة
   يُركَّب بسطر واحد بعد وسم <body> في كل صفحة:
       <script src="platform.js"></script>
   الإعداد الوحيد لكل تطبيق: المتغير GRADE تحت
   (g2 = تانية إعدادي، g3 = تالتة ابتدائي).

   الشريط واحد بس: اللوجو + «المنهج» + «البنك» + «الامتحان».
   اختيار الصف وحجم الخط (A− / A+) اتنقلوا جوه قائمة المنهج.
   ============================================================ */
(function () {
  'use strict';

  var HUB = 'https://sultansoliman.github.io/';
  var GRADE = 'g2';

  var GRADES = [
    { id: 'g2', name: 'تانية إعدادي', short: '٢ إعدادي' },
    { id: 'g3', name: 'تالتة ابتدائي', short: '٣ ابتدائي' }
  ];

  /* درجات حجم الخط: الافتراضي في النص */
  var FS_KEY = 'sultan.fontStep.v1';
  var FS_STEPS = [0.90, 0.95, 1, 1.06, 1.12];
  var FS_DEFAULT = 2;

  var MARK =
    '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4 57 14.6 32 25.2 7 14.6z" fill="#E2A93B"/>' +
    '<path d="M21 19.4v6.4c0 2.4 4.9 4.3 11 4.3s11-1.9 11-4.3v-6.4" fill="#C9902E"/>' +
    '<path d="M57 14.6v10.2" stroke="#C9902E" stroke-width="2.6" stroke-linecap="round"/>' +
    '<circle cx="57" cy="27" r="2.7" fill="#C9902E"/>' +
    '<g fill="none" stroke="#F8F5EC" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M32 35.6c-5.4-3.5-12.2-4.7-19.4-3.7V52c7.2-1 14 .2 19.4 3.7"/>' +
    '<path d="M32 35.6c5.4-3.5 12.2-4.7 19.4-3.7V52c-7.2-1-14 .2-19.4 3.7"/>' +
    '<path d="M32 35.6v20.1"/></g>' +
    '<path d="M16 57.4q16 7.4 32 0" fill="none" stroke="#E2A93B" stroke-width="3" stroke-linecap="round"/></svg>';

  if (document.querySelector('.platbar')) return;

  var here = (location.pathname.split('/').pop() || '').toLowerCase();
  var isIndex = (here === '' || here === 'index.html');
  var onBank = here === 'bank.html';
  var onExam = here === 'exam.html';

  var CSS = [
    ':root{--plat-h:46px;--fs:1;--ab:0px}',
    '.platbar{position:sticky;top:0;z-index:95;display:flex;align-items:center;gap:8px;',
    'height:var(--plat-h,46px);padding:0 10px;background:#075A5C;border-bottom:1px solid #043A3B;',
    'box-shadow:0 1px 3px #043a3b26;direction:rtl;color:#fff;font-weight:800;',
    'font-family:"Tajawal","Noto Kufi Arabic","Segoe UI",Tahoma,system-ui,sans-serif}',
    '.platbar,.platbar *{box-sizing:border-box}',
    '.platbar a,.platbar button{text-decoration:none;-webkit-tap-highlight-color:transparent;font-family:inherit}',
    '.pb-brand{display:inline-flex;align-items:center;flex:none;padding:2px;border-radius:9px}',
    '.pb-brand:hover{background:#ffffff1a}',
    '.pb-mark{width:32px;height:32px;border-radius:10px;background:#043A3B;display:grid;place-items:center;flex:none}',
    '.pb-mark svg{width:23px;height:23px;display:block}',
    '.pb-nav{margin-inline-start:auto;display:flex;gap:6px;flex:none}',
    '.pb-btn{display:inline-flex;align-items:center;gap:5px;border:1px solid #ffffff33;background:#ffffff1f;',
    'color:#fff;border-radius:999px;padding:8px 14px;font-size:13px;font-weight:800;line-height:1;',
    'cursor:pointer;white-space:nowrap}',
    '.pb-btn:hover{background:#ffffff33}',
    '.pb-btn.on{background:#F8F5EC;color:#075A5C;border-color:#F8F5EC}',
    '.pb-menu{display:inline-flex}',
    '@media(min-width:900px){.pb-menu{display:none}}',
    /* قائمة المنهج: اختيار الصف + حجم الخط */
    '.pb-extras{position:sticky;top:0;z-index:3;background:#fff;margin:0;padding:10px 12px 11px;border-bottom:1px solid #E2E8F0}',
    '.side .shead{position:sticky;top:0;z-index:4;background:#fff}',
    '.pb-xh{font-size:11.5px;font-weight:900;color:#94a3b8;letter-spacing:.4px;padding:0 4px 8px}',
    '.pb-grades{display:flex;gap:6px}',
    '.pb-grades a{flex:1 1 0;text-align:center;border:1px solid #CFDEDC;background:#fff;color:#075A5C;',
    'border-radius:11px;padding:9px 6px;font-size:12.5px;font-weight:800;text-decoration:none;line-height:1.3}',
    '.pb-grades a.on{background:#075A5C;border-color:#075A5C;color:#fff}',
    '.pb-fsrow{display:flex;align-items:center;gap:8px;margin-top:10px}',
    '.pb-fsrow .lbl{font-size:12.5px;font-weight:800;color:#475569}',
    '.pb-fsb{width:36px;height:32px;padding:0;border-radius:9px;border:1px solid #CFDEDC;background:#fff;',
    'color:#075A5C;font-family:inherit;font-size:13px;font-weight:900;line-height:1;cursor:pointer}',
    '.pb-fsb:hover{background:#EAF4F4;border-color:#B9D4D2}',
    '.pb-fsb[disabled]{opacity:.35;cursor:default;background:#fff;border-color:#DCE7E5}',
    /* الهيدر بتاع المادة يبقى ثابت تحت شريط المنصة */
    '.appbar{top:var(--plat-h,46px)}',
    '.side{top:calc(var(--ab,0px) + var(--plat-h,46px));max-height:calc(100vh - var(--ab,0px) - var(--plat-h,46px))}',
    '.tabs{top:calc(var(--ab,0px) + var(--plat-h,46px))}',
    '.tbar{top:calc(var(--ab,0px) + var(--tab,0px) + var(--plat-h,46px))}',
    '.exbar{top:calc(var(--ab,0px) + var(--plat-h,46px))}',
    '#qhost.haspass .passage{top:calc(66px + var(--plat-h,46px));max-height:calc(100vh - 90px - var(--plat-h,46px))}',
    '@media(max-width:899px){.side{top:var(--plat-h,46px);max-height:none}}',
    '@media print{.platbar{display:none}}',
    /* بلوك العنوان في الصفحة الرئيسية: عنوان واحد + سطر الترم + الشرائح */
    '.lhead{padding:13px 14px 15px!important}',
    '.lhead .lk{display:none!important}',
    '.lhead h1{margin:0!important;font-size:19px!important;line-height:1.45!important}',
    '.lhead .lterm{font-size:12px;font-weight:700;opacity:.85;margin-top:3px}',
    '.lhead .len{display:none!important}',
    '.lhead .chips{margin-top:9px!important}',
    '.lead.compact{font-size:13px!important;line-height:1.8!important;padding:9px 12px!important}',
    '@media(min-width:900px){.lhead{padding:18px 20px 20px!important}.lhead h1{font-size:24px!important}}'
  ].join('');

  var style = document.createElement('style');
  style.id = 'platbar-style';
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);

  /* ---------- الشريط ---------- */
  var chips = GRADES.map(function (g) {
    var on = g.id === GRADE;
    return '<a class="' + (on ? 'on' : '') + '" href="' + HUB + '#' + g.id + '"' +
      (on ? ' aria-current="page"' : '') + '>' + g.name + '</a>';
  }).join('');

  /* على الصفحة الرئيسية الزرار بيفتح القائمة، وعلى bank/exam بيرجّع للرئيسية */
  var menu = isIndex
    ? '<a class="pb-btn pb-menu" href="index.html" aria-label="قائمة المحتوى">☰ المنهج</a>'
    : '<a class="pb-btn" href="index.html">☰ المنهج</a>';

  var bar = document.createElement('div');
  bar.className = 'platbar';
  bar.setAttribute('dir', 'rtl');
  bar.setAttribute('role', 'navigation');
  bar.setAttribute('aria-label', 'منصة السلطان التعليمية');
  bar.innerHTML =
    '<a class="pb-brand" href="' + HUB + '" title="الرئيسية — منصة السلطان التعليمية">' +
      '<span class="pb-mark">' + MARK + '</span>' +
    '</a>' +
    '<nav class="pb-nav" aria-label="التنقل">' +
      menu +
      '<a class="pb-btn' + (onBank ? ' on' : '') + '" href="bank.html"' + (onBank ? ' aria-current="page"' : '') + '>البنك</a>' +
      '<a class="pb-btn' + (onExam ? ' on' : '') + '" href="exam.html"' + (onExam ? ' aria-current="page"' : '') + '>الامتحان</a>' +
    '</nav>';

  var body = document.body;
  body.insertBefore(bar, body.firstChild);

  /* ---------- حجم الخط ---------- */
  var step = FS_DEFAULT;
  try {
    var saved = parseInt(window.localStorage.getItem(FS_KEY), 10);
    if (!isNaN(saved) && saved >= 0 && saved < FS_STEPS.length) step = saved;
  } catch (e) { /* التخزين مقفول — نمشي بالافتراضي */ }

  var minus = null, plus = null;

  function applyFs() {
    document.documentElement.style.setProperty('--fs', String(FS_STEPS[step]));
    if (!minus || !plus) return;
    minus.disabled = step <= 0;
    plus.disabled = step >= FS_STEPS.length - 1;
    minus.setAttribute('aria-disabled', String(minus.disabled));
    plus.setAttribute('aria-disabled', String(plus.disabled));
  }

  function setStep(next) {
    next = Math.max(0, Math.min(FS_STEPS.length - 1, next));
    if (next === step) return;
    step = next;
    applyFs();
    try { window.localStorage.setItem(FS_KEY, String(step)); } catch (e) {}
  }

  document.addEventListener('click', function (ev) {
    var m = ev.target.closest ? ev.target.closest('.pb-menu') : null;
    if (m && document.getElementById('side')) {
      ev.preventDefault();
      document.body.classList.toggle('nav-open');
      return;
    }
    var b = ev.target.closest ? ev.target.closest('.pb-fsb') : null;
    if (!b) return;
    ev.preventDefault();
    setStep(step + parseInt(b.getAttribute('data-fs'), 10));
  });

  /* ---------- اختيار الصف وحجم الخط جوه قائمة المنهج ---------- */
  function injectExtras() {
    var side = document.getElementById('side');
    if (!side) return;
    if (!side.querySelector('.pb-extras')) {
      var box = document.createElement('div');
      box.className = 'pb-extras';
      box.innerHTML =
        '<div class="pb-xh">المنصة</div>' +
        '<div class="pb-grades" role="group" aria-label="الصف">' + chips + '</div>' +
        '<div class="pb-fsrow" role="group" aria-label="حجم خط الشرح والأسئلة">' +
          '<span class="lbl">حجم الخط</span>' +
          '<button class="pb-fsb" type="button" data-fs="-1" aria-label="تصغير خط الشرح والأسئلة" title="خط أصغر">A−</button>' +
          '<button class="pb-fsb" type="button" data-fs="1" aria-label="تكبير خط الشرح والأسئلة" title="خط أكبر">A+</button>' +
        '</div>';
      var head = side.querySelector('.shead');
      if (head && head.parentNode === side) head.insertAdjacentElement('afterend', box);
      else side.insertBefore(box, side.firstChild);
      var hh = head ? head.offsetHeight : 0;
      box.style.top = hh + 'px';
    }
    minus = side.querySelector('.pb-fsb[data-fs="-1"]');
    plus = side.querySelector('.pb-fsb[data-fs="1"]');
    applyFs();
  }

  applyFs();

  /* قائمة المحتوى بتترسم بعد تحميل الصفحة، فبنستنى الـDOM وبنراقب التغييرات */
  /* القائمة على الموبايل position:fixed، فلازم تبدأ تحت الشريط */
  function placeSide() {
    var side = document.getElementById('side');
    if (!side) return;
    if (window.getComputedStyle(side).position === 'fixed') {
      side.style.top = 'var(--plat-h,46px)';
      side.style.maxHeight = 'calc(100vh - var(--plat-h,46px))';
    } else {
      side.style.top = '';
      side.style.maxHeight = '';
    }
  }

  function boot() { placeSide(); injectExtras(); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', boot);
  setTimeout(boot, 400);
  setTimeout(boot, 1200);

  if (window.MutationObserver) {
    new MutationObserver(boot).observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- ارتفاع الشريط للـsticky ---------- */
  function sync() {
    var h = bar.offsetHeight;
    if (h > 0) document.documentElement.style.setProperty('--plat-h', h + 'px');
  }
  sync();
  window.addEventListener('load', sync);
  window.addEventListener('resize', sync);
  window.addEventListener('resize', placeSide);
  window.addEventListener('orientationchange', sync);
})();
