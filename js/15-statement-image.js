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
/* ===== «إرسال للزبون»: مباشرة لقائمة مشاركة الواتساب بصورة الكشف، والصورة تُجهَّز بالخلفية أول ما يُفتح الكشف ===== */
let STPRE=null,STI_TXT=0;
const STI_IMG=false; /* 1.9.39: الإرسال صار PDF + رابط (الواتساب يضغط الصور فتضعف وضوح الكشف). false = إيقاف إرسال الكشف كصورة */
function stiName(p){return ((DOCMETA.title||'كشف حساب')+' '+p.name).replace(/[\\/:*?"<>|]+/g,'-').trim()}
function stiPrep(){const m=DOCMETA;if(!m||!m.pid||REQ)return null;const p=P(m.pid);if(!p)return null;
  if(STPRE&&STPRE.ref===m.ref)return STPRE;
  const o={ref:m.ref,pid:m.pid,done:false,files:null,imgs:null};
  o.p=Promise.resolve().then(()=>typeof rpResolve==='function'?rpResolve():0).catch(()=>{}).then(()=>pagesToImgs(stiName(p))).then(imgs=>{const files=imgs.map(x=>x.f).filter(Boolean);if(files.length===imgs.length&&navigator.canShare&&navigator.canShare({files})){o.imgs=imgs;o.files=files}o.done=true;return o},()=>{o.done=true;return o});
  STPRE=o;return o}
{const _do=docOpen;docOpen=function(){const r=_do.apply(this,arguments);try{if(STI_IMG&&navigator.share&&navigator.canShare&&window.File)setTimeout(()=>{try{stiPrep()}catch(e){}},700)}catch(e){}return r}}
{const _old=stSend;stSend=async function(pid){
  if(!STI_IMG||STI_TXT||!(navigator.share&&navigator.canShare&&window.File)){STI_TXT=0;return _old.apply(this,arguments)}
  const p=P(pid),c=C(p.cid)||{};const n=waNum(c.phone);
  let o=stiPrep();if(!o)return _old.apply(this,arguments);
  if(!o.done)toast('جارٍ تجهيز صورة الكشف…');
  o=await o.p;
  if(!o.files){return _old.apply(this,arguments)}
  let cap=stiCap(p);
  /* 1.9.39: إذا في الكشف صور وصولات، يُضاف رابط مشاهدتها لنص الرسالة (الصورة وحدها لا يمكن الضغط عليها) */
  if(document.querySelector('#paper .rp-m')){let url=o.url||'';
    if(!url&&MODE==='cloud'&&ME&&ME.org&&SB){try{await rpResolve();rpSB();const r=await SB.rpc('asas_share_create',{p_org:ME.org,p_pid:pid,p_title:(DOCMETA.title||'كشف حساب')+' · '+p.name,p_html:$('#paper').innerHTML});if(r.error)throw r.error;url=APP_URL+'?s='+r.data;o.url=url}catch(e){logErr&&logErr('share',e)}}
    if(!url)return _old.apply(this,arguments);
    cap+='\n\n🧾 لمشاهدة صور الوصولات اضغط على الرابط ثم «🧾 عرض» بجانب أي بند:\n'+url}
  const d={files:o.files,text:cap};const ok=navigator.canShare(d);
  if(n){try{navigator.clipboard.writeText('+'+n).then(()=>toast('تم نسخ رقم الزبون'),()=>{}).catch(()=>{})}catch(e){}}else toast('لا يوجد رقم للزبون');
  try{await navigator.share(ok?d:{files:o.files});if(!ok){try{navigator.clipboard&&navigator.clipboard.writeText(cap).catch(()=>{})}catch(_){}}}
  catch(err){if(err&&err.name==='AbortError')return;
    if(err&&err.name==='NotAllowedError'){toast('الصورة جاهزة، اضغط «إرسال للزبون» مرة ثانية');return}
    toast('تعذّر فتح المشاركة، سيُرسل الكشف نصاً');setTimeout(()=>{STI_TXT=1;stSend(pid)},400)}}}
