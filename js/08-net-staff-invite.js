'use strict';
/* ============ صافي المهندس + الموظفون والعهدة ============ */
/* مصروف المكتب = حركة kind:'out' و pid:'office' (لا يظهر بكشف الزبون).
   العهدة: kind:'cg' (أعطيته) و kind:'cr' (استلمت منه)، pid:'office'، cu = رقم الموظف.
   أي حركة يسجّلها الموظف تحمل cu = رقمه، فتنزل من عهدته ولا تُحسب على الصندوق مرة ثانية. */
let DEMO_AS=null,FULL=null,TM_LOADED=false;
Object.defineProperty(window,'AS',{configurable:true,get(){if(DEMO_AS)return DEMO_AS;
  if(MODE==='cloud'&&ME&&ME.role!=='owner'&&Array.isArray(ME.projects))return{uid:ME.uid,name:ME.name,projects:ME.projects};return null}});
const LOCK_MSG='الموظف يعدّل صرفه بنفس اليوم فقط، وبعدها التعديل لصاحب الحساب';
function canEditE(e){if(!e||!AS)return true;if(e.kind==='cg'||e.kind==='cr')return false;return e.cu===AS.uid&&today(new Date(e.ts||0))===today()}
function TEAM(){if(MODE==='cloud')return MEMBERS.filter(m=>m.role!=='owner').map(m=>({uid:m.user_id,name:m.name,phone:m.phone,job:ROLE_N[roleOf(m)],projects:Array.isArray(m.projects)?m.projects:null,active:m.active}));
  const S0=FULL||S;return S0.team||(S0.team=[])}
function tmName(u){const t=TEAM().find(x=>x.uid===u);return t?t.name:(AS&&AS.uid===u?AS.name:'موظف')}
function custOf(u){const S0=FULL||S;let g=0,r=0,sp=0,col=0;const L=[];
  for(const e of live(S0.entries)){if(e.cu!==u)continue;if(e.pid!=='office'){const p=S0.projects.find(x=>x.id===e.pid);if(!p||p.del)continue}
    L.push(e);if(e.kind==='cg')g+=e.amt;else if(e.kind==='cr')r+=e.amt;else if(e.kind==='out')sp+=e.amt;else if(e.kind==='in')col+=e.amt}
  L.sort((a,b)=>a.date.localeCompare(b.date)||(a.ts||0)-(b.ts||0));return{g,r,sp,col,left:g+col-sp-r,L}}

/* ---- الأتعاب بتاريخ كل دفعة، ومصاريف المكتب ---- */
function feesIn(a,b){const rows=[];let tot=0;
  for(const p of live(S.projects)){const es=live(S.entries).filter(e=>e.pid===p.id&&e.kind==='in').sort((x,y)=>x.date.localeCompare(y.date)||(x.ts||0)-(y.ts||0));if(!es.length)continue;let f=0;
    if(p.feeType==='pct'){for(const e of es)if(e.date>=a&&e.date<=b)f+=feePct(p,e)}
    else if(+p.feeVal&&es[0].date>=a&&es[0].date<=b)f=+p.feeVal;
    if(f){rows.push({p,f});tot+=f}}
  return{tot,rows:rows.sort((x,y)=>y.f-x.f)}}
const offIn=(a,b)=>live(S.entries).filter(e=>e.pid==='office'&&e.kind==='out'&&e.date>=a&&e.date<=b).sort((x,y)=>y.date.localeCompare(x.date)||(y.ts||0)-(x.ts||0));
function netOf(a,b){const f=feesIn(a,b),ex=offIn(a,b),e=ex.reduce((s,x)=>s+x.amt,0);return{f:f.tot,fr:f.rows,ex,e,n:f.tot-e}}
function grpDet(ex){const by={};for(const e of ex){const k=(e.det||'—').trim();(by[k]=by[k]||{k,n:0,a:0}).a+=e.amt;by[k].n++}return Object.values(by).sort((x,y)=>y.a-x.a)}
const nextYm=ym=>{const[y,m]=ym.split('-').map(Number);const d=new Date(y,m,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)};
function monthsIn(a,b){const out=[];for(let ym=a.slice(0,7);ym<=b.slice(0,7);ym=nextYm(ym)){const q=netOf(ym+'-01',ym+'-31');out.push({ym,...q})}return out}

/* ---- اختيار الفترة ---- */
const NP={k:'m',m:today().slice(0,7),y:+today().slice(0,4),from:today().slice(0,8)+'01',to:today()};
function npRange(){if(NP.k==='m')return[NP.m+'-01',NP.m+'-31'];if(NP.k==='y')return[NP.y+'-01-01',NP.y+'-12-31'];return NP.from<=NP.to?[NP.from,NP.to]:[NP.to,NP.from]}
function npLabel(){const r=npRange();if(NP.k==='m')return monthName(NP.m);if(NP.k==='y')return 'سنة '+NP.y;return 'من '+r[0]+' إلى '+r[1]}
function npRead(){const g=id=>{const el=$('#'+id);return el?el.value:null};
  if(NP.k==='m'&&g('np-m'))NP.m=g('np-m');if(NP.k==='y'&&g('np-y'))NP.y=+g('np-y');if(NP.k==='r'){if(g('np-from'))NP.from=g('np-from');if(g('np-to'))NP.to=g('np-to')}render()}
function npSet(k){NP.k=k;render()}
function npQuick(w){if(w==='tm'){NP.k='m';NP.m=today().slice(0,7)}else if(w==='pm'){NP.k='m';NP.m=prevYm(today().slice(0,7))}render()}

function feeRows(a,b){const rows=[];
  for(const p of live(S.projects)){const es=live(S.entries).filter(e=>e.pid===p.id&&e.kind==='in').sort((x,y)=>x.date.localeCompare(y.date)||(x.ts||0)-(y.ts||0));if(!es.length)continue;
    if(p.feeType==='pct'){const pc=+p.feeVal||0;for(const e of es)if(e.date>=a&&e.date<=b){const f=feePct(p,e);if(f)rows.push({p,e,f,pc})}}
    else if(+p.feeVal&&es[0].date>=a&&es[0].date<=b)rows.push({p,e:es[0],f:+p.feeVal,fixed:true})}
  return rows.sort((x,y)=>y.e.date.localeCompare(x.e.date))}
function npBody(){const cy=new Date().getFullYear();const ys=[...new Set(live(S.entries).map(e=>+String(e.date).slice(0,4)).filter(Boolean).concat([cy]))].sort((x,y)=>y-x);
  return `<h3>اختر الفترة</h3>
  <div class="nfseg nf4">${[['tm','هذا الشهر'],['m','شهر'],['y','سنة'],['r','فترة']].map(([k,n])=>`<button class="${(k==='tm'?(NP.k==='m'&&NP.m===today().slice(0,7)):(NP.k===k&&!(k==='m'&&NP.m===today().slice(0,7))))?'on':''}" onclick="npK('${k}')">${n}</button>`).join('')}</div>
  <div style="margin-top:12px">
  ${NP.k==='m'?`<div class="dpw"><label>الشهر</label>${dpk('np-m',NP.m,'m')}</div>`:''}
  ${NP.k==='y'?`<div class="dpw"><label for="np-y">السنة</label><select id="np-y" class="num">${ys.map(y=>`<option value="${y}" ${y===NP.y?'selected':''}>${y}</option>`).join('')}</select></div>`:''}
  ${NP.k==='r'?`<div class="dpw"><label>من</label>${dpk('np-from',NP.from)}</div><div class="dpw"><label>إلى</label>${dpk('np-to',NP.to)}</div>`:''}
  </div><button class="btn" style="margin-top:14px;width:100%" onclick="npApply()">عرض</button>`}
function npSheet(){sheet(npBody())}
function npK(k){npGrab();if(k==='tm'){NP.k='m';NP.m=today().slice(0,7);closeSheet();render();return}NP.k=k;sheet(npBody())}
function npGrab(){const g=id=>{const el=$('#'+id);return el?el.value:null};
  if(NP.k==='m'&&g('np-m'))NP.m=g('np-m');if(NP.k==='y'&&g('np-y'))NP.y=+g('np-y');if(NP.k==='r'){if(g('np-from'))NP.from=g('np-from');if(g('np-to'))NP.to=g('np-to')}}
function npApply(){npGrab();closeSheet();render()}
function npChip(){if(NP.k==='m')return NP.m===today().slice(0,7)?'هذا الشهر':monthName(NP.m);if(NP.k==='y')return 'سنة '+NP.y;const r=npRange();return r[0]+' — '+r[1]}

VIEWS.net=()=>{if(AS||!CAN.admin)return VIEWS.home();const[a,b]=npRange();const R=netOf(a,b);const FR=feeRows(a,b);
  const multi=a.slice(0,7)!==b.slice(0,7);
  return `<header class="top short"><div class="hdr"><div><h1>صافي الأرباح</h1><p>أتعابي − المصاريف</p></div><button class="back" aria-label="رجوع" onclick="go('reports')">→</button></div></header>
  <div class="wrap" style="margin-top:14px">
   <section class="card cash"><div class="nftop"><span class="lbl">صافي الأرباح</span><button class="nfchip" onclick="npSheet()"><span class="num">${esc(npChip())}</span> ▾</button></div>
    <div class="big"><span class="amt ${R.n<0?'neg':''}">${sfmt(R.n)}</span><small>${OS()}</small></div>
    <div class="duo"><div class="mini"><span>أتعابي</span><b class="amt nfg">${fmt(R.f)}</b></div><div class="mini"><span>المصاريف</span><b class="amt nfr">${fmt(R.e)}</b></div></div>
   </section>
   <section class="card nfsc"><div class="nfband r"><h2>المصاريف</h2><b class="num nfr">${fmt(R.e)}</b></div>
    <div class="list nfin">${R.ex.map(custRow).join('')||'<div class="empty">ما في مصاريف مكتب بهذه الفترة</div>'}</div>
    <div style="padding:10px 14px 14px"><button class="btn ghost" style="width:100%" onclick="qStart('out','office')">+ مصروف مكتب</button></div></section>
   <section class="card nfsc"><div class="nfband g"><h2>أتعابي</h2><b class="num nfg">${fmt(R.f)}</b></div>
    <div class="list nfin">${FR.map(x=>`<button class="li" onclick="go('project','${x.p.id}')"><div class="ic">💰</div><div class="mid"><div class="t">${esc(cName(C(x.p.cid)||{}))} · ${esc(x.p.name)}</div><div class="s nfwrap">${x.fixed?'أتعاب مقطوعة · أول دفعة <span class="num">'+x.e.date+'</span>':'<span class="num">'+x.pc+'%</span> من دفعة <span class="num">'+fmt(x.e.amt)+'</span> · <span class="num" style="white-space:nowrap">'+x.e.date+'</span>'}</div></div><b class="a amt pos">${fmt(x.f)}</b></button>`).join('')||'<div class="empty">لا أتعاب بهذه الفترة</div>'}</div></section>
   ${multi?`<div class="sec"><h2>حسب الشهر</h2></div><section class="card"><table class="nfyt"><thead><tr><th>الشهر</th><th class="n">الأتعاب</th><th class="n">المصاريف</th><th class="n">الصافي</th></tr></thead><tbody>
    ${monthsIn(a,b).filter(q=>q.f||q.e).map(q=>`<tr><td class="num">${monthName(q.ym)}</td><td class="n num nfg">${fmt(q.f)}</td><td class="n num nfr">${fmt(q.e)}</td><td class="n num"><b>${sfmt(q.n)}</b></td></tr>`).join('')||'<tr><td colspan="4" class="mut">لا حركات</td></tr>'}</tbody></table></section>`:''}
   <button class="btn ghost" style="width:100%;margin-top:16px" onclick="showProfit()">🖨️ طباعة كشف الأرباح</button>
   <p class="note">الأتعاب بالنسبة تُحسب بتاريخ كل دفعة، والأتعاب المقطوعة بتاريخ أول دفعة. مصاريف المكتب لا تظهر للزبون ولا للموظفين.</p>
  </div>`};

function showProfit(){const[a,b]=npRange();const R=netOf(a,b);const G=grpDet(R.ex);const multi=a.slice(0,7)!==b.slice(0,7);
  const html=docHead('كشف الأرباح',`<span class="num">${esc(npLabel())}</span>`)+`<div class="st-b">
   ${stKpis([['أتعاب المهندس',R.f],['مصاريف المكتب',R.e],[R.n<0?'الخسارة':'الصافي',R.n,R.n<0?'neg':'']])}
   ${multi?`<div class="st-h3">حسب الشهر</div><table class="t"><thead><tr><th>الشهر</th><th class="n">الأتعاب</th><th class="n">مصاريف المكتب</th><th class="n">الصافي</th></tr></thead><tbody>
    ${monthsIn(a,b).filter(q=>q.f||q.e).map(q=>`<tr><td>${monthName(q.ym)}</td><td class="n g">${fmt(q.f)}</td><td class="n r">${fmt(q.e)}</td><td class="n">${sfmt(q.n)}</td></tr>`).join('')}
    <tr class="tot"><td>المجموع</td><td class="n">${fmt(R.f)}</td><td class="n">${fmt(R.e)}</td><td class="n">${sfmt(R.n)}</td></tr></tbody></table>`:''}
   <div class="st-h3">الأتعاب حسب المشروع</div>
   <table class="t"><thead><tr><th>ت</th><th>الزبون</th><th>المشروع</th><th>الأتعاب</th><th class="n">المبلغ</th></tr></thead><tbody>
    ${R.fr.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(cName(C(x.p.cid)||{}))}</td><td>${esc(x.p.name)}</td><td>${esc(feeLabel(x.p))}</td><td class="n g">${fmt(x.f)}</td></tr>`).join('')||'<tr><td colspan="5" style="text-align:center">لا أتعاب في هذه الفترة</td></tr>'}
    <tr class="tot"><td colspan="4">المجموع</td><td class="n">${fmt(R.f)}</td></tr></tbody></table>
   <div class="st-h3">مصاريف المكتب</div>
   <table class="t"><thead><tr><th>ت</th><th>التفاصيل</th><th class="n">العدد</th><th class="n">المبلغ</th></tr></thead><tbody>
    ${G.map((g,i)=>`<tr><td>${i+1}</td><td>${esc(g.k)}</td><td class="n">${g.n}</td><td class="n r">${fmt(g.a)}</td></tr>`).join('')||'<tr><td colspan="4" style="text-align:center">لا مصاريف</td></tr>'}
    <tr class="tot"><td colspan="3">المجموع</td><td class="n">${fmt(R.e)}</td></tr></tbody></table>
   <div class="st-note">الأتعاب بالنسبة تُحسب بتاريخ كل دفعة مستلمة، والأتعاب المقطوعة بتاريخ أول دفعة من المشروع. مصاريف المكتب لا تظهر في كشوف الزبائن.${S.demo?' · <b>بيانات تجريبية</b>':''}</div></div>`;
  docOpen('كشف الأرباح · '+npLabel(),html,{no:a+' / '+b,who:S.co.short||'',sigs:['المحاسب','المهندس','المدقق']})}

/* ---- الموظفون والعهدة ---- */
VIEWS.team=()=>{if(AS||!CAN.admin)return VIEWS.home();const T=TEAM();
  return `<header class="top short"><div class="hdr"><div><h1>الموظفون والعهدة</h1><p><span class="num">${T.length}</span> موظف</p></div><button class="back" aria-label="رجوع" onclick="go('more')">→</button></div></header>
  <div class="wrap" style="margin-top:14px">
   <div class="hint">لكل موظف تحدد <b>المشاريع التي يشاهدها</b>، وتتابع <b>عهدته</b>: المبلغ المُعطى له، وما صرفه وأين، والمتبقي لديه.</div>
   ${MODE==='cloud'?`<button class="btn y" onclick="go('members')">+ إضافة مستخدم</button>`:`<button class="btn y" onclick="tmAddSheet()">+ موظف جديد</button>`}
   <div class="list">${T.map(t=>{const c=custOf(t.uid);return `<button class="li" onclick="go('staff','${t.uid}')"><div class="ic">👷</div><div class="mid"><div class="t">${esc(t.name)}</div><div class="s">${esc(t.job||'')} · ${t.projects?'<span class="num">'+t.projects.length+'</span> مشاريع':'كل المشاريع'}</div></div><div class="nfleft"><b class="num ${c.left<0?"nfr":""}">${sfmt(c.left)}</b><span>المتبقي لديه</span></div></button>`}).join('')||`<div class="empty">${MODE==='cloud'&&!TM_LOADED?'لحظة…':'ما في موظفين بعد'}</div>`}</div>
  </div>`};
function tmAddSheet(){sheet(`<h3>موظف جديد</h3>
  <div class="fld"><div class="bx"><label for="tm-n">الاسم</label><input id="tm-n" placeholder="م. أحمد كريم"></div></div>
  <div class="fld"><div class="bx"><label for="tm-j">العمل</label><input id="tm-j" placeholder="مهندس موقع"></div></div>
  <button class="btn" onclick="const n=$('#tm-n').value.trim();if(!n)return toast('اكتب الاسم');TEAM().push({uid:'t-'+uid(),name:n,job:$('#tm-j').value.trim(),projects:[]});save();closeSheet();render()"><span class="ck">✓</span> إضافة</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function custRow(e){if(e.kind==='cg'||e.kind==='cr')return `<button class="li" onclick="custMenu('${e.id}')"><div class="dot ${e.kind}">${e.kind==='cg'?'↓':'↩'}</div><div class="mid"><div class="t">${e.kind==='cg'?'استلم عهدة':'رجّع للمكتب'}${e.det&&!/^(عهدة نقدية|إرجاع)$/.test(e.det)?' · '+esc(e.det):''}</div><div class="s"><span class="num">${e.date}</span>${e.by?' · '+esc(e.by):''}</div></div><b class="a amt">${fmt(e.amt)}</b></button>`;
  let r=entryRow(e);if(e.pid==='office')r=r.replace('<div class="s">','<div class="s">🏢 المكتب · ');if(e.cu&&!AS)r=r.replace('<div class="s">','<div class="s">👷 '+esc(tmName(e.cu))+' · ');return r}
function custMenu(id){const e=S.entries.find(x=>x.id===id);if(!e)return;
  sheet(`<h3>${e.kind==='cg'?'عهدة إلى ':'استلام من '}${esc(tmName(e.cu))}</h3><p class="note"><b class="num">${fmt(e.amt)}</b> ${OS()} · <span class="num">${e.date}</span>${e.det?' · '+esc(e.det):''}</p>
   ${CAN.admin&&!AS?`<button class="btn del" onclick="closeSheet();askDel('حذف هذه الحركة؟ تنتقل لسلة المحذوفات.','نعم، احذف',()=>{const x=S.entries.find(q=>q.id==='${id}');x.del={at:today(),by:S.me};save();render();toast('تم الحذف ✓')})">🗑️ حذف</button>`:''}
   <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
function custSheet(u,kind){const c=custOf(u),nm=tmName(u);
  sheet(`<h3>${kind==='cg'?'أعطيت '+esc(nm)+' مبلغ':'استلمت من '+esc(nm)}</h3>
   <p class="note">${kind==='cg'?'يخرج المبلغ من القاصة ويصبح بعهدة الموظف. لا يُحسب مصروفاً، فالمصروف هو ما يصرفه الموظف.':'يعود المبلغ إلى القاصة ويُخصم مما لديه.'} المتبقي لديه الآن: <b class="num">${sfmt(c.left)}</b> ${OS()}</p>
   <div class="fld"><div class="bx"><label for="cs-amt">المبلغ (${OS()})</label><input id="cs-amt" class="num" inputmode="numeric" style="text-align:right" oninput="const n=parseAmt(this.value);this.value=n?fmt(n):''"></div></div>
   ${kind==='cr'&&c.left>0?`<div class="quick"><button onclick="$('#cs-amt').value='${fmt(c.left)}'">كل الباقي (${fmt(c.left)})</button></div>`:''}
   <div class="dpw"><label>التاريخ</label>${dpk('cs-date',today())}</div>
   <div class="fld"><div class="bx"><label for="cs-det">ملاحظة</label><input id="cs-det" placeholder="اختياري"></div></div>
   <button class="btn" onclick="custSave('${u}','${kind}')"><span class="ck">✓</span> حفظ</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function custSave(u,kind){const amt=parseAmt($('#cs-amt').value),date=$('#cs-date').value;if(!amt)return toast('اكتب المبلغ');if(!okDate(date))return toast('اختر التاريخ');if(date>today())return toast('لا يمكن اختيار تاريخ بعد اليوم');
  S.entries.push({id:uid(),pid:'office',kind,cu:u,amt,date,det:$('#cs-det').value.trim()||(kind==='cg'?'عهدة نقدية':'إرجاع'),party:tmName(u),by:S.me,ts:Date.now(),log:[]});
  save();closeSheet();render();toast(kind==='cg'?'تم ✓ أعطيته '+fmt(amt):'تم ✓ استلمت '+fmt(amt))}
function pjAll(on){$('#pj-list').hidden=on}
async function pjSave(u){const arr=$('#pj-all').checked?null:[...document.querySelectorAll('.pj-c:checked')].map(x=>x.value);
  if(MODE==='cloud'){const{error}=await SB.rpc('asas_member_projects',{p_org:ME.org,p_user:u,p_projects:arr});if(error)return toast('تعذّر الحفظ، تأكد من الإنترنت');const m=MEMBERS.find(x=>x.user_id===u);if(m)m.projects=arr}
  else{const t=TEAM().find(x=>x.uid===u);t.projects=arr;save()}
  toast('تم حفظ المشاريع ✓');render()}
VIEWS.staff=(u)=>{if(AS||!CAN.admin)return VIEWS.home();const t=TEAM().find(x=>x.uid===u);if(!t)return VIEWS.team();const c=custOf(u);
  const byP={};for(const e of c.L)if(e.kind==='out')byP[e.pid]=(byP[e.pid]||0)+e.amt;const ps=live(S.projects);const all=!t.projects;
  return `<header class="top short"><div class="hdr"><div><h1>${esc(t.name)}</h1><p>${esc(t.job||'')}${t.phone?' · <span class="num">'+esc(t.phone)+'</span>':''}</p></div><button class="back" aria-label="رجوع" onclick="go('team')">→</button></div></header>
  <div class="wrap" style="margin-top:14px">
   <section class="card"><div class="nfh">العهدة</div>
    <div class="nfk"><div><span>أعطيته</span><b class="num nfg">${fmt(c.g)}</b></div><div><span>صرف</span><b class="num nfr">${fmt(c.sp)}</b></div><div><span>المتبقي لديه</span><b class="num ${c.left<0?"nfr":""}">${sfmt(c.left)}</b></div></div>
    ${c.col||c.r?`<p class="note" style="margin:0 0 10px">${c.col?'استلم من الزبائن <b class="num">'+fmt(c.col)+'</b> '+OS()+'':''}${c.col&&c.r?' · ':''}${c.r?'رجّع للمكتب <b class="num">'+fmt(c.r)+'</b> '+OS()+'':''}</p>`:''}
    ${c.left<0?`<p class="note" style="margin:0 0 10px">صرف أكثر مما استلم بـ <b class="num">${fmt(-c.left)}</b> ${OS()}، والمبلغ له بذمة المكتب.</p>`:''}
    <div class="row2"><button class="btn y" onclick="custSheet('${u}','cg')">+ أعطيته مبلغ</button><button class="btn ghost" onclick="custSheet('${u}','cr')">استلمت منه</button></div>
    <button class="btn ghost" style="margin-top:10px" onclick="showCustody('${u}')">🖨️ كشف العهدة</button></section>
   <div class="sec"><h2>أين صرف</h2></div>
   <div class="list">${Object.entries(byP).sort((x,y)=>y[1]-x[1]).map(([k,v])=>{const p=P(k);return `<div class="li"><div class="ic">${k==='office'?'🏢':'🏗️'}</div><div class="mid"><div class="t">${k==='office'?'المكتب':esc(p?cName(C(p.cid)||{})+' · '+p.name:'—')}</div><div class="s">${k==='office'?'يُخصم من أتعابك':'يظهر في كشف الزبون'}</div></div><b class="a amt neg">${fmt(v)}</b></div>`}).join('')||'<div class="empty">لم يصرف شيئاً بعد</div>'}</div>
   <div class="sec"><h2>كل الحركات</h2><span class="num">${c.L.length}</span></div>
   <div class="list">${c.L.slice().reverse().map(custRow).join('')||'<div class="empty">لا حركات</div>'}</div>
   <div class="sec"><h2>المشاريع التي يراها</h2></div>
   <section class="card nfpj">
    <label class="nfchk"><input type="checkbox" id="pj-all" ${all?'checked':''} onchange="pjAll(this.checked)"><span><b>كل المشاريع</b><small>يشاهد كل مشاريع المكتب</small></span></label>
    <div id="pj-list" ${all?'hidden':''}>${ps.map(p=>`<label class="nfchk"><input type="checkbox" class="pj-c" value="${p.id}" ${!all&&t.projects.includes(p.id)?'checked':''}><span><b>${esc(cName(C(p.cid)||{}))}</b><small>${esc(p.name)}${p.done?' · منتهٍ':''}</small></span></label>`).join('')}</div>
    <button class="btn" onclick="pjSave('${u}')"><span class="ck">✓</span> حفظ المشاريع</button>
    <p class="note" style="margin:0">يشاهد المشاريع المحددة فقط: حساباتها وصرفياتها وكشوفها. لا يشاهد أتعابك ولا «صافي الأرباح» ولا مصاريف المكتب، إلا ما صرفه هو.</p></section>
   ${MODE!=='cloud'?`<button class="btn ghost" onclick="enterAs('${u}')">👁️ شاهد التطبيق كما يراه ${esc(t.name)}</button>`:''}
  </div>`};
function showCustody(u){const t=TEAM().find(x=>x.uid===u)||{name:tmName(u)};const c=custOf(u);let bal=0;
  const rows=c.L.map((e,i)=>{const plus=e.kind==='cg'||e.kind==='in';bal+=plus?e.amt:-e.amt;const p=P(e.pid);
    const where=e.kind==='cg'?'استلام عهدة':e.kind==='cr'?'إرجاع للمكتب':e.kind==='in'?'استلام من الزبون · '+(p?p.name:''):e.pid==='office'?'المكتب':(p?cName(C(p.cid)||{})+' · '+p.name:'—');
    return `<tr><td>${i+1}</td><td class="num">${e.date}</td><td>${esc(e.det||'—')}</td><td>${esc(where)}</td><td class="n g">${plus?fmt(e.amt):''}</td><td class="n r">${plus?'':fmt(e.amt)}</td><td class="n">${sfmt(bal)}</td></tr>`}).join('');
  const html=docHead('كشف عهدة',esc(t.name))+`<div class="st-b">
   ${stKpis([['استلم',c.g+c.col],['صرف',c.sp],['رجّع للمكتب',c.r],[c.left<0?'له بذمة المكتب':'المتبقي لديه',c.left,c.left<0?'neg':'']])}
   <table class="t"><thead><tr><th>ت</th><th>التاريخ</th><th>البيان</th><th>المشروع / الجهة</th><th class="n">استلم</th><th class="n">صرف</th><th class="n">الرصيد</th></tr></thead><tbody>
    ${rows||'<tr><td colspan="7" style="text-align:center">لا حركات</td></tr>'}
    <tr class="tot"><td colspan="4">المجموع</td><td class="n">${fmt(c.g+c.col)}</td><td class="n">${fmt(c.sp+c.r)}</td><td class="n">${sfmt(c.left)}</td></tr></tbody></table>
   <div class="st-note">الصرف على المشاريع يظهر في كشوف الزبائن، والصرف على المكتب يُخصم من أتعاب المهندس.${S.demo?' · <b>بيانات تجريبية</b>':''}</div></div>`;
  docOpen('كشف عهدة · '+t.name,html,{no:'ع-'+today(),who:t.name,sigs:['الموظف: '+t.name,'المهندس المسؤول','المحاسب']})}

/* ---- شاشة الموظف (يشوف مشاريعه بس) ---- */
function workerHome(){const c=custOf(AS.uid);const mine=c.L.filter(e=>e.kind==='out'||e.kind==='in').slice(-6).reverse();const ps=live(S.projects);
  return `<header class="top"><div class="brand"><div class="logo">${logoHtml()}</div><div><h1>${esc(S.co.short||S.co.name)}</h1><p>أهلاً ${esc(AS.name)}</p></div></div></header>
  <div class="wrap pull">
   ${DEMO_AS?`<div class="nfas"><span>👁️ هذا ما يراه ${esc(AS.name)}</span><button onclick="exitAs()">رجوع لحسابي</button></div>`:''}
   <section class="card cash"><div class="lbl">المتبقي لديّ من العهدة</div><div class="big"><span class="amt ${c.left<0?'neg':''}">${sfmt(c.left)}</span><small>${OS()}</small></div>
    <div class="duo"><div class="mini"><span>استلمت</span><b class="amt">${fmt(c.g+c.col)}</b></div><div class="mini"><span>صرفت</span><b class="amt">${fmt(c.sp)}</b></div></div></section>
   <div class="acts"><button class="act in" onclick="qStart('in')"><span>استلمت مبلغ</span><i>↓</i></button><button class="act out" onclick="qStart('out')"><span>صرفت مبلغ</span><i>↑</i></button></div>
   <div class="sec"><h2>آخر صرفي</h2></div><div class="list">${mine.map(custRow).join('')||'<div class="empty">لم تسجّل أي صرف بعد</div>'}</div>
   <div class="sec"><h2>مشاريعي</h2><span class="num">${ps.length}</span></div>
   ${ps.length?ps.map(prjCard).join(''):'<div class="card empty">لا توجد مشاريع محددة لك. اطلب من المهندس تحديدها.</div>'}
   <p class="note" style="text-align:center">🔒 تشاهد فقط المشاريع التي حددها لك المهندس.</p></div>`}
function enterAs(u){const t=TEAM().find(x=>x.uid===u);if(!t)return;FULL=S;const pj=t.projects;
  const projects=FULL.projects.filter(p=>!pj||pj.includes(p.id)),pids=new Set(projects.map(p=>p.id)),cids=new Set(projects.map(p=>p.cid));
  S=Object.assign({},FULL,{projects,clients:FULL.clients.filter(c=>cids.has(c.id)),entries:FULL.entries.filter(e=>pids.has(e.pid)||(e.pid==='office'&&e.cu===u)),me:t.name});
  DEMO_AS={uid:u,name:t.name,projects:pj};CAN.del=false;document.body.classList.add('nodel');go('home')}
function nfMerge(){if(!FULL)return;for(const t of ['entries','projects','clients']){const ids=new Set(FULL[t].map(x=>x.id));for(const x of S[t])if(!ids.has(x.id))FULL[t].push(x)}FULL.seq=S.seq}
function exitAs(){const u=DEMO_AS&&DEMO_AS.uid;nfMerge();if(FULL)S=FULL;FULL=null;DEMO_AS=null;setCan();save();go(u?'staff':'home',u)}
const _saveNF=save;save=function(){if(FULL){nfMerge();const cur=S;S=FULL;try{_saveNF()}finally{S=cur}}else _saveNF()};

/* ---- ربط الشاشات الموجودة ---- */
const _homeNF=VIEWS.home;VIEWS.home=a=>{if(AS)return workerHome();let h=_homeNF(a);
  if(CAN.admin){const m=today().slice(0,7),R=netOf(m+'-01',m+'-31');
    h=h.replace('<div class="sec"><h2>مشاريع زبائنك</h2>',`<button class="card nfmini" onclick="NP.k='m';NP.m='${m}';go('net')"><div><span>صافي الأرباح هذا الشهر</span><b class="amt ${R.n<0?'neg':''}">${sfmt(R.n)} <small>${OS()}</small></b><small>أتعابي <span class="num">${fmt(R.f)}</span> − مصاريف المكتب <span class="num">${fmt(R.e)}</span></small></div><i>‹</i></button>
   <div class="sec"><h2>مشاريع زبائنك</h2>`)}
  return h};
const _projNF=VIEWS.project;VIEWS.project=id=>{let h=_projNF(id);if(AS)h=h.replace(/<div><span>الأتعاب[\s\S]*?<\/b><\/div>/,'');return h};
const _clientsNF=VIEWS.clients;VIEWS.clients=()=>{let h=_clientsNF();if(AS)h=h.replace(/(?: · )?أتعاب [^<]*/g,'');return h};
const _repNF=VIEWS.reports;VIEWS.reports=()=>{let h=_repNF();
  if(AS)return h.replace(/<div class="sec"><h2>التقرير الشهري[\s\S]*?(?=<div class="sec"><h2>آخر الحركات)/,'');
  if(CAN.admin)h=h.replace('<div class="wrap" style="margin-top:14px">',`<div class="wrap" style="margin-top:14px">
   <div class="sec"><h2>صافي الأرباح</h2></div>
   <button class="card nfmini" onclick="go('net')"><div><span>كم ربحت بعد مصاريف المكتب؟</span><b>صافي الأرباح</b><small>لشهر، لسنة كاملة، أو لأي فترة تختارها</small></div><i>‹</i></button>`);
  return h};
const _moreNF=VIEWS.more;VIEWS.more=()=>{let h=_moreNF();
  const li=(on,ic,t,s)=>`<button class="li" onclick="${on}"><div class="ic">${ic}</div><div class="mid"><div class="t">${t}</div><div class="s">${s}</div></div></button>`;
  if(DEMO_AS)return h.replace('<div class="wrap menu" style="margin-top:14px">',`<div class="wrap menu" style="margin-top:14px"><div class="nfas"><span>👁️ هذا ما يراه ${esc(AS.name)}</span><button onclick="exitAs()">رجوع لحسابي</button></div>`);
  if(!AS&&CAN.admin)h=h.replace('<div class="wrap menu" style="margin-top:14px">',`<div class="wrap menu" style="margin-top:14px"><div class="list">${li("go('net')",'💰','صافي الأرباح','أتعابي − مصاريف المكتب، لأي فترة')}${li("go('team')",'👷','الموظفون والعهدة','مشاريع كل موظف، وكم أعطيته وكم صرف')}</div>`);
  return h};
const _renderNF=render;render=function(){_renderNF();
  if(MODE==='cloud'&&['team','staff'].includes(V.v)&&!TM_LOADED){TM_LOADED=true;loadMembers().then(()=>{if(['team','staff'].includes(V.v))render()})}};

/* ===== 1.9.3: المشروع المنتهي ===== */
const doneProjects=()=>live(S.projects).filter(p=>p.done).sort((a,b)=>String(b.done.at||'').localeCompare(String(a.done.at||'')));
const pdDate=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s||'');return m?`${+m[3]}/${+m[2]}/${m[1]}`:''};
function pdBalBox(k){if(k.bal>0)return `<div class="pd-res pos"><span>باقٍ للزبون عندك</span><b class="num">${fmt(k.bal)} <small>${OS()}</small></b><p>يُعاد للزبون أو يُتّفق عليه معه قبل الإنهاء.</p></div>`;
  if(k.bal<0)return `<div class="pd-res neg"><span>مطلوب من الزبون</span><b class="num">${fmt(-k.bal)} <small>${OS()}</small></b><p>المصروف والأتعاب أكثر من المقبوض. يبقى المبلغ ظاهراً في قائمة المشاريع المنتهية.</p></div>`;
  return `<div class="pd-res zero"><span>الحساب مُصفّى</span><b>✓ لا يوجد رصيد باقٍ</b></div>`}
function pdTag(k){return k.bal>0?`<b class="amt pos">${fmt(k.bal)}</b><span>باقٍ للزبون</span>`:(k.bal<0?`<b class="amt neg">${fmt(-k.bal)}</b><span>مطلوب منه</span>`:`<b class="pd-z">✓</b><span>مُصفّى</span>`)}
projectDone=function(id,on){const p=P(id);if(!p)return;if(!CAN.del)return toast('إنهاء المشروع وإعادة فتحه من صلاحية المالك فقط');
  const c=C(p.cid)||{},k=calc(p);
  if(on){sheet(`<h3>إنهاء المشروع</h3><p class="note" style="margin:0">${esc(c.name||'')} · ${esc(p.name)}</p>
    <div class="pd-sum"><div><span>المقبوض من الزبون</span><b class="num pdg">${fmt(k.inn)}</b></div><div><span>المصروف</span><b class="num pdr">${fmt(k.out)}</b></div><div><span>أتعاب المهندس</span><b class="num">${fmt(k.fee)}</b></div></div>
    ${pdBalBox(k)}
    <div class="pd-after"><b>بعد الإنهاء:</b><ul><li>ينتقل إلى قائمة «المشاريع المنتهية» ويخرج من القائمة الرئيسية.</li>${isPlay()?'':'<li>لا يُحسب ضمن حد الباقة.</li>'}<li>تُقفل حساباته: عرض وطباعة فقط، بدون إضافة أو تعديل.</li><li>الكشف النهائي متاح للطباعة بأي وقت، ويمكن إعادة فتحه.</li></ul></div>
    <button class="btn" onclick="pdDo('${id}')"><span class="ck">✓</span> تأكيد إنهاء المشروع</button>
    <button class="btn ghost" onclick="closeSheet();showFinal('${id}')">📄 عرض الكشف النهائي أولاً</button>
    <button class="btn ghost" onclick="closeSheet()">إلغاء</button>`);return}
  if(projFull())return limitSheet();
  sheet(`<h3>إعادة فتح المشروع</h3><p class="note">${esc(c.name||'')} · ${esc(p.name)}<br>يعود المشروع إلى القائمة الرئيسية، ${isPlay()?'ويمكن':'ويُحسب ضمن حد الباقة، ويمكن'} إضافة المبالغ وتعديلها من جديد.</p>
    <button class="btn" onclick="pdOpen('${id}')">↺ إعادة فتح المشروع</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)};
function pdDo(id){const p=P(id);p.done={at:today(),by:S.me,bal:calc(p).bal};save();closeSheet();go('project',id);toast('تم إنهاء المشروع ✓ ونُقل إلى المشاريع المنتهية')}
function pdOpen(id){if(projFull())return limitSheet();const p=P(id);delete p.done;save();closeSheet();go('project',id);toast('أُعيد فتح المشروع ✓')}
VIEWS.done=()=>{const ps=doneProjects();
  return `<header class="top short"><div class="hdr"><div><h1>المشاريع المنتهية</h1><p><span class="num">${ps.length}</span> مشروع${isPlay()?'':' · لا تُحسب ضمن حد الباقة'}</p></div><button class="back" aria-label="رجوع" onclick="go('home')">→</button></div></header>
  <div class="wrap" style="margin-top:14px">
   <div class="hint">✔ حسابات هذه المشاريع مقفلة للعرض والطباعة فقط. اطبع الكشف النهائي بأي وقت، أو أعد فتح المشروع لإضافة مبالغ.</div>
   ${ps.map(p=>{const c=C(p.cid)||{},k=calc(p);return `<section class="pd-card"><button class="pd-top" onclick="go('project','${p.id}')"><div class="av">${esc((c.name||'?').trim()[0])}</div>
     <div class="mid"><div class="nm">${esc(c.name||'')}</div><div class="sub">${esc(p.name)} · انتهى في <span class="num">${pdDate(p.done.at)}</span></div></div><div class="bal">${pdTag(k)}</div></button>
     <div class="pd-b"><button onclick="showFinal('${p.id}')">📄 الكشف النهائي</button>${CAN.del?`<button class="g" onclick="projectDone('${p.id}',false)">↺ إعادة فتح</button>`:''}</div></section>`}).join('')||'<div class="card empty">لا توجد مشاريع منتهية بعد.<br>عند إكمال مشروع افتحه واضغط «✔ إنهاء المشروع».</div>'}
  </div>`};
function pdLink(){const n=doneProjects().length;return n?`<button class="pd-link" onclick="go('done')"><span>✔ المشاريع المنتهية</span><b class="num">${n}</b><i>←</i></button>`:''}
{const _qS=qStart;qStart=function(kind,pid){if(pid&&P(pid)&&P(pid).done)return toast('المشروع منتهٍ. أعد فتحه لإضافة مبالغ');return _qS(kind,pid)}}
{const _eS=entrySave;entrySave=function(){if(F&&F.pid&&P(F.pid)&&P(F.pid).done)return toast('المشروع منتهٍ. أعد فتحه للتعديل');return _eS.apply(this,arguments)}}
{const _mPD=VIEWS.more;VIEWS.more=a=>{const h=_mPD(a);if(typeof AS!=='undefined'&&AS)return h;const n=doneProjects().length;
  return h.replace('<div class="list">',`<div class="list"><button class="li" onclick="go('done')"><div class="ic">✔</div><div class="mid"><div class="t">المشاريع المنتهية</div><div class="s"><span class="num">${n}</span> مشروع${isPlay()?'':' · لا تُحسب ضمن حد الباقة'}</div></div></button>`)}}

/* ===== دعوة الفريق برابط واتساب + المسمى + الصلاحيات ===== */
const SI_TITLES=['مهندس','محاسب','فورمن','سكرتير','غيره'];
// صلاحيات جاهزة لكل مسمى (يكدر المهندس يغيّرها). add=يسجّل ويعدّل، inn=يستلم من الزبائن، del=يحذف (للمهندس فقط)، fee=يشوف الأتعاب، st=يطبع ويرسل الكشوف، all=كل المشاريع
const SI_PRESET={
  'مهندس':{add:1,inn:1,del:1,fee:0,st:1,all:1},
  'محاسب':{add:1,inn:1,del:0,fee:1,st:1,all:1},
  'فورمن':{add:1,inn:0,del:0,fee:0,st:0,all:0},
  'سكرتير':{add:1,inn:1,del:0,fee:0,st:1,all:1},
  'غيره':{add:1,inn:1,del:0,fee:0,st:1,all:1}};
const SI_PERMS=[['add','يسجّل ويعدّل المبالغ','مصاريف المشاريع ومصاريف عهدته'],['inn','يستلم مبالغ من الزبائن','يسجّل القبض ويُصدر الوصل'],['del','يحذف','للمهندس فقط'],['fee','يشاهد أتعابي','نسبتي أو مبلغي المقطوع من كل مشروع'],['st','يطبع ويرسل كشوف الزبائن','الكشوف والتقرير الشهري ويومية القاصة']];
let INVITES=[],SI=null;
const SI_URL=c=>(location.protocol==='https:'&&/github\.io$/.test(location.host)?location.origin+location.pathname.replace(/index\.html$/,''):'https://awdxawdx2468-ui.github.io/asas/')+'?j='+c;
const siTitleOf=m=>m.title||(m.role==='owner'?'صاحب الحساب':ROLE_N[roleOf(m)]);
function siPermsOf(m){const p=m.perms||{};return{add:m.role!=='viewer'?1:0,inn:p.inn===false?0:1,del:(m.is_engineer&&p.del!==false)?1:0,fee:p.fee===false?0:1,st:p.st===false?0:1,all:Array.isArray(m.projects)?0:1}}
function siSummary(m){if(m.role==='owner')return 'جميع الصلاحيات';const p=siPermsOf(m);const t=[];
  t.push(p.all?'كل المشاريع':'مشاريع محددة ('+(m.projects||[]).length+')');if(!p.add)t.push('مشاهدة فقط');else{if(!p.inn)t.push('دون قبض');if(p.del)t.push('يحذف')}if(!p.fee)t.push('لا يشاهد الأتعاب');if(!p.st)t.push('دون كشوف');return t.join(' · ')}

/* ---- تطبيق الصلاحيات على الواجهة (والسيرفر يمنع نفس الشي) ---- */
const _setCanSI=setCan;setCan=function(){_setCanSI();const p=(MODE==='cloud'&&ME&&ME.role!=='owner'&&ME.perms)||{};
  if(p.del===false)CAN.del=false;CAN.inn=p.inn!==false;CAN.fee=MODE!=='cloud'||!ME||ME.role==='owner'||p.fee!==false;CAN.st=p.st!==false;
  document.body.classList.toggle('nodel',!CAN.del);document.body.classList.toggle('noinn',!CAN.inn)};
const _qStartSI=qStart;qStart=function(k){if(k==='in'&&CAN.inn===false)return toast(SI_NOST);return _qStartSI.apply(this,arguments)};
const SI_NOST='هذه الصلاحية غير مفعّلة لحسابك. تواصل مع المهندس';
['showStatement','showFinal','showPayment','showPeriod','stSend','waStatement','payReqSheet','payReqSend','showCashbook','showMonthly'].forEach(n=>{const f=window[n];if(typeof f!=='function')return;
  window[n]=function(){if(CAN.st===false)return toast(SI_NOST);return f.apply(this,arguments)}});
const _projSI=VIEWS.project;VIEWS.project=id=>{let h=_projSI(id);if(CAN.fee===false&&!AS)h=h.replace(/<div><span>الأتعاب[\s\S]*?<\/b><\/div>/,'');return h};
const _clientsSI=VIEWS.clients;VIEWS.clients=()=>{let h=_clientsSI();if(CAN.fee===false&&!AS)h=h.replace(/(?: · )?أتعاب [^<]*/g,'');return h};
const _repSI=VIEWS.reports;VIEWS.reports=()=>{let h=_repSI();if((CAN.fee===false||CAN.st===false)&&!AS)h=h.replace(/<div class="sec"><h2>التقرير الشهري[\s\S]*?(?=<div class="sec"><h2>آخر الحركات)/,'');return h};
const _entrySI=VIEWS.entry;VIEWS.entry=(a={})=>{if(CAN.inn===false){if(F&&!F.id&&F.kind==='in')F.kind='out';if(!F&&!a.id&&a.kind==='in')a=Object.assign({},a,{kind:'out'})}
  let h=_entrySI(a);if(CAN.inn===false&&!(F&&F.id&&F.kind==='in'))h=h.replace(/<button class="[^"]*" onclick="setKind\('in'\)">مقبوض<\/button>/,'').replace('<div class="seg">','<div class="seg" style="grid-template-columns:1fr">');return h};

/* ---- شاشة فريق العمل ---- */
VIEWS.members=()=>`<header class="top short"><div class="hdr"><div><h1>فريق العمل</h1><p id="seatinfo">${esc(seatInfo())}</p></div><button class="back" aria-label="رجوع" onclick="go('more')">→</button></div></header>
  <div class="wrap" style="margin-top:14px">
   <button class="btn y" onclick="memberSheet()">+ دعوة عضو جديد</button>
   <div id="invlist">${inviteRows()}</div>
   <div class="sec"><h2>أعضاء الفريق</h2></div>
   <div class="list" id="mlist">${memberRows()}</div>
   <p class="note" style="text-align:center">يدخل كل عضو عبر رابط الدعوة الذي يصله بالواتساب، ويمكنك تغيير مسمّاه وصلاحياته في أي وقت.</p>
  </div>`;
function siLeft(iv){return Math.ceil((Date.parse(iv.expires_at)-Date.now())/864e5)}
function inviteRows(){const L=INVITES.filter(x=>!x.used_at&&!x.cancelled_at);if(!L.length)return '';
  return `<div class="sec"><h2>بانتظار القبول</h2></div><div class="list">${L.map(iv=>{const n=siLeft(iv);return `<div class="li siinv"><div class="ic">✉️</div><div class="mid"><div class="t">${esc(iv.name)} <span class="chip">${esc(iv.title||(iv.is_engineer?'مهندس':'مساعد'))}</span></div>
    <div class="s">${iv.phone?'<span class="num">'+esc(iv.phone)+'</span>':'دون رقم'} · ${n>0?'الرابط صالح <span class="num">'+n+'</span> '+(n===1?'يوم':'أيام'):'<span style="color:var(--red)">انتهت مدة الرابط</span>'}</div>
    <div class="row2 sibtns"><button class="btn sm wa" onclick="inviteResend('${iv.code}')">💬 إعادة الإرسال</button><button class="btn sm ghost" onclick="ask('إلغاء دعوة ${esc(iv.name)}؟ سيتوقف الرابط المُرسَل إليه.','إلغاء الدعوة',()=>inviteCancel('${iv.code}'))">إلغاء الدعوة</button></div></div></div>`}).join('')}</div>`}
memberRows=function(){if(!MEMBERS.length)return '<div class="empty">يرجى الانتظار…</div>';
  return MEMBERS.map(m=>`<div class="li ${m.active?'':'off'}"><div class="ic">${m.role==='owner'?'⭐':m.is_engineer?'👷':'🧑‍💼'}</div><div class="mid"><div class="t">${esc(m.name)}${m.user_id===ME.uid?' (أنت)':''} <span class="chip">${esc(siTitleOf(m))}</span></div>
    <div class="s"><span class="num">${esc(m.phone||'')}</span>${m.active?'':' · موقوف'}</div><div class="s siwrap">${esc(siSummary(m))}</div></div>
    ${m.role==='owner'?'':`<button class="chip n" onclick="memberSheet('${m.user_id}')">تعديل</button>`}</div>`).join('')};
loadMembers=async function(){const[r1,r2]=await Promise.all([SB.from('asas_members').select('user_id,role,name,phone,active,created_at,is_engineer,projects,title,perms').eq('org_id',ME.org).order('created_at'),
    SB.from('asas_invites').select('code,name,phone,title,is_engineer,created_at,expires_at,used_at,cancelled_at').eq('org_id',ME.org).order('created_at',{ascending:false})]);
  MEMBERS=r1.data||[];INVITES=r2.data||[];const l=$('#mlist');if(l)l.innerHTML=memberRows();const il=$('#invlist');if(il)il.innerHTML=inviteRows();const si=$('#seatinfo');if(si)si.textContent=seatInfo()};
const _seatInfoSI=seatInfo;seatInfo=function(){const n=INVITES.filter(x=>!x.used_at&&!x.cancelled_at&&siLeft(x)>0).length;return _seatInfoSI()+(n?' · بانتظار القبول '+n:'')};

/* ---- ورقة الدعوة / التعديل ---- */
function siForm(){const t=SI.title,eng=t==='مهندس',p=SI.p;const ps=live(S.projects).filter(x=>!x.done);
  return `<div class="fld"><div class="bx"><label>المسمى</label><div class="sichips">${SI_TITLES.map(x=>`<button type="button" class="${t===x?'on':''}" onclick="siTitle('${x}')">${x}</button>`).join('')}</div>
     ${t==='غيره'?`<input id="m-tt" placeholder="مثلاً: مراقب موقع" value="${esc(SI.other||'')}" oninput="SI.other=this.value" style="margin-top:8px">`:''}</div></div>
   <div class="sihd">الصلاحيات</div>
   <div class="siperms">${SI_PERMS.map(([k,l,s])=>{const dis=(k==='del'&&!eng)||(k!=='add'&&k!=='fee'&&k!=='st'&&!p.add)||(k==='del'&&!p.add);const on=!!p[k]&&!(k==='del'&&!eng);
     return `<label class="sip ${dis?'dis':''}"><span><b>${l}</b><small>${k==='del'&&!eng?'متاح للمهندس فقط':s}</small></span><input type="checkbox" ${on?'checked':''} ${dis?'disabled':''} onchange="SI.p.${k}=this.checked?1:0;siPaint()"><i></i></label>`}).join('')}</div>
   <div class="sihd">المشاريع التي يشاهدها</div>
   <div class="seg siseg"><button class="${p.all?'on':''}" onclick="SI.p.all=1;siPaint()">كل المشاريع</button><button class="${p.all?'':'on'}" onclick="SI.p.all=0;siPaint()">مشاريع محددة</button></div>
   ${p.all?'':`<div class="sipj">${ps.map(x=>`<label><input type="checkbox" ${SI.pj.includes(x.id)?'checked':''} onchange="siPj('${x.id}',this.checked)"> ${esc(cName(C(x.cid)||{}))} · ${esc(x.name)}</label>`).join('')||'<div class="mut">لا توجد مشاريع نشطة بعد</div>'}</div>
     <p class="note" style="margin:6px 2px 0">يشاهد المشاريع المحددة فقط، وتظهر له شاشة مبسّطة تتضمن عهدته ومصاريفه.</p>`}`}
function siPaint(){const b=$('#siform');if(b){const n=$('#m-name'),ph=$('#m-ph');const keep=[n&&n.value,ph&&ph.value];b.innerHTML=siForm();if(n)n.value=keep[0]||'';if(ph)ph.value=keep[1]||''}}
function siTitle(t){SI.title=t;SI.p=Object.assign({},SI_PRESET[t]);siPaint()}
function siPj(id,on){SI.pj=SI.pj.filter(x=>x!==id);if(on)SI.pj.push(id)}
function siBody(){const p=SI.p,eng=SI.title==='مهندس';const perms={inn:!!p.inn,fee:!!p.fee,st:!!p.st};if(eng)perms.del=!!p.del;
  return{role:eng?'engineer':(p.add?'assistant':'viewer'),title:SI.title==='غيره'?(SI.other||'').trim():SI.title,perms,projects:p.all?null:SI.pj.slice()}}
const _memberSheetSI=memberSheet;
memberSheet=function(id){const m=id?MEMBERS.find(x=>x.user_id===id):null;
  if(!m){SI={title:'فورمن',other:'',p:Object.assign({},SI_PRESET['فورمن']),pj:[]};
    return sheet(`<h3>دعوة عضو جديد</h3><p class="note" style="margin-top:-4px">يصله رابط عبر الواتساب، فيفتحه ويختار كلمة سر ويدخل مباشرة.</p>
     <div class="fld"><div class="bx"><label for="m-name">الاسم</label><input id="m-name" placeholder="م. أحمد كريم"></div></div>
     <div class="fld"><div class="bx"><label for="m-ph">رقم الموبايل (اختياري)</label><input id="m-ph" class="num" inputmode="tel" placeholder="${ccPh(officeCC())}" style="text-align:right"></div>${ccPick('m-ph',officeCC())}</div>
     <p class="note" style="margin:-4px 4px 8px">إذا تركته فارغاً، يُفتح الواتساب لتختار الشخص من جهات الاتصال، ويكتب هو رقمه عند فتح الرابط.</p>
     <div id="siform">${siForm()}</div>
     <button class="btn wa" id="si-go" onclick="inviteSend()">💬 إرسال الدعوة بالواتساب</button>
     <button class="btn ghost" onclick="closeSheet()">إلغاء</button>
     <p class="note" style="text-align:center;margin-top:8px"><a href="#" onclick="event.preventDefault();_memberSheetSI()" style="color:var(--mut)">إضافة دون واتساب (برقم وكلمة سر)</a></p>`)}
  const t=m.title&&SI_TITLES.includes(m.title)?m.title:(m.title?'غيره':(m.is_engineer?'مهندس':'غيره'));
  SI={title:t,other:SI_TITLES.includes(m.title||'')?'':(m.title||''),p:siPermsOf(m),pj:Array.isArray(m.projects)?m.projects.slice():[]};
  sheet(`<h3>${esc(m.name)}</h3><p class="note"><span class="num">${esc(m.phone||'')}</span></p>
   <div id="siform">${siForm()}</div>
   <button class="btn" onclick="memberSave('${id}')"><span class="ck">✓</span> حفظ</button>
   <div class="fld"><div class="bx"><label for="m-pw">كلمة سر جديدة</label><input id="m-pw" class="num" style="text-align:right" placeholder="6 أحرف على الأقل"></div></div>
   <button class="btn ghost" onclick="const p=$('#m-pw').value;if(pwWeak(p))return toast(PW_MSG);memberAct('password','${id}',{password:p})">تغيير كلمة السر</button>
   <button class="btn ghost" onclick="memberAct('update','${id}',{active:${!m.active}})">${m.active?'إيقاف الدخول مؤقتاً':'إعادة التفعيل'}</button>
   <button class="btn ghost" onclick="closeSheet();go('staff','${id}')">💼 العهدة</button>
   <button class="btn del" onclick="if(custOf('${id}').left)return toast('لديه عهدة متبقية '+fmt(custOf('${id}').left)+' ${OS()}. سجّل «استلمت الباقي» أولاً');ask('حذف ${esc(m.name)} نهائياً؟ لن يتمكّن من الدخول بعد الآن، وتبقى المبالغ التي سجّلها.','حذف المستخدم',()=>memberAct('remove','${id}'))">حذف المستخدم</button>`)};
function siCheck(b){if(b.title==='')return 'اكتب المسمى';if(b.projects&&!b.projects.length)return 'حدّد مشروعاً واحداً على الأقل، أو اختر «كل المشاريع»';return ''}
async function memberSave(id){const b=siBody();const e=siCheck(b);if(e)return toast(e);await memberAct('update',id,b)}
function inviteMsg(iv){const office=S.co.name||S.co.short||'المكتب';
  return `السلام عليكم ${iv.name}،\nيسرّنا انضمامك إلى فريق عمل «${office}» بصفة: ${iv.title}.\n\nلتفعيل حسابك اضغط على الرابط التالي (صالح لمرة واحدة ولمدة 7 أيام):\n${SI_URL(iv.code)}\n\nبعد فتح الرابط ثبّت أسس على هاتفك، ثم افتحه من أيقونته واختر كلمة سر خاصة بك، وتظهر لك ${iv.all?'المشاريع':'المشاريع المكلَّف بها'} مباشرة.\n\n${ME.name||''} — ${office}`}
function waOpen(phone,text){const d=phone?waNum(phone):'';const u='https://wa.me/'+(d||'')+'?text='+encodeURIComponent(text);const w=window.open(u,'_blank','noopener');if(!w)location.href=u}
async function inviteSend(){const name=$('#m-name').value.trim(),raw=$('#m-ph').value.trim(),ph=raw?phoneDisp(normPhone(raw,ccOf('m-ph'))):'';const b=siBody();
  if(!name)return toast('اكتب الاسم');if(raw&&!ph)return toast(phErr('m-ph')+'، أو اتركه فارغاً');const e=siCheck(b);if(e)return toast(e);
  const bt=$('#si-go');if(bt){bt.disabled=true;bt.textContent='يرجى الانتظار…'}
  try{const r=await callMember(Object.assign({action:'invite',name,phone:ph},b));const iv={code:r.code,name,title:b.title||'مساعد',all:!b.projects};
    waOpen(ph,inviteMsg(iv));closeSheet();
    sheet(`<h3>تم فتح الواتساب برسالة الدعوة ✓</h3><p class="note">${ph?'اضغط «إرسال» في الواتساب.':'اختر '+esc(name)+' من جهات الاتصال واضغط «إرسال».'} سيفتح ${esc(name)} الرابط ${ph?'':'ويكتب رقمه '}ويختار كلمة سر ثم يدخل، ويظهر في قائمة «بانتظار القبول» إلى أن يفعّل حسابه.</p>
     <div class="card" style="padding:12px 14px;font-size:13px;line-height:1.8;white-space:pre-wrap">${esc(inviteMsg(iv))}</div>
     <button class="btn wa" onclick="waOpen('${ph}',${esc(J(inviteMsg(iv)))})">💬 فتح الواتساب مرة أخرى</button>
     <button class="btn ghost" onclick="siCopy(${esc(J(SI_URL(iv.code)))})">نسخ الرابط فقط</button><button class="btn ghost" onclick="closeSheet()">تم</button>`);loadMembers()}
  catch(er){if(bt){bt.disabled=false;bt.textContent='💬 إرسال الدعوة بالواتساب'}toast(er.message)}}
function siCopy(t){try{navigator.clipboard.writeText(t).then(()=>toast('تم نسخ الرابط ✓'),()=>toast(t))}catch(e){toast(t)}}
async function inviteResend(code){const iv=INVITES.find(x=>x.code===code);if(!iv)return;
  try{await callMember({action:'resend',code});waOpen(iv.phone,inviteMsg({code,name:iv.name,title:iv.title||(iv.is_engineer?'مهندس':'مساعد'),all:true}));toast('تم تجديد صلاحية الرابط 7 أيام ✓');loadMembers()}catch(e){toast(e.message)}}
async function inviteCancel(code){try{await callMember({action:'cancel',code});toast('تم إلغاء الدعوة ✓');loadMembers()}catch(e){toast(e.message)}}

/* ---- شاشة فتح رابط الدعوة (بدون حساب) ---- */
let JOIN={code:'',info:null,err:'',busy:false};
async function joinCall(body){const r=await fetch(CLOUD.url+'/functions/v1/asas-join',{method:'POST',headers:{'Content-Type':'application/json',apikey:CLOUD.key,Authorization:'Bearer '+CLOUD.key},body:J(body)});
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.msg||'تعذّر الاتصال، تأكد من الإنترنت');return j}
async function joinView(code){JOIN={code,info:null,err:'',busy:false};joinPaint();
  try{const s=await SB.auth.getSession();if(s&&s.data&&s.data.session)await SB.auth.signOut().catch(()=>{})}catch(e){}
  try{JOIN.info=await joinCall({action:'info',code})}catch(e){JOIN.err=e.message==='Failed to fetch'?'تعذّر الاتصال، تأكد من الإنترنت':e.message}joinPaint()}
function joinPaint(){const i=JOIN.info;$('#layer').innerHTML='';
  $('#app').innerHTML=`<div class="auth"><div class="auth-top"><div class="auth-logo">${i&&i.logo?`<img src="${esc(i.logo)}" alt="" style="width:64px;height:64px;object-fit:contain;border-radius:14px;background:#fff">`:helmet(64)}</div>
   <h1>${i?esc(i.office):'دعوة للانضمام'}</h1><p class="tag">${i?'دعوة للانضمام إلى فريق العمل':''}</p></div>
   <div class="wrap auth-card">${!i&&!JOIN.err?'<div class="empty">يرجى الانتظار…</div>':!i?`<div class="auth-err">${esc(JOIN.err)}</div>${/الاتصال|محاولات/.test(JOIN.err)?'<button class="btn y" onclick="joinView(JOIN.code)">إعادة المحاولة</button>':''}<button class="btn ghost" onclick="ifJoinExit()">فتح صفحة الدخول</button>`:`
    <div class="sijoin"><div>أهلاً <b>${esc(i.name)}</b></div><div>${i.by?esc(i.by)+' يدعوك':'تمت دعوتك'} للانضمام بصفة: <b>${esc(i.title)}</b></div></div>
    ${i.phone?`<div class="fld"><div class="bx"><label>رقم الموبايل</label><input class="num" value="${esc(i.phone)}" disabled style="text-align:right" dir="ltr"></div><span class="mut">🔒</span></div>`:`<div class="fld"><div class="bx"><label for="j-ph">رقم موبايلك</label><input id="j-ph" class="num" inputmode="tel" autocomplete="tel" placeholder="${ccPh(CCSEL['j-ph']||'964')}" style="text-align:right" value="${esc(JOIN.ph||'')}"></div>${ccPick('j-ph')}</div>`}
    <div class="fld"><div class="bx"><label for="j-pw">اختر كلمة سر</label><input id="j-pw" type="password" autocomplete="new-password" placeholder="6 أحرف أو أرقام على الأقل"></div></div>
    <div class="fld"><div class="bx"><label for="j-pw2">أعد كتابة كلمة السر</label><input id="j-pw2" type="password" autocomplete="new-password" onkeydown="if(event.key==='Enter')joinGo()"></div></div>
    ${JOIN.err?`<div class="auth-err">${esc(JOIN.err)}</div>`:''}
    <button class="btn y" ${JOIN.busy?'disabled':''} onclick="joinGo()">${JOIN.busy?'يرجى الانتظار…':'تفعيل الحساب والدخول'}</button>
    <p class="note">يمكنك بعدها الدخول بالرقم وكلمة السر نفسيهما من أي جهاز، فاحتفظ بهما.</p>${ifInst()?'<button class="btn ghost" onclick="ifJoinExit()">لديّ حساب، تسجيل الدخول</button>':''}`}</div></div>`}
async function joinGo(){if(JOIN.busy)return;const a=$('#j-pw').value,b=$('#j-pw2').value;const pe=$('#j-ph');if(pe){JOIN.ph=pe.value;if(!normPhone(pe.value,ccOf('j-ph'))){JOIN.err=phErr('j-ph');return joinPaint()}}
  if(pwWeak(a)){JOIN.err=PW_MSG;return joinPaint()}if(a!==b){JOIN.err='كلمتا السر غير متطابقتين';return joinPaint()}
  JOIN.busy=true;JOIN.err='';joinPaint();
  try{const r=await joinCall({action:'accept',code:JOIN.code,password:a,phone:pe?phoneDisp(normPhone(pe.value,ccOf('j-ph'))):''});ifJoined(JOIN.code);const ph=normPhone(r.phone);
    const{error}=await SB.auth.signInWithPassword({email:ph+'@asas.app',password:a});if(error)throw new Error('تم تفعيل الحساب ✓ سجّل الدخول برقمك وكلمة السر');await pwaKeyMake(ph+'@asas.app',a);
    try{history.replaceState(null,'',location.pathname);localStorage.setItem('asas_inst_due','1')}catch(e){}
    JOIN.busy=false;await enterCloud();pwaKeyShow();toast('أهلاً بك في فريق '+(r.office||'العمل')+' ✓')}
  catch(e){JOIN.busy=false;JOIN.err=e.message==='Failed to fetch'?'تعذّر الاتصال، تأكد من الإنترنت':e.message;joinPaint()}}

/* ---- الرئيسية بالمربعات: القاصة + ٦ مربعات للفترة المختارة ---- */
function htNums(){const[a,b]=npRange();let inn=0,out=0,ni=0,no=0;const ins=[],outs=[];
  for(const e of live(S.entries)){if(e.pid==='office'||e.kind==='cg'||e.kind==='cr')continue;const p=P(e.pid);if(!p||p.del||e.date<a||e.date>b)continue;
    if(e.kind==='in'){inn+=e.amt;ins.push(e)}else if(e.kind==='out'){out+=e.amt;outs.push(e)}}
  const R=netOf(a,b);const us=[...new Set(live(S.entries).filter(e=>e.cu).map(e=>e.cu))];let cust=0,cn=0;for(const u of us){const l=custOf(u).left;if(l){cust+=l;cn++}}
  const srt=x=>x.sort((p,q)=>q.date.localeCompare(p.date)||(q.ts||0)-(p.ts||0));
  return{a,b,inn,out,ins:srt(ins),outs:srt(outs),R,cust,cn}}
function htTiles(){return htWith(htTiles0)}
function htTiles0(){const N=htNums();const am=(v,c)=>`<b class="amt ${c||''}">${sfmt(v)}<small>${OS()}</small></b>`;
  const t=(n,fn,l,v,s)=>`<button class="htt n${n}" onclick="${fn}"><i>‹</i><span class="l">${l}</span>${v}<span class="s">${s}</span></button>`;
  return `<div class="htsec"><h2>الملخص</h2><button class="htper" onclick="htpSheet()">${npChip()} <span aria-hidden="true">▾</span></button></div>
   <div class="htg">
    ${t(1,"htShow('in')",'المستلم من الزبائن',am(N.inn,'g'),`<span class="num">${N.ins.length}</span> دفعة`)}
    ${t(2,"htShow('out')",'مصاريف الزبائن',am(N.out,'r'),'على مشاريع الزبائن')}
    ${t(3,"htShow('cust')",'عهدة الموظفين',am(N.cust),N.cn?`لدى <span class="num">${N.cn}</span> موظف · الرصيد الآن`:'الرصيد الآن')}
    ${t(4,"htShow('fee')",'أتعابي',am(N.R.f),htFeeHow(N.a,N.b))}
    ${t(5,"htShow('off')",'مصاريف المكتب',am(N.R.e,'r'),'تُخصم من الأتعاب')}
    ${t(6,"htShow('net')",'صافي الأرباح',am(N.R.n,N.R.n<0?'neg':''),'أتعابي − مصاريف المكتب')}
   </div>`}
function htFeeHow(a,b){const rs=feeRows(a,b);if(!rs.length)return 'لا توجد أتعاب في هذه الفترة';const pr=rs.filter(r=>!r.fixed);const pcs=[...new Set(pr.map(r=>r.pc))];const fx=rs.some(r=>r.fixed);
  if(pcs.length===1&&!fx)return `<span class="num">${pcs[0]}%</span> من المستلم <span class="num">${fmt(pr.reduce((x,r)=>x+r.e.amt,0))}</span>`;
  const q=[];if(pcs.length)q.push(pcs.map(x=>'<span class="num">'+x+'%</span>').join(' و ')+' من المستلم');if(fx)q.push('أتعاب مقطوعة');return q.join(' + ')}
function htShow(k){return htWith(()=>htShow0(k))}
function htShow0(k){const N=htNums();const per=npChip();let h='';
  const box=(lbl,v,c)=>`<div class="tot"><span>${lbl}</span><b class="amt ${c||''}">${sfmt(v)} <small>${OS()}</small></b></div>`;
  const lst=(rows,empty)=>`<div class="list">${rows||`<div class="empty" style="padding:18px;text-align:center;color:var(--mut)">${empty}</div>`}</div>`;
  if(k==='in')h=`<h3>المستلم من الزبائن</h3><p class="note">${per}</p>${box('المجموع',N.inn,'g')}${lst(N.ins.map(entryRow).join(''),'لا توجد مبالغ مستلمة في هذه الفترة')}`;
  else if(k==='out')h=`<h3>مصاريف الزبائن</h3><p class="note">${per} · المصاريف المسجّلة على المشاريع، وتظهر في كشف كل زبون</p>${box('المجموع',N.out,'r')}${lst(N.outs.map(entryRow).join(''),'لا توجد مصاريف في هذه الفترة')}`;
  else if(k==='off')h=`<h3>مصاريف المكتب</h3><p class="note">${per} · تُخصم من أتعابك، ولا تظهر للزبون</p>${box('المجموع',N.R.e,'r')}${lst(N.R.ex.map(entryRow).join(''),'لا توجد مصاريف مكتب في هذه الفترة')}<button class="btn" style="margin-top:12px;width:100%" onclick="closeSheet();go('net')">عرض صافي الأرباح</button>`;
  else if(k==='fee'){const FR=feeRows(N.a,N.b);h=`<h3>أتعابي</h3><p class="note">${per} · تُحسب من كل دفعة يستلمها المكتب من الزبون</p>${box('المجموع',N.R.f)}${lst(FR.map(r=>{const c=C(r.p.cid)||{};return `<button class="li" onclick="closeSheet();go('project','${r.p.id}')"><div class="dot in">٪</div><div class="mid"><div class="t">${esc(c.name||'')} · ${esc(r.p.name)}</div><div class="s"><span class="num">${r.e.date}</span> · ${r.fixed?'أتعاب مقطوعة':'<span class="num">'+r.pc+'%</span> من دفعة <span class="num">'+fmt(r.e.amt)+'</span>'}</div></div><b class="a amt">${fmt(r.f)}</b></button>`}).join(''),'لا توجد أتعاب في هذه الفترة')}<button class="btn" style="margin-top:12px;width:100%" onclick="closeSheet();go('net')">عرض صافي الأرباح</button>`}
  else if(k==='net'){const R=N.R;h=`<h3>صافي الأرباح</h3><p class="note">${per} · ما يبقى لك من أتعابك بعد مصاريف المكتب</p>
   <div class="list hteq"><button class="li" onclick="htShow('fee')"><div class="mid"><div class="t">أتعابي</div><div class="s">${htFeeHow(N.a,N.b)}</div></div><b class="a amt">${fmt(R.f)}</b><span class="li-more">‹</span></button>
   <button class="li" onclick="htShow('off')"><div class="mid"><div class="t">− مصاريف المكتب</div><div class="s"><span class="num">${R.ex.length}</span> مصروف</div></div><b class="a amt r">${fmt(R.e)}</b><span class="li-more">‹</span></button>
   <div class="li tl"><div class="mid"><div class="t">= صافي الأرباح</div></div><b class="a amt ${R.n<0?'r':''}">${sfmt(R.n)}</b></div></div>
   <button class="btn" style="margin-top:12px;width:100%" onclick="closeSheet();go('net')">عرض صافي الأرباح لأي فترة</button>`}
  else if(k==='cust'){if(MODE==='cloud'&&!MEMBERS.length&&!htShow.ld){htShow.ld=1;loadMembers().then(()=>htShow('cust'),()=>{})}
   const us=[...new Set(live(S.entries).filter(e=>e.cu).map(e=>e.cu))].map(u=>({u,c:custOf(u)})).filter(x=>x.c.L.length).sort((x,y)=>y.c.left-x.c.left);
   h=`<h3>عهدة الموظفين</h3><p class="note">المبالغ الموجودة الآن لدى الموظفين من أموال القاصة</p>${box('المجموع الآن',N.cust)}${lst(us.map(x=>`<button class="li" onclick="closeSheet();go('staff','${x.u}')"><div class="dot cg">${esc((tmName(x.u)||'?').trim()[0])}</div><div class="mid"><div class="t">${esc(tmName(x.u))}</div><div class="s">استلم <span class="num">${fmt(x.c.g+x.c.col)}</span> · صرف <span class="num">${fmt(x.c.sp)}</span>${x.c.r?' · أرجع <span class="num">'+fmt(x.c.r)+'</span>':''}</div></div><b class="a amt">${sfmt(x.c.left)}</b><span class="li-more">‹</span></button>`).join(''),'لا توجد عهدة لدى أي موظف')}
   <button class="btn" style="margin-top:12px;width:100%" onclick="closeSheet();go('team')">الموظفون</button>`}
  sheet(`<div class="htsh">${h}</div>`)}
const _homeHT=VIEWS.home;VIEWS.home=a=>{let h=_homeHT(a);if(AS||!CAN.admin)return h;
  h=h.replace('<header class="top">','<header class="top hth">').replace('<div class="wrap pull">','<div class="wrap htw">').replace('<section class="card cash">','<section class="card cash htc">').replace(/<div class="duo"><div class="mini"><span>صرف هذا الشهر[\s\S]*?<\/div><\/div><\/section>/,'</section>');
  h=h.replace(/<button class="card nfmini" onclick="NP\.k='m'[\s\S]*?<\/button>\s*(?=<div class="sec"><h2>مشاريع زبائنك)/,'');
  const A='<span>صرفت مبلغ</span><i>↑</i></button></div>';h=h.includes(A)?h.replace(A,A+'\n   '+htTiles()):h.replace('<div class="sec"><h2>مشاريع زبائنك</h2>',htTiles()+'\n   <div class="sec"><h2>مشاريع زبائنك</h2>');
  return h};
adminBtn=function(){};

/* فترة الرئيسية: الافتراضي «الكل»، مستقلة عن فترة شاشة صافي الأرباح */
const HP={k:'a',m:today().slice(0,7),y:+today().slice(0,4),from:today().slice(0,8)+'01',to:today()};
function htWith(fn){const sv=Object.assign({},NP);Object.assign(NP,HP);try{return fn()}finally{Object.assign(NP,sv)}}
const dmy=d=>{const p=String(d||'').split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:d};
const _npRangeHT=npRange;npRange=function(){if(NP.k==='a')return['0000-01-01','9999-12-31'];return _npRangeHT()};
npChip=function(){if(NP.k==='a')return 'الكل';if(NP.k==='m')return NP.m===today().slice(0,7)?'هذا الشهر':monthName(NP.m);if(NP.k==='y')return 'سنة '+NP.y;const r=npRange();return dmy(r[0])+' – '+dmy(r[1])};
const _npLabelHT=npLabel;npLabel=function(){if(NP.k==='a')return 'الكل';if(NP.k==='r'){const r=npRange();return 'من '+dmy(r[0])+' إلى '+dmy(r[1])}return _npLabelHT()};
function htpBody(){const cy=new Date().getFullYear();const ys=[...new Set(live(S.entries).map(e=>+String(e.date).slice(0,4)).filter(Boolean).concat([cy]))].sort((x,y)=>y-x);
  const on=k=>k==='tm'?(HP.k==='m'&&HP.m===today().slice(0,7)):(HP.k===k&&!(k==='m'&&HP.m===today().slice(0,7)));
  return `<h3>اختر الفترة</h3><p class="note">«الكل» يعرض المجموع منذ بداية العمل</p>
  <div class="nfseg htseg">${[['a','الكل'],['tm','هذا الشهر'],['m','شهر'],['y','سنة'],['r','فترة']].map(([k,n])=>`<button class="${on(k)?'on':''}" onclick="htpK('${k}')">${n}</button>`).join('')}</div>
  <div style="margin-top:12px">
  ${HP.k==='m'?`<div class="dpw"><label>الشهر</label>${dpk('hp-m',HP.m,'m')}</div>`:''}
  ${HP.k==='y'?`<div class="dpw"><label for="hp-y">السنة</label><select id="hp-y" class="num">${ys.map(y=>`<option value="${y}" ${y===HP.y?'selected':''}>${y}</option>`).join('')}</select></div>`:''}
  ${HP.k==='r'?`<div class="dpw"><label>من</label>${dpk('hp-from',HP.from)}</div><div class="dpw"><label>إلى</label>${dpk('hp-to',HP.to)}</div>`:''}
  </div>${['m','y','r'].includes(HP.k)&&!on('tm')?`<button class="btn" style="margin-top:14px;width:100%" onclick="htpApply()">عرض</button>`:''}`}
function htpSheet(){sheet(htpBody())}
function htpGrab(){const g=id=>{const el=$('#'+id);return el?el.value:null};if(HP.k==='m'&&g('hp-m'))HP.m=g('hp-m');if(HP.k==='y'&&g('hp-y'))HP.y=+g('hp-y');if(HP.k==='r'){if(g('hp-from'))HP.from=g('hp-from');if(g('hp-to'))HP.to=g('hp-to')}}
function htpK(k){htpGrab();if(k==='a'||k==='tm'){HP.k=k==='a'?'a':'m';if(k==='tm')HP.m=today().slice(0,7);closeSheet();render();return}HP.k=k;if(k==='m'&&HP.m===today().slice(0,7))HP.m=prevYm(HP.m);sheet(htpBody())}
function htpApply(){htpGrab();if(HP.k==='r'&&HP.from>HP.to){const t=HP.from;HP.from=HP.to;HP.to=t}closeSheet();render()}

