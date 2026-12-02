'use strict';
/* ===== 1.9.30: الدفع لشخص باتفاق (الكهربائي، القالب، الكادر…) =====
   المصروف يحمل اسم الشخص (e.cw). المبلغ المتفق عليه يُحفظ في المشروع (p.cws = {الاسم: المبلغ}).
   لا تغيير في قاعدة البيانات: الحقلان داخل بيانات المصروف والمشروع. */
PJI.team='<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2A4.6 4.6 0 0 1 21 18.6"/>';
FIELDN.cw='الشخص المتفق معه';
const cwN=s=>String(s||'').replace(/\s+/g,' ').trim();
function cwAgrOf(pid,n){const p=P(pid);return p&&p.cws&&+p.cws[n]||0}
function cwNames(pid){const p=P(pid)||{},s=new Set(Object.keys(p.cws||{}));for(const e of live(S.entries))if(e.pid===pid&&e.kind==='out'&&e.cw)s.add(e.cw);return [...s]}
function cwOuts(pid,n,upTo){return live(S.entries).filter(e=>e.pid===pid&&e.kind==='out'&&e.cw===n&&(!upTo||e.date<=upTo)).sort((a,b)=>a.date.localeCompare(b.date)||(a.ts||0)-(b.ts||0))}
function cwPaid(pid,n,exceptId,upTo){return cwOuts(pid,n,upTo).filter(e=>e.id!==exceptId).reduce((a,e)=>a+e.amt,0)}
function cwRows(pid,upTo){return cwNames(pid).map(n=>{const L=cwOuts(pid,n,upTo),paid=L.reduce((a,e)=>a+e.amt,0),agr=cwAgrOf(pid,n);return{n,agr,paid,cnt:L.length,left:agr?agr-paid:null}}).filter(r=>r.paid||r.agr).sort((a,b)=>b.paid-a.paid)}

/* سطر الحساب وقت التسجيل */
function cwLine(T,exceptId){if(!T.cw||!T.pid||T.pid==='office')return '';const prev=cwPaid(T.pid,T.cw,exceptId),cur=+T.amt||0,tot=prev+cur,agr=cwAgrOf(T.pid,T.cw);
  const c=(l,v,cl)=>`<div><span>${l}</span><b class="num ${cl||''}">${fmt(v)}</b></div>`;
  return `<div class="cwsum">${c('دُفع سابقاً',prev)}${c('هذه الدفعة',cur)}${c('المجموع',tot)}${agr?(tot>agr?c('تجاوز الاتفاق',tot-agr,'r'):c('المتبقي',agr-tot,'g')):''}</div>
   ${agr?`<p class="note" style="margin:4px 0 0">المتفق عليه: <b class="num">${fmt(agr)}</b> ${OS()}</p>`:''}`}
function cwBox(T,w){if(!T.pid||T.pid==='office'||T.kind!=='out')return '';
  if(!T.cw)return `<button type="button" class="linkb cwlink" onclick="cwSheet('${w}')">+ دفع لشخص باتفاق؟</button>`;
  return `<div class="cwbox"><div class="cwh"><div><small>دفعة إلى</small><b>${esc(T.cw)}</b></div><button type="button" onclick="cwSheet('${w}')">تغيير</button><button type="button" class="x" onclick="cwClear('${w}')" aria-label="إلغاء">✕</button></div>${cwLine(T,w==='f'?T.id:null)}</div>`}
const cwT=w=>w==='q'?Q:F;
function cwRd(w){if(w==='q')qRead();else try{readF()}catch(e){}}
function cwClear(w){cwRd(w);const T=cwT(w);delete T.cw;if(T.party===T._cwp)T.party='';render()}
function cwSheet(w){cwRd(w);const T=cwT(w);const pid=T.pid;const L=cwRows(pid);const ns=cwNames(pid);
  sheet(`<h3>دفع لشخص باتفاق</h3><p class="note" style="margin:0">مثلاً: الكهربائي أو أسطة القالب أو الكادر. يجمع النظام كل ما دُفع لهذا الشخص في هذا المشروع، ويبيّن المتبقي من الاتفاق.</p>
   ${ns.length?`<div class="qlist">${ns.map(n=>{const r=L.find(x=>x.n===n)||{paid:0,agr:cwAgrOf(pid,n)};return `<button class="qopt ${T.cw===n?'on':''}" data-n="${esc(n)}" onclick="cwPick('${w}',this.dataset.n)"><b>${esc(n)}</b><span class="note">دُفع <span class="num">${fmt(r.paid)}</span>${r.agr?` من <span class="num">${fmt(r.agr)}</span> متفق عليه`:''}</span></button>`}).join('')}</div><div class="cnh" style="margin-top:6px">أو شخص جديد</div>`:''}
   <div class="fld" style="box-shadow:none;background:var(--soft);margin:0"><div class="bx"><label for="cw-n">اسم الشخص</label><input id="cw-n" placeholder="مثلاً: الكهربائي أبو علي" autocomplete="off"></div></div>
   <div class="fld" style="box-shadow:none;background:var(--soft);margin:0"><div class="bx"><label for="cw-a">المبلغ المتفق عليه (اختياري)</label><input id="cw-a" class="num" inputmode="numeric" placeholder="0" oninput="const n=parseAmt(this.value);this.value=n?fmt(n):''" style="text-align:right"></div></div>
   <button class="btn y" onclick="cwNew('${w}')">✓ اعتماد</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function cwSet(w,n){const T=cwT(w);T.cw=n;const lp=cwOuts(T.pid,n).filter(e=>e.id!==T.id&&e.cat).pop();if(lp&&!T.catSet){T.cat=lp.cat;T.catx=lp.catx||'';T.catSet=true}if(!cwN(T.party)||T.party===T._cwp){T.party=n;T._cwp=n}closeSheet();render()}
function cwPick(w,n){cwSet(w,n)}
function cwNew(w){const n=cwN($('#cw-n').value),a=parseAmt($('#cw-a').value||'');if(!n)return toast('اكتب اسم الشخص');const T=cwT(w),p=P(T.pid);if(!p)return;
  if(a>0&&!cwAgrOf(p.id,n)){p.cws=Object.assign({},p.cws||{},{[n]:a});save()}cwSet(w,n)}

/* شاشة «صرفت» السريعة والنموذج الكامل */
{const _qd=qDetBody;qDetBody=function(){const h=_qd();if(!Q||Q.kind!=='out'||Q.pid==='office')return h;return h.replace(/<\/div>$/,cwBox(Q,'q')+'</div>')}}
{const _qb=qBase;qBase=function(){const b=_qb();if(Q&&Q.cw&&Q.kind==='out'&&Q.pid!=='office'){b.cw=Q.cw;if(!cwN(b.party))b.party=Q.cw}return b}}
{const _ec=entCatBox;entCatBox=function(isIn){const h=_ec(isIn);if(isIn||!F||F.pid==='office')return h;return h.replace(/<\/div><\/div>$/,cwBox(F,'f')+'</div></div>')}}
/* المصروف المحفوظ لا يحمل حقول العرض المؤقتة */
{const _es=entrySave;entrySave=function(){if(F){delete F._cwp;if(F.cw&&(F.kind!=='out'||F.pid==='office'))delete F.cw}return _es.apply(this,arguments)}}

/* حساب الكادر والمقاولين في صفحة المشروع */
function cwView(pid){const L=cwRows(pid),p=P(pid);
  sheet(`<h3>حساب الكادر والمقاولين</h3><p class="note" style="margin:0">${esc((C(p.cid)||{}).name||'')} · ${esc(p.name)}</p>
   ${L.length?`<div class="cwl">${L.map(r=>`<button class="cwrow" data-n="${esc(r.n)}" onclick="cwPerson('${pid}',this.dataset.n)"><div class="mid"><b>${esc(r.n)}</b><span><span class="num">${r.cnt}</span> دفعة${r.agr?` · المتفق عليه <span class="num">${fmt(r.agr)}</span>`:''}</span></div>
     <div class="pb"><b class="amt neg num">${fmt(r.paid)}</b><span>${r.agr?(r.left<0?'تجاوز <span class="num">'+fmt(-r.left)+'</span>':'المتبقي <span class="num">'+fmt(r.left)+'</span>'):'المدفوع'}</span></div></button>`).join('')}</div>`
   :'<div class="note">لا يوجد بعد. عند تسجيل مصروف اضغط «+ دفع لشخص باتفاق؟».</div>'}
   <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
function cwPerson(pid,n){const L=cwOuts(pid,n),agr=cwAgrOf(pid,n),paid=L.reduce((a,e)=>a+e.amt,0);
  sheet(`<h3>${esc(n)}</h3><div class="cwsum"><div><span>المتفق عليه</span><b class="num">${agr?fmt(agr):'—'}</b></div><div><span>المدفوع</span><b class="num r">${fmt(paid)}</b></div>${agr?`<div><span>${paid>agr?'تجاوز الاتفاق':'المتبقي'}</span><b class="num ${paid>agr?'r':'g'}">${fmt(Math.abs(agr-paid))}</b></div>`:''}</div>
   <div class="cwl">${L.map((e,i)=>`<div class="cwp"><span class="cwi">${i+1}</span><div class="mid"><b class="num">${e.date}</b><span>${esc(e.det||catLab(e)||'')}</span></div><b class="num r">${fmt(e.amt)}</b></div>`).join('')||'<div class="note">لا توجد دفعات بعد</div>'}</div>
   ${AS?'':`<div class="fld" style="box-shadow:none;background:var(--soft);margin:0"><div class="bx"><label for="cw-ea">المبلغ المتفق عليه</label><input id="cw-ea" class="num" inputmode="numeric" value="${agr?fmt(agr):''}" placeholder="بدون اتفاق" oninput="const v=parseAmt(this.value);this.value=v?fmt(v):''" style="text-align:right"></div></div>
   <button class="btn y" data-n="${esc(n)}" onclick="cwAgrSave('${pid}',this.dataset.n)">✓ حفظ المبلغ المتفق عليه</button>`}
   <button class="btn ghost" onclick="cwView('${pid}')">رجوع</button>`)}
function cwAgrSave(pid,n){const p=P(pid),a=parseAmt($('#cw-ea').value||'');const m=Object.assign({},p.cws||{});if(a>0)m[n]=a;else delete m[n];p.cws=m;save();toast('حُفظ ✓');cwPerson(pid,n)}
{const _pj=VIEWS.project;VIEWS.project=id=>{let h=_pj(id);const p=P(id);if(!p)return h;
  const row=`<button class="pj-tool pj-row" onclick="cwView('${id}')">${pjIc('team')}<span>حساب الكادر والمقاولين</span></button>`;
  return /<div class="pj-tools">/.test(h)?h.replace(/(<div class="pj-tools">[\s\S]*?)(<\/div>)/,`$1${row}$2`):h}}

/* في الكشوف: قسم «حساب الكادر والمقاولين» بعد تفاصيل المصروفات (المدفوع حتى تاريخ آخر مصروف في الكشف) */
function stCw(pid,upTo){const L=cwRows(pid,upTo);if(!L.length)return '';const anyA=L.some(r=>r.agr);
  return `<div class="keep"><div class="st-h3">حساب الكادر والمقاولين</div><table class="t"><thead><tr><th>الشخص</th>${anyA?'<th class="n">المتفق عليه</th>':''}<th class="n">عدد الدفعات</th><th class="n">المدفوع حتى الآن (${OS()})</th>${anyA?'<th class="n">المتبقي</th>':''}</tr></thead><tbody>
   ${L.map(r=>`<tr><td><b>${esc(r.n)}</b></td>${anyA?`<td class="n">${r.agr?fmt(r.agr):'—'}</td>`:''}<td class="n">${r.cnt}</td><td class="n r"><b>${fmt(r.paid)}</b></td>${anyA?`<td class="n ${r.left<0?'r':''}">${r.agr?(r.left<0?'تجاوز '+fmt(-r.left):fmt(r.left)):'—'}</td>`:''}</tr>`).join('')}</tbody></table></div>`}
{const _sd=stDet;stDet=function(outs,title){const h=_sd(outs,title);if(!outs||!outs.length)return h;const pid=outs[0].pid;if(!P(pid))return h;
  const upTo=outs.reduce((m,e)=>e.date>m?e.date:m,'');return h+stCw(pid,upTo)}}
