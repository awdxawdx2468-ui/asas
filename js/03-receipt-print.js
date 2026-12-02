'use strict';
/* ===== وصل الاستلام + الواتساب للزبون ===== */
function waNum(ph){const raw=String(ph||'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).trim();let d=raw.replace(/\D/g,'');if(!d)return '';
  if(/^(\+|00)/.test(raw)){if(raw.startsWith('00'))d=d.slice(2);return d.length>=8?d:''}
  if(d.startsWith('964')&&d.length>=12)return d;if(/^0?7\d{9}$/.test(d))return '964'+d.replace(/^0/,'');
  const cc=officeCC();if(cc!=='964'){if(d.startsWith(cc)&&d.length>=cc.length+8)return d;d=d.replace(/^0+/,'');return d.length>=6?cc+d:''}
  if(d.startsWith('0'))d=d.slice(1);return d.length>=9?'964'+d:''}
function waOpen(c,text){const n=waNum(c&&c.phone);if(!n){toast('أضف رقم موبايل الزبون أولاً');if(c&&c.id)setTimeout(()=>clientSheet(c.id),300);return}
  const a=document.createElement('a');a.href='https://wa.me/'+n+(text?'?text='+encodeURIComponent(text):'');a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}
function cName(c){return (c.title?c.title+' ':'')+(c.name||'')}
function waSign(){const c=S.co;const e=c.eng?(/^م(\.\s*|\s+)/.test(c.eng)?c.eng:'م. '+c.eng):'';const bare=x=>String(x||'').trim().replace(/^م(\.\s*|\s+)/,'').trim();const n=c.name&&bare(c.name)!==bare(e)?c.name:'';return [e,n].filter(Boolean).join(' · ')}
function coSign(){const c=S.co;const e=c.eng?(/^م\.?\s/.test(c.eng)?c.eng:'م. '+c.eng):'';const bare=x=>String(x||'').trim().replace(/^م(\.\s*|\s+)/,'').trim();const n=c.name&&bare(c.name)!==bare(e)?c.name:'';return [...new Set([e,n,c.phone||''].filter(Boolean))].join(' · ')}
function waRow(c,p,ps){if(!c||!c.id)return '';const lastIn=p?entriesOf(p.id).filter(e=>e.kind==='in'&&!e.pre).pop():null;
  const rq=p&&(!ps||ps.length<2)&&lastIn;return `<div class="warow${rq?' w4':''}"><button onclick="waOpen(C('${c.id}'))">💬 مراسلة</button>${p?`<button onclick="${ps&&ps.length>1?`waPickSt('${c.id}')`:`waStatement('${p.id}')`}">📤 إرسال الكشف</button>`:''}${lastIn?`<button onclick="waReceipt('${lastIn.id}')">🧾 آخر وصل</button>`:''}${rq?`<button onclick="payReqSheet('${p.id}')">💰 طلب دفعة</button>`:''}</div>`}
function waPickSt(cid){const ps=live(S.projects).filter(p=>p.cid===cid);sheet(`<h3>إرسال كشف أي مشروع؟</h3><div class="list">${ps.map(p=>`<button class="li" onclick="closeSheet();waStatement('${p.id}')"><div class="ic">🏗️</div><div class="mid"><div class="t">${esc(p.name)}</div></div></button>`).join('')}</div><button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
function rcptRef(e){return hashCode(e.id+'|'+e.amt+'|'+e.date+'|'+(e.no||''))}
function balAfter(e){const p=P(e.pid);let b=0;for(const x of entriesOf(e.pid)){if(x.kind==='in')b+=x.amt-feePct(p,x);else b-=x.amt;if(x.id===e.id)break}return b}
function rcptText(e){const p=P(e.pid)||{},c=C(p.cid)||{};const b=balAfter(e);
  return `🧾 *وصل استلام* رقم ${e.no||''}\n\nاستلمنا من ${fromT(e)} مبلغاً قدره *${fmt(e.amt)} ${OF()}*\n(فقط ${words(e.amt)} ${OF()} لا غير)\n\n🏗️ المشروع: ${p.name||''}${e.det?'\n📝 البيان: '+e.det:''}\n📅 تاريخ الاستلام: ${e.date}\n🙋 المستلم: ${e.rcv||e.by||S.me||''}\n💼 ${e.src==='حساب المصرف'?'تحويل إلى حساب المصرف':'نقداً'}${e.docType&&e.docType!=='دون مستند'&&e.docNo?'\n📄 '+e.docType+' '+e.docNo:''}\n\nرصيدكم في المشروع بعد هذه الدفعة: ${sfmt(b)} ${OS()}\nرمز التحقق: ${rcptRef(e)}\n\nمع التقدير، ${waSign()}\n— أُعدّ بنظام أسس`}
function waReceipt(id){const e=S.entries.find(x=>x.id===id);if(!e)return;const c=C((P(e.pid)||{}).cid)||{};waOpen(c,rcptText(e))}
function waStatement(pid){const p=P(pid),c=C(p.cid)||{},k=calc(p);
  waOpen(c,`📄 *كشف حساب* — ${p.name}\n${cName(c)} المحترم\nلغاية ${today()}\n\n↓ مجموع ما استلمناه منكم: ${fmt(k.inn)} ${OS()}\n↑ مجموع المصروف على المشروع: ${fmt(k.out)} ${OS()}\n👷 أتعاب المهندس (${feeLabel(p)}): ${fmt(k.fee)} ${OS()}\n\n${balWa(k.bal)}\n\nعدد الحركات: ${k.es.length} · الكشف المفصّل بالفواتير جاهز للطباعة عند الطلب.\n\nمع التقدير، ${waSign()}\n— أُعدّ بنظام أسس`)}
/* ---- طلب دفعة: تنبيه نفاد الرصيد ---- */
const alertPct=()=>{const v=+S.co.alertPct;return v>0&&v<100?v:20};
function payLevel(p){if(p.done||p.del)return null;const k=calc(p);if(!k.es.length)return null;const L=pays(p);const last=L[L.length-1];
  const ref=last?last.e.amt:0;const lim=Math.round(ref*alertPct()/100);
  const lv=k.bal<=0?'r':(k.bal<lim?'y':'g');return{lv,bal:k.bal,last,lim,k}}
function reqDefault(p){const z=payLevel(p);if(!z)return 0;const base=z.last?z.last.e.amt:0;return Math.max(0,(z.bal<0?-z.bal:0)+base)}
function needList(){return live(S.projects).map(p=>({p,z:payLevel(p)})).filter(x=>x.z&&x.z.lv!=='g').sort((a,b)=>a.z.bal-b.z.bal)}
function needSec(){const L=needList();if(!L.length)return '';
  return `<div class="sec"><h2>⚠️ زبائن يحتاجون دفعة (${L.length})</h2></div><section class="card need">${L.map(({p,z})=>{const c=C(p.cid)||{};
   return `<div class="nrow ${z.lv}"><button class="nmid" onclick="go('project','${p.id}')"><i class="ndot"></i><div><div class="t">${esc(cName(c))}</div><div class="s">${esc(p.name)} · ${z.bal<0?'تجاوز':(z.bal===0?'نفد الرصيد':'باقي')}</div></div><b class="amt ${z.bal<0?'neg':''}">${sfmt(z.bal)}</b></button>
     <button class="nbtn" onclick="payReqSheet('${p.id}')">📤 طلب دفعة</button></div>`}).join('')}
   <div class="nnote">التنبيه عندما ينزل الرصيد تحت <b class="num">${alertPct()}%</b> من آخر دفعة أو يصبح صفراً/سالباً · تغييره من «هوية الشركة»</div></section>`}
function payReqSheet(pid){payReqSend(pid)}

let REQ=0;
function payReqShow(pid){REQ=1;const p=P(pid),L=pays(p);if(!L.length){REQ=0;return toast('لا توجد دفعات مستلمة بعد')}closeSheet();readSTM();
  docOpen('كشف '+ordT(L[L.length-1]),payDoc(p,L[L.length-1]),{no:`د-${stNo(p)}-${L.length}`,who:whoOf(p),client:cliSig(p)});REQ=0;
  const bar=$('#doc .docbar');if(bar)bar.insertAdjacentHTML('beforeend',`<button class="wa" onclick="payReqSend('${pid}')">💬 إرسال للزبون</button>`)}
function payReqText(p,url){const c=C(p.cid)||{},k=calc(p);const L=pays(p),x=L[L.length-1];
  return `السلام عليكم ${cName(c)} المحترم،\n\nنودّ إعلامكم بأن ${k.bal<0?'مصروفات المشروع تجاوزت المبالغ المستلمة':'رصيد مشروعكم قارب على النفاد'}:\n🏗️ ${p.name}\n\n${x?`↓ آخر دفعة استلمناها: ${fmt(x.e.amt)} ${OS()} (وصل ${x.e.no}، ${x.e.date})\n↑ صُرف منها: ${fmt(x.spent)} ${OS()}\n`:''}${k.bal<0?'⚠️ التجاوز الحالي':'✅ المتبقي الآن'}: *${fmt(Math.abs(k.bal))} ${OS()}*\n\n💰 *المطلوب: دفعة جديدة* ليستمر العمل دون توقف.\n\n${url?`📄 كشف الدفعة كاملاً (كل مصروف وكيف وصل الرصيد):\n${url}\n\n`:''}نشكر تعاونكم، ${waSign()}\n— أُعدّ بنظام أسس`}
async function payReqSend(pid){const p=P(pid),c=C(p.cid)||{};
  if(!waNum(c.phone))return toast('أضف رقم هاتف الزبون أولاً');const L=pays(p);let url='';
  let w=null;if(L.length&&MODE==='cloud'&&ME&&ME.org&&SB){w=window.open('about:blank','_blank');toast('جارٍ تجهيز رابط الكشف…');const keep=$('#doc').classList.contains('show')?$('#doc').innerHTML:null;
    REQ=1;readSTM();docOpen('كشف '+ordT(L[L.length-1]),payDoc(p,L[L.length-1]),{no:`د-${stNo(p)}-${L.length}`,who:whoOf(p),client:cliSig(p)});REQ=0;
    const html=$('#paper').innerHTML;if(keep!==null){$('#doc').innerHTML=keep}else docClose();
    try{const r=await SB.rpc('asas_share_create',{p_org:ME.org,p_pid:pid,p_title:'كشف '+ordT(L[L.length-1])+' · '+p.name,p_html:html});if(r.error)throw r.error;url=APP_URL+'?s='+r.data}
    catch(e){logErr&&logErr('share',e);toast('تعذّر إنشاء الرابط، سيُرسل الملخص فقط')}}
  closeSheet();const t=payReqText(p,url);if(w&&!w.closed){w.location.href='https://wa.me/'+waNum(c.phone)+'?text='+encodeURIComponent(t)}else waOpen(c,t)}
async function shareView(t){$('#app').innerHTML=`<div class="vfy"><div class="vf-c"><div class="vf-h">${helmet(44)}<b>أسس</b><span>كشف حساب</span></div><div class="vf-b">جارٍ التحميل…</div></div></div>`;
  let d=null;try{const r=await SB.rpc('asas_share_get',{p_token:t});d=r.data}catch(e){}
  if(!d||!d.ok){$('.vf-b').innerHTML='<div class="vf-st bad">✕ الرابط غير صحيح أو انتهى</div>';return}
  const D=$('#doc');D.innerHTML=`<div class="docbar shbar"><b>${esc(d.title||'كشف')}<span class="shsub">من ${esc(d.eng||d.office||'')} · <span class="num">${esc(d.phone||'')}</span></span></b><button class="y" onclick="doPrint()">🖨️ طباعة / PDF</button></div><div class="paperwrap"><div class="pscale" id="pscale"><div class="book" id="paper">${d.html}</div></div></div>`;
  D.classList.add('show');$('#app').innerHTML='';fitPaper()}
function rcptSheet(id,fresh){const e=S.entries.find(x=>x.id===id);if(!e)return;
  if(!noFixed(e))return sheet(`<h3>${fresh?'✓ تم تسجيل الاستلام':'وصل الاستلام'}</h3><div class="rcbox"><b class="num">${fmt(e.amt)} ${OS()}</b><div>⏳ محفوظ على جهازك وبانتظار الإنترنت</div></div><p class="mut" style="text-align:center;margin:6px 0 12px">يجهز الوصل ورقمه فور حفظ المبلغ على السيرفر، ويمكنك حينها إرساله إلى الزبون.</p><button class="btn y" onclick="closeSheet()">تمام</button>`);const c=C((P(e.pid)||{}).cid)||{};
  sheet(`<h3>${fresh?'✓ تم تسجيل الاستلام':'وصل الاستلام'}</h3>${MODE==='cloud'&&BASE.entries[id]===undefined?'<div class="rcoff">⏳ بدون إنترنت — رقم الوصل ثابت ولن يتغير، ويُحفظ على السيرفر فور عودة الاتصال</div>':''}<div class="rcbox"><div>وصل رقم <b class="num">${esc(e.no||'')}</b> · <span class="num">${e.date}</span></div><b class="num">${fmt(e.amt)} ${OS()}</b><div>من ${fromH(e)} · المستلم ${esc(e.rcv||e.by||S.me||'')}</div></div>
   <button class="btn wa" onclick="closeSheet();waReceipt('${id}')">💬 إرسال الوصل للزبون بالواتساب</button>
   <button class="btn" onclick="closeSheet();showReceipt('${id}')">🧾 عرض الوصل وطباعته</button>
   <button class="btn ghost" onclick="closeSheet()">لاحقاً</button>`)}
function rcptUrl(e){return MODE==='cloud'&&ME&&ME.org?APP_URL+'?r='+ME.org+'.'+e.id:''}
function loadQR(){if(window.qrcode)return Promise.resolve();return new Promise(r=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';sc.onload=r;sc.onerror=r;document.head.appendChild(sc)})}
function qrSvg(t){try{const q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:3,margin:0,scalable:true})}catch(e){return ''}}
function rcHalf(e,copy){const p=P(e.pid)||{},c=C(p.cid)||{},co=S.co;const b=balAfter(e);const url=rcptUrl(e);
  const row=(l,v)=>`<div class="rr"><span>${l}</span><b>${v}</b></div>`;
  return `<section class="rch"><div class="rc-top"><div class="rc-co"><div class="rc-lg">${co.logo?`<img src="${co.logo}" alt="">`:defLogo(44)}</div><div>${co.eng?`<div class="rc-en">${esc(co.eng)}</div>`:''}${co.name&&co.name!==co.eng?`<div class="rc-cn">${esc(co.name)}</div>`:''}<div class="rc-ad">${esc(co.city||'')}${co.city&&co.phone?' · ':''}<span class="num">${esc(co.phone||'')}</span></div></div></div>
    <div class="rc-tt"><h2>وصل استلام</h2><span class="rc-cp">${copy}</span></div>
    <div class="rc-no"><span>رقم الوصل</span><b class="num">${esc(e.no||'')}</b><small class="num">${e.date}</small></div></div>
   <div class="rc-mid"><div class="rc-left">
     <div class="rc-am"><div><span>المبلغ المستلم</span><b class="num">${fmt(e.amt)}</b><small>${OF()}</small></div><p>فقط ${words(e.amt)} ${OF()} لا غير</p></div>
     <div class="rc-gr">${row('استلمنا من',fromH(e))}${row('المشروع',esc(p.name||''))}${e.det?row('البيان',esc(e.det)):''}${row('تاريخ الاستلام','<span class="num">'+e.date+'</span>')}${row('المستلم',esc(e.rcv||e.by||S.me||''))}${row('طريقة الاستلام',(e.src==='حساب المصرف'?'تحويل مصرفي':'نقداً')+(e.docType&&e.docType!=='دون مستند'&&e.docNo?' · '+esc(e.docType)+' <span class="num">'+esc(e.docNo)+'</span>':''))}${row('رصيد المشروع بعد الدفعة','<span class="num '+(b<0?'r':'')+'">'+sfmt(b)+'</span> '+OS()+'')}</div>
     <div class="rc-dec">يُقرّ ${esc(co.eng?(/^م\.?\s/.test(co.eng)?co.eng:'م. '+co.eng):(co.name||'المكتب'))} باستلام المبلغ المذكور أعلاه من ${fromH(e)} بتاريخ <span class="num">${e.date}</span>، وقد قُيّد في حساب المشروع ويظهر في كشف الحساب برقم الوصل <b class="num">${esc(e.no||'')}</b>.</div></div>
    <div class="rc-qr">${url?`<div class="qr" data-qr="${esc(url)}"></div><span>امسح الرمز للتحقق من صحة الوصل</span>`:'<div class="qr off">QR</div><span>التحقق متاح في النسخة السحابية</span>'}<small>رمز التحقق <b class="num">${rcptRef(e)}</b></small></div></div>
   <div class="rc-sig"><div><i></i>المستلم: ${esc(e.rcv||e.by||S.me||'')}</div><div class="st">${stampHtml()}<i></i>المهندس المشرف</div><div><i></i>${byOf(e)?'سلّم المبلغ: '+esc(byOf(e))+'<br><small>بالنيابة عن '+esc(cName(c))+'</small>':esc(cName(c))+': سلّمت المبلغ'}</div></div>
   <div class="rc-ft"><span>${esc(co.short||co.name||'')}${co.city?' · '+esc(co.city):''}</span><span>${PLATFORM.footer} · للاشتراك: <span class="num">${PLATFORM.phone}</span></span></div></section>`}
async function showReceipt(id){const e=S.entries.find(x=>x.id===id);if(!e)return;
  const d=$('#doc');DOCMETA={title:'وصل استلام '+(e.no||''),no:e.no||'',ref:rcptRef(e),date:e.date};
  d.innerHTML=`<div class="docbar"><button onclick="docClose()">→ رجوع</button><b>وصل استلام ${esc(e.no||'')} <span class="pages">نسختان بورقة A4 · كل نسخة A5</span></b><button class="y" onclick="doPrint()">🖨️ طباعة / PDF</button></div><div class="paperwrap"><div class="pscale" id="pscale"><div class="book" id="paper"><div class="paper apage rcpage">${rcHalf(e,'نسخة الزبون')}<div class="rccut"><span>✂ قص هنا</span></div>${rcHalf(e,'نسخة المكتب')}</div></div></div></div>`;
  d.classList.add('show');d.scrollTop=0;fitPaper();
  if(rcptUrl(e)){await loadQR();if(window.qrcode)document.querySelectorAll('#doc [data-qr]').forEach(x=>x.innerHTML=qrSvg(x.dataset.qr))}}

/* صفحة التحقق من الوصل (تُفتح من رمز QR بدون تسجيل دخول) */
async function verifyView(ref){$('#app').innerHTML=`<div class="vfy"><div class="vf-c"><div class="vf-h">${helmet(44)}<b>أسس</b><span>التحقق من وصل استلام</span></div><div id="vf-b" class="vf-b">جارٍ التحقق…</div></div></div>`;
  let r=null;try{const{data}=await SB.rpc('asas_verify_receipt',{p_ref:ref});r=data}catch(e){}
  const b=$('#vf-b');if(!r||!r.ok){b.innerHTML='<div class="vf-st bad">✕ لم يُعثر على هذا الوصل</div><p>تأكد من مسح الرمز الصحيح، أو راجع المكتب الذي أصدر الوصل.</p>';return}
  b.innerHTML=`<div class="vf-st ${r.cancelled?'bad':'ok'}">${r.cancelled?'⚠️ هذا الوصل أُلغي من قِبل المكتب':'✓ وصل صحيح ومسجّل في نظام أسس'}</div>
   <div class="vf-am"><span>المبلغ</span><b class="num">${fmt(r.amt)}</b><small>${OF()}</small></div>
   <div class="vf-g"><div><span>رقم الوصل</span><b class="num">${esc(r.no||'')}</b></div><div><span>التاريخ</span><b class="num">${esc(r.date||'')}</b></div>
   <div><span>من</span><b>${r.party&&r.party!==r.client?esc(r.party)+' (بالنيابة عن '+esc(r.client||'')+')':esc(r.client||'')}</b></div><div><span>المشروع</span><b>${esc(r.project||'')}</b></div>
   <div><span>المستلم</span><b>${esc(r.rcv||'')}</b></div><div><span>المكتب</span><b>${esc(r.eng||r.office||'')}${r.eng&&r.office&&r.office!==r.eng?' · '+esc(r.office):''}</b></div></div>
   <p class="vf-n">هذه الصفحة تعرض بيانات الوصل كما هي مسجّلة لدى المكتب الآن. ${r.phone?'للاستفسار: <b class="num">'+esc(r.phone)+'</b>':''}</p>`}

/* ============ المستندات المطبوعة ============ */
/* تقسيم المستند إلى أوراق A4 حقيقية: كل ورقة تنتهي بتوقيع المهندس وختمه وتوقيع العميل ورقم الورقة */
const PAGE_H=1122;
const strip=(i,n)=>{const g=DOCMETA.sigs||['المحاسب','المهندس المشرف',(DOCMETA.client||'صاحب العلاقة')+': اطّلعت ودقّقت'];return `<div class="st-sig pg"><div>${esc(g[0])}</div><div>${stampHtml()}${esc(g[1])}</div><div>${esc(g[2])}</div></div><div class="pgno">ورقة <b>${i}</b> من <b>${n}</b> · رقم الكشف <b class="num">${esc(DOCMETA.no)}</b> · رمز <b class="num">${DOCMETA.ref}</b></div>`};
function hashCode(str){let h=5381;for(let i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;return h.toString(36).toUpperCase().slice(-5).padStart(5,'0')}
let DOCMETA={};
function docOpen(title,html,meta={}){const d=$('#doc');const ref=hashCode(html);html=html.split('%REF%').join(ref);
  DOCMETA=Object.assign({title,ref,no:'',date:today(),who:''},meta,{ref});
  d.innerHTML=`<div class="docbar"><button onclick="docClose()">→ رجوع</button><b>${esc(title)} <span class="pages" id="pages"></span></b><button class="y" onclick="doPrint()">🖨️ طباعة / PDF</button></div><div class="paperwrap"><div class="pscale" id="pscale"><div class="book" id="paper"></div></div></div><div class="paper measure" id="measure">${html}</div>`;
  d.classList.add('show');d.scrollTop=0;paginate($('#measure'),$('#paper'));$('#measure').remove();fitPaper();
  if(meta.pid&&!REQ)$('#doc .docbar').insertAdjacentHTML('beforeend',`<button class="wa" onclick="stSend('${meta.pid}')">💬 إرسال للزبون</button>`)}
async function stSend(pid){const p=P(pid),c=C(p.cid)||{},k=calc(p);
  if(!waNum(c.phone))return waOpen(c,'');const title=DOCMETA.title||'كشف حساب';let url='';
  let w=null;if(MODE==='cloud'&&ME&&ME.org&&SB){w=window.open('about:blank','_blank');toast('جارٍ تجهيز رابط الكشف…');
    try{const r=await SB.rpc('asas_share_create',{p_org:ME.org,p_pid:pid,p_title:title+' · '+p.name,p_html:$('#paper').innerHTML});if(r.error)throw r.error;url=APP_URL+'?s='+r.data}
    catch(e){logErr&&logErr('share',e);toast('تعذّر إنشاء الرابط، سيُرسل الملخص فقط')}}
  const t=`السلام عليكم ${cName(c)} المحترم،\n\n📄 *${title}*\n🏗️ ${p.name}\nرقم الكشف: ${DOCMETA.no||''} · ${DOCMETA.date||today()}\n\n${balWa(k.bal)}\n\n${url?'لعرض الكشف كاملاً بالتفاصيل والتواقيع، وطباعته أو حفظه PDF:\n'+url:'الكشف الكامل جاهز للطباعة عند الطلب.'}\n\nمع التقدير، ${waSign()}\n— أُعدّ بنظام أسس`;
  if(w&&!w.closed){w.location.href='https://wa.me/'+waNum(c.phone)+'?text='+encodeURIComponent(t)}else waOpen(c,t)}

function paginate(src,out){const M=DOCMETA;const pages=[];let page,body;const H=src.querySelector('.st-h');
  const newPage=()=>{page=document.createElement('div');page.className='paper apage';
    if(pages.length){if(H){const h=H.cloneNode(true);const t=h.querySelector('.st-tt');if(t)t.innerHTML=`<h1>${esc(M.title)}</h1><div>رقم <b class="num">${esc(M.no)}</b> · <span class="num">${M.date}</span> · رمز <b class="num">${M.ref}</b></div>`;page.appendChild(h)}
      page.insertAdjacentHTML('beforeend',`<div class="conth"><span><b>تابع</b> — ${esc(M.title)}</span><span>${esc(M.client||M.who)}</span><span class="pgx"></span></div>`)}
    body=document.createElement('div');body.className='sbody';page.appendChild(body);
    const f=document.createElement('div');f.className='sfoot';f.innerHTML=strip(1,1)+'<div class="sline">.</div>';page.appendChild(f);out.appendChild(page);pages.push(page)};
  const fits=()=>body.scrollHeight<=body.clientHeight+1;
  const curB=()=>{let b=body.lastElementChild;if(!b||!b.classList.contains('st-b')){b=document.createElement('div');b.className='st-b';body.appendChild(b)}return b};
  const brk=()=>{const b=body.lastElementChild;const prev=b&&b.classList.contains('st-b')?b.lastElementChild:null;
    if(prev&&prev.classList.contains('st-h3')){prev.remove();newPage();curB().appendChild(prev)}else newPage()};
  const put=(n,inB)=>{(inB?curB():body).appendChild(n);if(fits())return;n.remove();if(inB)brk();else newPage();(inB?curB():body).appendChild(n)};
  const putTable=t=>{const head=t.tHead,rows=[...t.tBodies[0].rows];let tb;
    const start=()=>{const nt=document.createElement('table');nt.className=t.className;nt.appendChild(head.cloneNode(true));tb=document.createElement('tbody');nt.appendChild(tb);curB().appendChild(nt);return nt};
    let nt=start();
    for(const r of rows){tb.appendChild(r);if(fits())continue;r.remove();if(!tb.rows.length){nt.remove();brk()}else newPage();nt=start();tb.appendChild(r)}};
  newPage();
  for(const top of [...src.children]){
    if(top.classList.contains('pgbrk')){if(body.children.length)newPage();continue}
    if(top.classList.contains('st-b')){for(const ch of [...top.children]){if(ch.matches('table.t'))putTable(ch);else put(ch,true)}continue}
    put(top,false)}
  const n=pages.length;
  pages.forEach((pg,i)=>{const px=pg.querySelector('.pgx');if(px)px.innerHTML=`ورقة <b>${i+1}</b> من <b>${n}</b>`;const last=i===n-1;pg.querySelector('.sfoot').innerHTML=
    strip(i+1,n)+
    `<div class="sline"><span>${esc(S.co.short||S.co.name)} · ${esc(M.title)} · رقم <b class="num">${esc(M.no)}</b> · <span class="num">${M.date}</span> · رمز <b class="num">${M.ref}</b> · ورقة ${i+1} من ${n}</span><span>${PLATFORM.footer} · للاشتراك: <span class="num">${PLATFORM.phone}</span></span></div>`});
  const b=$('#pages');if(b)b.textContent=n===1?'· ورقة A4 واحدة':`· ${n} أوراق A4`}
function fitPaper(){const p=$('#paper'),w=$('#pscale');if(!p)return;p.style.transform='none';const h=p.offsetHeight;const z=Math.min(1,(document.documentElement.clientWidth-16)/794);
  p.style.transform=`scale(${z})`;w.style.width=794*z+'px';w.style.height=h*z+'px'}
addEventListener('resize',fitPaper);
function docClose(){$('#doc').classList.remove('show');$('#doc').innerHTML=''}
function doPrint(){try{window.print()}catch(e){}setTimeout(()=>toast('إن لم تظهر نافذة الطباعة: افتح التطبيق في المتصفح مباشرة'),800)}
function docHead(title,sub){const c=S.co;return `<div class="st-h"><div class="st-logo">${c.logo?`<img src="${c.logo}" alt="">`:defLogo(64)}</div>
  <div class="st-co">${c.order==='co'?`<div class="cn1">${esc(c.name)}</div><div class="en2">${esc(c.eng)}</div>`:c.order==='coonly'?`<div class="en">${esc(c.name)}</div>`:c.order==='engonly'?`<div class="en">${esc(c.eng)}</div>`:`<div class="en">${esc(c.eng)}</div><div class="cn">${esc(c.name)}</div>`}<div class="ad">${esc(c.city)} · <span class="num">${esc(c.phone)}</span></div></div>
  <div class="st-tt"><h1>${esc(title)}</h1><div>${sub} · رمز <b class="num">%REF%</b></div></div></div>`}
function docFoot(){return `<div class="st-f"><span>${esc(S.co.short||S.co.name)} · <b>${esc(S.co.city)}</b></span><span>${PLATFORM.footer} · للاشتراك: <span class="num">${PLATFORM.phone}</span></span></div>`}
function donut(byCat,total){const R=62,L=2*Math.PI*R;let off=0;const segs=CATS.filter(c=>byCat[c.k]).map(c=>{const f=byCat[c.k]/total;const s=`<circle r="${R}" cx="80" cy="80" fill="none" stroke="${c.h}" stroke-width="26" stroke-dasharray="${f*L} ${L}" stroke-dashoffset="${-off*L}"/>`;off+=f;return s}).join('');
  const m=total>=1e6?(total/1e6).toFixed(1).replace(/\.0$/,'')+' م':fmt(total);
  return `<svg width="160" height="160" viewBox="0 0 160 160" style="flex:none"><g transform="rotate(-90 80 80)">${segs||`<circle r="${R}" cx="80" cy="80" fill="none" stroke="#E3E8F0" stroke-width="26"/>`}</g>
   <text x="80" y="74" text-anchor="middle" font-size="11" fill="#7d8aa1" font-family="Tajawal">المصروف</text><text x="80" y="94" text-anchor="middle" font-size="17" font-weight="800" fill="#14294A" font-family="Tajawal">${m}</text></svg>`}
/* ---- الكشوف: دفعة / نهائي / فترة ---- */
const ORD=['','الأولى','الثانية','الثالثة','الرابعة','الخامسة','السادسة','السابعة','الثامنة','التاسعة','العاشرة'];
const ordN=i=>ORD[i]||('رقم '+i);
/* تسمية الدفعة: «رصيد سابق» للرصيد السابق، والدفعات العادية تُرقَّم بدونه */
const ordX=x=>x.e.pre?'رصيد سابق':ordN(x.n);
const ordT=x=>x.e.pre?'رصيد سابق':'الدفعة '+ordN(x.n);
/* توزيع المصروفات على الدفعات: كل مصروف يُحسب على آخر دفعة استُلمت قبله */
function pays(p){const es=entriesOf(p.id);const pct=p.feeType==='pct'?(+p.feeVal||0)/100:0;
  let nn=0;const L=es.filter(e=>e.kind==='in').map((e,i)=>({i:i+1,n:e.pre?0:++nn,e,outs:[],fee:feePct(p,e)}));if(!L.length)return L;
  let cur=0;for(const e of es){if(e.kind==='in')cur=L.findIndex(x=>x.e===e);else L[cur].outs.push(e)}
  let open=0;L.forEach((x,j)=>{x.open=open;x.spent=x.outs.reduce((a,e)=>a+e.amt,0);x.close=open+x.e.amt-x.fee-x.spent;open=x.close;
    x.to=L[j+1]?L[j+1].e.date:(x.outs.length?x.outs[x.outs.length-1].date:x.e.date);x.last=!L[j+1]});
  return L}
function catsOf(outs){const b={};for(const e of outs)b[e.cat]=(b[e.cat]||0)+e.amt;return b}
function matsOf(outs){const m={};for(const e of outs)if(e.cat==='mat'&&e.mat&&e.qty){const k=e.mat.trim();const r=m[k]||(m[k]={name:k,unit:e.unit||'',qty:0,amt:0});r.qty+=+e.qty;r.amt+=e.amt}return Object.values(m)}
const stampHtml=()=>`<span class="stamp">${S.co.stamp?`<img src="${S.co.stamp}" alt="">`:esc(S.co.stampText||S.co.short)}</span>`;
function stInfo(p,c,details){return `<div class="st-info"><div class="st-box"><h4>الزبون والمشروع</h4><div class="big">${esc(c.title?c.title+' ':'')}${esc(c.name)}</div>
  <div class="m">${esc(p.name)}${p.desc?' · '+esc(p.desc):''}${p.loc?' · '+esc(p.loc):''}</div><div><span class="m">الهاتف:</span> <b class="num">${esc(c.phone||'')}</b></div></div>
  <div class="st-box"><h4>تفاصيل الكشف</h4>${details}</div></div>`}
function stKpis(a){return `<div class="st-k" style="grid-template-columns:repeat(${a.length},1fr)">${a.map(([l,v,cls])=>`<div class="${cls||''} ${/السابقة|قبل الفترة/.test(l)?'eprev':/مصروف|المصروف/.test(l)?'eout':/أتعاب/.test(l)?'efee':/مقبوض|الدفعة/.test(l)?'ein':''}"><span>${l}</span><b>${v<0?'−':''}${fmt(Math.abs(v))}</b><small>${OS()}</small></div>`).join('')}</div>`}
function stDonut(b,t){return `<div class="donut">${donut(b,t)}<div class="leg">${CATS.filter(x=>b[x.k]).sort((x,y)=>b[y.k]-b[x.k]).map(x=>`<div><i style="background:${x.h}"></i>${x.n}<b>${fmt(b[x.k])} · ${Math.round(b[x.k]/t*100)}%</b></div>`).join('')||'<div>لا مصروفات</div>'}</div></div>`}
function stOuts(outs,dense){let cum=0;return `<table class="t ${dense?'dense':''}"><thead><tr><th>ت</th><th>التاريخ</th><th>البيان</th><th>البند</th><th>المدفوع له</th><th>المستند</th><th class="n">المبلغ (${OS()})</th><th class="n">التراكمي</th></tr></thead><tbody>
  ${outs.map((e,i)=>{cum+=e.amt;return `<tr><td>${i+1}</td><td class="num">${e.date}</td><td>${esc(e.det)}</td><td><span class="cat">${catLab(e)}</span></td><td>${esc(e.party)}</td><td>${e.docType==='دون مستند'?'—':esc(e.docType)+' <span class="num">'+esc(e.docNo)+'</span>'}</td><td class="n r">${fmt(e.amt)}</td><td class="n mut">${fmt(cum)}</td></tr>`}).join('')||'<tr><td colspan="8" class="mut">لا توجد مصروفات</td></tr>'}
  <tr class="tot"><td colspan="6">مجموع المصروفات</td><td class="n">${fmt(cum)}</td><td></td></tr></tbody></table>`}
let STM={mode:'sum',annex:false};
/* مختصر: سطر لكل مادة أو بند */
function itemKey(e){if(e.cat==='mat')return e.mat?e.mat.trim():String(e.det||'مواد').replace(/[\d.,]+/g,'').replace(/\b(كيس|طن|قطعة|م³|م²|حمل|لتر)\b/g,'').replace(/\s+/g,' ').trim()||'مواد';
  if(e.cat==='lab')return 'أجور '+(e.party||'عمال');if(e.cat==='eq')return 'آليات · '+(e.party||'');if(e.cat==='tr')return 'نقل';return String(e.det||'أخرى').replace(/[\d.,]+/g,'').trim()||'أخرى'}
function stSum(outs){const g={};for(const e of outs){const k=e.cat+'|'+(e.catx||'')+'|'+itemKey(e);const r=g[k]||(g[k]={cat:e.cat,catx:e.catx||'',name:itemKey(e),n:0,amt:0,qty:0,unit:'',from:e.date,to:e.date});
    r.n++;r.amt+=e.amt;if(e.qty){r.qty+=+e.qty;r.unit=e.unit||r.unit}if(e.date<r.from)r.from=e.date;if(e.date>r.to)r.to=e.date}
  const ord=Object.fromEntries(CATS.map((c,i)=>[c.k,i]));const rows=Object.values(g).sort((a,b)=>ord[a.cat]-ord[b.cat]||b.amt-a.amt);const t=outs.reduce((a,e)=>a+e.amt,0);
  return `<table class="t"><thead><tr><th>البند</th><th>المادة / العمل</th><th class="n">عدد الوصولات</th><th>الكمية</th><th>الفترة</th><th class="n">المبلغ (${OS()})</th><th class="n">النسبة</th></tr></thead><tbody>
  ${rows.map(r=>`<tr><td><span class="cat">${r.catx||CATN[r.cat]||''}</span></td><td><b>${esc(r.name)}</b></td><td class="n">${r.n}</td><td>${r.qty?'<span class="num">'+(+r.qty).toLocaleString('en-US')+'</span> '+esc(r.unit):'—'}</td><td class="mut" style="white-space:nowrap">${r.from===r.to?'<span class="num">'+r.from+'</span>':'<span class="num">'+r.from+'</span> إلى <span class="num">'+r.to+'</span>'}</td><td class="n r"><b>${fmt(r.amt)}</b></td><td class="n mut">${t?Math.round(r.amt/t*100):0}%</td></tr>`).join('')||'<tr><td colspan="7" class="mut">لا توجد مصروفات</td></tr>'}
  <tr class="tot"><td colspan="2">مجموع المصروفات</td><td class="n">${outs.length}</td><td></td><td></td><td class="n">${fmt(t)}</td><td class="n">100%</td></tr></tbody></table>`}
function stExp(outs,title){return STM.mode==='sum'?`<div class="st-h3">${title} <span class="mut" style="font-weight:500;font-size:10.5px">(مختصر: كل مادة أو بند بسطر)</span></div>${stSum(outs)}`
  :`<div class="st-h3">${title}</div>${stOuts(outs,true)}${stMats(matsOf(outs))}`}
function annexDoc(p,outs,label){const c=C(p.cid)||{};return `<div class="pgbrk"></div><div class="ax-h"><b>ملحق: تفاصيل ${label}</b><span>${esc(c.name)} · ${esc(p.name)} · ${outs.length} مصروف</span></div><div class="st-b">${stOuts(outs,true)}</div>`}
function stMats(ms){return ms.length?`<div class="keep"><div class="st-h3">المواد</div><table class="t"><thead><tr><th>المادة</th><th>الوحدة</th><th class="n">الكمية</th><th class="n">متوسط سعر الوحدة (${OS()})</th><th class="n">المجموع (${OS()})</th></tr></thead><tbody>
  ${ms.map(m=>`<tr><td>${esc(m.name)}</td><td>${esc(m.unit)}</td><td class="n">${(+m.qty).toLocaleString('en-US')}</td><td class="n">${fmt(m.amt/m.qty)}</td><td class="n">${fmt(m.amt)}</td></tr>`).join('')}</tbody></table></div>`:''}
function balWa(bal){return bal<0?`⚠️ تجاوز المصروف المبالغ المستلمة.\nالمبلغ المستحق للمهندس على حضرتكم: *${fmt(-bal)} ${OS()}*`:(bal>0?`✅ الرصيد المتبقي لكم لدينا: *${fmt(bal)} ${OS()}*`:'لا يوجد مبلغ مستحق')}
function stTail(bal,title,negTitle,note,client){return `<div class="keep"><div class="st-fin ${bal<0?'negf':''}"><div><h3>${bal<0?negTitle:(bal===0&&title.startsWith('الرصيد')?'لا يوجد مبلغ مستحق':title)}</h3><p>فقط ${words(Math.abs(bal))} ${OF()} لا غير</p></div><b>${fmt(Math.abs(bal))} ${OS()}</b></div>
  <div class="st-note">${note}${S.demo?' · <b>بيانات تجريبية</b>':''}</div></div>`}
const stNo=p=>String(live(S.projects).indexOf(p)+1).padStart(3,'0');

/* الكشوف الثلاثة: نفس تصميم الكشف القديم (ترويسة، مربعات، حساب الدفعة، المصروفات حسب المادة، مربع التجاوز) + تفاصيل كل وصل بسطر في الأسفل */
function stExpS(outs,title){return `<div class="st-h3">${title}</div>${stSum(outs)}`}
function stPrev(L){if(L.length<2)return '';
  return `<div class="keep"><div class="st-h3">الدفعات السابقة للزبون</div><table class="t"><thead><tr><th>الدفعة</th><th>التاريخ</th><th class="n">المبلغ (${OS()})</th><th>رقم الوصل</th></tr></thead><tbody>
  ${L.map(x=>`<tr><td><b>${ordX(x)}</b></td><td class="num">${x.e.date}</td><td class="n g"><b>${fmt(x.e.amt)}</b></td><td>${x.e.pre||!x.e.no?'—':`<span class="rcn num">${x.e.no}</span>`}</td></tr>`).join('')}
  <tr class="tot"><td colspan="2">المجموع</td><td class="n">${fmt(L.reduce((a,x)=>a+x.e.amt,0))}</td><td></td></tr></tbody></table></div>`}
function stDet(outs,title){return `<div class="st-h3">${title}</div>${stOuts(outs,true)}`}
/* كشف دفعة واحدة */
function payDoc(p,x){const c=C(p.cid)||{};const b=catsOf(x.outs);const pct=p.feeType==='pct';
  const kp=[];if(x.i>1)kp.push([x.open<0?'تجاوز من الدفعة السابقة':'متبقٍ من الدفعة السابقة',x.open]);
  kp.push([x.e.pre?'الرصيد السابق':'مبلغ الدفعة '+ordN(x.n),x.e.amt]);if(pct&&!noFee(x.e))kp.push([`أتعاب المهندس ${+p.feeVal}%`,x.fee]);kp.push(['مصروف هذه الدفعة',x.spent]);
  kp.push([x.close<0?'تجاوز (يُخصم من الدفعة القادمة)':(x.last?'المتبقي من الدفعة':'المتبقي (دُوِّر للدفعة التالية)'),x.close,x.close<0?'negb':'']);
  const eq=`<div class="eq">${x.i>1?`<div><span>${x.open<0?'تجاوز سابق':'متبقٍ سابق'}</span><b class="${x.open<0?'r':''}">${sfmt(x.open)}</b></div>`:''}
    <div><span>+ ${ordT(x)}</span><b class="g">${fmt(x.e.amt)}</b></div>${pct&&!noFee(x.e)?`<div><span>− أتعاب المهندس</span><b>${fmt(x.fee)}</b></div>`:''}
    <div><span>− المصروفات (${x.outs.length})</span><b class="r">${fmt(x.spent)}</b></div><div class="eqt"><span>= ${x.close<0?'التجاوز':'المتبقي'}</span><b class="${x.close<0?'r':''}">${sfmt(x.close)}</b></div></div>`;
  return docHead('كشف '+ordT(x),`رقم <span class="num">د-${stNo(p)}-${x.i}</span> · <span class="num">${today()}</span>`)+`<div class="st-b">
   ${stInfo(p,c,`<div><span class="m">${x.e.pre?'البند:':'الدفعة:'}</span> <b>${ordX(x)}</b> · <b class="num">${fmt(x.e.amt)}</b> ${OS()} ${x.e.pre?'':`· وصل <span class="rcn num">${x.e.no}</span>`}</div>
     ${byOf(x.e)?`<div><span class="m">استُلمت من:</span> <b>${esc(byOf(x.e))}</b> (بالنيابة عن الزبون)</div>`:''}<div><span class="m">استُلمت:</span> <b class="num">${x.e.date}</b> · <span class="m">آخر صرف منها:</span> <b class="num">${x.outs.length?x.outs[x.outs.length-1].date:'—'}</b></div>
     <div><span class="m">الأتعاب:</span> <b>${esc(feeLabel(p))}</b> · <span class="m">المهندس:</span> <b>${esc(S.me)}</b></div>`)}
   ${stKpis(kp)}
   ${stPrev(pays(p).slice(0,x.i))}
   <div class="st-2"><div><div class="st-h3">حساب الدفعة</div>${eq}</div><div><div class="st-h3">أين صُرفت الدفعة</div>${stDonut(b,x.spent)}</div></div>
   ${stExpS(x.outs,'مصروفات '+(x.e.pre?'الرصيد السابق':'الدفعة '+ordN(x.n)))}
   ${stTail(x.close,x.last?'المتبقي من الدفعة':'المتبقي ويُدوَّر للدفعة التالية','تجاوز الدفعة (يُخصم من الدفعة القادمة)',
     `المصروفات تُحسب على آخر دفعة مستلمة قبلها حسب التاريخ.${p.feeType==='fixed'?' الأتعاب المقطوعة تُحسب في الكشف النهائي.':''}`)}
   ${REQ&&x.last?`<div class="keep"><div class="st-req"><div><span class="rq-l">المطلوب: دفعة جديدة</span><p>${x.close<0?`المصروف تجاوز المبالغ المستلمة بمبلغ <b class="num">${fmt(-x.close)}</b> ${OS()}.`:(x.close===0?'نفد رصيد الدفعة.':`رصيد الدفعة قارب على النفاد (المتبقي <b class="num">${fmt(x.close)}</b> ${OS()}).`)} نرجو تسديد دفعة جديدة لمواصلة العمل.</p></div><b class="rq-ic">💰</b></div></div>`:''}
   ${x.outs.length?stDet(x.outs,'تفاصيل مصروفات '+(x.e.pre?'الرصيد السابق':'الدفعة '+ordN(x.n))):''}</div>`}
function showPayment(pid,i){readSTM();const p=P(pid),x=pays(p)[i-1];closeSheet();docOpen('كشف '+ordT(x),payDoc(p,x),{no:`د-${stNo(p)}-${i}`,who:whoOf(p),client:cliSig(p),pid:p.id})}
const whoOf=p=>((C(p.cid)||{}).name||'')+' · '+p.name;
const cliSig=p=>{const c=C(p.cid)||{};return c.name?((c.title?c.title+' ':'')+c.name):''};
function readSTM(){const a=$('#st-annex');if(a)STM.annex=a.checked}

/* كشف نهائي مختصر بالدفعات */
function showFinal(pid){readSTM();const p=P(pid),c=C(p.cid)||{},k=calc(p),L=pays(p);closeSheet();
  const dates=k.es.map(e=>e.date);const neg=k.bal<0;
  const html=docHead('كشف حساب نهائي',`رقم <span class="num">ك-${stNo(p)}</span> · <span class="num">${today()}</span>`)+`<div class="st-b">
   ${stInfo(p,c,`<div><span class="m">الفترة:</span> <b class="num">${dates[0]||p.start}</b> إلى <b class="num">${dates[dates.length-1]||today()}</b></div>
     <div><span class="m">عدد الدفعات:</span> <b>${L.length}</b> · <span class="m">عدد المصروفات:</span> <b>${k.es.length-L.length}</b></div>
     <div><span class="m">الأتعاب:</span> <b>${esc(feeLabel(p))}</b> · <span class="m">المهندس:</span> <b>${esc(S.me)}</b></div>`)}
   ${stKpis([...(k.pre?[['منه: رصيد سابق',k.pre]]:[]),['مجموع المقبوض',k.inn],['مجموع المصروف',k.out],['أتعاب المهندس',k.fee],[neg?'مطلوب من الزبون':'الرصيد للزبون',k.bal,neg?'negb':'']])}
   <div class="st-h3">الدفعات وأين ذهبت كل دفعة</div>
   <table class="t"><thead><tr><th>الدفعة</th><th>التاريخ</th><th>رقم الوصل</th><th class="n">مبلغ الدفعة</th>${p.feeType==='pct'?'<th class="n">الأتعاب</th>':''}<th class="n">صُرف منها</th><th class="n">عدد المصروفات</th><th class="n">الرصيد بعدها</th></tr></thead><tbody>
    ${L.map(x=>`<tr><td><b>${ordX(x)}</b></td><td class="num">${x.e.date}</td><td><span class="rcn num">${x.e.pre?'—':x.e.no}</span>${byOf(x.e)?`<div class="byn">استُلمت من: ${esc(byOf(x.e))}</div>`:''}</td><td class="n g"><b>${fmt(x.e.amt)}</b></td>${p.feeType==='pct'?`<td class="n">${fmt(x.fee)}</td>`:''}<td class="n r">${fmt(x.spent)}</td><td class="n">${x.outs.length}</td><td class="n ${x.close<0?'r':''}"><b>${sfmt(x.close)}</b></td></tr>`).join('')}
    ${p.feeType==='fixed'?`<tr><td colspan="4">أتعاب المهندس المقطوعة</td><td class="n"></td><td></td><td class="n r"><b>−${fmt(k.fee)}</b></td></tr>`:''}
    <tr class="tot"><td colspan="3">المجموع</td><td class="n">${fmt(k.inn)}</td>${p.feeType==='pct'?`<td class="n">${fmt(k.fee)}</td>`:''}<td class="n">${fmt(k.out)}</td><td class="n">${k.es.length-L.length}</td><td class="n">${sfmt(k.bal)}</td></tr></tbody></table>
   <div class="st-2" style="grid-template-columns:1fr 1.2fr"><div><div class="st-h3">أين صُرف المبلغ</div>${stDonut(k.byCat,k.out)}</div>
    <div>${k.mats.length?'':'<div class="st-h3">ملاحظة</div><p class="mut">تفاصيل كل وصل في أسفل الكشف.</p>'}${stMats(k.mats)}</div></div>
   ${stTail(k.bal,'الرصيد المتبقي لكم لدينا','تجاوز المصروف المبالغ المستلمة · المبلغ المستحق للمهندس',`الرصيد = المقبوض − المصروف − أتعاب المهندس. تفاصيل كل وصل في أسفل الكشف.`)}
   ${stDet(k.es.filter(e=>e.kind==='out'),'تفاصيل المصروفات (كل وصل بسطر)')}</div>`;
  docOpen('كشف حساب نهائي',html,{no:'ك-'+stNo(p),who:whoOf(p),client:cliSig(p),pid:p.id})}

/* كشف حسب فترة */
function showPeriod(pid,from,to){readSTM();if(!okDate(from)||!okDate(to))return toast('اختر التاريخ');if(from>to)return toast('يجب أن يكون تاريخ «من» قبل «إلى»');
  const p=P(pid),c=C(p.cid)||{},es=entriesOf(pid);const pct=p.feeType==='pct'?(+p.feeVal||0)/100:0;closeSheet();
  let open=0;for(const e of es)if(e.date<from)open+=e.kind==='in'?e.amt-feePct(p,e):-e.amt;
  const r=es.filter(e=>e.date>=from&&e.date<=to),ins=r.filter(e=>e.kind==='in'),outs=r.filter(e=>e.kind==='out');
  const inn=ins.reduce((a,e)=>a+e.amt,0),fee=ins.reduce((a,e)=>a+feePct(p,e),0),out=outs.reduce((a,e)=>a+e.amt,0),close=open+inn-fee-out;
  const kp=[['رصيد قبل الفترة',open],['المقبوض خلال الفترة',inn]];if(pct)kp.push(['أتعاب المهندس',fee]);kp.push(['المصروف خلال الفترة',out],[close<0?'تجاوز آخر الفترة':'الرصيد آخر الفترة',close,close<0?'negb':'']);
  const html=docHead('كشف حساب لفترة',`من <span class="num">${from}</span> إلى <span class="num">${to}</span>`)+`<div class="st-b">
   ${stInfo(p,c,`<div><span class="m">الفترة:</span> <b class="num">${from}</b> إلى <b class="num">${to}</b></div><div><span class="m">الأتعاب:</span> <b>${esc(feeLabel(p))}</b></div><div><span class="m">المهندس المشرف:</span> <b>${esc(S.me)}</b></div>`)}
   ${stKpis(kp)}
   <div class="st-2"><div><div class="st-h3">المبالغ المقبوضة في الفترة</div><table class="t"><thead><tr><th>التاريخ</th><th>البيان</th><th>رقم الوصل</th><th class="n">المبلغ</th></tr></thead><tbody>
     ${ins.map(e=>`<tr><td class="num">${e.date}</td><td>${esc(e.det)}${byOf(e)?`<div class="byn">استُلمت من: ${esc(byOf(e))}</div>`:''}</td><td><span class="rcn num">${e.pre?'—':e.no}</span></td><td class="n g"><b>${fmt(e.amt)}</b></td></tr>`).join('')||'<tr><td colspan="4" class="mut">لا يوجد</td></tr>'}
     <tr class="tot"><td colspan="3">المجموع</td><td class="n">${fmt(inn)}</td></tr></tbody></table></div>
    <div><div class="st-h3">أين صُرف المبلغ</div>${stDonut(catsOf(outs),out)}</div></div>
   ${stExpS(outs,'المصروفات خلال الفترة')}
   ${stTail(close,'الرصيد في آخر الفترة','تجاوز المصروف المستلم · المبلغ المستحق للمهندس',`الرصيد = رصيد قبل الفترة + المقبوض − الأتعاب − المصروف.${p.feeType==='fixed'?' الأتعاب المقطوعة تُحسب في الكشف النهائي.':''}`)}
   ${outs.length?stDet(outs,'تفاصيل المصروفات خلال الفترة (كل وصل بسطر)'):''}</div>`;
  docOpen('كشف حساب لفترة',html,{no:'ف-'+stNo(p),who:whoOf(p),client:cliSig(p),pid:p.id})}

/* نافذة اختيار نوع الكشف: ثلاثة خيارات فقط */
function stvBtn(fn){return `<button class="stv" onclick="${fn}">${pjIc('doc')}<span>عرض الكشف</span></button>`}
function showStatement(pid){const p=P(pid),c=C(p.cid)||{},L=pays(p),k=calc(p);const es=entriesOf(pid);const np=es.filter(e=>e.kind==='out'&&e.att).length;
  sheet(`<h3>كشف ${esc(c.name)} · ${esc(p.name)}</h3>
   <p class="note" style="margin:0">كل كشف يعرض كل وصل بسطر مع المجموع. اختر نوع الكشف:</p>
   ${np?`<label class="ck2"><input type="checkbox" id="st-ph" ${STM.ph?'checked':''}><span>أرفق صور الوصولات (<span class="num">${np}</span> صورة): يظهر عمود «صورة الوصل» بزر «🧾 عرض» لكل وصل</span></label>`:''}
   <div class="stopt"><div class="sth"><b>١. كشف دفعة</b> <span class="chip g">الأكثر استعمالاً</span><p>يبيّن أين صُرفت هذه الدفعة، لطلب الدفعة التالية من الزبون.</p></div>
    ${L.map(x=>`<div class="sprow"><div class="spi"><div class="mid"><div class="t">${ordT(x)} · <span class="num">${fmt(x.e.amt)}</span></div><div class="s"><span class="num">${x.e.date}</span> · ${x.outs.length} مصروف</div></div>
      <div class="pb"><b class="amt ${x.close<0?'neg':'pos'}">${sfmt(x.close)}</b><span>${x.close<0?'تجاوز':(x.last?'متبقٍ منها':'دُوِّر')}</span></div></div>${stvBtn(`showPayment('${pid}',${x.i})`)}</div>`).join('')||'<div class="note">لا توجد دفعات مستلمة بعد</div>'}</div>
   <div class="stopt"><div class="sth"><b>٢. كشف نهائي</b><p>كشف المشروع كله، من أول دفعة إلى اليوم.</p></div>
    <div class="sprow"><div class="spi"><div class="mid"><div class="t">كل الدفعات · <span class="num">${L.length}</span> دفعة</div><div class="s">الكشف النهائي للمشروع</div></div>
      <div class="pb"><b class="amt ${k.bal<0?'neg':'pos'}">${sfmt(k.bal)}</b><span>${k.bal<0?'تجاوز':'الرصيد'}</span></div></div>${stvBtn(`showFinal('${pid}')`)}</div></div>
   <div class="stopt"><div class="sth"><b>٣. كشف فترة</b><p>من تاريخ إلى تاريخ تختاره.</p></div>
    <div class="sprow"><div class="dpw"><label>من</label>${dpk('sp-from',es[0]?es[0].date:today())}</div>
    <div class="dpw"><label>إلى</label>${dpk('sp-to',today())}</div>
    ${stvBtn(`showPeriod('${pid}',$('#sp-from').value.trim(),$('#sp-to').value.trim())`)}</div></div>
   <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
function showCashbook(from,to){if(!okDate(from)||!okDate(to))return toast('اختر التاريخ');if(from>to)return toast('يجب أن يكون تاريخ «من» قبل «إلى»');
  const all=live(S.entries).filter(e=>((P(e.pid)&&!P(e.pid).del)||e.pid==='office')&&!e.cu).map(e=>e.kind==='cg'||e.kind==='cr'?Object.assign({},e,{kind:e.kind==='cr'?'in':'out',party:tmName(e.cu),det:e.kind==='cg'?'عهدة إلى '+tmName(e.cu):'إرجاع عهدة من '+tmName(e.cu),docType:'دون مستند'}):e).sort((a,b)=>a.date.localeCompare(b.date)||a.ts-b.ts);
  let open=0;for(const e of all)if(e.date<from)open+=e.kind==='in'?e.amt:-e.amt;
  const rows=all.filter(e=>e.date>=from&&e.date<=to);let bal=open,ti=0,to2=0;
  const html=docHead('سجل يومية القاصة',`من <span class="num">${from}</span> إلى <span class="num">${to}</span>`)+`<div class="st-b">
   <table class="t cb"><thead><tr><th>ت</th><th class="n">مقبوضات</th><th class="n">مدفوعات</th><th>المقبوض منه / المدفوع له</th><th>البيان</th><th>المستند</th><th>التاريخ</th><th>المشروع</th><th class="n">الرصيد</th></tr></thead><tbody>
   <tr><td></td><td></td><td></td><td colspan="5"><b>رصيد أول المدة</b></td><td class="n"><b>${sfmt(open)}</b></td></tr>
   ${rows.map((e,i)=>{if(e.kind==='in'){bal+=e.amt;ti+=e.amt}else{bal-=e.amt;to2+=e.amt}const p=P(e.pid),c=p?(C(p.cid)||{}):{name:'المكتب'};
     return `<tr><td>${i+1}</td><td class="n g">${e.kind==='in'?fmt(e.amt):''}</td><td class="n r">${e.kind==='out'?fmt(e.amt):''}</td><td>${esc(e.party)}</td><td>${esc(e.det)}${e.note?` <span class="mut">(${esc(e.note)})</span>`:''}</td><td>${e.docType==='دون مستند'?'—':esc(e.docType)+' <span class="num">'+esc(e.docNo||e.no)+'</span>'}</td><td class="num">${e.date}</td><td>${esc(c.name)}</td><td class="n">${sfmt(bal)}</td></tr>`}).join('')}
   <tr class="tot keep"><td>المجموع</td><td class="n">${fmt(ti)}</td><td class="n">${fmt(to2)}</td><td colspan="5">رصيد آخر المدة</td><td class="n">${sfmt(bal)}</td></tr></tbody></table>
</div>`;
  docOpen('سجل يومية القاصة',html,{no:from+' / '+to,who:S.co.short||'',sigs:['المحاسب','المهندس','المدقق']})}

