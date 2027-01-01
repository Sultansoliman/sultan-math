/* ============================================================
   منصة السلطان التعليمية — شريط المنصة
   يُركَّب بسطر واحد بعد وسم <body> في كل صفحة:
       <script src="platform.js"></script>
   الإعداد الوحيد لكل تطبيق: المتغير GRADE تحت
   (g2 = تانية إعدادي، g3 = تالتة ابتدائي).
   الشريط ثابت فوق هيدر المادة، والهيدر بيفضل ثابت تحته،
   والقائمة الجانبية والتبويبات بتفضل مكانها.
   ============================================================ */
(function () {
  'use strict';

  var HUB = 'https://sultansoliman.github.io/';
  var GRADE = 'g2';

  var GRADES = [
    { id: 'g2', name: 'تانية إعدادي', short: '٢ إعدادي' },
    { id: 'g3', name: 'تالتة ابتدائي', short: '٣ ابتدائي' }
  ];

  if (document.querySelector('.platbar')) return;

  var CSS = [
    ':root{--plat-h:40px}',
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
    '.pb-mark svg{width:13px;height:13px;display:block}',
    '.pb-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pb-nav{margin-inline-start:auto;display:flex;gap:6px;flex:none}',
    '.pb-chip{display:inline-flex;align-items:center;justify-content:center;border:1px solid #CFDEDC;',
    'background:#fff;color:#075A5C;border-radius:999px;padding:4px 10px;font-size:11.5px;',
    'font-weight:800;line-height:1.5;white-space:nowrap}',
    '.pb-chip:hover{background:#EAF4F4;border-color:#B9D4D2}',
    '.pb-chip.on{background:#075A5C;border-color:#075A5C;color:#fff}',
    '.pb-short{display:none}',
    '@media(max-width:560px){',
    '.pb-name{font-size:12px}.pb-long{display:none}.pb-short{display:inline}.pb-chip{padding:4px 9px}',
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
        '<svg viewBox="0 0 32 32"><path d="M9 21l4-10 3 7 3-7 4 10" fill="none" stroke="#fff" ' +
        'stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</span>' +
      '<span class="pb-name">منصة السلطان التعليمية</span>' +
    '</a>' +
    '<nav class="pb-nav" aria-label="الصفوف">' + chips + '</nav>';

  var body = document.body;
  body.insertBefore(bar, body.firstChild);

  function sync() {
    var h = bar.offsetHeight;
    if (h > 0) document.documentElement.style.setProperty('--plat-h', h + 'px');
  }
  sync();
  window.addEventListener('load', sync);
  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', sync);
})();
