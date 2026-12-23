import {answers,responseFor,fallbackReplies,operationReplies} from './knowledge.mjs';
import {guides,resolveQuestion} from './guides.mjs';

const host=document.createElement('div');
const root=host.attachShadow({mode:'open'});
document.body.append(host);
root.innerHTML=`<style>
:host{font-family:Almarai,Arial,sans-serif;direction:rtl;color:#f4efe4;font-size:15px;line-height:1.8}
*{box-sizing:border-box}button,input{font:inherit;color:inherit}button{cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid #356357;background:#142a25;border-radius:22px;padding:6px 13px;min-height:40px}
button:hover{border-color:#f0c56b}button:focus-visible,input:focus-visible{outline:2px solid #f0c56b;outline-offset:2px}
#ask,section{position:fixed;z-index:9000;left:16px;bottom:max(18px,env(safe-area-inset-bottom));box-shadow:0 10px 36px #0006}
#ask,#send{background:#116654;border-color:#38c2a5;color:white;font-weight:bold}#ask{padding:10px 17px;border-radius:30px}
section{width:min(392px,calc(100vw - 32px));height:min(565px,calc(100vh - 44px));height:min(565px,calc(100dvh - 44px));background:#0c1a17;border:1px solid #356357;border-radius:20px;display:flex;flex-direction:column;overflow:hidden}
[hidden]{display:none!important}header,form,nav{display:flex;align-items:center;gap:7px;padding:12px}
header{background:#142a25;border-bottom:1px solid #234139}strong{flex:1;color:#f0c56b}small{font-size:12px;color:#b9c6c0;display:block;font-weight:normal}
header button{padding:4px 10px;font-size:13px}#close{font-size:22px;width:40px;line-height:1}
#log{flex:1;overflow:auto;overscroll-behavior:contain;padding:12px}p{margin:0 0 10px;padding:9px 13px;background:#182f29;border-radius:14px 3px 14px 14px;width:fit-content;max-width:95%;overflow-wrap:anywhere}
p.mine{margin-right:auto;background:#13594e;border-radius:3px 14px 14px 14px}a{display:block;color:#f0c56b}
nav{flex-wrap:wrap;padding-block:6px;max-height:105px;overflow:auto}nav button{font-size:13px;color:#93e9d5;min-height:36px}
form{border-top:1px solid #234139;margin-top:4px}input{background:#08110f;min-width:0;flex:1;border:1px solid #356357;border-radius:12px;padding:8px}input::placeholder{color:#abc1ba}
@media(max-width:520px){#ask{font-size:13px;padding:8px 12px}input{font-size:16px}section{width:calc(100vw - 20px);left:10px;bottom:10px;height:min(550px,calc(100vh - 20px));height:min(550px,calc(100dvh - 20px))}}
@media(max-height:440px){nav{display:none}header,form{padding:6px}}
@media print{:host{display:none}}
select{width:100%;background:#142a25;color:#f0c56b;font:inherit;border:1px solid #356357;border-radius:10px;padding:5px 9px;min-height:39px}
select:focus-visible{outline:2px solid #f0c56b}
.library{padding:8px 12px 0}
p.guide{white-space:pre-line}
p.guide strong{display:block}
p.guide button{display:flex;margin-top:7px;width:100%;color:#93e9d5}
@media(max-height:440px){.library{padding-top:2px}select{min-height:32px;padding:2px}}
</style>
<button id="ask" aria-haspopup="dialog" aria-expanded="false"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H10l-7 4V6a3 3 0 0 1 2-3Z"/><path d="M7 9h11M7 13h7"/></svg>اسأل المحترز</button>
<section hidden role="dialog" aria-label="وكيل المحترز">
<header><strong>وكيل المحترز<small>مساعد آلي للدعم والتدريب</small></strong><button id="clear">مسح</button><button id="close" aria-label="إغلاق">×</button></header>
<div class="library"><select aria-label="دليل الاستخدام"><option value="">دليل الاستخدام · اختر موضوعًا</option></select></div>
<div id="log" role="log" aria-live="polite"></div>
<nav aria-label="أسئلة سريعة"></nav>
<form><input aria-label="اكتب سؤالك" placeholder="اكتب سؤالك هنا" maxlength="240" autocomplete="off" required><button id="send">إرسال</button></form>
</section>`;
const el=s=>root.querySelector(s);
const panel=el('section'),launcher=el('#ask'),input=el('input'),log=el('#log');
let opener, pending, fallbackIndex=0, operationIndex=0;
function show(from){
  opener?.setAttribute('aria-expanded','false');
  opener=from;
  opener.setAttribute('aria-expanded','true');
  launcher.hidden=true;
  launcher.setAttribute('aria-expanded','true');
  panel.hidden=false;
  // On touch screens let the customer see the conversation before opening the keyboard.
  (matchMedia('(pointer: coarse)').matches ? el('#close') : input).focus({preventScroll:true});
}
function hide(){
  panel.hidden=true;
  launcher.hidden=false;
  launcher.setAttribute('aria-expanded','false');
  opener?.setAttribute('aria-expanded','false');
  opener?.focus({preventScroll:true});
}
function bindOpener(control){
  control.setAttribute('aria-haspopup','dialog');
  control.setAttribute('aria-expanded','false');
  control.addEventListener('click',event=>{
    event.preventDefault();
    show(control);
  });
}
bindOpener(launcher);
document.querySelectorAll('[data-open-sales-chat]').forEach(bindOpener);
el('#close').onclick=hide;
root.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
const inline=document.createElement('button');
inline.type='button';
inline.className='btn btn-green';
inline.style.marginTop='1rem';
inline.textContent='اسأل وكيل المحترز';
bindOpener(inline);
document.querySelector('#support .sec-head')?.append(inline);
function bubble(text,mine=false,link=false){
  const p=document.createElement('p');
  p.textContent=text;
  if(mine) p.className='mine';
  if(link){
    const a=document.createElement('a');
    a.href=link==='support' ? '/#support' : '/#download';
    a.textContent=link==='support' ? 'التواصل مع فريق المحترز' : 'الانتقال إلى قسم التنزيل';
    a.onclick=hide;
    p.append(a);
  }
  log.append(p);
  while(log.childElementCount>24)log.firstChild.remove();
  log.scrollTop=log.scrollHeight;
  return p;
}
const library=el('select');
const byId=new Map(guides.map(g=>[g.id,g]));
for(const name of new Set(guides.map(g=>g.group))){
  const group=document.createElement('optgroup');
  group.label=name;
  for(const g of guides.filter(g=>g.group===name))group.append(new Option(g.title,g.id));
  library.append(group);
}
function displayGuide(id){
  const item=byId.get(id);
  if(!item)return;
  pending?.abort();
  pending=null;
  const p=bubble(item.answer);
  p.className='guide';
  const title=document.createElement('strong');
  title.textContent=item.title;
  const role=document.createElement('small');
  role.textContent='دليل المحترز · '+item.role;
  p.prepend(title);
  p.append(role);
  log.scrollTop=p.offsetHeight>log.clientHeight?p.offsetTop-log.offsetTop:log.scrollHeight;
}
library.onchange=()=>{
  displayGuide(library.value);
  library.value='';
};
function clarify(prompt,choices){
  const p=bubble(prompt);
  p.className='guide';
  for(const id of choices){
    const button=document.createElement('button');
    button.textContent=byId.get(id).title;
    button.onclick=()=>displayGuide(id);
    p.append(button);
  }
  log.scrollTop=log.scrollHeight;
}
function reset(){
  pending?.abort();
  pending=null;
  fallbackIndex=0;
  operationIndex=0;
  log.replaceChildren();
  input.value='';
  bubble(answers.welcome+' اسأل مثلًا «كيف أسجل مرتجعًا؟» أو اختر موضوعًا من الدليل. تجنّب البيانات الشخصية والمالية.');
}
el('#clear').onclick=()=>{reset();input.focus()};
reset();
async function ask(text){
  if(!text)return;
  pending?.abort();
  pending=null;
  input.value='';
  const match=resolveQuestion(text);
  if(match.topic!=='private')bubble(text,true);
  if(match.guide)return displayGuide(match.guide);
  if(match.choices)return clarify(match.prompt,match.choices);
  let topic=match.topic;
  if(!topic){
    const controller=pending=new AbortController();
    const timer=setTimeout(()=>controller.abort(),5500);
    try{
      const res=await fetch('/api/support',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(match.ids),credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
      if(res.ok) topic=(await res.json()).topic;
    }catch{}finally{clearTimeout(timer)}
    if(controller!==pending)return;
    pending=null;
  }
  const fallback=!topic || topic==='human' || (topic!=='in_app' && !Object.hasOwn(answers,topic));
  const answer=responseFor(topic,topic==='in_app'?operationIndex:fallbackIndex);
  if(topic==='in_app')operationIndex=(operationIndex+1)%operationReplies.length;
  if(fallback)fallbackIndex=(fallbackIndex+1)%fallbackReplies.length;
  bubble(answer,false,fallback||topic==='contact'?'support':topic==='download'||topic==='trial'||topic==='in_app');
}
el('form').onsubmit=e=>{e.preventDefault();ask(input.value.trim())};
for(const label of ['كم السعر؟','ما الذي يميز المحترز؟','هل يناسب نشاطي؟','التجربة المجانية','التنزيل','التجديد','الاسترداد']){
  const chip=document.createElement('button');
  chip.textContent=label;
  chip.onclick=()=>ask(label);
  el('nav').append(chip);
}
