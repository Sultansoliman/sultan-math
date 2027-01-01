/* ===== عرض الأسئلة في صفحتي البنك والامتحان — نفس الملف لأي مادة ===== */
(function(){
'use strict';
var LETTERS=['أ','ب','ج','د','هـ'];
var TYPE={mcq:'اختيار من متعدد',tf:'صح أو خطأ',fill:'أكمل',term:'تحديد المصطلح'};
var ESSAY_K={essay:'مقالي',steps:'سؤال بخطوات',fig:'شكل هندسي',proof:'برهان',open:'مسألة مفتوحة',map:'خريطة',short:'إجابة قصيرة',term:'مصطلح'};

function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function ar(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];});}
function norm(s){
 s=(s||'').toString().toLowerCase();
 s=s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'');
 s=s.replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647');
 s=s.replace(/[\u060C\u061B\u061F.,!?:;()\-_\/"'\u00AB\u00BB\u2013\u2014]/g,'');
 s=s.replace(/\s+/g,'').replace(/^\u0627\u0644/,'');
 return s;
}
function mark(q,v){
 if(q.t==='mcq')return {ok:v===q.a,right:q.o[q.a],given:(typeof v==='number')?q.o[v]:'',v:v};
 if(q.t==='tf')return {ok:(typeof v==='number')&&((v===0)===q.a),right:q.a?'صواب':'خطأ',given:(typeof v==='number')?(v===0?'صواب':'خطأ'):'',v:v};
 var ok=!!(v&&q.f&&q.f.some(function(a){return norm(a)===norm(v);}));
 return {ok:ok,right:q.ans||(q.f?q.f[0]:''),given:v||'',v:v};
}

/* بطاقة سؤال موضوعي: res فارغ = قبل التصحيح، موجود = بعد التصحيح */
function objCard(q,i,res,label,mode){
 var h='<div class="qcard" id="q'+i+'"><div class="qtop">'
  +'<span class="qtag">'+(label||('س '+ar(i+1)+' · '+TYPE[q.t]))+'</span>'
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
  h+='<div class="qrow"><input class="qinput" data-i="'+i+'" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="اكتب الإجابة هنا"'+(res?' disabled value="'+esc(res.given)+'"':'')+'>'
   +((res||mode==='exam')?'':'<button type="button" class="bigbtn ghost chk" data-act="check" data-i="'+i+'">صحح</button>')+'</div>';
 }
 if(res&&q.t!=='mcq'&&q.t!=='tf'){
  h+='<div class="ansline '+(res.ok?'ok':'no')+'"><b>الإجابة الصح:</b> '+esc(res.right)+'</div>';
 }
 if(res&&q.x){
  h+='<div class="ansline"><b>ليه:</b> '+q.x+'</div>';
 }
 return h+'</div>';
}

/* بطاقة سؤال مقالي: الإجابة النموذجية تظهر بعد ما الطالب يجاوب ويضغط «شوف الإجابة» */
function essayCard(e,i,st,label,mode){
 st=st||{};
 var h='<div class="qcard ecard" id="e'+i+'"><div class="qtop">'
  +'<span class="qtag">'+(label||('س '+ar(i+1)+' · '+(ESSAY_K[e.k]||'مقالي')))+'</span>'
  +(st.verdict?('<span class="sbadge '+(st.verdict==='ok'?'ok':'no')+'">'+(st.verdict==='ok'?'صححتها صح':'مش كاملة')+'</span>'):'')
  +(e.p?'<span class="qpage">الكتاب ص '+ar(e.p)+'</span>':'')
  +'</div>'
  +'<div class="qstem">'+e.q+'</div>'
  +(st.revealed?'':'<textarea class="qinput" data-i="'+i+'" rows="3" placeholder="اكتب إجابتك هنا قبل ما تشوف الإجابة النموذجية"></textarea>')
  +'<div class="erow">'
  +((st.revealed||mode==='exam')?'':'<button type="button" class="bigbtn ghost" data-act="reveal" data-i="'+i+'">شوف الإجابة النموذجية</button>')
  +(st.revealed?'<div class="ansline"><b>الإجابة النموذجية:</b> '+esc(e.a).replace(/\n/g,'<br>')+'</div>':'')
  +'</div>'
  +(st.revealed?'<div class="emark"><span>قارن إجابتك بالإجابة النموذجية:</span>'
     +'<button type="button" class="bigbtn '+(st.verdict==='ok'?'teal':'ghost')+'" data-act="mark-ok" data-i="'+i+'">أصبت</button>'
     +'<button type="button" class="bigbtn '+(st.verdict==='no'?'teal':'ghost')+'" data-act="mark-no" data-i="'+i+'">مش كاملة</button></div>':'')
  +'</div>';
 return h;
}
window.PAPER={esc:esc,ar:ar,norm:norm,mark:mark,objCard:objCard,essayCard:essayCard,TYPE:TYPE,ESSAY_K:ESSAY_K,LETTERS:LETTERS};
})();
