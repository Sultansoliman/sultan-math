/* ===== shell للتطبيق — نفس الملف ينفع لأي مادة، البيانات في data.js ===== */
(function(){
'use strict';
var S=window.SUBJECT, Q=S.Q||[], E=S.E||[], PASS=S.passPct||80, UNITS=S.units||[];
var KEY='sultan.'+(S.key||'subject')+'.v1';
var ALL=[];
UNITS.forEach(function(u){u.lessons.forEach(function(l){l.u=u.n;l.unitId=u.id;l.g=ALL.length+1;ALL.push(l);});});
var LETTERS=['أ','ب','ج','د','هـ'];
var TYPE={mcq:'اختيار من متعدد',tf:'صح أو خطأ',fill:'أكمل',term:'تحديد المصطلح'};
var WORDS=['','الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة'];
var RUN=null;

function el(id){return document.getElementById(id);}
function ar(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];});}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function attr(s){return esc(s).replace(/"/g,'&quot;');}
function norm(s){
 s=(s||'').toString().toLowerCase();
 s=s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'');
 s=s.replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647');
 s=s.replace(/[\u060C\u061B\u061F.,!?:;()\-_\/"'\u00AB\u00BB\u2013\u2014]/g,'');
 s=s.replace(/\s+/g,'').replace(/^\u0627\u0644/,'');
 return s;
}
function ansToks(s){
 s=(s||'').toString().toLowerCase();
 s=s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'');
 s=s.replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647');
 s=s.replace(/[\u060C\u061B\u061F.,!?:;()\-_\/"'\u00AB\u00BB]/g,' ');
 return s.split(/\s+/).filter(function(w){return w;}).map(function(w){return w.replace(/^\u0627\u0644/,'');});
}
function sameSet(a,b){
 if(a.length!==b.length)return false;
 return a.slice().sort().join('|')===b.slice().sort().join('|');
}
function ansOk(o,v){
 if(!v)return false;
 var n=norm(v);
 if(o.f&&o.f.some(function(a){return norm(a)===n;}))return true;
 if(o.f){
  var vt=ansToks(v);
  if(vt.length&&o.f.some(function(a){return sameSet(ansToks(a),vt);}))return true;
 }
 return false;
}

function shuffle(a){var c=a.slice();for(var i=c.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=c[i];c[i]=c[j];c[j]=t;}return c;}
function pick(a,n){return shuffle(a).slice(0,n);}
function byId(id){for(var i=0;i<ALL.length;i++)if(ALL[i].id===id)return ALL[i];return null;}
function unitById(id){for(var i=0;i<UNITS.length;i++)if(UNITS[i].id===id)return UNITS[i];return null;}
function lessonOfQ(q){return ALL[q.l-1]||null;}
function unitOfQ(q){var l=lessonOfQ(q);return l?l.u:0;}

/* ---------- التقدم: على جهاز الطالب بس ---------- */
function load(){try{var p=JSON.parse(localStorage.getItem(KEY));return (p&&typeof p==='object')?p:{}}catch(e){return {};}}
function save(p){try{localStorage.setItem(KEY,JSON.stringify(p));}catch(e){}}
function best(kind,id){var p=load();return (p[kind]||{})[id]||null;}
function pc(b){return (b&&b.n)?Math.round(b.s/b.n*100):0;}
function isPass(b){return !!(b&&b.n)&&pc(b)>=PASS;}
function record(kind,id,score,total,qres){
 var p=load();p[kind]=p[kind]||{};
 var b=p[kind][id]||{s:0,n:0,a:0};
 b.a=(b.a||0)+1;
 var np=total?score/total*100:-1, op=b.n?b.s/b.n*100:-1;
 if(np>=op){b.s=score;b.n=total;}
 p[kind][id]=b;
 if(qres){p.q=p.q||{};qres.forEach(function(r){var h=p.q[r.i]||{w:0,r:0};if(r.ok){h.r++;}else{h.w++;}p.q[r.i]=h;});}
 save(p);
}
function badge(b){
 if(!b||!b.n)return '<span class="sbadge none">—</span>';
 if(isPass(b))return '<span class="sbadge ok">تم اجتياز</span>';
 return '<span class="sbadge sc">'+ar(b.s)+'/'+ar(b.n)+'</span>';
}

/* ---------- الشريط الجانبي ---------- */
function renderSide(){
 var cur=(location.hash.match(/^#\/l\/([^\/]+)/)||[])[1]||'';
 var h='<div class="shead">المحتوى<button class="sclose" data-act="close" aria-label="إغلاق">✕</button></div>';
 UNITS.forEach(function(u){
  h+='<div class="sunit"><div class="srow uh"><span class="sn">'+ar(u.n)+'</span>'
   +'<span class="st">الوحدة '+WORDS[u.n]+'<small>'+esc(u.title)+'</small></span>'
   +badge(best('u',u.id))+'</div>';
  u.lessons.forEach(function(l){
   h+='<a class="srow li'+(l.id===cur?' on':'')+'" href="#/l/'+l.id+'/exp">'
    +'<span class="sln">'+ar(l.n)+'</span><span class="st">'+esc(l.title)+'</span>'+badge(best('l',l.id))+'</a>';
  });
  h+='<a class="srow ut" href="#/u/'+u.id+'"><span class="sln">✓</span><span class="st">اختبار الوحدة</span>'+badge(best('u',u.id))+'</a>';
  h+='</div>';
 });
 h+='<div class="stests"><div class="shead">الاختبارات</div>'
  +'<a class="srow" href="#/t/adaptive"><span class="sln">ت</span><span class="st">تكيفي<small>بيركّز على اللي غلطت فيه</small></span></a>'
  +'<a class="srow" href="#/t/custom"><span class="sln">م</span><span class="st">مخصص<small>اختار الوحدة أو الدرس وعدد الأسئلة</small></span></a>'
  +'<a class="srow" href="exam.html"><span class="sln">ر</span><span class="st">ترم<small>'+esc(S.examNote||'ورقة الترم كاملة')+'</small></span></a>'
  +'<a class="srow" href="bank.html"><span class="sln">؟</span><span class="st">بنك الأسئلة<small>'+esc(S.bankNote||(ar(Q.length)+' سؤال بكل الأنواع'))+'</small></span></a>'
  +'</div>'
  +'<div class="sfoot"><button data-act="reset">مسح التقدم</button></div>';
 el('side').innerHTML=h;
}

/* ---------- بطاقة سؤال ---------- */
function qCard(q,i,res){
 var h='<div class="qcard"><div class="qtop"><span class="qtag">س '+ar(i+1)+' · '+TYPE[q.t]+'</span>'
  +(res?('<span class="sbadge '+(res.ok?'ok':'no')+'">'+(res.ok?'أصبت':'غلط')+'</span>'):'')
  +(q.p?'<span class="qpage">الكتاب ص '+ar(q.p)+'</span>':'')
  +'</div>'
  +(q.box?'<div class="qbox">من الصندوق: '+q.box+'</div>':'')
  +'<div class="qstem">'+q.q+'</div>';
 if(q.t==='mcq'){
  h+='<div class="opts">'+q.o.map(function(v,oi){
   var cls='opt';
   if(res){cls+=(oi===q.a)?' ok':''; if(typeof res.v==='number'&&res.v===oi&&oi!==q.a)cls+=' bad';}
   return '<button type="button" class="'+cls+'" data-i="'+i+'" data-v="'+oi+'"'+(res?' disabled':'')+'><span class="letter">'+LETTERS[oi]+'</span><span class="otext">'+v+'</span></button>';
  }).join('')+'</div>';
 }else if(q.t==='tf'){
  var c0='opt',c1='opt';
  if(res){
   if(res.v===0)c0+=res.ok?' ok':' bad';
   if(res.v===1)c1+=res.ok?' ok':' bad';
   if(!res.ok){if(q.a){c0+=' ok';}else{c1+=' ok';}}
  }
  h+='<div class="opts">'
   +'<button type="button" class="'+c0+'" data-i="'+i+'" data-v="0"'+(res?' disabled':'')+'><span class="letter">✔</span><span class="otext">صواب</span></button>'
   +'<button type="button" class="'+c1+'" data-i="'+i+'" data-v="1"'+(res?' disabled':'')+'><span class="letter">✘</span><span class="otext">خطأ</span></button>'
   +'</div>';
 }else{
  h+='<input class="qinput" data-i="'+i+'" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="اكتب الإجابة هنا"'+(res?' disabled value="'+attr(res.given)+'"':'')+'>';
 }
 if(res&&q.t!=='mcq'&&q.t!=='tf'){
  h+='<div class="ansline '+(res.ok?'ok':'no')+'"><b>الإجابة الصح:</b> '+esc(res.right)+'</div>';
 }
 if(res&&q.x){
  h+='<div class="ansline"><b>ليه:</b> '+q.x+'</div>';
 }
 return h+'</div>';
}

/* ---------- محرّك الاختبار ---------- */
function mark(q,v){
 if(q.t==='mcq')return {ok:v===q.a,right:q.o[q.a],given:(typeof v==='number')?q.o[v]:'',v:v};
 if(q.t==='tf')return {ok:(typeof v==='number')&&((v===0)===q.a),right:q.a?'صواب':'خطأ',given:(typeof v==='number')?(v===0?'صواب':'خطأ'):'',v:v};
 var ok=ansOk(q,v);
 return {ok:ok,right:q.ans||(q.f?q.f[0]:''),given:v||'',v:v};
}
function answeredCount(){
 var n=0;RUN.qs.forEach(function(it,i){var v=RUN.ans[i];
  if(it.q.t==='mcq'||it.q.t==='tf'){if(typeof v==='number')n++;}
  else{if(v&&String(v).trim())n++;}});
 return n;
}
function updBar(){
 var p=el('tp'),c=el('tcount');if(!p)return;
 var n=answeredCount();
 p.style.width=Math.round(n/RUN.qs.length*100)+'%';
 if(c)c.textContent='جاوبت '+ar(n)+' من '+ar(RUN.qs.length);
}
function startTest(cfg){
 RUN={qs:cfg.qs,ans:{},title:cfg.title,sub:cfg.sub,kind:cfg.kind,id:cfg.id,gen:cfg.gen,submitted:false};
 var host=el('testHost');
 host.innerHTML='<div class="tbar"><span class="tb1">'+esc(cfg.title)+'</span><span class="tb2">'+ar(cfg.qs.length)+' سؤال · النجاح من '+ar(PASS)+'٪</span><span class="tbprog"><i id="tp"></i></span></div>'
  +cfg.qs.map(function(it,i){return qCard(it.q,i,null);}).join('')
  +'<div class="tsub"><button class="bigbtn" data-act="submit">سلّم الاختبار</button><span class="cnt" id="tcount">جاوبت ٠ من '+ar(cfg.qs.length)+'</span></div>';
 updBar();
 stickY(host);
}
function submitTest(){
 if(!RUN||RUN.submitted)return;
 var n=answeredCount();
 if(n<RUN.qs.length&&!window.confirm('جاوبت '+n+' من '+RUN.qs.length+' سؤال. لو سلّمت دلوقتي الأسئلة الفاضية بتاخد صفر. تسلم؟'))return;
 RUN.submitted=true;
 var score=0,res=[],qres=[];
 RUN.qs.forEach(function(it,i){var r=mark(it.q,RUN.ans[i]);if(r.ok)score++;res.push(r);qres.push({i:it.i,ok:r.ok});});
 RUN.score=score;RUN.res=res;
 record(RUN.kind,RUN.id,score,RUN.qs.length,qres);
 renderSide();
 var pctv=Math.round(score/RUN.qs.length*100), ok=pctv>=PASS;
 var h='<div class="rbig"><div class="sc">'+ar(score)+' / '+ar(RUN.qs.length)+'</div>'
  +'<div class="pc '+(ok?'ok':'no')+'">'+ar(pctv)+'٪ — '+(ok?'ناجح ✔':'مش ناجح ✘')+'</div>'
  +'<div class="pl">النجاح من '+ar(PASS)+'٪ ('+ar(Math.ceil(RUN.qs.length*PASS/100))+' من '+ar(RUN.qs.length)+'). '
  +(ok?'اتسجّل في القائمة على إنه تم اجتيازه.':'لسه محتاج تراجع وتحاول تاني.')+'</div>'
  +'<div class="row" style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px">'
  +'<button class="bigbtn teal" data-act="new">اختبار جديد</button>'
  +'<button class="bigbtn ghost" data-act="back">رجوع</button></div></div>'
  +RUN.qs.map(function(it,i){var r=RUN.res[i];r.i=i;return qCard(it.q,i,r);}).join('');
 el('testHost').innerHTML=h;
 stickY(el('testHost'));
}

/* ---------- مشاهد ---------- */
function homeView(){
 var l0=ALL[0], qCount=Q.length, eCount=E.length;
 return '<div class="lhead"><div class="lk">'+esc(S.book)+'</div><h1>'+esc(S.title)+' — الترم الأول</h1>'
  +'<div class="len" style="direction:rtl;text-align:right">'+esc(S.sub)+'</div>'
  +'<div class="chips"><span>'+ar(UNITS.length)+' وحدات</span><span>'+ar(ALL.length)+' دروس</span><span>النجاح من '+ar(PASS)+'٪</span></div></div>'
  +'<div class="home2">'
  +'<div class="lead">اختار درس من القائمة اللي على اليمين (أو من الزرار ☰ فوق لو إنت على الموبايل). كل درس فيه ٣ تابات: <b>فيديو</b> · <b>الشرح</b> · <b>اختبارات</b>. وتحت كل وحدة فيه <b>اختبار الوحدة</b>، وفي آخر القائمة الاختبارات: <b>تكيفي</b> و<b>مخصص</b> و<b>ترم</b>.</div>'
  +'<h2><span class="n">▶</span> ابدأ من هنا</h2>'
  +'<div class="u"><a href="#/l/'+l0.id+'/exp"><div class="num">١</div><div style="flex:1"><div class="t">الدرس الأول — '+esc(l0.title)+'</div><div class="m">الشرح كامل زي الكتاب، وبعده اختبار الدرس</div></div><div class="go">افتح ←</div></a></div>'
  +'<div class="u"><a href="#/u/'+UNITS[0].id+'"><div class="num" style="background:#B45309">✓</div><div style="flex:1"><div class="t">اختبار الوحدة الأولى</div><div class="m">'+ar(Math.min(20,poolUnit(UNITS[0].n).length))+' سؤال على الوحدة كلها · الإجابات مش بتظهر غير بعد التسليم</div></div><div class="go">ابدأ ←</div></a></div>'
  +'<div class="u"><a href="#/t/adaptive"><div class="num" style="background:#4338ca">ت</div><div style="flex:1"><div class="t">اختبار تكيفي</div><div class="m">بيركّز على الأسئلة اللي غلطت فيها قبل كده</div></div><div class="go">ابدأ ←</div></a></div>'
  +'<div class="u"><a href="bank.html"><div class="num" style="background:#B45309">؟</div><div style="flex:1"><div class="t">بنك الأسئلة</div><div class="m">'+ar(qCount)+' موضوعي + '+ar(eCount)+' مقالي، بتصحيح فوري</div></div><div class="go">افتح ←</div></a></div>'
  +'<div class="u"><a href="exam.html"><div class="num" style="background:#0B7A4B">ر</div><div style="flex:1"><div class="t">'+esc(S.examTitle||'ورقة الترم')+'</div><div class="m">'+esc(S.examNote||'ورقة كاملة على مواصفة الامتحان')+'</div></div><div class="go">ابدأ ←</div></a></div>'
  +'<div class="lead" style="margin-top:14px">تقدمك ودرجاتك محفوظة على جهازك إنت بس — مفيش حساب، مفيش سيرفر، ومفيش أي بيانات بتطلع من المتصفح. لو مسحت بيانات المتصفح أو فتحت من جهاز تاني هتبدأ من الأول.</div>'
  +'<div class="foot">'+esc(S.foot||('المصدر: '+S.book))+'</div>'
  +'</div>';
}
function videoPanel(l){
 if(l.video){
  var m=String(l.video).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  var id=m?m[1]:'';
  return '<div class="vbox">'+(id?'<div class="vframe"><iframe src="https://www.youtube-nocookie.com/embed/'+id+'" title="'+esc(l.title)+'" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture" allowfullscreen loading="lazy"></iframe></div>':'')
   +'<a class="vlink" href="'+esc(l.video)+'" target="_blank" rel="noopener">افتح الفيديو على يوتيوب ↗</a></div>';
 }
 return '<div class="vbox"><div class="vempty"><div class="i">▶</div><div class="t">الفيديو لسه مش متاح</div>'
  +'<div class="m">فيديو الدرس هيتضاف هنا أول ما يتبعت اللينك. لحد ساعتها، الشرح مكتوب كامل في تاب <b>الشرح</b>، والأسئلة في تاب <b>اختبارات</b>.</div></div></div>';
}
function lessonView(l,tab){
 var i=ALL.indexOf(l), prev=ALL[i-1], next=ALL[i+1];
 var b=best('l',l.id);
 var tabs=[['video','فيديو',''],['exp','الشرح',''],['quiz','اختبارات','']];
 var h='<div class="lhead"><div class="lk">الوحدة '+WORDS[l.u]+' · الدرس '+ar(l.n)+'</div>'
  +'<h1>'+esc(l.title)+'</h1>'+(l.en?'<div class="len">'+esc(l.en)+'</div>':'')
  +(l.chips?'<div class="chips">'+l.chips+'</div>':'')+'</div>'
  +'<div class="tabs">'+tabs.map(function(t){
    return '<a class="'+(t[0]===tab?'on':'')+'" href="#/l/'+l.id+'/'+t[0]+'">'+(t[2]?t[2]+' ':'')+t[1]
     +(t[0]==='quiz'&&b?'<small>'+(isPass(b)?'تم اجتياز':ar(b.s)+'/'+ar(b.n))+'</small>':'')+'</a>';
   }).join('')+'</div>';
 if(tab==='video')h+=videoPanel(l);
 else if(tab==='quiz')h+='<div class="body" style="max-width:960px;margin:0 auto;padding:6px 12px 0">'
   +'<div class="qintro"><div class="t">اختبار الدرس '+ar(l.n)+'</div>'
   +'<div class="m">'+ar(Math.min(8,poolLesson(l).length))+' أسئلة من أسئلة الكتاب على الدرس ده، بالأنواع اللي في الكتاب (اختيار من متعدد، صح وخطأ، أكمل، تحديد المصطلح). كل سؤال بدرجة، والنجاح من '+ar(PASS)+'٪. الإجابات مش بتظهر غير لما تسلّم.</div>'
   +(b?'<div class="best">أحسن نتيجة: '+ar(b.s)+'/'+ar(b.n)+' · '+ar(pc(b))+'٪'+(isPass(b)?' · تم اجتياز ✔':'')+'</div>':'')
   +'<div class="row"><button class="bigbtn teal" data-act="start-lesson" data-id="'+l.id+'">'+(b?'اختبار جديد':'ابدأ الاختبار')+'</button></div></div>'
   +'<div id="testHost"></div></div>';
 else h+='<div class="tabpanel"><div class="body lesson">'
   +'<div class="printrow"><button class="printbtn" onclick="window.print()">🖨️ طباعة / PDF</button></div>'
   +l.html+'</div></div>';
 h+='<div class="lnav">'
  +(prev?'<a href="#/l/'+prev.id+'/exp"><span>الدرس السابق</span><b>← '+ar(prev.n)+' '+esc(prev.title)+'</b></a>':'<span></span>')
  +(next?'<a class="nx" href="#/l/'+next.id+'/exp"><span>الدرس التالي</span><b>'+ar(next.n)+' '+esc(next.title)+' →</b></a>':'<span></span>')
  +'</div>';
 return h;
}
function unitView(u){
 var b=best('u',u.id), n=Math.min(20,poolUnit(u.n).length);
 return '<div class="lhead"><div class="lk">الوحدة '+WORDS[u.n]+(u.en?' · '+esc(u.en):'')+'</div><h1>'+esc(u.title)+'</h1>'
  +'<div class="chips"><span>'+ar(u.lessons.length)+' دروس</span>'+(u.pages?'<span>ص '+u.pages+'</span>':'')+'<span>النجاح من '+ar(PASS)+'٪</span></div></div>'
  +'<div class="body" style="max-width:960px;margin:0 auto;padding:14px 12px 0">'
  +'<div class="qintro"><div class="t">اختبار الوحدة '+WORDS[u.n]+'</div>'
  +'<div class="m">'+ar(n)+' سؤال على الوحدة كلها (دروس '+ar(u.lessons[0].n)+'–'+ar(u.lessons[u.lessons.length-1].n)+'). جاوب كل حاجة وبعدين سلّم مرة واحدة — مفيش إجابة بتظهر قبل التسليم. النجاح من '+ar(PASS)+'٪.</div>'
  +(b?'<div class="best">أحسن نتيجة: '+ar(b.s)+'/'+ar(b.n)+' · '+ar(pc(b))+'٪'+(isPass(b)?' · تم اجتياز ✔':'')+'</div>':'')
  +'<div class="row"><button class="bigbtn teal" data-act="start-unit" data-id="'+u.id+'">ابدأ اختبار الوحدة</button></div></div>'
  +'<div id="testHost"></div>'
  +'<div class="shead" style="padding:14px 4px 4px">دروس الوحدة</div>'
  +u.lessons.map(function(l){
    return '<div class="u"><a href="#/l/'+l.id+'/exp"><div class="num">'+ar(l.n)+'</div><div style="flex:1"><div class="t">'+esc(l.title)+'</div><div class="m">'+esc(l.pages)+'</div></div><div class="go">'+(isPass(best('l',l.id))?'تم اجتياز ✔':(best('l',l.id)?ar(best('l',l.id).s)+'/'+ar(best('l',l.id).n):'افتح ←'))+'</div></a></div>';
   }).join('')
  +'</div>';
}
function adaptiveView(){
 return '<div class="lhead"><div class="lk">الاختبارات</div><h1>اختبار تكيفي</h1>'
  +'<div class="chips"><span>'+ar(15)+' سؤال</span><span>النجاح من '+ar(PASS)+'٪</span></div></div>'
  +'<div class="body" style="max-width:960px;margin:0 auto;padding:14px 12px 0">'
  +'<div class="qintro"><div class="t">إزاي بيشتغل</div>'
  +'<div class="m">الاختبار ده بيقرأ اللي إنت غلطت فيه قبل كده في اختبارات الدروس والوحدات، وبيجيب ٦٠٪ من أسئلته من الأسئلة اللي غلطت فيها، والباقي أسئلة متنوعة من المنهج. كل ما تحلّ أكتر، الاختبار بيبقى أدق في اللي محتاجه.</div>'
  +'<div class="m">لو لسه ما حلّتش حاجة، هيبدأ بأسئلة عشوائية من المنهج كله، وبعد أول اختبار هيبدأ يركّز.</div>'
  +'<div class="row"><button class="bigbtn teal" data-act="start-adaptive">ابدأ الاختبار التكيفي</button></div></div>'
  +'<div id="testHost"></div></div>';
}
function customView(){
 var opts=ALL.map(function(l){return '<option value="l:'+l.id+'">الوحدة '+ar(l.u)+' · الدرس '+ar(l.n)+' — '+esc(l.title)+'</option>';}).join('');
 var uopts=UNITS.map(function(u){return '<option value="u:'+u.id+'">الوحدة '+WORDS[u.n]+' — '+esc(u.title)+'</option>';}).join('');
 return '<div class="lhead"><div class="lk">الاختبارات</div><h1>اختبار مخصص</h1>'
  +'<div class="chips"><span>اختار إنت</span><span>النجاح من '+ar(PASS)+'٪</span></div></div>'
  +'<div class="body" style="max-width:960px;margin:0 auto;padding:14px 12px 0">'
  +'<div class="qintro"><div class="t">اعمل اختبار على مزاجك</div>'
  +'<div class="m">اختار النطاق (المنهج كله، وحدة، أو درس) وعدد الأسئلة. الأسئلة بتتسحب من بنك الكتاب، والإجابات مش بتظهر غير بعد التسليم.</div>'
  +'<div class="cform">'
  +'<label for="scope">النطاق</label>'
  +'<select id="scope"><option value="all">المنهج كله ('+ar(UNITS.length)+' وحدات)</option>'+uopts+opts+'</select>'
  +'<label>عدد الأسئلة</label>'
  +'<div class="chips" id="countChips">'+[5,10,15,20].map(function(n,i){return '<button type="button" data-n="'+n+'" class="'+(i===1?'on':'')+'">'+ar(n)+'</button>';}).join('')+'</div>'
  +'<div class="row"><button class="bigbtn teal" data-act="start-custom">ابدأ الاختبار</button></div>'
  +'</div></div><div id="testHost"></div></div>';
}

/* ---------- مجموعات الأسئلة ---------- */
function poolLesson(l){var out=[];Q.forEach(function(q,i){if(q.l===l.g)out.push({q:q,i:i});});return out;}
function poolUnit(u){var out=[];Q.forEach(function(q,i){if(unitOfQ(q)===u)out.push({q:q,i:i});});return out;}
function drawLesson(l,n){return pick(poolLesson(l),Math.min(n,poolLesson(l).length));}
function drawUnit(u,n){return pick(poolUnit(u.n),Math.min(n,poolUnit(u.n).length));}
function drawAdaptive(n){
 var p=load(),h=p.q||{};
 var scored=Q.map(function(q,i){var r=h[i]||{w:0,r:0};return {i:i,s:(r.w+1)/(r.r+1)};});
 scored.sort(function(a,b){return b.s-a.s;});
 var need=Math.ceil(n*0.6);
 var hard=scored.filter(function(x){return x.s>1;}).slice(0,need).map(function(x){return x.i;});
 var rest=shuffle(scored.filter(function(x){return hard.indexOf(x.i)<0;}).map(function(x){return x.i;}));
 var ids=hard.slice();
 while(ids.length<n&&rest.length)ids.push(rest.shift());
 return shuffle(ids).map(function(i){return {q:Q[i],i:i};});
}
function drawCustom(){
 var sc=el('scope')?el('scope').value:'all';
 var n=+(document.querySelector('#countChips .on')||{dataset:{n:10}}).dataset.n||10;
 var pool=[];
 if(sc.indexOf('l:')===0){var l=byId(sc.slice(2));if(l)pool=poolLesson(l);}
 else if(sc.indexOf('u:')===0){var u=unitById(sc.slice(2));if(u)pool=poolUnit(u.n);}
 else{Q.forEach(function(q,i){pool.push({q:q,i:i});});}
 return pick(pool,Math.min(n,pool.length));
}

/* ---------- الراوتر ---------- */
function render(){
 var h=location.hash.replace(/^#\/?/,''),parts=h.split('/').filter(Boolean);
 document.body.classList.remove('nav-open');
 RUN=null;
 var m=el('main');
 if(parts[0]==='l'&&parts[1]&&byId(parts[1])){
  var l=byId(parts[1]);m.innerHTML=lessonView(l,parts[2]||'exp');
 }else if(parts[0]==='u'&&parts[1]&&unitById(parts[1])){
  m.innerHTML=unitView(unitById(parts[1]));
 }else if(parts[0]==='t'&&parts[1]==='adaptive'){
  m.innerHTML=adaptiveView();
 }else if(parts[0]==='t'&&parts[1]==='custom'){
  m.innerHTML=customView();
 }else{
  m.innerHTML=homeView();
 }
 renderSide();
 window.scrollTo(0,0);
 setAb();
}
function setAb(){
 var b=document.querySelector('.appbar');
 if(b)document.documentElement.style.setProperty('--ab',b.offsetHeight+'px');
 var t=document.querySelector('.tabs');
 document.documentElement.style.setProperty('--tab',(t?t.offsetHeight:0)+'px');
}
function stickY(elm){
 var ab=document.querySelector('.appbar'),tb=document.querySelector('.tabs');
 var off=(ab?ab.offsetHeight:0)+(tb?tb.offsetHeight:0)+6;
 var y=elm.getBoundingClientRect().top+window.pageYOffset-off;
 window.scrollTo(0,Math.max(0,y));
}

/* ---------- الأحداث ---------- */
document.addEventListener('click',function(e){
 var t=e.target;
 var opt=t.closest?t.closest('.opt'):null;
 if(opt&&RUN&&!RUN.submitted&&!opt.disabled){
  var i=+opt.dataset.i,v=+opt.dataset.v;
  RUN.ans[i]=v;
  Array.prototype.forEach.call(opt.parentNode.querySelectorAll('.opt'),function(x){x.classList.remove('on');});
  opt.classList.add('on');
  updBar();
  return;
 }
 var cnt=t.closest?t.closest('#countChips button'):null;
 if(cnt){
  Array.prototype.forEach.call(document.querySelectorAll('#countChips button'),function(x){x.classList.remove('on');});
  cnt.classList.add('on');
  return;
 }
 var a=t.closest?t.closest('[data-act]'):null;
 if(!a)return;
 var act=a.dataset.act;
 if(act==='menu'){document.body.classList.toggle('nav-open');return;}
 if(act==='close'){document.body.classList.remove('nav-open');return;}
 if(act==='submit'){submitTest();return;}
 if(act==='new'){
  if(RUN&&RUN.gen){startTest(RUN.gen());}
  return;
 }
 if(act==='back'){render();return;}
 if(act==='reset'){
  if(window.confirm('هتمسح كل نتايجك وتقدمك من الجهاز. متأكد؟')){
   try{localStorage.removeItem(KEY);}catch(err){}
   render();
  }
  return;
 }
 if(act==='start-lesson'){
  var l=byId(a.dataset.id);
  var mk0=function(){return {qs:drawLesson(l,8),title:'اختبار الدرس '+ar(l.n),kind:'l',id:l.id,gen:mk0};};
  startTest(mk0());
  return;
 }
 if(act==='start-unit'){
  var u=unitById(a.dataset.id);
  var mk=function(){return {qs:drawUnit(u,20),title:'اختبار الوحدة '+WORDS[u.n],kind:'u',id:u.id,gen:mk};};
  startTest(mk());
  return;
 }
 if(act==='start-adaptive'){
  var mk2=function(){return {qs:drawAdaptive(15),title:'اختبار تكيفي',kind:'x',id:'adaptive',gen:mk2};};
  startTest(mk2());
  return;
 }
 if(act==='start-custom'){
  var mk3=function(){return {qs:drawCustom(),title:'اختبار مخصص',kind:'x',id:'custom',gen:mk3};};
  startTest(mk3());
  return;
 }
});
document.addEventListener('input',function(e){
 var inp=e.target;
 if(inp&&inp.classList&&inp.classList.contains('qinput')&&inp.dataset.i!==undefined&&RUN&&!RUN.submitted){
  RUN.ans[+inp.dataset.i]=inp.value;
  updBar();
 }
});
window.addEventListener('hashchange',render);
window.addEventListener('resize',setAb);

/* ---------- عنوان الصفحة والوصف من بيانات المادة ---------- */
function setMeta(){
 try{
  document.title=S.title+' — الترم الأول · منصة السلطان التعليمية';
  var d=document.querySelector('meta[name="description"]');
  if(d&&S.desc)d.setAttribute('content',S.desc);
  var ab=el('abTitle');if(ab)ab.textContent=S.title;
  var tc=document.querySelector('meta[name="theme-color"]');
  if(tc&&S.theme)tc.setAttribute('content',S.theme);
  var og=document.querySelector('meta[property="og:title"]');
  if(!og){og=document.createElement('meta');og.setAttribute('property','og:title');document.head.appendChild(og);}
  og.setAttribute('content',S.title+' — الترم الأول');
 }catch(e){}
}
/* ---------- توافق الروابط القديمة: #summaries و #summaries/u1l1 ---------- */
function oldHash(){
 var m=String(location.hash||'').match(/^#summaries(?:\/([A-Za-z0-9_-]+))?/i);
 if(!m)return false;
 var id=m[1]?String(m[1]).toLowerCase():'';
 if(id&&byId(id)){location.replace('#/l/'+id+'/exp');return true;}
 if(id){for(var i=0;i<ALL.length;i++){if(ALL[i].id.toLowerCase()===id){location.replace('#/l/'+ALL[i].id+'/exp');return true;}}}
 location.replace('#/');return true;
}
function boot(){setMeta();if(oldHash()){setTimeout(render,60);return;}setAb();render();}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',boot);}
else{boot();}
window.addEventListener('load',function(){setAb();});
})();
