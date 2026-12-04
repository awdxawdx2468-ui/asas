'use strict';
/* ===== 1.9.36 =====
   1) كل رقم يُكتب بالأرقام العربية (٠-٩ أو ۰-۹) في أي حقل (مبالغ، هواتف، أكواد، بحث، تفاصيل…) يتحول فوراً إلى 0-9 الإنجليزية ويعمل.
      (باستثناء كلمات السر حتى لا تتغير كلمة سر مكتوبة سابقاً.)
   2) الاتفاقيات مع الكادر: تعديل الاسم والمبلغ والتفاصيل + حذف الاتفاق بتأكيد، ودفعات الاتفاق قابلة للتعديل والحذف بالضغط عليها. */
(function(){
  const RX=/[٠-٩۰-۹٬٫]/;
  const skip=el=>!el||(el.tagName!=='INPUT'&&el.tagName!=='TEXTAREA')||/^(password|file|checkbox|radio|hidden|range|color)$/i.test(el.type||'');
  /* قراءة أي حقل تُعيد الأرقام الإنجليزية دائماً (حتى لو لم يصل حدث الإدخال) */
  [HTMLInputElement,HTMLTextAreaElement].forEach(C=>{try{const d=Object.getOwnPropertyDescriptor(C.prototype,'value');if(!d||!d.get)return;
    Object.defineProperty(C.prototype,'value',{configurable:true,enumerable:d.enumerable,set:d.set,get(){const v=d.get.call(this);return(typeof v==='string'&&RX.test(v)&&!skip(this)===true)?AR2EN(v):v}})}catch(e){}});
  /* تحويل ما يراه المستخدم أثناء الكتابة، قبل أي معالج آخر (مرحلة الالتقاط) */
  function fix(el){if(skip(el))return;let v;try{v=Object.getOwnPropertyDescriptor(el.tagName==='INPUT'?HTMLInputElement.prototype:HTMLTextAreaElement.prototype,'value').get.call(el)}catch(e){return}
    if(typeof v!=='string'||!RX.test(v))return;const nv=AR2EN(v);let a=null,b=null;try{a=el.selectionStart;b=el.selectionEnd}catch(e){}
    el.value=nv;try{if(a!=null)el.setSelectionRange(a,b)}catch(e){}}
  document.addEventListener('input',e=>{if(!e.isComposing)fix(e.target)},true);
  document.addEventListener('change',e=>fix(e.target),true);
  document.addEventListener('blur',e=>fix(e.target),true);
})();

/* ===== الاتفاقيات: تعديل (اسم + مبلغ + تفاصيل) وحذف ===== */
function cwDelAsk(pid,n){const k=cwOuts(pid,n).length;
  askDel(`حذف الاتفاق مع «${n}»؟ ${k?'الدفعات المسجّلة له ('+k+') تبقى في المصروفات كما هي دون أي تغيير في مبالغها، وتُفصل عن الاتفاق فقط. ':''}يُحذف المبلغ المتفق عليه وتفاصيله.`,'نعم، احذف الاتفاق',()=>{
    const p=P(pid);if(!p)return;const m=Object.assign({},p.cws||{});delete m[n];p.cws=m;
    for(const e of S.entries)if(e.pid===pid&&e.cw===n){delete e.cw;delete e.cwl}
    save();toast('تم حذف الاتفاق ✓');render();if(cwRows(pid).length)cwView(pid)})}
{const _as=cwAgrSave;cwAgrSave=function(pid,n){const el=$('#cw-en');const nn=el?cwN(el.value):n;
  if(el&&!nn)return toast('اكتب اسم الشخص');
  if(nn&&nn!==n){if(cwNames(pid).includes(nn))return toast('يوجد شخص بهذا الاسم في المشروع');
    const p=P(pid),m=Object.assign({},p.cws||{});if(m[n]!==undefined){m[nn]=m[n];delete m[n]}else m[nn]={a:0};p.cws=m;
    for(const e of S.entries)if(e.pid===pid&&e.cw===n){e.cw=nn;if(e.party===n)e.party=nn}n=nn}
  return _as(pid,n)}}
{const _pp=cwPerson;cwPerson=function(pid,n){_pp(pid,n);const lay=document.getElementById('layer');if(!lay||AS)return;
  /* الدفعات قابلة للتعديل والحذف بالضغط عليها */
  const L=cwOuts(pid,n);lay.querySelectorAll('.cwl .cwp').forEach((row,i)=>{const e=L[i];if(!e||row.dataset.ed)return;row.dataset.ed='1';row.style.cursor='pointer';
    row.addEventListener('click',ev=>{if(ev.target.closest('button'))return;entMenu(e.id)})});
  const hint=lay.querySelector('.cwl');if(hint&&L.length&&!lay.querySelector('.emhint')){const h=document.createElement('p');h.className='emhint';h.textContent='اضغط على أي دفعة لتعديلها أو حذفها';hint.parentNode.insertBefore(h,hint)}
  /* حقل الاسم داخل نموذج التعديل */
  const ef=document.getElementById('cw-ef');if(ef&&!document.getElementById('cw-en')){const d=document.createElement('div');d.className='fld';d.style.cssText='box-shadow:none;background:var(--soft);margin:0';
    d.innerHTML='<div class="bx"><label for="cw-en">اسم الشخص</label><input id="cw-en" autocomplete="off" style="text-align:right"></div>';d.querySelector('input').value=n;ef.insertBefore(d,ef.firstChild)}
  /* زر الحذف */
  const gh=[...lay.querySelectorAll('.btn.ghost')];const back=gh[gh.length-1];if(back&&!document.getElementById('cw-del')){const b=document.createElement('button');b.id='cw-del';b.className='btn del';b.textContent='🗑️ حذف الاتفاق';b.dataset.p=pid;b.dataset.n=n;b.onclick=()=>cwDelAsk(b.dataset.p,b.dataset.n);back.parentNode.insertBefore(b,back)}}}
