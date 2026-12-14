'use strict';
/* ===== 1.9.30: الدفع لشخص باتفاق (الكهربائي، القالب، الكادر…) =====
   المصروف يحمل اسم الشخص (e.cw). المبلغ المتفق عليه يُحفظ في المشروع (p.cws = {الاسم: المبلغ}).
   لا تغيير في قاعدة البيانات: الحقلان داخل بيانات المصروف والمشروع. */
PJI.team='<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2A4.6 4.6 0 0 1 21 18.6"/>';
FIELDN.cw='الشخص المتفق معه';
const cwN=s=>String(s||'').replace(/\s+/g,' ').trim();
function cwRec(pid,n){const p=P(pid),v=p&&p.cws&&p.cws[n];return v==null?null:(typeof v==='object'?v:{a:+v||0})}
function cwAgrOf(pid,n){const r=cwRec(pid,n);return r&&+r.a||0}
function cwNames(pid){const p=P(pid)||{},s=new Set(Object.keys(p.cws||{}));for(const e of live(S.entries))if(e.pid===pid&&e.kind==='out'&&e.cw)s.add(e.cw);return [...s]}
function cwOuts(pid,n,upTo){return live(S.entries).filter(e=>e.pid===pid&&e.kind==='out'&&e.cw===n&&(!upTo||e.date<=upTo)).sort((a,b)=>a.date.localeCompare(b.date)||(a.ts||0)-(b.ts||0))}
function cwPaid(pid,n,exceptId,upTo){return cwOuts(pid,n,upTo).filter(e=>e.id!==exceptId).reduce((a,e)=>a+e.amt,0)}
function cwRows(pid,upTo){return cwNames(pid).map(n=>{const L=cwOuts(pid,n,upTo),paid=L.reduce((a,e)=>a+e.amt,0),rec=cwRec(pid,n)||{},agr=+rec.a||0,d=rec.d||'';return{n,agr,d,paid,cnt:L.length,left:agr?agr-paid:null}}).filter(r=>r.paid||r.agr||r.d).sort((a,b)=>b.paid-a.paid)}

/* سطر الحساب وقت التسجيل */
function cwLine(T,exceptId){if(!T.cw||!T.pid||T.pid==='office')return '';const prev=cwPaid(T.pid,T.cw,exceptId),cur=+T.amt||0,tot=prev+cur,agr=cwAgrOf(T.pid,T.cw);
  const c=(l,v,cl)=>`<div><span>${l}</span><b class="num ${cl||''}">${fmt(v)}</b></div>`;
  return `<div class="cwsum">${c('دُفع سابقاً',prev)}${c('هذه الدفعة',cur)}${c('المجموع',tot)}${agr?(tot>agr?c('تجاوز الاتفاق',tot-agr,'r'):c('المتبقي',agr-tot,'g')):''}</div>
   ${agr?`<p class="note" style="margin:4px 0 0">المتفق عليه: <b class="num">${fmt(agr)}</b> ${OS()}</p>`:''}`}
function cwBox(T,w){if(!T.pid||T.pid==='office'||T.kind!=='out')return '';
  if(!T.cw)return '';
  return `<div class="cwbox"><div class="cwh"><div><small>دفعة إلى</small><b>${esc(T.cw)}</b></div><button type="button" onclick="cwSheet('${w}')">تغيير</button><button type="button" class="x" onclick="cwClear('${w}')" aria-label="إلغاء">✕</button></div>${cwLine(T,w==='f'?T.id:null)}</div>`}
const cwT=w=>w==='q'?Q:F;
function cwRd(w){if(w==='q')qRead();else try{readF()}catch(e){}}
function cwClear(w){cwRd(w);const T=cwT(w);delete T.cw;if(T.party===T._cwp)T.party='';render()}
function cwSheet(w){cwRd(w);const T=cwT(w);const pid=T.pid;const L=cwRows(pid);const ns=cwNames(pid);
  sheet(`<h3>🤝 دفع باتفاق</h3><p class="note" style="margin:0">لشخص اتفقت معه على مبلغ يُدفع على دفعات، مثل الكهربائي أو أسطة القالب. يجمع النظام كل ما دُفع له في هذا المشروع ويبيّن المتبقي.</p>
   ${ns.length?`<div class="qlist">${ns.map(n=>{const r=L.find(x=>x.n===n)||{paid:0,agr:cwAgrOf(pid,n)};return `<button class="qopt ${T.cw===n?'on':''}" data-n="${esc(n)}" onclick="cwPick('${w}',this.dataset.n)"><b>${esc(n)}</b><span class="note">دُفع <span class="num">${fmt(r.paid)}</span>${r.agr?` من <span class="num">${fmt(r.agr)}</span> متفق عليه`:''}</span></button>`}).join('')}</div><div class="cnh" style="margin-top:6px">+ شخص جديد</div>`:''}
   <div class="fld" style="box-shadow:none;background:var(--soft);margin:0"><div class="bx"><label for="cw-n">اسم الشخص</label><input id="cw-n" placeholder="مثلاً: الكهربائي أبو علي" autocomplete="off"></div></div>
   <div class="fld" style="box-shadow:none;background:var(--soft);margin:0"><div class="bx"><label for="cw-a">المبلغ المتفق عليه (اختياري)</label><input id="cw-a" class="num" inputmode="numeric" placeholder="0" oninput="const n=parseAmt(this.value);this.value=n?fmt(n):''" style="text-align:right"></div></div>
   <div class="cnh" style="margin:2px 0 0">صنف دفعاته <small>(مرة واحدة، لتبقى نسب الأصناف صحيحة)</small></div>
   <div class="cats" id="cw-c">${CATS.map(c=>`<button type="button" data-k="${c.k}" class="${c.k==='lab'?'on':''}" onclick="document.querySelectorAll('#cw-c button').forEach(b=>b.classList.toggle('on',b===this))">${CN_IC[c.k]||''} ${c.n}</button>`).join('')}</div>
   <button class="btn y" onclick="cwNew('${w}')">✓ اعتماد وتسجيل الدفعة له</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function cwSet(w,n){const T=cwT(w);T.cw=n;const r=cwRec(T.pid,n),lp=cwOuts(T.pid,n).filter(e=>e.id!==T.id&&e.cat).pop();if(r&&r.c){T.cat=r.c;T.catx=r.x||''}else if(lp){T.cat=lp.cat;T.catx=lp.catx||''}else T.cat=T.cat||'lab';T.catSet=true;if(!cwN(T.party)||T.party===T._cwp){T.party=n;T._cwp=n}closeSheet();render()}
function cwPick(w,n){cwSet(w,n)}
function cwNew(w){const n=cwN($('#cw-n').value),a=parseAmt($('#cw-a').value||'');if(!n)return toast('اكتب اسم الشخص');const T=cwT(w),p=P(T.pid);if(!p)return;
  const cb=document.querySelector('#cw-c button.on'),c=cb?cb.dataset.k:'lab';const old=cwRec(p.id,n);
  p.cws=Object.assign({},p.cws||{},{[n]:{a:old&&old.a||a||0,c:old&&old.c||c}});save();cwSet(w,n)}

/* شاشة «صرفت» السريعة والنموذج الكامل */
{const _qd=qDetBody;qDetBody=function(){const h=_qd();if(!Q||Q.kind!=='out'||Q.pid==='office')return h;return h.replace(/<\/div>$/,cwBox(Q,'q')+'</div>')}}
{const _qb=qBase;qBase=function(){const b=_qb();if(Q&&Q.cw&&Q.kind==='out'&&Q.pid!=='office'){b.cw=Q.cw;if(!cwN(b.party))b.party=Q.cw}return b}}
{const _ec=entCatBox;entCatBox=function(isIn){const h=_ec(isIn);if(isIn||!F||F.pid==='office')return h;return h.replace(/<\/div><\/div>$/,cwBox(F,'f')+'</div></div>')}}
/* المصروف المحفوظ لا يحمل حقول العرض المؤقتة */
{const _es=entrySave;entrySave=function(){if(F){delete F._cwp;if(F.cw&&(F.kind!=='out'||F.pid==='office'))delete F.cw}return _es.apply(this,arguments)}}

/* حساب اتفاقيات الكادر في صفحة المشروع */
function cwCard(pid,r){const c=(l,v,cl)=>`<div><span>${l}</span><b class="num ${cl||''}">${v}</b></div>`;const ag=r.agr?fmt(r.agr):(r.d?'<span class="note">بدون مبلغ</span>':'<span class="note">بدون اتفاق</span>');return `<button class="cwrow cwrow2" data-n="${esc(r.n)}" onclick="cwPerson('${pid}',this.dataset.n)"><div class="cwt"><b>${esc(r.n)}</b><span><span class="num">${r.cnt}</span> دفعة</span></div>${r.d?`<p class="note" style="margin:2px 0 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r.d)}</p>`:''}
     <div class="cwsum">${c('الاتفاق',ag)}${c('الواصل',fmt(r.paid),'r')}${r.agr?(r.left<0?c('تجاوز',fmt(-r.left),'r'):c('المتبقي',fmt(r.left),'g')):c('المتبقي','—')}</div></button>`}
function cwView(pid){const L=cwRows(pid),p=P(pid);
  sheet(`<h3>الواصل إلى الكادر حتى الآن</h3><p class="note" style="margin:0 0 4px">${esc((C(p.cid)||{}).name||'')} · ${esc(p.name)}</p>
   <p class="note" style="margin:0 0 8px">لكل من اتفقت معه على مبلغ يُدفع على دفعات، مثل: الكهربائي، أبو الماء، أبو الغالب. يجمع النظام كل ما دفعته له في هذا المشروع ويبيّن المتبقي.</p>
   ${L.length?`<div class="cwl">${L.map(r=>cwCard(pid,r)).join('')}</div>`
   :'<div class="note">لا يوجد بعد. عند تسجيل مصروف اضغط «🤝 دفع باتفاق».</div>'}
   <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
function cwPerson(pid,n){const L=cwOuts(pid,n),agr=cwAgrOf(pid,n),paid=L.reduce((a,e)=>a+e.amt,0),d=(cwRec(pid,n)||{}).d||'';
  sheet(`<h3>${esc(n)}</h3>${d?`<p class="note" style="margin:0 0 8px">${esc(d)}</p>`:''}<div class="cwsum"><div><span>الاتفاق</span><b class="num">${agr?fmt(agr):'<span class="note">بدون مبلغ</span>'}</b></div><div><span>الواصل</span><b class="num r">${fmt(paid)}</b></div>${agr?`<div><span>${paid>agr?'تجاوز':'المتبقي'}</span><b class="num ${paid>agr?'r':'g'}">${fmt(Math.abs(agr-paid))}</b></div>`:''}</div>
   <div class="cwl">${L.map((e,i)=>`<div class="cwp"><span class="cwi">${i+1}</span><div class="mid"><b class="num">${e.date}</b><span>${esc(e.det||catLab(e)||'')}</span></div><b class="num r">${fmt(e.amt)}</b></div>`).join('')||'<div class="note">لا توجد دفعات بعد</div>'}</div>
   ${AS?'':`<button class="btn ghost" id="cw-eb" onclick="this.style.display='none';document.getElementById('cw-ef').style.display='block'">✎ تعديل الاتفاق</button><div id="cw-ef" style="display:none">
   <div class="fld" style="box-shadow:none;background:var(--soft);margin:0"><div class="bx"><label for="cw-ea">المبلغ المتفق عليه (اختياري)</label><input id="cw-ea" class="num" inputmode="numeric" value="${agr?fmt(agr):''}" placeholder="بدون مبلغ" oninput="const v=parseAmt(this.value);this.value=v?fmt(v):''" style="text-align:right"></div></div>
   <div class="fld" style="box-shadow:none;background:var(--soft);margin:0"><div class="bx"><label for="cw-ed">تفاصيل الاتفاق (اختياري)</label><input id="cw-ed" value="${esc(d)}" placeholder="مثلاً: النقطة 5,000 دينار" style="text-align:right"></div></div>
   <button class="btn y" data-n="${esc(n)}" onclick="cwAgrSave('${pid}',this.dataset.n)">✓ حفظ الاتفاق</button></div>`}
   <button class="btn ghost" onclick="cwView('${pid}')">رجوع</button>`)}
function cwAgrSave(pid,n){const p=P(pid),a=parseAmt($('#cw-ea').value||''),dv=cwN(($('#cw-ed')||{}).value||'');const m=Object.assign({},p.cws||{});const r=cwRec(pid,n)||{};m[n]=Object.assign({},r,{a:a>0?a:0,d:dv});p.cws=m;save();toast('حُفظ ✓');cwPerson(pid,n)}
/* إضافة اتفاقية مباشرة بدون دفعة */
const cwAS=()=>typeof AS!=='undefined'&&AS;
function cwAddSheet(pid){const p=P(pid);if(!p)return;
  sheet(`<h3>🤝 إضافة اتفاقية</h3><p class="note" style="margin:0">لشخص اتفقت معه على مبلغ أو على تفاصيل يُدفع على دفعات، مثل الكهربائي أو أسطة القالب. تُسجَّل الاتفاقية دون أي دفعة.</p>
   <div class="fld" style="box-shadow:none;background:var(--soft);margin:0"><div class="bx"><label for="cwa-n">اسم الشخص</label><input id="cwa-n" placeholder="مثلاً: الكهربائي أبو علي" autocomplete="off"></div></div>
   <div class="fld" style="box-shadow:none;background:var(--soft);margin:0"><div class="bx"><label for="cwa-a">المبلغ المتفق عليه (اختياري)</label><input id="cwa-a" class="num" inputmode="numeric" placeholder="0" oninput="const n=parseAmt(this.value);this.value=n?fmt(n):''" style="text-align:right"></div></div>
   <div class="fld" style="box-shadow:none;background:var(--soft);margin:0"><div class="bx"><label for="cwa-d">تفاصيل الاتفاق (اختياري)</label><input id="cwa-d" placeholder="مثلاً: النقطة 5,000 دينار" autocomplete="off" style="text-align:right"></div></div>
   <div class="cnh" style="margin:2px 0 0">صنف دفعاته <small>(مرة واحدة، لتبقى نسب الأصناف صحيحة)</small></div>
   <div class="cats" id="cwa-c">${CATS.map(c=>`<button type="button" data-k="${c.k}" class="${c.k==='lab'?'on':''}" onclick="document.querySelectorAll('#cwa-c button').forEach(b=>b.classList.toggle('on',b===this))">${CN_IC[c.k]||''} ${c.n}</button>`).join('')}</div>
   <button class="btn y" onclick="cwAddSave('${pid}')">✓ حفظ الاتفاقية</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function cwAddSave(pid){const n=cwN($('#cwa-n').value),a=parseAmt($('#cwa-a').value||''),d=cwN($('#cwa-d').value||'');if(!n)return toast('اكتب اسم الشخص');if(!(a>0)&&!d)return toast('اكتب المبلغ أو التفاصيل');
  const p=P(pid);if(!p)return;const cb=document.querySelector('#cwa-c button.on'),c=cb?cb.dataset.k:'lab',old=cwRec(pid,n),had=cwNames(pid).includes(n);
  p.cws=Object.assign({},p.cws||{},{[n]:{a:a||0,c:old&&old.c||c,d}});save();
  const fin=()=>{closeSheet();toast('حُفظت الاتفاقية ✓');render()};
  if(!had&&cwCands(pid,n).some(x=>x.m))return cwLink(pid,n,fin);fin()}
{const _pj=VIEWS.project;VIEWS.project=id=>{let h=_pj(id);const p=P(id);if(!p||!/<div class="pj-tools">/.test(h))return h;
  if(!AS){const row=`<button class="pj-tool pj-row" onclick="cwAddSheet('${id}')">${pjIc('team')}<span>إضافة اتفاقية مع الكادر<small style="display:block;font-size:12px;color:var(--mut);margin-top:2px">الكهربائي، أبو الماء، أسطة القالب…</small></span></button>`;
    const i=h.indexOf('onclick="projectDone(');
    if(i>-1){const bi=h.lastIndexOf('<button',i);h=h.slice(0,bi)+row+h.slice(bi)}
    else h=h.replace(/(<div class="pj-tools">[\s\S]*?)(<\/div>)/,`$1${row}$2`)}
  const L=cwRows(id);if(!L.length)return h;
  const sec=`<div class="pj-sec"><h2>🤝 اتفاقيات الكادر</h2><span class="num">${L.length}</span></div><div class="cwl" style="margin-bottom:8px">${L.slice(0,3).map(r=>cwCard(id,r)).join('')}${L.length>3?`<button class="btn ghost" onclick="cwView('${id}')">عرض الكل (${L.length})</button>`:''}</div>`;
  return h.replace(/(<div class="pj-tools">[\s\S]*?<\/div>)/,`$1${sec}`)}}

/* في الكشوف: قسم «حساب اتفاقيات الكادر» بعد تفاصيل المصروفات (المدفوع حتى تاريخ آخر مصروف في الكشف) */
function stCw(pid,upTo){const L=cwRows(pid,upTo);if(!L.length)return '';
  return `<div class="keep"><div class="st-h3">الواصل إلى الكادر حتى الآن</div><p class="note" style="margin:0 0 6px">هذا ملخّص فقط، والدفعات مسجّلة ضمن المصروفات أعلاه، ولا تُضاف إلى المجموع.</p><table class="t"><thead><tr><th>الشخص</th><th class="n">الاتفاق (${OS()})</th><th class="n">الواصل</th><th class="n">المتبقي</th></tr></thead><tbody>
   ${L.map(r=>`<tr><td><b>${esc(r.n)}</b>${r.d?`<br><small class="note">${esc(r.d)}</small>`:''}</td><td class="n">${r.agr?fmt(r.agr):(r.d?'<span class="note">بدون مبلغ</span>':'<span class="note">بدون اتفاق</span>')}</td><td class="n r"><b>${fmt(r.paid)}</b></td><td class="n ${r.left<0?'r':''}">${r.agr?(r.left<0?'تجاوز '+fmt(-r.left):fmt(r.left)):'—'}</td></tr>`).join('')}</tbody></table></div>`}
{const _sd=stDet;stDet=function(outs,title){const h=_sd(outs,title);if(!outs||!outs.length)return h;const pid=outs[0].pid;if(!P(pid))return h;
  const upTo=outs.reduce((m,e)=>e.date>m?e.date:m,'');return h+stCw(pid,upTo)}}

/* مربع «🤝 دفع باتفاق» بين الأصناف (مشاريع الزبائن فقط) */
{const _cc=cnChips;cnChips=function(T){let h=_cc(T);if(!T||T.kind==='in'||!T.pid||T.pid==='office')return h;
  if(T.cw)h=h.replace(/ class="on"/g,' class=""');
  const w=T===Q?'q':'f';const tile=`<button type="button" class="cn-cw ${T.cw?'on':''}" onclick="cwSheet('${w}')"><i>🤝</i><b>دفع باتفاق</b></button>`;
  return h.replace('<button type="button" class="cn-add"',tile+'<button type="button" class="cn-add"')}}
{const _cs=cnSet;cnSet=function(k,x){const T=cnT();if(T&&T.cw){cwRd(T===Q?'q':'f');delete T.cw;if(T.party===T._cwp)T.party='';_cs(k,x);return render()}return _cs(k,x)}}
{const _pc=paintCat;paintCat=function(){_pc();const T=cnT();const t=document.querySelector('#f-cats .cn-cw');if(t)t.classList.toggle('on',!!(T&&T.cw));if(T&&T.cw)document.querySelectorAll('#f-cats button:not(.cn-cw)').forEach(b=>b.classList.remove('on'))}}
/* الدفع باتفاق لا وصل له: في «صرفت» السريع يُحفظ مباشرة بعد اختيار الشخص دون خطوة صورة الوصل */
{const _qs=qSteps;qSteps=function(){return Q&&Q.kind==='out'&&Q.cw&&Q.pid!=='office'?['amt','pid','det']:_qs()}}
{const _cs=cwSet;cwSet=function(w,n){_cs(w,n);if(w==='q'&&Q&&Q.kind==='out'&&Q.amt&&Q.pid){Q.att='';Q.atts=[];qSave()}}}

/* ===== ربط دفعات سابقة بالشخص (صرفيات عادية سُجّلت قبل الاتفاق) =====
   لا يتغير أي مبلغ ولا صنف: يُضاف اسم الشخص (cw) إلى المصروف فقط، وتُوسَم الدفعة بـ cwl لتمييز فك الربط. */
const CW_STOP=new Set(['ابو','أبو','ام','أم','اسطة','أسطة','الاسطة','الأسطة','استاذ','أستاذ','الاستاذ','الأستاذ','سائق','السائق','معلم','المعلم','حاج','الحاج','ال']);
function cwToks(n){return cwN(n).split(' ').map(t=>t.replace(/^ال/,'')).filter(t=>t.length>=3&&!CW_STOP.has(t))}
function cwCands(pid,n){const ks=cwToks(n);
  return live(S.entries).filter(e=>e.pid===pid&&e.kind==='out'&&!e.cw).sort((a,b)=>b.date.localeCompare(a.date)||(b.ts||0)-(a.ts||0))
    .map(e=>{const h=[e.det,e.party,e.catx,e.note,e.mat].join(' ');return{e,m:ks.some(t=>h.includes(t))}})}
function cwLink(pid,n,after){const L=cwCands(pid,n);
  if(!L.length){toast('لا توجد صرفيات غير مربوطة في هذا المشروع');return after?after():cwPerson(pid,n)}
  window._cwAfter=after||null;
  sheet(`<h3>ربط دفعات سابقة</h3><p class="note" style="margin:0">اختر الصرفيات التي سُجّلت سابقاً لـ <b>${esc(n)}</b>. لا يتغير أي مبلغ، تُحسب فقط ضمن ما دُفع له.</p>
   <div class="cwl" id="cw-lk">${L.map(x=>`<label class="cwp"><input type="checkbox" value="${esc(x.e.id)}" ${x.m?'checked':''} style="width:20px;height:20px;flex:none"><div class="mid"><b class="num">${x.e.date}</b><span>${esc(x.e.det||catLab(x.e)||'')}${x.e.party?' · '+esc(x.e.party):''}</span></div><b class="num r">${fmt(x.e.amt)}</b></label>`).join('')}</div>
   <button class="btn y" data-n="${esc(n)}" onclick="cwLinkDo('${pid}',this.dataset.n)">✓ ربط المؤشَّر</button>
   <button class="btn ghost" data-n="${esc(n)}" onclick="cwLinkSkip('${pid}',this.dataset.n)">${after?'تخطي':'رجوع'}</button>`)}
function cwLinkDo(pid,n){const ids=[...document.querySelectorAll('#cw-lk input:checked')].map(i=>i.value);
  for(const e of S.entries)if(ids.includes(e.id)&&e.pid===pid&&!e.cw){e.cw=n;e.cwl=1}
  save();const a=window._cwAfter;window._cwAfter=null;toast(ids.length?'رُبطت '+ids.length+' دفعة ✓':'لم يُؤشَّر شيء');if(a)return a();cwPerson(pid,n)}
function cwLinkSkip(pid,n){const a=window._cwAfter;window._cwAfter=null;if(a)return a();cwPerson(pid,n)}
function cwUnlink(id,pid,n){const e=S.entries.find(x=>x.id===id);if(e&&e.cwl){delete e.cw;delete e.cwl;save();toast('فُكّ الربط')}cwPerson(pid,n)}
/* عند إنشاء شخص جديد: اعرض الصرفيات المشابهة لاسمه قبل تسجيل الدفعة */
{const _cn=cwNew;cwNew=function(w){const n=cwN(($('#cw-n')||{}).value),T=cwT(w);if(!n||!T||!T.pid)return _cn(w);
  const had=cwNames(T.pid).includes(n);const hit=!had&&cwCands(T.pid,n).some(x=>x.m);
  if(!hit)return _cn(w);
  const a=parseAmt($('#cw-a').value||''),cb=document.querySelector('#cw-c button.on'),c=cb?cb.dataset.k:'lab',p=P(T.pid);
  p.cws=Object.assign({},p.cws||{},{[n]:{a:a||0,c}});save();
  cwLink(T.pid,n,()=>cwSet(w,n))}}
/* في صفحة الشخص: زر الربط + ✕ لفك ربط ما رُبط لاحقاً */
{const _pp=cwPerson;cwPerson=function(pid,n){_pp(pid,n);const L=cwOuts(pid,n),box=document.querySelector('#layer .cwl');if(!box)return;
  box.querySelectorAll('.cwp').forEach((row,i)=>{const e=L[i];if(e&&e.cwl){const b=document.createElement('button');b.type='button';b.textContent='✕';b.setAttribute('aria-label','فك الربط');b.style.cssText='flex:none;border:0;background:var(--soft);border-radius:8px;width:28px;height:28px;color:var(--mut)';b.dataset.i=e.id;b.dataset.p=pid;b.dataset.n=n;b.onclick=()=>cwUnlink(b.dataset.i,b.dataset.p,b.dataset.n);row.appendChild(b)}});
  const lk=document.createElement('button');lk.className='btn ghost';lk.textContent='🔗 ربط دفعات سابقة له';lk.onclick=()=>cwLink(pid,n);const back=[...document.querySelectorAll('#layer .btn.ghost')].pop();back&&back.parentNode.insertBefore(lk,back)}}
