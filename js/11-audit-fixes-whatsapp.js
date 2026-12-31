'use strict';
/* ===== 1.9.18 إصلاحات فحص ما قبل النشر (2026-11-24) ===== */
/* (1) صور الوصولات في الكشوف: الصورة المرفوعة على السيرفر محفوظة كـ sb:… فكانت تظهر فارغة في الكشف وملف PDF ورابط الزبون.
       الآن تُجلب من السيرفر وتُضمَّن في الكشف نفسه (مصغّرة) قبل العرض والطباعة والإرسال. */
const PF_IMG={};
function pfShrink(blob){return new Promise(res=>{const u=URL.createObjectURL(blob);const im=new Image();
  im.onload=()=>{const sc=Math.min(1,1800/Math.max(im.width,im.height));const cv=document.createElement('canvas');cv.width=Math.round(im.width*sc);cv.height=Math.round(im.height*sc);
    cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);res(cv.toDataURL('image/jpeg',.8))};
  im.onerror=()=>{URL.revokeObjectURL(u);res(null)};im.src=u})}
async function pfImg(path){if(PF_IMG[path])return PF_IMG[path];if(!SB)return null;
  try{const{data}=await SB.storage.from('asas-receipts').createSignedUrl(path,3600);if(!data||!data.signedUrl)return null;
    const r=await fetch(data.signedUrl);if(!r.ok)return null;const d=await pfShrink(await r.blob());if(d)PF_IMG[path]=d;return d}catch(e){return null}}
async function rpResolve(){const ims=[...document.querySelectorAll('#paper img')].filter(im=>(im.getAttribute('src')||'').startsWith('sb:'));
  await Promise.all(ims.map(async im=>{const d=await pfImg(im.getAttribute('src').slice(3));if(d)im.src=d}))}
{const _dO=docOpen;docOpen=function(){const r=_dO.apply(this,arguments);rpResolve();return r}}
{const _pp=pagesToPdf;pagesToPdf=async function(){await rpResolve();return _pp.apply(this,arguments)}}
{const _ss=stSend;stSend=async function(){await rpResolve();const r=await _ss.apply(this,arguments);if(RPS&&RPS.t)RPS.t=pfDates(RPS.t);return r}}

/* (2) رسائل الواتساب: التاريخ يوم/شهر/سنة بدل 2026-11-24 */
function pfDates(t){return String(t).replace(/(\d{4})-(\d{2})-(\d{2})/g,'$3/$2/$1')}
{const _rt=rcptText;rcptText=function(){return pfDates(_rt.apply(this,arguments))}}

/* (3) بعد حفظ دفعة والإنترنت موجود: لا تظهر «بدون إنترنت» بالخطأ. ننتظر الحفظ على السيرفر لحظة قبل عرض الوصل */
{const _rc=rcptSheet;rcptSheet=async function(id,fresh){if(fresh&&MODE==='cloud'&&!isOff()&&BASE.entries[id]===undefined){for(let i=0;i<16&&BASE.entries[id]===undefined;i++){if(!SYNC.busy)await push();else await new Promise(r=>setTimeout(r,250))}}return _rc.apply(this,arguments)}}

/* (4) صفحة التعريف «احجز مقعدك» ← تفتح «حساب جديد» مباشرة (الرابط ينتهي بـ #new) */
if(location.hash==='#new'){AUTH.tab='up';try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}

/* (5) شاشة «حساب جديد»: تذكر عرض المؤسسين (3 أشهر) بدل «30 يوماً» ما دامت المقاعد متاحة */
let PF_LEFT=null;
{const _lg=VIEWS.login;VIEWS.login=function(){let h=_lg.apply(this,arguments);
  if(AUTH.tab==='up'){if(PF_LEFT===null&&SB){PF_LEFT=-1;SB.rpc('asas_founders_left').then(r=>{PF_LEFT=+(r&&r.data)||0;if(V.v==='login'&&AUTH.tab==='up'){const k={ph:($('#a-ph')||{}).value,name:($('#a-name')||{}).value,co:($('#a-co')||{}).value};render();refill(k)}},()=>{PF_LEFT=0})}
    if(PF_LEFT>0)h=h.replace(/تبدأ بفترة تجريبية مجانية [^.]*\./,'🏅 عرض المؤسسين: <b>3 أشهر مجاناً</b> بباقة «فريق»، ثم خصم 50% لأول سنة.')}
  return h}}

/* (6) الموظف المدعو: ترحيب «فريق العمل» بدل «تجربتك المجانية بدأت» */
/* 1.9.24 مثل مندوبي: ترحيب المؤسس بعد التسجيل = مدة العرض وتاريخ انتهائه، بدون رقم المقعد */
function fdWelcome(){if(!S||!S.fd||!S.fd.no||!S.sub||!S.sub.until||S.sub.paid)return '';const u=String(S.sub.until).slice(0,10);
  const m=Math.round((Date.parse(u)-Date.now())/2592e6);const mt=m===1?'شهر':m===2?'شهرين':m>2&&m<11?'<i class="num" style="font-style:normal">'+m+'</i> أشهر':m>10?'<i class="num" style="font-style:normal">'+m+'</i> شهراً':'';
  return `<div class="ig-hero">${helmet(44)}<div class="mid"><b>🎉 مبروك! حجزت مقعدك في عرض المؤسسين</b><span>اشتراكك المجاني بباقة «فريق» فعّال${mt?' لمدة <b style="display:inline;font-size:inherit">'+mt+'</b>':''}، حتى <b class="num" style="display:inline;font-size:inherit">${dmy(u)}</b>.</span><span style="color:var(--yel,#F5B800);opacity:1;margin-top:6px">سجّل أول دفعة أو مصروف خلال <i class="num" style="font-style:normal">30</i> يوماً حتى يبقى مقعدك محفوظاً.</span></div></div><p class="ig-note" style="text-align:center;margin:8px 0 2px">ثبّت أسس على موبايلك وحاسبتك لتفتحه بضغطة واحدة مثل أي تطبيق:</p>`}
{const _ihF=instHtml;instHtml=function(){let h=_ihF.apply(this,arguments);if(IG.fresh&&MODE==='cloud'&&ME&&ME.role==='owner'){const w=fdWelcome();if(w)h=h.replace(/<div class="ig-hero">[\s\S]*?تجربتك المجانية بدأت[\s\S]*?<\/div><\/div>/,w)}return h}}
{const _isF=instSheet;instSheet=async function(fresh,tab){if(fresh&&MODE==='cloud'&&S&&!S.fd)try{await fdLoad()}catch(e){}return _isF(fresh,tab)}}
{const _ih=instHtml;instHtml=function(){let h=_ih.apply(this,arguments);if(MODE==='cloud'&&ME&&ME.role!=='owner')h=h.replace('🎉 أهلاً بك! تجربتك المجانية بدأت','🎉 أهلاً بك في فريق العمل');return h}}
/* صورة الوصل في ملحق PDF: تحافظ على نسبتها (html2canvas لا يدعم object-fit فكانت تتمطط) */
{const st=document.createElement('style');st.textContent='.rp-ph img{width:auto!important;max-width:72%;height:170mm}';document.head.appendChild(st)}

/* ===== 1.9.19 إرسال الوصل للزبون صورةً بالواتساب (2026-11-24) =====
   زر «💬 إرسال الوصل للزبون بالواتساب» يرسل صورة الوصل نفسه (نسخة الزبون من ورقة الطباعة: شعار الشركة، الختم، التواقيع، رمز التحقق)
   مع سطر قصير. تُجهَّز الصورة مسبقاً عند ظهور نافذة «تم تسجيل الاستلام» حتى يفتح الإرسال بضغطة واحدة.
   الأجهزة التي لا تدعم مشاركة الصور (بعض الحاسبات): تبقى الرسالة المكتوبة كما كانت. */
const RCI={};
var rciOk=()=>!!(navigator.share&&navigator.canShare&&window.File);
function rciKey(e){return hashCode(rcHalf(e,'نسخة الزبون'))}
function rciCap(e){return pfDates(`وصل استلام رقم ${e.no||''} بمبلغ ${fmt(e.amt)} ${OS()}\nمع التقدير، ${waSign()}`)}
async function rciMake(e){const k=rciKey(e);const o=RCI[e.id];if(o&&o.k===k)return o.p;
  const p=(async()=>{await loadH2C();try{await document.fonts.ready}catch(_){}
    const box=document.createElement('div');box.className='book pdfx';box.style.cssText='position:fixed;left:-30000px;top:0;width:794px;background:#fff;transform:none';
    box.innerHTML=`<div class="paper rcpage" style="width:794px;height:auto;margin:0;box-shadow:none">${rcHalf(e,'نسخة الزبون')}</div>`;document.body.appendChild(box);
    try{if(rcptUrl(e)){try{await loadQR()}catch(_){}if(window.qrcode)box.querySelectorAll('[data-qr]').forEach(x=>x.innerHTML=qrSvg(x.dataset.qr))}
      await Promise.all([...box.querySelectorAll('img')].map(im=>im.complete?0:new Promise(r=>{im.onload=im.onerror=r})));
      const el=box.firstElementChild,h=Math.ceil(el.getBoundingClientRect().height)||549;
      const cv=await html2canvas(el,{scale:2.5,backgroundColor:'#ffffff',useCORS:true,logging:false,width:794,height:h,windowWidth:794,scrollX:0,scrollY:0});
      const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.92));if(!blob)throw new Error('blob');
      const name=('وصل استلام '+(e.no||'')).replace(/[\\/:*?"<>|]+/g,'-').trim()+'.jpg';
      let f=null;try{f=new File([blob],name,{type:'image/jpeg'})}catch(_){}
      const x={blob,f,name,w:cv.width,h:cv.height};RCI[e.id].x=x;return x}finally{box.remove()}})();
  RCI[e.id]={k,p,x:null};p.catch(()=>{if(RCI[e.id]&&RCI[e.id].p===p)delete RCI[e.id]});return p}
function rciReady(e){const o=RCI[e.id];return o&&o.k===rciKey(e)&&o.x&&o.x.f?o.x:null}
function rciShare(e,c,x){const cap=rciCap(e);const d={files:[x.f],text:cap};const ok=navigator.canShare(d);
  return navigator.share(ok?d:{files:[x.f]}).then(()=>{closeSheet();if(!ok){try{navigator.clipboard&&navigator.clipboard.writeText(cap).catch(()=>{})}catch(_){}}},err=>{if(err&&err.name==='AbortError')return;closeSheet();waOpen(c,rcptText(e))})}
function rciSheet(id){const e=S.entries.find(x=>x.id===id);const x=e&&rciReady(e);if(!x)return;const u=URL.createObjectURL(x.blob);
  sheet(`<h3>✓ صورة الوصل جاهزة</h3><img src="${u}" alt="" style="display:block;width:100%;border:1px solid var(--line,#e3e8f0);border-radius:12px;margin:2px 0 10px;background:#fff">
   <p class="note" style="margin:0 0 10px">تُرسل صورة الوصل ومعها: «وصل استلام رقم <b class="num">${esc(e.no||'')}</b> بمبلغ <b class="num">${fmt(e.amt)}</b> ${OS()}». اختر الواتساب ثم اسم الزبون.</p>
   <button class="btn wa" onclick="rciGo('${id}')">💬 إرسال بالواتساب</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function rciGo(id){const e=S.entries.find(x=>x.id===id);if(!e)return;const x=rciReady(e);if(!x)return waReceipt(id);rciShare(e,C((P(e.pid)||{}).cid)||{},x)}
{const _wr=waReceipt;waReceipt=async function(id){const e=S.entries.find(x=>x.id===id);if(!e)return;
  if(!rciOk()||(typeof noFixed==='function'&&!noFixed(e)))return _wr.apply(this,arguments);
  const c=C((P(e.pid)||{}).cid)||{};const r=rciReady(e);if(r)return rciShare(e,c,r);
  sheet(`<h3>⏳ جارٍ تجهيز صورة الوصل…</h3><p class="note">لحظات.</p>`);
  let x=null;try{x=await rciMake(e)}catch(err){try{logErr&&logErr('rcimg',err)}catch(_){}}
  if(!x||!x.f||!navigator.canShare({files:[x.f]})){closeSheet();return _wr.apply(this,arguments)}
  rciSheet(id)}}
/* تجهيز الصورة مسبقاً عند فتح نافذة الوصل بعد الحفظ */
{const _rs=rcptSheet;rcptSheet=async function(id){const r=await _rs.apply(this,arguments);const e=S.entries.find(x=>x.id===id);
  if(e&&rciOk()&&(typeof noFixed!=='function'||noFixed(e)))setTimeout(()=>{rciMake(e).catch(()=>{})},350);return r}}

boot();
