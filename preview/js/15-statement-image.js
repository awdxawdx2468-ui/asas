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
{const _old=stSend;stSend=async function(pid){
  if(STI_TXT||!(navigator.share&&navigator.canShare&&window.File)){STI_TXT=0;return _old.apply(this,arguments)}
  const p=P(pid),c=C(p.cid)||{};if(!waNum(c.phone))return waOpen(c,'');
  sheet(`<h3>⏳ جارٍ تجهيز صورة الكشف…</h3><p class="note">لحظات.</p>`);
  let imgs=null;try{imgs=await pagesToImgs(((DOCMETA.title||'كشف حساب')+' '+p.name).replace(/[\\/:*?"<>|]+/g,'-').trim())}catch(e){try{logErr&&logErr('stimg',e)}catch(_){}}
  const files=imgs&&imgs.map(x=>x.f).filter(Boolean);
  if(!files||!files.length||files.length!==imgs.length||!navigator.canShare({files})){closeSheet();return _old.apply(this,arguments)}
  STI={p,c,imgs,files,pid};stiSheet()}}
function stiSheet(){const x=STI;const th=x.imgs.map(i=>{const u=URL.createObjectURL(i.blob);return `<img src="${u}" alt="" style="display:block;width:100%;border:1px solid var(--line,#e3e8f0);border-radius:12px;margin:0 0 8px;background:#fff">`}).join('');
  sheet(`<h3>✓ صورة الكشف جاهزة</h3><div style="max-height:46vh;overflow:auto">${th}</div>
   <p class="note" style="margin:8px 0 10px">تُرسل ${x.imgs.length>1?'صور الكشف ('+x.imgs.length+' أوراق)':'صورة الكشف'} ومعها: «${esc(stiCap(x.p))}». اختر الواتساب ثم اسم الزبون.</p>
   <button class="btn wa" onclick="stiGo()">💬 إرسال بالواتساب</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function stiGo(){const x=STI;if(!x)return;const cap=stiCap(x.p);const d={files:x.files,text:cap};const ok=navigator.canShare(d);
  navigator.share(ok?d:{files:x.files}).then(()=>{closeSheet();if(!ok){try{navigator.clipboard&&navigator.clipboard.writeText(cap)}catch(_){}}},
    err=>{if(err&&err.name==='AbortError')return;closeSheet();toast('تعذّر فتح المشاركة، سيُرسل الكشف نصاً');const o=x.pid;setTimeout(()=>{STI_TXT=1;stSend(o)},400)})}
let STI_TXT=0;
