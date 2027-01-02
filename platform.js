/* ============================================================
   منصة السلطان التعليمية — شريط المنصة
   يُركَّب بسطر واحد بعد وسم <body> في كل صفحة:
       <script src="platform.js"></script>
   الإعداد الوحيد لكل تطبيق: المتغير GRADE تحت
   (g2 = تانية إعدادي، g3 = تالتة ابتدائي).

   فيه كمان زرار A− / A+ بيتحكم في مقاس خط الشرح والأسئلة
   (متغير --fs اللي بيستخدمه type.css) وبيحفظ الاختيار على الجهاز.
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

  if (document.querySelector('.platbar')) return;

  var CSS = [
    ':root{--plat-h:40px;--fs:1}',
    '.platbar{position:sticky;top:0;z-index:95;display:flex;align-items:center;gap:8px;',
    'height:var(--plat-h,40px);padding:0 10px;background:#F8F5EC;border-bottom:1px solid #D8E4E2;',
    'box-shadow:0 1px 2px #043a3b14;direction:rtl;color:#075A5C;font-weight:800;',
    'font-family:"Tajawal","Noto Kufi Arabic","Segoe UI",Tahoma,system-ui,sans-serif}',
    '.platbar,.platbar *{box-sizing:border-box}',
    '.platbar a{text-decoration:none;-webkit-tap-highlight-color:transparent}',
    '.pb-brand{display:inline-flex;align-items:center;gap:6px;min-width:0;color:#075A5C;',
    'font-size:12.5px;font-weight:900;border-radius:8px;padding:3px 6px;margin-inline-start:-6px}',
    '.pb-brand:hover{background:#E7EFED}',
    '.pb-mark{width:19px;height:19px;border-radius:6px;background:#075A5C;display:grid;place-items:center;flex:none}',
    '.pb-mark svg{width:17px;height:17px;display:block}',
    '.pb-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pb-name-s{display:none;white-space:nowrap}',
    '@media(max-width:430px){.pb-name{display:none}.pb-name-s{display:inline}}',
    '.pb-fs{display:flex;gap:4px;flex:none;margin-inline-start:6px}',
    '.pb-fsb{width:26px;height:26px;padding:0;border-radius:8px;border:1px solid #CFDEDC;background:#fff;',
    'color:#075A5C;font-family:inherit;font-size:12px;font-weight:900;line-height:1;',
    'display:grid;place-items:center;cursor:pointer}',
    '.pb-fsb:hover{background:#EAF4F4;border-color:#B9D4D2}',
    '.pb-fsb:active{transform:translateY(1px)}',
    '.pb-fsb[disabled]{opacity:.35;cursor:default;background:#fff;border-color:#DCE7E5}',
    '.pb-nav{margin-inline-start:auto;display:flex;gap:6px;flex:none}',
    '.pb-chip{display:inline-flex;align-items:center;justify-content:center;border:1px solid #CFDEDC;',
    'background:#fff;color:#075A5C;border-radius:999px;padding:4px 10px;font-size:11.5px;',
    'font-weight:800;line-height:1.5;white-space:nowrap}',
    '.pb-chip:hover{background:#EAF4F4;border-color:#B9D4D2}',
    '.pb-chip.on{background:#075A5C;border-color:#075A5C;color:#fff}',
    '.pb-short{display:none}',
    '@media(max-width:560px){',
    '.pb-name{font-size:12px}.pb-long{display:none}.pb-short{display:inline}.pb-chip{padding:4px 9px}',
    '.pb-fsb{width:24px;height:24px;font-size:11.5px}.pb-fs{gap:3px;margin-inline-start:4px}',
    '}',
    '@media(max-width:359px){.pb-name{display:none}}',
    /* الهيدر بتاع المادة يبقى ثابت تحت شريط المنصة */
    '.appbar{top:var(--plat-h,40px)}',
    '.side{top:calc(var(--ab,48px) + var(--plat-h,40px));max-height:calc(100vh - var(--ab,48px) - var(--plat-h,40px))}',
    '.tabs{top:calc(var(--ab,48px) + var(--plat-h,40px))}',
    '.tbar{top:calc(var(--ab,48px) + var(--tab,0px) + var(--plat-h,40px))}',
    '.exbar{top:calc(var(--ab,40px) + var(--plat-h,40px))}',
    '#qhost.haspass .passage{top:calc(66px + var(--plat-h,40px));max-height:calc(100vh - 90px - var(--plat-h,40px))}',
    '@media(max-width:899px){.side{top:var(--plat-h,40px);max-height:none}}',
    '@media print{.platbar{display:none}}'
  ].join('');

  var style = document.createElement('style');
  style.id = 'platbar-style';
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);

  var chips = GRADES.map(function (g) {
    var on = g.id === GRADE;
    return '<a class="pb-chip' + (on ? ' on' : '') + '" href="' + HUB + '#' + g.id + '"' +
      (on ? ' aria-current="page"' : '') + '>' +
      '<span class="pb-long">' + g.name + '</span>' +
      '<span class="pb-short">' + g.short + '</span>' +
      '</a>';
  }).join('');

  var bar = document.createElement('div');
  bar.className = 'platbar';
  bar.setAttribute('dir', 'rtl');
  bar.setAttribute('role', 'navigation');
  bar.setAttribute('aria-label', 'منصة السلطان التعليمية');
  bar.innerHTML =
    '<a class="pb-brand" href="' + HUB + '" title="الرئيسية — منصة السلطان التعليمية">' +
      '<span class="pb-mark" aria-hidden="true">' +
        '<svg viewBox="0 0 64 64"><path d="M32 4 57 14.6 32 25.2 7 14.6z" fill="#E0A93B"/>' +
        '<path d="M21 19.4v6.4c0 2.4 4.9 4.3 11 4.3s11-1.9 11-4.3v-6.4" fill="#C9902E"/>' +
        '<path d="M57 14.6v10.2" stroke="#C9902E" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="57" cy="27" r="2.7" fill="#C9902E"/>' +
        '<g fill="none" stroke="#F8F5EC" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M32 35.6c-5.4-3.5-12.2-4.7-19.4-3.7V52c7.2-1 14 .2 19.4 3.7"/>' +
        '<path d="M32 35.6c5.4-3.5 12.2-4.7 19.4-3.7V52c-7.2-1-14 .2-19.4 3.7"/>' +
        '<path d="M32 35.6v20.1"/></g>' +
        '<path d="M16 57.4q16 7.4 32 0" fill="none" stroke="#E0A93B" stroke-width="3" stroke-linecap="round"/></svg>' +
      '</span>' +
      '<span class="pb-name">منصة السلطان التعليمية</span>' +
      '<span class="pb-name-s">منصة السلطان</span>' +
    '</a>' +
    '<div class="pb-fs" role="group" aria-label="حجم خط الشرح والأسئلة">' +
      '<button class="pb-fsb" type="button" data-fs="-1" aria-label="تصغير خط الشرح والأسئلة" title="خط أصغر">A−</button>' +
      '<button class="pb-fsb" type="button" data-fs="1" aria-label="تكبير خط الشرح والأسئلة" title="خط أكبر">A+</button>' +
    '</div>' +
    '<nav class="pb-nav" aria-label="الصفوف">' + chips + '</nav>';

  var body = document.body;
  body.insertBefore(bar, body.firstChild);

  /* ---------- حجم الخط ---------- */
  var step = FS_DEFAULT;
  try {
    var saved = parseInt(window.localStorage.getItem(FS_KEY), 10);
    if (!isNaN(saved) && saved >= 0 && saved < FS_STEPS.length) step = saved;
  } catch (e) { /* التخزين مقفول — نمشي بالافتراضي */ }

  var minus = bar.querySelector('.pb-fsb[data-fs="-1"]');
  var plus = bar.querySelector('.pb-fsb[data-fs="1"]');

  function applyFs() {
    document.documentElement.style.setProperty('--fs', String(FS_STEPS[step]));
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

  bar.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('.pb-fsb') : null;
    if (!b) return;
    ev.preventDefault();
    setStep(step + parseInt(b.getAttribute('data-fs'), 10));
  });

  applyFs();

  /* ---------- ارتفاع الشريط للـsticky ---------- */
  function sync() {
    var h = bar.offsetHeight;
    if (h > 0) document.documentElement.style.setProperty('--plat-h', h + 'px');
  }
  sync();
  window.addEventListener('load', sync);
  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', sync);
})();
