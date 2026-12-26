'use strict';
/* ============ الشاشات ============ */
const VIEWS={};
VIEWS.home=()=>{const t=cashTotals();const ps=activeProjects();
  const hr=new Date().getHours();const greet=hr<12?'صباح الخير':'مساء الخير';
  return `<header class="top"><div class="brand"><div class="logo">${logoHtml()}</div>
    <div><h1>${esc(S.co.short||S.co.name)}</h1><p>${greet} ${esc(S.me)}</p></div>
    <button class="ib" aria-label="التنبيهات" onclick="toast('لا توجد تنبيهات جديدة')">${IC.bell}</button></div></header>
  <div class="wrap pull">
   <section class="card cash"><div class="lbl">مبلغ الزبائن الكلي في القاصة (بدون أتعابك)</div>
     <div class="big">${t.cash<0?'<span class="defc">عجز</span>':''}<span class="amt ${t.cash<0?'neg':''}">${sfmt(t.cash)}</span><small>${OS()}</small></div>
     <div class="duo"><div class="mini"><span>صرف هذا الشهر</span><b class="amt">${fmt(t.mon)}</b></div>
     <div class="mini"><span>أتعابي من كل المشاريع</span><b class="amt">${fmt(t.fees)}</b></div></div></section>
   <div class="acts"><button class="act in" onclick="qStart('in')"><span>استلمت مبلغ</span><i>↓</i></button>
     <button class="act out" onclick="qStart('out')"><span>صرفت مبلغ</span><i>↑</i></button></div>
   ${S.demo&&!isPlay()?`<div class="trial"><span>نسخة تجريبية مجانية · باقٍ ${trialLeft()} يوماً</span><b>بيانات تجريبية</b></div>`:''}
   ${typeof dlRemind==='function'?dlRemind():''}
   ${needSec()}
   <div class="sec"><h2>مشاريع زبائنك</h2><button class="link" onclick="go('clients')">عرض الكل</button></div>
   ${ps.length?ps.map(prjCard).join('')+pdLink():doneProjects().length?pdLink():`<div class="card empty">لا توجد مشاريع بعد.<br><br><button class="btn sm y" onclick="clientSheet()">أضف أول زبون</button></div>`}
  </div>`};
function prjCard(p){const c=C(p.cid)||{};const k=calc(p);const used=k.inn?Math.min(1,(k.out+k.fee)/k.inn):(k.out?1:0);
  const z=payLevel(p);const cls=z?z.lv:'g';const col=cls==='r'?'var(--red)':(cls==='y'?'var(--yeld)':'var(--green)');
  return `<button class="prj" onclick="go('project','${p.id}')"><div class="av ${cls}">${esc((c.name||'?').trim()[0])}</div>
   <div class="mid"><div class="nm">${esc(c.name||'')}</div><div class="sub">${esc(p.name)}${p.desc?' · '+esc(p.desc):''}</div>
   <div class="bar"><i style="width:${Math.round(used*100)}%;background:${col}"></i></div></div>
   <div class="bal"><b class="amt ${k.bal<0?'neg':'pos'}">${sfmt(k.bal)}</b><span class="lvt ${cls}">${cls==='r'?(k.bal<0?'تجاوز':'خلص'):(cls==='y'?'قرب يخلص':'رصيده')}</span></div></button>`}

VIEWS.clients=()=>{const cs=live(S.clients);
  return `<header class="top short"><div class="hdr"><div><h1>الزبائن</h1><p>${cs.length} زبون · ${activeProjects().length} مشروع نشط${doneProjects().length?' · '+doneProjects().length+' منتهٍ':''}</p></div></div></header>
  <div class="wrap" style="margin-top:14px">
   <div class="hint">👤 <b>الزبون</b> هو الشخص الذي يدفع لك. 🏗️ <b>المشروع</b> هو العمل الذي تنفّذه له (بيت، مجمع، ترميم…).<br>يمكن أن يكون للزبون أكثر من مشروع، ولكل مشروع حسابه وكشفه.</div>
   <button class="btn y" onclick="clientSheet()">+ زبون جديد</button>
   ${cs.map(c=>{const ps=live(S.projects).filter(p=>p.cid===c.id).sort((a,b)=>(!!a.done)-(!!b.done));const tot=ps.reduce((a,p)=>a+calc(p).bal,0);return `<section class="ccard">
     <div class="chead"><div class="av y">${esc(c.name.trim()[0])}</div><div class="mid"><div class="cn">${esc(c.title?c.title+' ':'')}${esc(c.name)}</div><div class="s"><span class="num">${esc(c.phone||'')}</span> · ${ps.length} ${ps.length===1?'مشروع':'مشاريع'}</div></div>
       <button class="chip n" onclick="clientSheet('${c.id}')">تعديل</button></div>
     ${waRow(c,ps[0],ps)}
     <div class="plabel">مشاريعه</div>
     <div class="plist">${ps.map(p=>{const k=calc(p);return `<button class="pitem${p.done?' pdim':''}" onclick="go('project','${p.id}')"><span class="pic">🏗️</span><div class="mid"><div class="t">${esc(p.name)}${p.done?' <span class="chip">منتهٍ</span>':''}</div><div class="s">${esc(p.desc||'')}${p.desc?' · ':''}أتعاب ${esc(feeLabel(p))}</div></div><div class="pb"><b class="amt ${k.bal<0?'neg':'pos'}">${sfmt(k.bal)}</b><span>${k.bal<0?'تجاوز':'رصيده'}</span></div></button>`}).join('')||'<div class="s" style="padding:6px 4px">لا يوجد مشروع بعد</div>'}
       <button class="addp" onclick="projectSheet(null,'${c.id}')">+ مشروع جديد لهذا الزبون</button></div>
     ${ps.length>1?`<div class="ctot">مجموع أرصدة مشاريعه <b class="amt ${tot<0?'neg':'pos'}">${sfmt(tot)}</b></div>`:''}
   </section>`}).join('')||'<div class="card empty">لا يوجد زبائن بعد</div>'}
  </div>`};
const PJI={done:'<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',doc:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',send:'<path d="M20 4L3 11l7 3 3 7z"/><path d="M10 14l10-10"/>',rcpt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',ask:'<circle cx="12" cy="12" r="9"/><path d="M14.5 9h-3.5a1.75 1.75 0 000 3.5h2a1.75 1.75 0 010 3.5H9.5M12 7.5v1.5M12 16v1.5"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>'};
function pjIc(n){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PJI[n]}</svg>`}
VIEWS.project=(id)=>{const p=P(id);if(!p)return VIEWS.home();const c=C(p.cid)||{};const k=calc(p);
  const lastIn=entriesOf(p.id).filter(e=>e.kind==='in'&&!e.pre).pop();const used=k.inn>0?Math.min(100,Math.round((k.out+k.fee)/k.inn*100)):(k.out>0?100:0);
  const tool=(ic,t,fn)=>`<button class="pj-tool" onclick="${fn}">${pjIc(ic)}<span>${t}</span></button>`;
  return `<header class="top short"><div class="hdr"><div><h1>${esc(c.name)}</h1><p>${esc(p.name)}${p.desc?' · '+esc(p.desc):''}${p.done?' · ✔ منتهٍ':''}</p></div><button class="back" aria-label="رجوع" onclick="go('${p.done?'done':'home'}')">→</button></div></header>
  <div class="wrap pjv" style="margin-top:14px">
   <div class="pj-sum">
    <div class="pj-bal"><span>${k.bal<0?'تجاوز — مطلوب من الزبون':'الرصيد المتبقي للزبون'}</span><b class="num${k.bal<0?' neg':''}">${fmt(Math.abs(k.bal))}<small>${OS()}</small></b></div>
    <div class="pj-bar" title="المصروف من المقبوض"><i style="width:${used}%"${used>=90?' class="hot"':''}></i></div>
    <div class="pj-bar-l"><span>صُرف <b class="num">${used}%</b> من المقبوض</span></div>
    <div class="pj-three">
     <div><span>المقبوض</span><b class="num pin">${fmt(k.inn)}</b></div>
     <div><span>المصروف</span><b class="num pout">${fmt(k.out)}</b></div>
     <div><span>الأتعاب${p.feeType==='pct'?` <em class="num">${+p.feeVal||0}%</em>`:''}</span><b class="num">${fmt(k.fee)}</b></div>
    </div>
   </div>
   ${(()=>{const z=payLevel(p);return z&&z.lv!=='g'?`<div class="pban ${z.lv}"><div><b>${z.bal<0?'⚠️ المصروف تجاوز المستلم':(z.bal===0?'⚠️ نفد رصيد الزبون':'⏳ رصيد الزبون قرب يخلص')}</b><span>${z.bal<0?'التجاوز':'المتبقي'} <b class="num">${fmt(Math.abs(z.bal))}</b> ${OS()}${z.bal>0?` · أقل من ${alertPct()}% من آخر دفعة`:''}</span></div><button onclick="payReqSheet('${p.id}')">طلب دفعة</button></div>`:''})()}
   ${p.done?`<div class="pj-done"><b>✔ المشروع منتهٍ</b><span>انتهى في <span class="num">${pdDate(p.done.at)}</span> · الحسابات مقفلة للعرض والطباعة فقط</span><div class="pd-b"><button onclick="showFinal('${p.id}')">📄 الكشف النهائي</button>${CAN.del?`<button class="g" onclick="projectDone('${p.id}',false)">↺ إعادة فتح</button>`:''}</div></div>`:`<div class="pj-acts"><button class="pj-in" onclick="qStart('in','${p.id}')"><i>↓</i>استلمت</button><button class="pj-out" onclick="qStart('out','${p.id}')"><i>↑</i>صرفت</button></div>`}
   <div class="pj-tools">
    ${tool('doc','كشف الحساب',`showStatement('${p.id}')`)}
    ${c.id?tool('send','ملخص واتساب',`waStatement('${p.id}')`):''}
    ${c.id&&lastIn?tool('rcpt','آخر وصل',`waReceipt('${lastIn.id}')`):''}
    ${c.id&&lastIn?tool('ask','طلب دفعة',`payReqSheet('${p.id}')`):''}
    ${c.id?tool('chat','مراسلة',`waOpen(C('${c.id}'))`):''}
    ${tool('edit','تعديل',`projectSheet('${p.id}')`)}
   </div>
   ${!p.done&&CAN.del?`<button class="pd-end" onclick="projectDone('${p.id}',true)">✔ إنهاء المشروع</button>`:''}
   <div class="pj-sec"><h2>الحركات</h2><span class="num">${k.es.length}</span></div>
   <div class="list">${k.es.slice().reverse().map(entryRow).join('')||'<div class="empty">لا حركات بعد</div>'}</div>
  </div>`};
function entryRow(e){const p=P(e.pid);const c=p&&C(p.cid);
  return `<button class="li" onclick="go('entry',{id:'${e.id}'})"><div class="dot ${e.kind}">${e.kind==='in'?'↓':'↑'}</div>
   <div class="mid"><div class="t">${esc(e.det||'—')} ${e.kind==='out'&&e.cat?`<span class="chip">${catLab(e)}</span>`:''}${attsOf(e).length?' 📎'+(attsOf(e).length>1?'<span class="num">'+attsOf(e).length+'</span>':''):''}</div>
   <div class="s"><span class="num">${e.date}</span> · ${esc(e.party||'')} ${e.docType&&e.docType!=='دون مستند'?'· '+esc(e.docType)+' '+esc(e.docNo||''):''}${V.v!=='project'&&c?' · '+esc(c.name):''}</div>${pendE(e)||(MODE==='cloud'&&attPendAny(e))?`<div class="pl">${pendE(e)?'<span class="pend">⏳ بانتظار المزامنة</span>':''}${MODE==='cloud'&&attPendAny(e)?'<span class="pend ph">📷 الصور بانتظار الرفع</span>':''}</div>`:''}</div>
   <b class="a amt ${e.kind==='in'?'pos':'neg'}">${e.kind==='in'?'+':'−'}${fmt(e.amt)}</b></button>`}

/* ---- قيد جديد / تعديل ---- */
VIEWS.entry=(a={})=>{
  if(!F){const ex=a.id&&S.entries.find(e=>e.id===a.id);
    F=ex?JSON.parse(JSON.stringify(ex)):{id:null,kind:a.kind||'out',pid:a.pid||(activeProjects()[0]||{}).id||'',amt:0,date:today(),det:'',cat:'',catSet:false,party:'',docType:'فاتورة',docNo:'',mat:'',qty:'',unit:'',src:'الصندوق',att:'',atts:[],note:''};
    if(ex)F.catSet=true}
  const isIn=F.kind==='in';const ps=live(S.projects).filter(p=>!p.done||p.id===F.pid);
  if(!ps.length)return `<header class="top short"><div class="hdr"><div><h1>إضافة مبلغ</h1></div><button class="back" onclick="go('home')">→</button></div></header><div class="wrap" style="margin-top:14px"><div class="card empty">أضف زبوناً ومشروعاً أولاً<br><br><button class="btn sm y" onclick="clientSheet()">+ زبون جديد</button></div></div>`;
  return `<header class="top short"><div class="hdr"><div><h1>${F.id?'تعديل مبلغ '+esc(F.no||''):'إضافة مبلغ'}</h1><p>يُسجَّل في يومية القاصة</p></div><button class="back" aria-label="رجوع" onclick="history.length&&V.a&&V.a.pid?go('project',V.a.pid):go('home')">→</button></div>
   <div class="seg"><button class="${isIn?'on in':''}" onclick="setKind('in')">مقبوض</button><button class="${!isIn?'on out':''}" onclick="setKind('out')">مدفوع</button></div></header>
  <div class="wrap" style="margin-top:14px">
   <div class="card amtcard"><label for="f-amt">المبلغ</label>
    <input id="f-amt" inputmode="numeric" autocomplete="off" placeholder="0" value="${F.amt?fmt(F.amt):''}" style="color:${isIn?'var(--green)':'var(--red)'}">
    <div class="w" id="f-words">${F.amt?words(F.amt)+' '+OW()+'':'اكتب المبلغ'}</div></div>
   <div class="fld pgf" role="button" tabindex="0" onclick="pgOpen()"><div class="ic">🏠</div><div class="bx"><label>${isIn?'الزبون / المشروع':'يُحسب هذا المصروف على'}</label><input type="hidden" id="f-pid" value="${esc(F.pid)}"><div class="pgv">${pgLabel(F.pid)}</div></div><span class="mut">▾</span></div>
   ${entCatBox(isIn)}
   ${!isIn&&F.pid!=='office'?`<div class="row3" id="f-matrow" ${F.cat==='mat'?'':'hidden'}>
     <div class="fld"><div class="bx"><label for="f-mat">المادة</label><input id="f-mat" value="${esc(F.mat)}" placeholder="سمنت"></div></div>
     <div class="fld"><div class="bx"><label for="f-qty">الكمية</label><input id="f-qty" inputmode="decimal" value="${esc(F.qty)}" placeholder="150"></div></div>
     <div class="fld"><div class="bx"><label for="f-unit">الوحدة</label><input id="f-unit" value="${esc(F.unit)}" placeholder="كيس" list="units"></div></div></div>
     <datalist id="units"><option>كيس<option>طن<option>قطعة<option>م³<option>م²<option>لتر<option>حمل</datalist>`:''}
   ${isIn?byPickH(F.oth===undefined?!!byOf(F):F.oth,byOf(F),'f'):`<div class="fld"><div class="ic">🏭</div><div class="bx"><label for="f-party">المدفوع له</label><input id="f-party" value="${esc(F.party)}" list="parties" placeholder="معمل الفرات"></div></div>`}
   <datalist id="parties">${[...new Set(live(S.entries).map(e=>e.party).filter(Boolean))].map(x=>`<option>${esc(x)}`).join('')}</datalist>
   <div class="fld"><div class="bx dprow"><label>التاريخ</label>${dpk('f-date',F.date)}</div></div>
   <div class="fld"><div class="ic">💼</div><div class="bx"><label for="f-src">${isIn?'استُلم إلى':'دُفع من'}</label><select id="f-src"><option value="الصندوق" ${F.src==='الصندوق'?'selected':''}>القاصة</option><option ${F.src==='حساب المصرف'?'selected':''}>حساب المصرف</option></select></div><span class="mut">▾</span></div>
   ${isIn?`<div class="fld"><div class="ic">🙋</div><div class="bx"><label for="f-rcv">المستلم (من استلم المبلغ)</label><input id="f-rcv" value="${esc(F.rcv||S.me||'')}"></div></div>`:''}
   ${isIn?`<div class="fld"><div class="ic">🗒️</div><div class="bx"><label for="f-note">ملاحظات</label><input id="f-note" value="${esc(F.note||'')}" placeholder="اختياري"></div></div>`:''}
   ${attThumbs(F,'f')}<label class="photo" onclick="attChoose('f-att')">${attsOf(F).length?'➕ إضافة صورة أخرى':'📷 صوّر الفاتورة (اختياري)'}${MODE==='cloud'&&F.id&&attPendAny(F)?'<span class="pend ph">📷 الصور محفوظة على جهازك وتُرفع فور عودة الاتصال</span>':''}</label>
   <input id="f-att-cam" type="file" accept="image/*" capture="environment" hidden onchange="attPick(this)"><input id="f-att-lib" type="file" accept="image/*" multiple hidden onchange="attPick(this)">
   <button class="btn" id="ent-save" onclick="entrySave()"><span class="ck">✓</span> حفظ المبلغ</button>
   ${F.id&&F.kind==='in'?`<div class="row2"><button class="btn ghost" onclick="showReceipt('${F.id}')">🧾 وصل الاستلام</button><button class="btn wa" onclick="waReceipt('${F.id}')">💬 أرسله للزبون</button></div>`:''}
   ${F.id?`<button class="btn del" onclick="entryDel()">🗑️ حذف هذا المبلغ</button>
    <details><summary>سجل التعديلات (${(F.log||[]).length})</summary><div class="log">
     <div>أُنشئ بواسطة ${esc(F.by||'')} · <span class="num">${new Date(F.ts).toISOString().slice(0,16).replace('T',' ')}</span></div>
     ${(F.log||[]).map(l=>`<div><span class="num">${l.at}</span> · ${esc(l.by)}: ${esc(l.ch)}</div>`).join('')}</div></details>`:''}
  </div>`};
function readF(){const g=id=>{const el=$('#'+id);return el?el.value:undefined};
  F.amt=parseAmt(g('f-amt'));F.pid=g('f-pid');F.det=g('f-det').trim();F.party=g('f-party').trim();F.date=g('f-date').trim();
  F.docType=g('f-dt');F.docNo=g('f-dn').trim();F.src=g('f-src');F.note=g('f-note').trim();if($('#f-rcv'))F.rcv=g('f-rcv').trim();
  if($('#f-mat')){F.mat=g('f-mat').trim();F.qty=g('f-qty').trim();F.unit=g('f-unit').trim()}}
function entryBind(){const a=$('#f-amt');if(!a)return;
  a.addEventListener('input',()=>{const n=amtIn(a.value);a.value=n?fmt(n):'';$('#f-words').textContent=n?words(n)+' '+OW()+'':'اكتب المبلغ'});
  const d=$('#f-det');if(d&&F.kind==='out')d.addEventListener('input',()=>{if(!F.catSet){F.cat=d.value?autoCat(d.value):'';paintCat()}});
  document.querySelectorAll('.wrap input').forEach(el=>el.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();if(ev.ctrlKey||ev.metaKey)return entrySave();
    const all=[...document.querySelectorAll('.wrap input:not([type=file]),.wrap select')];const i=all.indexOf(el);if(all[i+1])all[i+1].focus()}}));
  if(!F.id&&!F.amt)setTimeout(()=>a.focus(),50)}
function paintCat(){const ch=$('#f-catchip');if(ch)ch.textContent=F.cat?CATN[F.cat]:'—';
  document.querySelectorAll('#f-cats button').forEach(b=>b.classList.toggle('on',b.dataset.k===F.cat));const mr=$('#f-matrow');if(mr)mr.hidden=F.cat!=='mat'}
function setCat(k){F.cat=k;F.catSet=true;paintCat()}
function setKind(k){readF();F.kind=k;render()}
function setDate(back){const d=new Date();d.setDate(d.getDate()-back);dpkPut('f-date',today(d))}
/* ===== صور الوصل المتعددة (1.9.38): e.atts = كل الصور، و e.att = الأولى للتوافق مع البيانات القديمة ===== */
function attsOf(e){if(!e)return [];if(Array.isArray(e.atts)&&e.atts.length)return e.atts.filter(Boolean);return e.att?[e.att]:[]}
function attSet(o,a){a=(a||[]).filter(Boolean);o.atts=a;o.att=a[0]||''}
function attPendAny(e){return attsOf(e).some(a=>String(a).startsWith('data:'))}
function attRead(f){return new Promise(res=>{const r=new FileReader();r.onerror=()=>res(null);r.onload=()=>{const im=new Image();im.onerror=()=>res(null);im.onload=()=>{
  const sc=Math.min(1,1600/Math.max(im.width,im.height));const cv=document.createElement('canvas');cv.width=im.width*sc;cv.height=im.height*sc;
  cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);res(cv.toDataURL('image/jpeg',.8))};im.src=r.result};r.readAsDataURL(f)})}
function attThumbs(o,w){const L=attsOf(o);if(!L.length)return '';
  return `<div class="phs">${L.map((a,i)=>`<div class="ph1"><img ${String(a).startsWith('sb:')?'data-sb="'+esc(String(a).slice(3))+'" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="':'src="'+a+'"'} alt="صورة الوصل ${i+1}"><span class="phn num">${i+1}</span><button type="button" class="phx" onclick="${w==='q'?'qAttDel':'attDel'}(${i})" aria-label="حذف الصورة">✕</button></div>`).join('')}</div>`}
function attPick(inp){const fs=[...(inp.files||[])];if(!fs.length)return;readF();
  Promise.all(fs.map(attRead)).then(r=>{attSet(F,attsOf(F).concat(r.filter(Boolean)));inp.value='';render()})}
function attDel(i){readF();const L=attsOf(F).slice();L.splice(i,1);attSet(F,L);render()}
const FIELDN={amt:'المبلغ',date:'التاريخ',det:'البيان',party:'من سلّم المبلغ / المدفوع له',pid:'المشروع',cat:'البند',docNo:'رقم المستند',docType:'نوع المستند',kind:'النوع'};
function entrySave(){if(!F.quick)readF();if(F.id&&!canEditE(S.entries.find(e=>e.id===F.id)))return toast(LOCK_MSG);
  if(!F.amt)return toast('اكتب المبلغ');if(!okDate(F.date))return toast('اختر التاريخ');if(F.date>today())return toast('لا يمكن اختيار تاريخ بعد اليوم');if(!F.pid)return toast('اختر المشروع');
  if(F.pid==='office')F.cat='';else if(F.kind==='out'&&!F.cat)F.cat=autoCat(F.det);if(F.kind==='in'){F.cat='';if(F.oth===undefined)F.oth=!!byOf(F);if(F.oth&&!String(F.party||'').trim())return toast('اكتب اسم الشخص الذي سلّم المبلغ');if(!F.oth||!String(F.party||'').trim()){const c=C((P(F.pid)||{}).cid);if(c)F.party=cName(c)}}
  const doSave=()=>{if(F.id){const i=S.entries.findIndex(e=>e.id===F.id);const old=S.entries[i];const ch=[];
      for(const k of Object.keys(FIELDN))if(String(old[k]??'')!==String(F[k]??''))ch.push(`${FIELDN[k]}: ${k==='amt'?fmt(old[k]):k==='cat'?CATN[old[k]]||'':k==='pid'?(P(old[k])||{}).name:old[k]||'—'} ← ${k==='amt'?fmt(F[k]):k==='cat'?CATN[F[k]]||'':k==='pid'?(P(F[k])||{}).name:F[k]||'—'}`);
      const rec=Object.assign({},old,F);delete rec.catSet;delete rec.quick;delete rec.oth;
      if(old.kind!==F.kind)rec.no=nextNo(F.kind);
      if(ch.length)rec.log=[...(old.log||[]),{at:new Date().toISOString().slice(0,16).replace('T',' '),by:S.me,ch:ch.join(' · ')}];
      S.entries[i]=rec}
    else{const rec=Object.assign({},F,{id:uid(),no:nextNo(F.kind),ts:Date.now(),by:S.me,log:[]});if(NOFIX)rec.nf=1;if(AS)rec.cu=AS.uid;delete rec.catSet;delete rec.quick;delete rec.oth;S.entries.push(rec)}
    const nid=F.id||S.entries[S.entries.length-1].id,wasIn=F.kind==='in',isNew=!F.id;save();toast(isOff()?'✓ حُفظ على جهازك ⏳ ويُرفع إلى السيرفر فور عودة الاتصال':'تم حفظ المبلغ ✓ على '+pgName(F.pid).replace(/&amp;/g,'&'));(F.pid==='office'?go(AS?'home':'net'):go('project',F.pid));if(wasIn&&isNew)setTimeout(()=>rcptSheet(nid,true),250)};
  // كشف التكرار
  const dup=!F.id&&live(S.entries).find(e=>e.pid===F.pid&&e.kind===F.kind&&e.date===F.date&&e.amt===F.amt&&(e.det===F.det||(!F.det&&e.party===F.party)));
  if(dup)return ask('يوجد مبلغ مسجّل بنفس التاريخ والمبلغ والبيان. هل هذا تكرار؟','احفظه على أي حال',doSave);
  doSave()}
function entryDel(){ask('نقل هذا المبلغ إلى سلة المحذوفات؟ يمكنك استرجاعه لاحقاً.','نقل للسلة',()=>{const e=S.entries.find(x=>x.id===F.id);e.del={at:today(),by:S.me};
  save();toast('نُقل إلى السلة');go('project',e.pid)})}

/* ---- الكشوف ---- */
VIEWS.reports=()=>{const ps=activeProjects();const dps=doneProjects();
  return `<header class="top short"><div class="hdr"><div><h1>الكشوف</h1><p>كشوف الحساب ويومية القاصة</p></div></div></header>
  <div class="wrap" style="margin-top:14px">
   <div class="sec"><h2>كشوف الزبائن</h2></div>
   <div class="list">${ps.map(p=>{const c=C(p.cid)||{};const k=calc(p);return `<button class="li" onclick="showStatement('${p.id}')"><div class="dot" style="background:#E7ECF4;color:var(--navy)">📄</div><div class="mid"><div class="t">${esc(c.name)} · ${esc(p.name)}</div><div class="s">${k.es.length} حركة · الرصيد <span class="num">${sfmt(k.bal)}</span></div></div><span class="chip n">عرض</span></button>`}).join('')}</div>
   ${dps.length?`<div class="sec"><h2>المشاريع المنتهية</h2><button class="link" onclick="go('done')">عرض الكل</button></div><div class="list">${dps.map(p=>{const c=C(p.cid)||{};const k=calc(p);return `<button class="li" onclick="showStatement('${p.id}')"><div class="dot" style="background:#E7ECF4;color:var(--navy)">✔</div><div class="mid"><div class="t">${esc(c.name)} · ${esc(p.name)}</div><div class="s">انتهى في <span class="num">${pdDate(p.done.at)}</span> · الرصيد <span class="num">${sfmt(k.bal)}</span></div></div><span class="chip n">عرض</span></button>`}).join('')}</div>`:''}
   <div class="sec"><h2>التقرير الشهري</h2></div>
   <div class="card" style="display:flex;flex-direction:column;gap:10px">
    <p class="note" style="margin:0">المقبوض والمصروف وأتعابك لشهر كامل، لكل المشاريع، جاهز للطباعة.</p>
    <div class="dpw"><label>الشهر</label>${dpk('mr-m',today().slice(0,7),'m')}</div>
    <div class="quick"><button onclick="dpkPut('mr-m',today().slice(0,7))">هذا الشهر</button><button onclick="dpkPut('mr-m',prevYm(today().slice(0,7)))">الشهر الماضي</button></div>
    <button class="btn" onclick="showMonthly($('#mr-m').value.trim())">📊 عرض التقرير الشهري</button></div>
   <div class="sec"><h2>سجل يومية القاصة</h2></div>
   <div class="card" style="display:flex;flex-direction:column;gap:10px">
    <div class="dpw"><label>من</label>${dpk('cb-from',today().slice(0,7)+'-01')}</div>
    <div class="dpw"><label>إلى</label>${dpk('cb-to',today())}</div>
    <div class="quick"><button onclick="cbRange('m')">هذا الشهر</button><button onclick="cbRange('pm')">الشهر الماضي</button><button onclick="cbRange('y')">هذه السنة</button><button onclick="cbRange('all')">من البداية</button></div>
    <button class="btn" onclick="showCashbook($('#cb-from').value,$('#cb-to').value)">عرض اليومية</button></div>
   <div class="sec"><h2>آخر الحركات</h2></div>
   <div class="list">${live(S.entries).filter(e=>P(e.pid)&&!P(e.pid).del).sort((a,b)=>b.date.localeCompare(a.date)||b.ts-a.ts).slice(0,8).map(entryRow).join('')}</div>
  </div>`};
function cbRange(k){const d=new Date(),y=d.getFullYear(),m=d.getMonth();let f,t=today();
  if(k==='m')f=today().slice(0,7)+'-01';else if(k==='pm'){const a=new Date(y,m-1,1),b=new Date(y,m,0);f=today(a);t=today(b)}
  else if(k==='y')f=y+'-01-01';else f=(live(S.entries).map(e=>e.date).sort()[0])||today();
  dpkPut('cb-from',f);dpkPut('cb-to',t)}

/* ---- المزيد ---- */
VIEWS.more=()=>`<header class="top short"><div class="hdr"><div><h1>المزيد</h1><p>${esc(S.co.name)}</p></div></div></header>
  <div class="wrap menu" style="margin-top:14px">
   <div class="list">
    <button class="li" onclick="go('settings')"><div class="ic">🏢</div><div class="mid"><div class="t">هوية الشركة</div><div class="s">الاسم، الشعار، الختم، العنوان، الهاتف</div></div></button>
    <button class="li" onclick="go('trash')"><div class="ic">🗑️</div><div class="mid"><div class="t">سلة المحذوفات</div><div class="s">${S.entries.filter(e=>e.del).length+S.projects.filter(p=>p.del).length+S.clients.filter(c=>c.del).length} عنصر قابل للاسترجاع</div></div></button>
    <button class="li" onclick="backupSheet()"><div class="ic">💾</div><div class="mid"><div class="t">النسخ الاحتياطي</div><div class="s">تصدير واستيراد ملف البيانات</div></div></button>
    <button class="li" onclick="toast('إضافة المهندسين المساعدين تأتي مع ربط السحابة (المرحلة القادمة)')"><div class="ic">👷</div><div class="mid"><div class="t">المهندسون المساعدون</div><div class="s">قريباً · مع حساب الفريق</div></div></button>
    <button class="li" onclick="subSheet()"><div class="ic">⭐</div><div class="mid"><div class="t">الاشتراك</div><div class="s">تجريبي · باقٍ ${trialLeft()} يوماً</div></div></button>
   </div>
   <div class="list"><button class="li" onclick="ask('مسح كل البيانات وإعادة البيانات التجريبية؟','نعم، أعد التجربة',()=>{S=demo();save();go('home')})"><div class="ic">↺</div><div class="mid"><div class="t">إعادة البيانات التجريبية</div><div class="s">للتجربة فقط</div></div></button>
   <button class="li" onclick="ask('ابدأ دفتراً فارغاً بهوية شركتك؟ ستُحذف البيانات التجريبية.','ابدأ فارغاً',()=>{const co=S.co;S=demo();S.clients=[];S.projects=[];S.entries=[];S.seq={in:0,out:0,st:0};S.demo=false;S.co=co;save();go('settings')})"><div class="ic">✨</div><div class="mid"><div class="t">ابدأ دفتراً فارغاً</div><div class="s">احذف البيانات التجريبية</div></div></button></div>
   <p class="note" style="text-align:center">${PLATFORM.footer}${subTail()}</p>
  </div>`;
VIEWS.settings=()=>{const c=S.co;return `<header class="top short"><div class="hdr"><div><h1>هوية الشركة</h1><p>تظهر في التطبيق وعلى كل الكشوف</p></div><button class="back" onclick="go('more')">→</button></div></header>
  <div class="wrap" style="margin-top:14px">
   ${[['s-eng','اسم المهندس (يظهر بخط مميّز)',c.eng],['s-name','اسم الشركة كاملاً',c.name],['s-short','الاسم المختصر (رأس التطبيق)',c.short],['s-city','المدينة / العنوان',c.city],['s-phone','الهاتف',c.phone],['s-me','اسمك داخل التطبيق',S.me],['s-stt','نص الختم (إن لم تُرفع صورة)',c.stampText]]
     .map(([id,l,v])=>`<div class="fld"><div class="bx"><label for="${id}">${l}</label><input id="${id}" value="${esc(v)}"></div></div>`).join('')}
   <div class="fld"><div class="ic">⏳</div><div class="bx"><label for="s-ap">تنبيه «يحتاج دفعة» عندما ينزل الرصيد تحت (% من آخر دفعة)</label><input id="s-ap" inputmode="numeric" value="${alertPct()}"></div><span class="mut">%</span></div>
   <div class="fld"><div class="ic">🔤</div><div class="bx"><label for="s-ord">الأسماء في رأس الكشف</label><select id="s-ord">${[['eng','المهندس أولاً ثم الشركة'],['co','الشركة أولاً ثم المهندس (للمكاتب)'],['coonly','اسم الشركة فقط'],['engonly','اسم المهندس فقط']].map(([v,t])=>`<option value="${v}" ${(c.order||'eng')===v?'selected':''}>${t}</option>`).join('')}</select></div><span class="mut">▾</span></div>
   <div class="fld"><div class="ic">💱</div><div class="bx"><label for="s-cur">عملة المبالغ (في الوصولات والكشوف والرسائل)</label><select id="s-cur">${Object.keys(CURS).map(k=>`<option value="${k}" ${OCc()===k?'selected':''}>${CURS[k][2]} (${CURS[k][0]})</option>`).join('')}</select></div></div>
   <div class="row2"><label class="photo" for="s-logo">${c.logo?`<img src="${c.logo}" alt="">`:defLogo(48)}<br>شعار الشركة</label><label class="photo" for="s-stamp">${c.stamp?`<img src="${c.stamp}" alt="">`:'🔵'}<br>صورة الختم</label></div>
   <input id="s-logo" type="file" accept="image/*" hidden onchange="imgPick(this,'logo')"><input id="s-stamp" type="file" accept="image/*" hidden onchange="imgPick(this,'stamp')">
   <button class="btn" onclick="setSave()"><span class="ck">✓</span> حفظ</button>
   <p class="note">سطر «${PLATFORM.footer}${subTail()}» يظهر صغيراً أسفل كل كشف ولا يمكن حذفه.</p>
  </div>`};
function setSave(){const g=id=>$('#'+id).value.trim();Object.assign(S.co,{eng:g('s-eng'),name:g('s-name'),short:g('s-short'),city:g('s-city'),phone:g('s-phone'),stampText:g('s-stt'),order:$('#s-ord').value,cur:$('#s-cur').value,alertPct:Math.min(90,Math.max(1,+g('s-ap')||20))});S.me=g('s-me')||S.me;save();toast('تم الحفظ ✓');go('more')}
function imgPick(inp,key){const f=inp.files&&inp.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const sc=Math.min(1,400/Math.max(im.width,im.height));
  const cv=document.createElement('canvas');cv.width=im.width*sc;cv.height=im.height*sc;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);S.co[key]=cv.toDataURL('image/png');save();render()};im.src=r.result};r.readAsDataURL(f)}
VIEWS.trash=()=>{const es=S.entries.filter(e=>e.del),ps=S.projects.filter(p=>p.del),cs=S.clients.filter(c=>c.del);
  return `<header class="top short"><div class="hdr"><div><h1>سلة المحذوفات</h1><p>يبقى كل محذوف <span class="num">30</span> يوماً قابلاً للاسترجاع، ثم يُحذف نهائياً</p></div><button class="back" onclick="go('more')">→</button></div></header>
  <div class="wrap" style="margin-top:14px"><div class="list">
   ${cs.map(c=>`<div class="li"><div class="mid"><div class="t">👤 ${esc(c.name)}</div><div class="s">زبون · حُذف <span class="num">${c.del.at}</span><br>${tlTxt(c.del)}</div></div><button class="btn sm ghost" onclick="restore('clients','${c.id}')">استرجاع</button></div>`).join('')}
   ${ps.map(p=>`<div class="li"><div class="mid"><div class="t">🏗️ ${esc(p.name)}</div><div class="s">مشروع · حُذف <span class="num">${p.del.at}</span><br>${tlTxt(p.del)}</div></div><button class="btn sm ghost" onclick="restore('projects','${p.id}')">استرجاع</button></div>`).join('')}
   ${es.map(e=>`<div class="li"><div class="dot ${e.kind}">${e.kind==='in'?'↓':'↑'}</div><div class="mid"><div class="t">${esc(e.det)} · <span class="num">${e.no}</span></div><div class="s"><span class="num">${e.date}</span> · ${fmt(e.amt)} · حذفه ${esc(e.del.by)}<br>${tlTxt(e.del)}</div></div><button class="btn sm ghost" onclick="restore('entries','${e.id}')">استرجاع</button></div>`).join('')}
   ${!es.length&&!ps.length&&!cs.length?'<div class="empty">السلة فارغة</div>':''}</div></div>`};
function tlTxt(d){const n=(typeof trashLeft==='function')?trashLeft(d):30;return n<=1?'<b style="color:var(--red)">يُحذف نهائياً اليوم</b>':'يُحذف نهائياً بعد <span class="num">'+n+'</span> يوماً'}
function restore(t,id){const x=S[t].find(r=>r.id===id);if(t==='projects'&&!x.done&&projFull())return limitSheet();delete x.del;if(t==='projects'){const c=C(x.cid);if(c&&c.del)delete c.del}save();toast('تم الاسترجاع ✓');render()}

/* ---- نوافذ منبثقة ---- */
function sheet(html){$('#layer').innerHTML=`<div class="scrim" onclick="if(event.target===this)closeSheet()"><div class="sheet" role="dialog">${html}</div></div>`}
var PG_RET=null;
function closeSheet(){PG_RET=null;$('#layer').innerHTML=''}
let askCb=null;
function ask(msg,yes,cb){askCb=cb;sheet(`<h3>${esc(msg)}</h3><button class="btn" onclick="closeSheet();askCb&&askCb()">${esc(yes)}</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
let toastT;function toast(m){let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,2600)}
function clientSheet(id){const c=id?C(id):{name:'',title:'السيد',phone:''};
  sheet(`<h3>${id?'تعديل زبون':'زبون جديد'}</h3>
   <div class="row3" style="grid-template-columns:1fr 2.5fr"><div class="fld"><div class="bx"><label for="c-title">اللقب</label><input id="c-title" value="${esc(c.title)}"></div></div>
   <div class="fld"><div class="bx"><label for="c-name">اسم الزبون</label><input id="c-name" value="${esc(c.name)}" placeholder="حسين عبد الله"></div></div></div>
   <div class="fld"><div class="bx"><label for="c-phone">رقم الموبايل (للواتساب)</label><input id="c-phone" class="num" inputmode="tel" value="${esc(c.phone)}" placeholder="07xx xxx xxxx" style="text-align:right"></div></div>
   <button class="btn" onclick="clientSave('${id||''}')"><span class="ck">✓</span> حفظ ${id?'':'ثم أضف مشروعه'}</button>
   ${id?`<button class="btn del" onclick="clientDel('${id}')">🗑️ حذف الزبون</button>`:''}`);setTimeout(()=>$('#c-name').focus(),50)}
function clientSave(id){const n=$('#c-name').value.trim();if(!n)return toast('اكتب اسم الزبون');const d={name:n,title:$('#c-title').value.trim(),phone:$('#c-phone').value.trim()};
  if(id){Object.assign(C(id),d);save();closeSheet();render()}else{const c=Object.assign({id:uid()},d);S.clients.push(c);save();projectSheet(null,c.id)}}
function clientDel(id){if(live(S.projects).some(p=>p.cid===id))return toast('انقل مشاريع هذا الزبون إلى السلة أولاً');C(id).del={at:today(),by:S.me};save();closeSheet();render()}
function projectSheet(id,cid){if(!id&&projFull())return limitSheet();const p=id?P(id):{cid:cid||(live(S.clients)[0]||{}).id,name:'',desc:'',loc:'',feeType:'pct',feeVal:10,start:today()};
  if(!live(S.clients).length)return clientSheet();
  sheet(`<h3>${id?'تعديل مشروع':'مشروع جديد'}</h3>
   <div class="fld"><div class="bx"><label for="p-cid">الزبون</label><select id="p-cid">${live(S.clients).map(c=>`<option value="${c.id}" ${c.id===p.cid?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div></div>
   <div class="fld"><div class="bx"><label for="p-name">اسم المشروع</label><input id="p-name" value="${esc(p.name)}" placeholder="بيت سكني"></div></div>
   <div class="fld"><div class="bx"><label for="p-desc">وصف مختصر</label><input id="p-desc" value="${esc(p.desc)}" placeholder="250 م² · طابقان"></div></div>
   <div class="fld"><div class="bx"><label for="p-loc">الموقع</label><input id="p-loc" value="${esc(p.loc)}" placeholder="الديوانية، حي العسكري"></div></div>
   <div class="card" style="padding:12px;display:flex;flex-direction:column;gap:8px"><b>أتعاب المهندس لهذا المشروع</b>
    <div class="cats"><button id="ft-pct" class="${p.feeType==='pct'?'on':''}" onclick="feeT('pct')">نسبة من المقبوض</button><button id="ft-fixed" class="${p.feeType==='fixed'?'on':''}" onclick="feeT('fixed')">مبلغ مقطوع</button></div>
    <div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="p-fee" id="p-feel">${p.feeType==='pct'?'النسبة %':'المبلغ ('+OS()+')'}</label><input id="p-fee" inputmode="numeric" class="num" style="text-align:right" value="${p.feeType==='pct'?p.feeVal:fmt(p.feeVal)}"></div></div>
    <input type="hidden" id="p-ft" value="${p.feeType}"></div>
   <button class="btn" onclick="projectSave('${id||''}')"><span class="ck">✓</span> حفظ المشروع</button>
   ${id?(p.done?`<button class="btn ghost" onclick="projectDone('${id}',false)">إعادة فتح المشروع</button>`:`<button class="btn ghost" onclick="projectDone('${id}',true)">✔ إنهاء المشروع${isPlay()?'':' (لا يُحسب ضمن حد الباقة)'}</button>`):''}
   ${id?`<button class="btn del" onclick="projectDel('${id}')">🗑️ حذف المشروع</button>`:''}`)}
function feeT(t){$('#p-ft').value=t;$('#ft-pct').classList.toggle('on',t==='pct');$('#ft-fixed').classList.toggle('on',t==='fixed');$('#p-feel').textContent=t==='pct'?'النسبة %':'المبلغ ('+OS()+')';$('#p-fee').value=t==='pct'?10:''}
function projectSave(id){const n=$('#p-name').value.trim();if(!n)return toast('اكتب اسم المشروع');const ft=$('#p-ft').value;
  const d={cid:$('#p-cid').value,name:n,desc:$('#p-desc').value.trim(),loc:$('#p-loc').value.trim(),feeType:ft,feeVal:ft==='pct'?+$('#p-fee').value.replace(/[^\d.]/g,'')||0:parseAmt($('#p-fee').value)};
  if(id){Object.assign(P(id),d);save();closeSheet();render()}else{const p=Object.assign({id:uid(),start:today()},d);S.projects.push(p);save();const rt=PG_RET;closeSheet();if(rt)pgReturn(rt,p.id);else go('project',p.id)}}
function projectDel(id){P(id).del={at:today(),by:S.me};save();closeSheet();go('home')}
function backupSheet(){sheet(`<h3>النسخ الاحتياطي</h3><p class="note">في هذه النسخة التجريبية تُحفظ البيانات في متصفحك فقط. انسخ النص أدناه واحفظه، أو الصق نسخة سابقة لاستيرادها. مع ربط السحابة ستُؤخذ نسخة يومية تلقائياً لكل مهندس.</p>
  <textarea id="bk" style="width:100%;height:150px;border-radius:12px;border:1px solid var(--line);padding:10px;direction:ltr;font-size:11px">${esc(JSON.stringify(S))}</textarea>
  <div class="row2"><button class="btn sm" style="width:100%" onclick="const t=$('#bk');t.select();(navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(()=>toast('نُسخ ✓')).catch(()=>toast('حدّد النص وانسخه'))">نسخ</button>
  <button class="btn sm ghost" style="width:100%" onclick="try{const x=JSON.parse($('#bk').value);if(x.v!==1)throw 0;S=x;save();closeSheet();go('home');toast('تم الاستيراد ✓')}catch(e){toast('النص غير صالح')}">استيراد</button></div>`)}
function subSheet(){sheet(`<h3>اشتراك أسس</h3><div class="hook in">مبلغٌ واحد تنسى تسجيله قد يكلّفك اشتراك سنة كاملة.<br><b>أسس هو الأساس المتين لحساباتك.</b></div><p class="note">الأسعار بالدينار العراقي · الدفع بتحويل ماستر كارد إلى الرقم <b class="num">${PLATFORM.phone}</b></p>
  <div class="list">${PLANS.map(([n,d,a,b,c])=>`<div class="li"><div class="mid"><div class="t">${n}</div><div class="s" style="white-space:normal;font-weight:700;color:var(--ink,#13294b)">👷 الموظفون: ${d.split(' · ')[0]}</div><div class="s" style="white-space:normal;font-weight:700;color:var(--ink,#13294b)">📁 المشاريع: ${d.split(' · ')[1]||''}</div>${n==='مكتب'?'<div class="s" style="white-space:normal;font-size:12px">➕ مهندس إضافي: '+addonTxt()+'</div>':''}</div><div style="text-align:left;font-size:12.5px;line-height:1.6"><div>3 أشهر <b class="num">${pfmt(a)}</b></div><div>6 أشهر <b class="num">${pfmt(b)}</b></div><div>سنة <b class="num">${pfmt(c)}</b></div></div></div>`).join('')}</div>
  <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
/* إضافة صورة الوصل: خياران بنفس الشكل، تصوير الآن أو اختيار من الصور */
function attChoose(id){sheet(`<h3>🧾 إضافة صورة الوصل</h3>
   <p class="note" style="margin:0 0 10px">صوّر الوصل الآن، أو اختر صورة محفوظة من الاستوديو.</p>
   <button class="btn" onclick="closeSheet();document.getElementById('${id}-cam').click()">📷 تصوير الآن</button>
   <button class="btn" style="margin-top:8px" onclick="closeSheet();document.getElementById('${id}-lib').click()">🖼 اختيار من الصور</button>
   <button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
