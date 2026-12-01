/* 1.9.25: زر «إرسال للزبون» بشاشة الكشف يرسل صورة الكشف (A4) بدل الرسالة النصية الطويلة، مع سطر قصير فقط.
   «طباعة / PDF» لم يتغير. لا رابط وصولات هنا (بانتظار قرار مرتضى). إن فشلت الصورة نرجع للنص القديم. */
let STI=null;
function stiCap(p){return `كشف حساب — ${p.name}، لغاية ${dmy(today())}`}
async function pagesToImgs(name){await loadH2C();try{await document.fonts.ready}catch(e){}
  const src=[...document.querySelectorAll('#paper .apage')];if(!src.length)throw new Error('no pages');
  const box=document.createElement('div');box.className='book pdfx';box.style.cssText='position:absolute;left:-30000px;top:0;width:794px;background:#fff;transform:none';$('#doc').appendChild(box);
  const out=[];try{let i=0;for(const pg of src){i++;const c=pg.cloneNode(true);c.style.margin='0';c.style.boxShadow='none';c.style.width='794px';c.style.height='1122px';box.appendChild(c);
      const cv=await html2canvas(c,{scale:2.5,backgroundColor:'#ffffff',useCORS:true,logging:false,width:794,height:1122,windowWidth:794,scrollX:0,scrollY:0});
      const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.92));if(!blob)throw new Error('blob');
      const fn=name+(src.length>1?' ('+i+')':'')+'.jpg';let f=null;try{f=new File([blob],fn,{type:'image/jpeg'})}catch(_){}
      out.push({blob,f,fn});box.removeChild(c)}}finally{box.remove()}
  return out}
/* ===== معاينة وفحص قبل الإرسال أو الطباعة ===== */
function stChecks(pid){const p=P(pid),c=C(p.cid)||{},k=calc(p),rows=[];let bad=0;
  const add=(ok,t,warn)=>{rows.push([ok,t,warn]);if(!ok)bad++};
  const n=waNum(c.phone);
  if(!n)add(false,c.phone?'رقم الزبون غير صالح أو ناقص ('+esc(String(c.phone))+')':'رقم الزبون غير مسجّل','phone');
  else if(n.startsWith('964')?n.length!==13:(n.length<9||n.length>15))add(false,'رقم الزبون يبدو غير صحيح ('+phoneDisp(n.startsWith('964')&&n.length===13?n.slice(3):n)+')','phone');
  else add(true,'رقم الزبون صحيح');
  const calcBal=k.inn-k.out-k.fee;
  add(Number.isFinite(k.bal)&&calcBal===k.bal,'المجاميع متطابقة: المقبوض − المصروف − الأتعاب = الرصيد');
  const m=String(DOCMETA&&DOCMETA.no||'').match(/-(\d+)$/),L=(DOCMETA&&/^كشف الدفعة/.test(DOCMETA.title||'')&&m)?pays(p):null;
  if(L){const x=L[+m[1]-1];if(x&&m[1]==L.length)add(x.close===k.bal,'رصيد آخر دفعة يطابق رصيد المشروع')}
  const t=($('#paper')||{}).innerText||'';add(!/NaN|undefined|Infinity/.test(t),'لا توجد قيم ناقصة داخل الكشف');
  return{p,c,k,n,rows,bad}}
function stPreview(pid,mode){const x=stChecks(pid),{p,c,k,n}=x;STP={pid,mode};
  const rows=x.rows.map(r=>`<div style="display:flex;gap:8px;align-items:flex-start;padding:7px 0;border-top:1px solid var(--line,#e3e8f0);font-size:14px;${r[0]?'':'color:var(--red,#C0392B);font-weight:700'}"><span>${r[0]?'✅':'⚠️'}</span><span>${r[1]}</span></div>`).join('');
  const res=k.bal<0?`مستحق للمهندس: <b class="num">${fmt(-k.bal)}</b> ${OS()}`:(k.bal>0?`رصيد الزبون: <b class="num">${fmt(k.bal)}</b> ${OS()}`:'لا يوجد مبلغ مستحق');
  const send=mode==='wa';
  sheet(`<h3>مراجعة قبل ${send?'الإرسال':'الطباعة'}</h3>
   <div class="card" style="padding:12px 14px;line-height:1.9"><div>الزبون: <b>${esc(cName(c))}</b></div>${send?`<div>الرقم المحفوظ: <b class="num" dir="ltr" style="display:inline-block">${n?esc(phoneDisp(n.startsWith('964')&&n.length===13?n.slice(3):n)):'—'}</b></div>`:''}
    <div>${esc(DOCMETA.title||'الكشف')} · ${esc(p.name)}</div>
    <div style="font-size:13.5px;color:var(--mut)">المقبوض <b class="num">${fmt(k.inn)}</b> · المصروف <b class="num">${fmt(k.out)}</b> · الأتعاب <b class="num">${fmt(k.fee)}</b></div><div>${res}</div></div>
   <div style="margin:8px 0">${rows}</div>
   ${send?`<p class="note" style="margin:0 0 8px">عند الإرسال يُنسخ رقم الزبون تلقائياً. الصقه في بحث واتساب ثم اختر المحادثة.</p>
   ${!n?`<button class="btn ghost" onclick="closeSheet();clientSheet('${c.id}')">✏️ إضافة رقم الزبون</button>`:''}
   <button class="btn wa" id="sti-go" disabled onclick="stiGo()">⏳ جارٍ تجهيز صورة الكشف…</button>`
   :`<button class="btn y" onclick="STPOK=1;closeSheet();doPrint()">🖨️ متابعة للطباعة / PDF</button>`}
   <button class="btn ghost" onclick="closeSheet()">رجوع للتعديل</button>`)}
let STP=null,STPOK=0,STI_TXT=0;
{const _old=stSend;stSend=async function(pid){
  if(STI_TXT||!(navigator.share&&navigator.canShare&&window.File)){STI_TXT=0;return _old.apply(this,arguments)}
  stPreview(pid,'wa');const p=P(pid),c=C(p.cid)||{};const tok=STP;STI=null;
  let imgs=null;try{imgs=await pagesToImgs(((DOCMETA.title||'كشف حساب')+' '+p.name).replace(/[\\/:*?"<>|]+/g,'-').trim())}catch(e){try{logErr&&logErr('stimg',e)}catch(_){}}
  const files=imgs&&imgs.map(x=>x.f).filter(Boolean);
  if(STP!==tok)return;
  if(!files||!files.length||files.length!==imgs.length||!navigator.canShare({files})){closeSheet();return _old.apply(this,arguments)}
  STI={p,c,imgs,files,pid};const b=$('#sti-go');if(b){b.disabled=false;b.textContent='💬 إرسال بالواتساب'}}}
{const _dp=doPrint;doPrint=function(){if(STPOK||!(DOCMETA&&DOCMETA.pid)){STPOK=0;return _dp.apply(this,arguments)}stPreview(DOCMETA.pid,'print')}}
function stiGo(){const x=STI;if(!x)return;const cap=stiCap(x.p);const d={files:x.files,text:cap};const ok=navigator.canShare(d);
  const n=waNum(x.c.phone);if(n){try{navigator.clipboard.writeText('+'+n).then(()=>toast('تم نسخ رقم الزبون'),()=>{})}catch(e){}}
  navigator.share(ok?d:{files:x.files}).then(()=>{closeSheet();if(!ok){try{navigator.clipboard&&navigator.clipboard.writeText(cap)}catch(_){}}},
    err=>{if(err&&err.name==='AbortError')return;closeSheet();toast('تعذّر فتح المشاركة، سيُرسل الكشف نصاً');const o=x.pid;setTimeout(()=>{STI_TXT=1;stSend(o)},400)})}
