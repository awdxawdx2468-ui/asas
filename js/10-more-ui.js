'use strict';
/* ============ 1.9.10: المزيد بأقسام + «الموظفون» مكان واحد + الموظفون في الرئيسية ============ */
/* «فريق العمل» و«الموظفون والعهدة» صارا شاشة واحدة «الموظفون» (view team).
   الرئيسية: «مشاريع زبائنك» أول 3 (الأحدث حركة) ثم «الموظفون» أول 3، ولكلٍّ «عرض الكل». */
let MS_BACK='more';
{const _goMS=go;go=function(v,a){if(v==='members')v='team';
  if(v==='team'&&V&&V.v!=='staff'&&V.v!=='team')MS_BACK=V.v==='home'?'home':'more';return _goMS(v,a)}}
VIEWS.members=()=>VIEWS.team();
{const _lmMS=loadMembers;loadMembers=async function(){const r=await _lmMS.apply(this,arguments);TM_LOADED=true;if(V&&['team','staff','home'].includes(V.v)&&!$('#layer').innerHTML)render();return r}}

const msLast=pid=>{let d='';for(const e of live((FULL||S).entries)){if(e.pid!==pid)continue;const k=(e.date||'')+'|'+String(e.ts||0).padStart(14,'0');if(k>d)d=k}return d};
const msStaffLast=u=>{const L=custOf(u).L;const e=L[L.length-1];return e?(e.date||'')+'|'+String(e.ts||0).padStart(14,'0'):''};
const msMem=u=>(typeof MEMBERS!=='undefined'?MEMBERS:[]).find(m=>m.user_id===u);
const msTitle=t=>{const m=MODE==='cloud'&&msMem(t.uid);return m?siTitleOf(m):(t.job||'')};
function msStaffRow(t){const c=custOf(t.uid);const off=t.active===false;
  return `<button class="li msst ${off?'off':''}" onclick="go('staff','${t.uid}')"><div class="ic">👷</div><div class="mid"><div class="t">${esc(t.name)}${msTitle(t)?' <span class="chip">'+esc(msTitle(t))+'</span>':''}</div>
   <div class="s">${t.projects?'<span class="num">'+t.projects.length+'</span> '+(t.projects.length===1?'مشروع':'مشاريع'):'كل المشاريع'}${off?' · موقوف':''}</div></div>
   <div class="nfleft"><b class="num ${c.left<0?'nfr':''}">${sfmt(c.left)}</b><span>${c.left<0?'له بذمة المكتب':'المتبقي لديه'}</span></div></button>`}
const msAdd=()=>MODE==='cloud'?'memberSheet()':'tmAddSheet()';

/* ---- الرئيسية ---- */
{const _hMS=VIEWS.home;VIEWS.home=a=>{let h=_hMS(a);if(AS)return h;
  const all=activeProjects();
  if(all.length>3){const cards=all.map(prjCard).join('');const i=h.indexOf(cards);
    if(i>=0){const top=all.map(p=>[p,msLast(p.id)]).sort((x,y)=>y[1].localeCompare(x[1])).slice(0,3).map(x=>x[0]);h=h.slice(0,i)+top.map(prjCard).join('')+h.slice(i+cards.length)}}
  h=h.replace(`<div class="sec"><h2>مشاريع زبائنك</h2><button class="link" onclick="go('clients')">عرض الكل</button>`,`<div class="sec"><h2>مشاريع زبائنك</h2><button class="link" onclick="go('clients')">عرض الكل${all.length>3?' (<span class="num">'+all.length+'</span>)':''}</button>`);
  if(!CAN.admin||(typeof pvSolo==='function'&&pvSolo()))return h;
  if(MODE==='cloud'&&!TM_LOADED){TM_LOADED=true;loadMembers()}
  const T=TEAM().filter(t=>t.active!==false||custOf(t.uid).left);
  const top=T.map(t=>[t,msStaffLast(t.uid)]).sort((x,y)=>y[1].localeCompare(x[1])||x[0].name.localeCompare(y[0].name)).slice(0,3).map(x=>x[0]);
  const sec=`<div class="stf-sec"><div class="sec"><h2>الموظفون</h2>${T.length?`<button class="link" onclick="go('team')">عرض الكل${T.length>3?' (<span class="num">'+T.length+'</span>)':''}</button>`:''}</div>
   ${T.length?`<div class="list">${top.map(msStaffRow).join('')}</div>`:`<div class="card empty">${MODE==='cloud'&&!MEMBERS.length?'يرجى الانتظار…':'لا يوجد موظفون بعد.<br><br><button class="btn sm y" onclick="'+msAdd()+'">+ أضف موظفاً</button>'}</div>`}</div>`;
  /* يوضع تحت مشاريع الزبائن (وبعد رابط المشاريع المنتهية) */
  const top3=all.length>3?null:all;const shown=(top3||all.map(p=>[p,msLast(p.id)]).sort((x,y)=>y[1].localeCompare(x[1])).slice(0,3).map(x=>x[0])).map(prjCard).join('');
  let j=shown?h.indexOf(shown):-1;
  if(j>=0){j+=shown.length;const pl=pdLink();if(pl&&h.startsWith(pl,j))j+=pl.length;return h.slice(0,j)+sec+h.slice(j)}
  const e=h.indexOf('<div class="card empty">لا توجد مشاريع بعد.');
  if(e>=0){const k=h.indexOf('</div>',h.indexOf('</button>',e))+6;return h.slice(0,k)+sec+h.slice(k)}
  const pl=pdLink();if(pl){const k=h.indexOf(pl);if(k>=0)return h.slice(0,k+pl.length)+sec+h.slice(k+pl.length)}
  return h}}

/* ---- شاشة «الموظفون» الموحّدة ---- */
VIEWS.team=()=>{if(AS||!CAN.admin)return VIEWS.home();const T=TEAM();const cl=MODE==='cloud';
  const sorted=T.slice().sort((x,y)=>(x.active===false)-(y.active===false)||msStaffLast(y.uid).localeCompare(msStaffLast(x.uid))||x.name.localeCompare(y.name));
  return `<header class="top short"><div class="hdr"><div><h1>الموظفون</h1><p ${cl?'id="seatinfo"':''}>${cl?esc(seatInfo()):'<span class="num">'+T.length+'</span> موظف'}</p></div><button class="back" aria-label="رجوع" onclick="go('${MS_BACK}')">→</button></div></header>
  <div class="wrap" style="margin-top:14px">
   <div class="hint">اضغط على الموظف لتشاهد <b>المبلغ الذي استلمه</b>، و<b>أين صرفه</b>، والمتبقي لديه، ومشاريعه وصلاحياته.</div>
   <button class="btn y" onclick="${msAdd()}">+ ${cl?'دعوة موظف جديد':'موظف جديد'}</button>
   ${cl?`<div id="invlist">${inviteRows()}</div>`:''}
   <div class="sec"><h2>موظفو المكتب</h2>${T.length?'<span class="num">'+T.length+'</span>':''}</div>
   <div class="list">${sorted.map(msStaffRow).join('')||`<div class="empty">${cl&&!TM_LOADED?'يرجى الانتظار…':'لا يوجد موظفون بعد'}</div>`}</div>
   ${cl?'<p class="note" style="text-align:center">يدخل كل موظف عبر رابط الدعوة الذي يصله بالواتساب، ويمكنك تغيير مسمّاه وصلاحياته من صفحته في أي وقت.</p>':''}
  </div>`};

/* ---- صفحة الموظف: الحساب والصلاحيات (كانت في «فريق العمل») ---- */
{const _sMS=VIEWS.staff;VIEWS.staff=u=>{let h=_sMS(u);if(AS||!CAN.admin||MODE!=='cloud')return h;const m=msMem(u);if(!m)return h;
  const box=`<section class="card msacc"><div class="nfh">الحساب والصلاحيات</div>
    <div class="msrow"><span>المسمى</span><b><span class="chip">${esc(siTitleOf(m))}</span></b></div>
    <div class="msrow"><span>رقم الدخول</span><b class="num">${esc(m.phone||'—')}</b></div>
    <div class="msrow"><span>الحالة</span><b>${m.active?'<span class="msok">فعّال</span>':'<span class="msoff">موقوف</span>'}</b></div>
    <p class="note" style="margin:8px 0 10px">${esc(siSummary(m))}</p>
    <button class="btn ghost" onclick="memberSheet('${u}')">✏️ تعديل المسمى والصلاحيات</button></section>`;
  return h.replace('<div class="sec"><h2>أين صرف</h2>',box+'<div class="sec"><h2>أين صرف</h2>')}}

/* ---- المزيد: أقسام مرتبة، بلا سطر صاحب الحساب ---- */
const MS_GROUPS=[
 ['الإدارة',['لوحة إدارة أسس']], /* حساب الإدارة فقط: أول بند في «المزيد» */
 ['العمل',['المشاريع المنتهية','الموظفون','صافي الأرباح']],
 ['الشركة والاشتراك',['هوية الشركة','الاشتراك','اطلب ميزة جديدة']],
 ['البيانات والحماية',['النسخ الاحتياطي','سلة المحذوفات','القفل بالبصمة / Face ID','التحقق بخطوتين']],
 ['التطبيق',['كيف أثبّت التطبيق']]];
{const _mMS=VIEWS.more;VIEWS.more=a=>{let h=_mMS(a);if(DEMO_AS)return h;
  try{const T=document.createElement('template');T.innerHTML=h;const w=T.content.querySelector('.wrap.menu');if(!w)return h;
    const lists=[...w.children].filter(x=>x.classList.contains('list'));if(!lists.length)return h;
    const rows=[];for(const l of lists)for(const r of [...l.children]){if(!r.classList.contains('li'))continue;
      const t=(r.querySelector('.t')||{}).textContent||'';
      if(r.tagName!=='BUTTON'&&/صاحب الحساب|مهندس|مساعد|مشاهدة فقط/.test(r.textContent))continue; /* سطر الاسم: بلا وظيفة */
      if(t.trim()==='المهندسون المساعدون')continue;
      rows.push({t:t.trim(),el:r})}
    /* «فريق العمل» يُدمج في «الموظفون» */
    for(const r of rows)if(r.t==='الموظفون والعهدة'||r.t==='فريق العمل'){r.t='الموظفون';r.el.setAttribute('onclick',"go('team')");r.el.querySelector('.t').textContent='الموظفون';r.el.querySelector('.ic').textContent='👷';r.el.querySelector('.s').textContent='ما استلمه كل موظف وأين صرفه، ومشاريعه وصلاحياته'}
    const seen=new Set();const uniq=rows.filter(r=>{if(r.t==='الموظفون'){if(seen.has(r.t))return false;seen.add(r.t)}return true});
    const top=uniq.filter(r=>r.el.classList.contains('hl')&&/أنشئ حساباً/.test(r.t));
    const used=new Set(top);let out='';
    for(const [g,names] of MS_GROUPS){const L=names.map(n=>uniq.find(r=>r.t===n&&!used.has(r))).filter(Boolean);
      if(g==='التطبيق')for(const r of uniq)if(!used.has(r)&&!L.includes(r)&&!MS_GROUPS.some(x=>x[1].includes(r.t)))L.push(r);
      L.forEach(r=>used.add(r));if(L.length)out+=`<div class="msg-h">${g}</div><div class="list">${L.map(r=>r.el.outerHTML).join('')}</div>`}
    const first=lists[0];const box=document.createElement('div');box.innerHTML=(top.length?`<div class="list">${top.map(r=>r.el.outerHTML).join('')}</div>`:'')+out;
    w.insertBefore(box,first);for(const l of lists)l.remove();box.replaceWith(...box.childNodes);
    return T.innerHTML}catch(e){console.error(e);return h}}}

/* ===== 1.9.11: زر تاريخ واحد بلون نيلي، يفتح اختيار اليوم/الشهر/السنة ===== */
const DPK_NOFUT=['q-date','f-date','cs-date'],DPK_FUT={'adm-exp':3},DPK_ON={'q-date':v=>{if(Q)Q.date=v}};
function dpkLab(v){const p=v.split('-');return p.length===2?p[1]+'/'+p[0]:p[2]+'/'+p[1]+'/'+p[0]}
function dpk(id,v,mode){const m1=mode==='m';if(!v||!(m1?/^\d{4}-\d{2}$/:/^\d{4}-\d{2}-\d{2}$/).test(v))v=m1?today().slice(0,7):today();
  return `<div class="dpk${m1?' m':''}" data-mode="${m1?'m':'d'}"><button type="button" class="dpb num" id="${id}-b" onclick="dpkOpen('${id}')">${dpkLab(v)}</button><input type="hidden" id="${id}" value="${v}"></div>`}
function dpkPut(id,v){const i=$('#'+id);if(!i)return;i.value=v;const b=$('#'+id+'-b');if(b)b.textContent=dpkLab(v);if(DPK_ON[id])DPK_ON[id](v)}
function dpkSet(){}
function admYears(){}
function dpkOpen(id){const i=$('#'+id);if(!i)return;const m1=i.closest('.dpk').dataset.mode==='m';const p=i.value.split('-').map(Number);const cy=new Date().getFullYear();
  const y0=Math.min(p[0],cy-5),y1=Math.max(p[0],cy+(DPK_FUT[id]||(DPK_NOFUT.includes(id)?0:1)));
  const sel=(k,a,b,cur,lab)=>`<div class="qds"><label for="dpo-${k}">${lab}</label><select id="dpo-${k}" class="num">${Array.from({length:b-a+1},(_,n)=>a+n).map(n=>`<option value="${n}" ${n===cur?'selected':''}>${n}</option>`).join('')}</select></div>`;
  const o=document.createElement('div');o.className='dpo';o.id='dpo';o.onclick=e=>{if(e.target===o)o.remove()};
  o.innerHTML=`<div role="dialog"><h3>${m1?'اختر الشهر':'اختر التاريخ'}</h3><div class="qdrow${m1?' m':''}">${m1?'':sel('d',1,31,p[2],'اليوم')}${sel('m',1,12,p[1],'الشهر')}${sel('y',y0,y1,p[0],'السنة')}</div>
   <button class="btn y" onclick="dpkOk('${id}',${m1?1:0})">✓ اعتماد</button><button class="btn ghost" onclick="$('#dpo').remove()">إلغاء</button></div>`;
  const old=$('#dpo');if(old)old.remove();document.body.appendChild(o)}
function dpkOk(id,m1){const y=+$('#dpo-y').value,m=+$('#dpo-m').value;let v=y+'-'+String(m).padStart(2,'0');
  if(!m1){const d=+$('#dpo-d').value,dim=new Date(y,m,0).getDate();if(d>dim)return toast('هذا الشهر فيه '+dim+' يوماً فقط');v+='-'+String(d).padStart(2,'0');
    if(DPK_NOFUT.includes(id)&&v>today())return toast('لا يمكن اختيار تاريخ بعد اليوم')}
  $('#dpo').remove();dpkPut(id,v)}

/* ===== 1.9.11: الصنف + الملاحظة في مربع واحد، بدون «البيان» و«المستند» ===== */
FIELDN.det='الملاحظة';FIELDN.cat='الصنف';FIELDN.catx='الصنف الخاص';QT.det='الصنف والملاحظة';
function catLab(e){return (e&&(e.catx||CATN[e.cat]))||''}
function cnCustoms(){let L=[];try{L=JSON.parse(localStorage.getItem('asas_cats')||'[]')}catch(e){}
  for(const e of live(S.entries))if(e.catx)L.push(e.catx);return [...new Set(L.filter(Boolean))]}
function cnT(){return V.v==='quick'&&Q?Q:F}
function cnChips(T){const on=(k,x)=>x?T.catx===x:(!T.catx&&T.cat===k);
  return CATS.map(c=>`<button type="button" data-k="${c.k}" class="${on(c.k)?'on':''}" onclick="cnSet('${c.k}','')">${c.n}</button>`).join('')
   +cnCustoms().map(x=>`<button type="button" data-x="${esc(x)}" class="${on('oth',x)?'on':''}" onclick="cnSet('oth',this.dataset.x)">${esc(x)}</button>`).join('')
   +`<button type="button" class="cn-add" onclick="cnAdd()">+ صنف جديد</button>`}
function cnSet(k,x){const T=cnT();T.cat=k;T.catx=x||'';T.catSet=true;paintCat()}
paintCat=function(){const T=cnT();document.querySelectorAll('#f-cats button').forEach(b=>{if(b.classList.contains('cn-add'))return;b.classList.toggle('on',b.dataset.x?T.catx===b.dataset.x:(!T.catx&&b.dataset.k===T.cat))});
  const mr=$('#f-matrow');if(mr)mr.hidden=T.cat!=='mat'||!!T.catx};
setCat=function(k){cnSet(k,'')};
function cnAdd(){if(V.v==='quick'&&Q)qRead();else readF();
  sheet(`<h3>صنف جديد</h3><div class="fld"><div class="bx"><label for="cn-new">اسم الصنف</label><input id="cn-new" placeholder="مثلاً: أعمال صحية" autocomplete="off"></div></div>
   <button class="btn y" onclick="cnAddOk()">✓ إضافة</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`);setTimeout(()=>{const i=$('#cn-new');i&&i.focus()},60)}
function cnAddOk(){const n=($('#cn-new').value||'').trim().replace(/\s+/g,' ');if(!n)return toast('اكتب اسم الصنف');
  const std=CATS.find(c=>c.n===n);let L=[];try{L=JSON.parse(localStorage.getItem('asas_cats')||'[]')}catch(e){}
  if(!std&&!L.includes(n)){L.push(n);try{localStorage.setItem('asas_cats',JSON.stringify(L))}catch(e){}}
  closeSheet();const T=cnT();T.cat=std?std.k:'oth';T.catx=std?'':n;T.catSet=true;render()}
function cnDets(){const seen=new Set(),out=[];for(const e of live(S.entries).filter(e=>e.kind==='out'&&e.pid!=='office').sort((a,b)=>(b.ts||0)-(a.ts||0))){const d=(e.det||'').trim();
  if(d&&d!==catLab(e)&&!seen.has(d)){seen.add(d);out.push(e)}if(out.length>=8)break}return out}
function entCatBox(isIn){
  if(isIn||F.pid==='office')return `<div class="fld"><div class="ic">📝</div><div class="bx"><label for="f-det">${F.pid==='office'?'التفاصيل':'البيان'}</label><input id="f-det" value="${esc(F.det)}" placeholder="${isIn?'دفعة أولى':'مثلاً: أجور العامل أحمد، إيجار المكتب'}"></div></div>`;
  return `<div class="fld cnbox"><div class="ic">🏷️</div><div class="bx"><label>الصنف</label><div class="cats cn-cats" id="f-cats">${cnChips(F)}</div>
   <label for="f-det" class="cn-l">الملاحظة</label><input id="f-det" value="${esc(F.det===catLab(F)?'':F.det)}" placeholder="مثلاً: 3 عمال لصب السقف (اختياري)" autocomplete="off"></div></div>`}
const _readF=readF;
readF=function(){const g=id=>{const el=$('#'+id);return el?el.value:''};
  F.amt=parseAmt(g('f-amt'));F.pid=g('f-pid')||F.pid;F.det=g('f-det').trim();F.party=g('f-party').trim();F.date=g('f-date').trim()||F.date;
  if($('#f-dt')){F.docType=g('f-dt');F.docNo=g('f-dn').trim()}else if(!F.id){F.docType=F.att?'فاتورة':'دون مستند';F.docNo=''}
  F.src=g('f-src')||F.src;if($('#f-note'))F.note=g('f-note').trim();if($('#f-rcv'))F.rcv=g('f-rcv').trim();
  if($('#f-mat')){F.mat=g('f-mat').trim();F.qty=g('f-qty').trim();F.unit=g('f-unit').trim()}
  if(F.kind!=='out'||F.pid==='office')F.catx='';
  if(F.kind==='out'&&F.pid!=='office'&&!F.det){if(!F.cat)F.cat='oth';F.det=catLab(F)}};
qSteps=function(){return Q.kind==='out'?['amt','pid','det','att']:['amt','pid','src']};
function qPickDet(i){const e=cnDets()[i];if(!e)return;Q.det=e.det;Q.cat=e.cat;Q.catx=e.catx||'';Q.catSet=true;render()}
function qDetBody(){if(Q.pid==='office')return `<input id="q-det" class="qin" placeholder="مثلاً: أجور العامل أحمد" value="${esc(Q.det)}" autocomplete="off">`;
  return `<div class="qdet-box"><div class="qcats" id="f-cats">${cnChips(Q)}</div>
   <div class="qsub">الملاحظة (اختياري)</div><input id="q-det" class="qin" placeholder="مثلاً: 3 عمال لصب السقف" value="${esc(Q.det&&Q.det!==catLab(Q)?Q.det:'')}" autocomplete="off"></div>`}
const _qBase=qBase;
qBase=function(){const b=_qBase();if(Q.kind==='out'&&Q.pid!=='office'){b.cat=Q.cat||autoCat(Q.det);b.catx=Q.catx||'';b.catSet=!!Q.cat;if(!Q.det)b.det=catLab(b)}b.note=b.note||'';return b};
const _qNext=qNext;
qNext=function(){const k=qSteps()[Q.step];if(k==='det'&&Q.kind==='out'&&Q.pid!=='office'){qRead();if(!Q.cat&&!Q.det)return toast('اختر الصنف')}return _qNext()};

/* ===== 1.9.12: زر «+ إضافة مبلغ» يسأل: استلمت أم صرفت ===== */
function fabPick(){if(typeof CAN!=='undefined'&&CAN.inn===false)return qStart('out');
  sheet(`<h3 style="text-align:center">إضافة مبلغ</h3><div class="acts fp-acts"><button class="act in" onclick="closeSheet();qStart('in')"><span>استلمت مبلغ</span><i>↓</i></button>
   <button class="act out" onclick="closeSheet();qStart('out')"><span>صرفت مبلغ</span><i>↑</i></button></div>
   <button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}

/* ===== 1.9.14: العدد مع المعدود بالفصحى + التواريخ يوم/شهر/سنة بكل النظام ===== */
/* «8 حركة» ← «8 حركات»، «2 موظف» ← «موظفان»، «15 مشروع» ← «15 مشروعاً». «2026-11-19» ← «19/11/2026». يعمل على النص المعروض فقط. */
const LT_W={'حركة':['حركتان','حركات','حركة'],'مشروع':['مشروعان','مشاريع','مشروعاً'],'موظف':['موظفان','موظفين','موظفاً'],'زبون':['زبونان','زبائن','زبوناً'],
 'دفعة':['دفعتان','دفعات','دفعة'],'عنصر':['عنصران','عناصر','عنصراً'],'طلب':['طلبان','طلبات','طلباً'],'يوم':['يومان','أيام','يوماً'],'صورة':['صورتان','صور','صورة'],'مهندس':['مهندسان','مهندسين','مهندساً'],'مساعد':['مساعدان','مساعدين','مساعداً']};
function ltForm(n,w){const f=LT_W[w];if(!f)return null;const m=n%100;if(n===1||(n>100&&(m===1||m===2))||(n>=100&&m===0))return [String(n),w];if(n===2)return ['',f[0]];
  if(m>=3&&m<=10)return [String(n),f[1]];if(m===0)return [String(n),f[1]];return [String(n),f[2]]}
const LT_RE=new RegExp('(^|[^\\d\\u0600-\\u06FF])(\\d+) ('+Object.keys(LT_W).join('|')+')(?![\\u0600-\\u06FF\\u064B-\\u0652])','g');
const LT_LEAD=new RegExp('^(\\s)('+Object.keys(LT_W).join('|')+')(?![\\u0600-\\u06FF\\u064B-\\u0652])');
const LT_DATE=/(^|[^\w\-\/])(\d{4})-(\d{2})-(\d{2})(?![\w\-])/g;
function ltNum(s){return +String(s).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[^\d]/g,'')}
function ltText(t){if(!t.nodeValue||!/\d/.test(t.nodeValue+(t.previousSibling&&t.previousSibling.textContent||'')))return;
  const p=t.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|SELECT|TITLE)$/.test(p.nodeName)||p.isContentEditable)return;
  let v=t.nodeValue;const o=v;
  v=v.replace(LT_DATE,(a,b,y,m,d)=>b+d+'/'+m+'/'+y);
  v=v.replace(LT_RE,(a,b,n,w)=>{const f=ltForm(+n,w);return f?b+(f[0]?f[0]+' ':'')+f[1]:a});
  const ps=t.previousSibling;const mm=v.match(LT_LEAD);
  if(mm&&ps&&ps.nodeType===1&&/^\s*[\d٠-٩][\d٠-٩,،]*\s*$/.test(ps.textContent)){const f=ltForm(ltNum(ps.textContent),mm[2]);
    if(f){v=v.replace(LT_LEAD,(f[0]?'$1':'')+f[1]);if(!f[0])ps.textContent=''}}
  if(v!==o)t.nodeValue=v}
function ltWalk(root){if(!root)return;if(root.nodeType===3)return ltText(root);if(root.nodeType!==1)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;const L=[];while((n=w.nextNode()))L.push(n);L.forEach(ltText)}
try{const ltObs=new MutationObserver(ms=>{ltObs.disconnect();for(const m of ms){if(m.type==='characterData')ltText(m.target);else m.addedNodes.forEach(ltWalk)}ltObs.observe(document.body,{childList:true,subtree:true,characterData:true})});
  ltObs.observe(document.body,{childList:true,subtree:true,characterData:true});ltWalk(document.body)}catch(e){}

/* ===== 1.9.15 اختيار المشروع بمربعات (20 حسب آخر حركة + عرض الكل + بحث في الأعلى) ===== */
const PG_TOP=20,PG_SEARCH=8;
function pgOrder(ps){const last={};for(const e of live(S.entries))last[e.pid]=Math.max(last[e.pid]||0,e.ts||0);return ps.slice().sort((a,b)=>(last[b.id]||0)-(last[a.id]||0))}
function pgTile(p,cur,fn,x){const c=C(p.cid)||{};return `<button class="pgt ${p.id===cur?'on':''} ${x?'pgx':''}" ${x?'hidden':''} data-q="${esc((cName(c)+' '+p.name).toLowerCase())}" onclick="${fn}('${p.id}')"><b>${esc(cName(c))}</b><span>${esc(p.name)}</span></button>`}
function pgGrid(o){const ps=pgOrder(o.ps),n=ps.length,many=n>PG_TOP&&!o.all;let top=ps;
  if(many){top=ps.slice(0,PG_TOP);if(o.cur&&o.cur!=='office'&&!top.some(p=>p.id===o.cur)){const x=ps.find(p=>p.id===o.cur);if(x)top[PG_TOP-1]=x}}
  const rest=many?ps.filter(p=>!top.includes(p)):[];
  const off=o.office?`<button class="pgt off ${o.cur==='office'?'on':''}" data-q="المكتب" onclick="${o.fn}('office')"><b>🏢 المكتب</b><span>يُخصم من الأتعاب، ولا يظهر للزبون</span></button>`:'';
  return `<div class="pgw">${n>PG_SEARCH?`<input class="pgs" type="search" enterkeyhint="search" placeholder="🔍 ابحث باسم الزبون أو المشروع" oninput="pgFilter(this)">`:''}
   <div class="pgrid">${off}${top.map(p=>pgTile(p,o.cur,o.fn)).join('')}${rest.map(p=>pgTile(p,o.cur,o.fn,1)).join('')}</div>${n?'':(CAN.del?`<div class="empty"><p style="margin:0 0 12px">لا توجد مشاريع بعد.</p><button class="btn" onclick="pgAddProj('${o.fn}')">＋ إضافة مشروع</button></div>`:'<div class="empty">لا توجد مشاريع مسندة لك. اطلب من المهندس إضافة مشروع.</div>')}
   <div class="pgnone" hidden>لا توجد نتيجة</div>
   ${many?`<button class="pgall" onclick="${o.allFn}()">عرض كل المشاريع (<span class="num">${n}</span>)</button>`:''}</div>`}
/* 1.9.53: زر «إضافة مشروع» عند عدم وجود مشاريع؛ بعد الحفظ نرجع لنفس الخطوة والمشروع الجديد مختار */
function pgAddProj(fn){if(fn==='pgSet')readF();else if(typeof qRead==='function'&&Q)qRead();PG_RET=fn;projectSheet(null)}
function pgReturn(fn,id){if(fn==='qPick'){Q.pid=id;render()}else{F.pid=id;render()}}
/* البحث يشمل كل المشاريع حتى غير الظاهرة */
function pgFilter(inp){const t=inp.value.trim().toLowerCase(),w=inp.parentNode;let k=0;
  w.querySelectorAll('.pgt').forEach(b=>{const ok=t?b.dataset.q.includes(t):!b.classList.contains('pgx');b.hidden=!ok;if(ok)k++});
  const z=w.querySelector('.pgnone');if(z)z.hidden=!!k||!t;const a=w.querySelector('.pgall');if(a)a.hidden=!!t}
/* الإدخال السريع */
function qPick(id){Q.pid=id;qNext()}
function qAll(){Q.all=true;render()}
/* النموذج الكامل */
function pgLabel(id){if(id==='office')return '🏢 المكتب';const p=P(id);if(!p)return 'اختر';return esc(cName(C(p.cid)||{}))+' · '+esc(p.name)}
function pgFormOpts(){const isIn=F.kind==='in';return{ps:live(S.projects).filter(p=>!p.done||p.id===F.pid),cur:F.pid,office:!isIn&&(!pvSolo()||F.pid==='office'),fn:'pgSet',allFn:'pgOpenAll'}}
function pgOpen(all){if(!all)readF();const isIn=F.kind==='in';
  sheet(`<h3>${isIn?'الزبون / المشروع':'يُحسب هذا المصروف على:'}</h3>${pgGrid(Object.assign(pgFormOpts(),{all:!!all}))}<button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
function pgOpenAll(){pgOpen(true)}
function pgSet(id){F.pid=id;closeSheet();render()}
/* شريط «على:» يُظهر المشروع المختار في كل الخطوات بعد الاختيار */
function pgName(id){if(id==='office')return '🏢 المكتب';const p=P(id);if(!p)return '';return esc(cName(C(p.cid)||{}))+' · '+esc(p.name)}
function qOnBar(k){if(!Q||!Q.pid||k==='pid')return '';const st=qSteps(),ip=st.indexOf('pid');if(Q.step<ip&&!Q.fixP)return '';
  const p=P(Q.pid),off=Q.pid==='office';
  return `<div class="qon"><div class="qon-t"><small>${Q.kind==='in'?'المبلغ من':'يُحسب على'}</small><b>${off?'🏢 المكتب':esc(cName(C(p&&p.cid)||{}))}</b>${off?'<span>يُخصم من الأتعاب، ولا يظهر للزبون</span>':p?`<span>${esc(p.name)}</span>`:''}</div><button onclick="qToPid()">تغيير</button></div>`}
function qToPid(){qRead();Q.fixP=false;Q.step=qSteps().indexOf('pid');render()}
/* الصنف والملاحظة: ① اختر الصنف (مربعات بأيقونات) ② اكتب ملاحظة */
const CN_IC={mat:'🧱',lab:'👷',eq:'🚜',tr:'🚚',oth:'📦'};
QT.det='';
function cnChips(T){const on=(k,x)=>x?T.catx===x:(!T.catx&&T.cat===k);
  return CATS.map(c=>`<button type="button" data-k="${c.k}" class="${on(c.k)?'on':''}" onclick="cnSet('${c.k}','')"><i>${CN_IC[c.k]||'🏷️'}</i><b>${c.n}</b></button>`).join('')
   +cnCustoms().map(x=>`<button type="button" data-x="${esc(x)}" class="${on('oth',x)?'on':''}" onclick="cnSet('oth',this.dataset.x)"><i>🏷️</i><b>${esc(x)}</b></button>`).join('')
   +`<button type="button" class="cn-add" onclick="cnAdd()"><i>➕</i><b>صنف جديد</b></button>`}
function qDetBody(){if(Q.pid==='office')return `<input id="q-det" class="qin" placeholder="مثلاً: أجور العامل أحمد" value="${esc(Q.det)}" autocomplete="off">`;
  return `<div class="qdet-box"><div class="cnh"><span class="num">1</span>اختر الصنف</div><div class="qcats cngrid" id="f-cats">${cnChips(Q)}</div>
   <div class="cnh"><span class="num">2</span>اكتب ملاحظة <small>(اختياري)</small></div><input id="q-det" class="qin" placeholder="مثلاً: 3 عمال لصب السقف" value="${esc(Q.det&&Q.det!==catLab(Q)?Q.det:'')}" autocomplete="off"></div>`}
function entCatBox(isIn){
  if(isIn||F.pid==='office')return `<div class="fld"><div class="ic">📝</div><div class="bx"><label for="f-det">${F.pid==='office'?'التفاصيل':'البيان'}</label><input id="f-det" value="${esc(F.det)}" placeholder="${isIn?'دفعة أولى':'مثلاً: أجور العامل أحمد، إيجار المكتب'}"></div></div>`;
  return `<div class="fld cnbox"><div class="bx"><div class="cnh"><span class="num">1</span>اختر الصنف</div><div class="cats cn-cats cngrid" id="f-cats">${cnChips(F)}</div>
   <label for="f-det" class="cnh"><span class="num">2</span>اكتب ملاحظة <small>(اختياري)</small></label><input id="f-det" class="cn-in" value="${esc(F.det===catLab(F)?'':F.det)}" placeholder="مثلاً: 3 عمال لصب السقف" autocomplete="off"></div></div>`}

/* ===== 1.9.16 عرض «المؤسسون»: أول 50 مكتباً 3 أشهر مجاناً + خصم 50% على أول 12 شهراً مدفوعاً ===== */
var FD_MAX=50;
function fdOn(){return !!(S&&S.fd&&S.fd.no&&S.fd.left>0)}
/* الخصم على مبلغ مدة m أشهر: النسبة على الأشهر الداخلة ضمن أول 12 شهراً مدفوعاً فقط */
function fdCut(amt,m,F){F=F||(S&&S.fd);if(!F||!F.no||!(F.left>0)||!amt)return 0;return Math.round(amt*(F.pct||50)/100*Math.min(m,F.left)/m)}
async function fdLoad(){if(MODE!=='cloud'||IS_ADMIN||!ME||!ME.org)return;try{const{data}=await SB.rpc('asas_founder_info',{p_org:ME.org});if(data)S.fd=data}catch(e){}}
const _pullFD=pull;pull=async function(f){const r=await _pullFD(f);if(S&&S.fd===undefined){S.fd=null;fdLoad()}return r};
const _subLabelFD=subLabel;subLabel=function(){const t=_subLabelFD();return S&&S.fd&&S.fd.no&&S.sub&&!S.sub.paid?t.replace('فترة تجريبية','فترة المؤسسين المجانية'):t};
function fdBan(){if(!S||!S.fd||!S.fd.no)return '';const F=S.fd;
  return `<div class="fd-ban">🏅 <b>أنت من المؤسسين</b><br>${F.left>0?`خصم <b class="num">${F.pct||50}%</b> على اشتراكك في أول ${F.left>=12?'سنة':'<span class="num">'+F.left+'</span> أشهر'} مدفوعة. الأسعار أدناه بعد الخصم.`:'انتهت مدة خصم المؤسسين، والأسعار الآن بالسعر العادي.'}</div>`}
pvCard=function(k){const I=PV_INFO[k],P=PR('prices')[k]||{},m=PV.m,on=PV.pl===k,cur=pvCurPlan()===k;
  return `<div class="pv-card${on?' on':''}${I.tag&&k==='فريق'?' star':''}" role="radio" aria-checked="${on}" tabindex="0" onclick="PV.pl='${k}';pvDraw()">
   <div class="pv-h"><div style="display:flex;gap:10px"><span class="pv-rd"></span><div><b class="pv-n">${k}</b><span class="pv-t">${I.t}</span></div></div>${cur?'<span class="pv-tag cur">✓ باقتك الحالية</span>':I.tag?`<span class="pv-tag">${I.tag}</span>`:''}</div>
   <div class="pv-pr">${PV_M.map(([mm,t])=>{const v=+P[mm]||0,c=fdCut(v,mm),s=pvSave(k,mm)+c,sel=on&&PV.m===mm,f=v-c;return `<button class="${sel?'on':''}" onclick="event.stopPropagation();PV.pl='${k}';PV.m=${mm};pvDraw()"><span class="pt">${t}</span>${c?`<s class="num">${fmtU(v)}</s>`:''}<b class="num">${fmtU(f)}</b><small>${mm>1?'أي <span class="num">'+fmtU(Math.round(f/mm))+'</span> شهرياً':CU()}</small>${s?`<i>وفّر <span class="num">${fmtU(s)}</span></i>`:'<i class="n">&nbsp;</i>'}</button>`}).join('')}</div>
   <div class="pv-lim">${I.lim.map(x=>`<span>${x.replace(/(\d+)/g,'<span class="num">$1</span>')}</span>`).join('')}</div>
   ${I.plus?`<div class="pv-plus">${I.plus}</div>`:''}<ul>${I.f.map(x=>`<li>${x}</li>`).join('')}</ul>
   ${I.hook?`<div class="pv-hook">💡 ${I.hook}</div>`:''}</div>`};
/* رسالة الواتساب تحمل المبلغ بعد الخصم */
const _pvBodyFD=pvBody;pvBody=function(){let h=_pvBodyFD();if(!S||!S.fd||!S.fd.no)return h;
  h=h.replace('<div class="pv-hint">',fdBan()+'<div class="pv-hint">');
  const full=pvMsgAmt(),c=fdCut(full,PV.m);if(!c)return h;
  return h.replace(/href="https:\/\/wa\.me\/(\d+)\?text=([^"]*)"/,(all,n,t)=>{let msg=decodeURIComponent(t).replace('\n(الوصل مرفق)','');
    msg+='\nخصم المؤسسين ('+(S.fd.pct||50)+'%): − '+monU(c)+'\nالمبلغ المحوَّل: '+monU(full-c)+'\n(الوصل مرفق)';return `href="https://wa.me/${n}?text=${encodeURIComponent(msg)}"`})};
const _subSheetFD=subSheet;subSheet=function(){_subSheetFD();if(S&&S.fd===null&&MODE==='cloud'&&!IS_ADMIN)fdLoad().then(()=>{if(S.fd)pvDraw()})};

/* ===== لوحة الإدارة ===== */
ADM.fd=ADM.fd||null;
async function fdAdmLoad(){try{const{data}=await SB.rpc('asas_founders_admin');if(data){const m={};(data.list||[]).forEach(x=>m[x.org]=Object.assign({max:data.max,pct:data.pct},x));ADM.fd={max:data.max,pct:data.pct,n:(data.list||[]).length,m}}}catch(e){}}
function fdOf(id){return ADM.fd&&ADM.fd.m[id]||null}
const _admReloadFD=admReload;admReload=async function(){await fdAdmLoad();return _admReloadFD()};
function fdAdmBox(o){const F=fdOf(o.id);if(!F)return '';const days=Math.floor((Date.now()-Date.parse(o.created_at))/864e5);const idle=!F.used&&!(o.entries>0);
  return `<div class="fd-adm">🏅 <b>مؤسس رقم <span class="num">${F.no}</span> من <span class="num">${F.max}</span></b><br>${F.left>0?`خصم <span class="num">${F.pct}%</span> باقٍ على <span class="num">${F.left}</span> شهراً مدفوعاً`:'انتهى خصم المؤسس'}
   ${idle?`<div class="w">⚠️ لم يسجّل أي دفعة أو مصروف منذ تسجيله قبل <span class="num">${days}</span> يوماً${days>=30?'، وانتهت مهلة الـ30 يوماً':''}.</div><button onclick="fdRevoke('${o.id}')">سحب عرض المؤسس</button>`:''}</div>`}
function fdRevoke(id){const o=ADM.orgs.find(x=>x.id===id);admConfirm('سحب عرض المؤسس','سيعود مقعده لمهندس آخر، وتصبح فترته التجريبية شهراً واحداً من تاريخ تسجيله، دون خصم. بياناته تبقى محفوظة.<br><b>'+esc(o?o.name:'')+'</b>','سحب العرض',
  async()=>{const{error}=await SB.rpc('asas_founder_revoke',{p_org:id});if(error)return toast('تعذّر التنفيذ');toast('سُحب العرض ✓');await admReload();admSheet(id)},'r')}
const _admSheetFD=admSheet;admSheet=function(id,tab){_admSheetFD(id,tab);const o=(ADM.orgs||[]).find(x=>x.id===id);const h=document.querySelector('#layer .sheet h3');if(o&&h&&fdOf(id)&&!document.querySelector('#layer .fd-adm')){let el=h;while(el.parentElement&&!el.parentElement.classList.contains('sheet'))el=el.parentElement;el.insertAdjacentHTML('afterend',fdAdmBox(o))}};
/* المبلغ عند التفعيل بعد خصم المؤسس */
function fdAmt(id,pl,mo,x,a){const t=planPrice(pl,mo,x,a);return t-fdCut(t,mo,fdOf(id))}
const _admSumFD=admSum;admSum=function(){_admSumFD();const el=$('#adm-sum'),F=fdOf(ADM.cur);if(!el||!F||!(F.left>0))return;const pl=admVal('adm-plan'),mo=+admVal('adm-months'),off=pl!=='فرد';
  const x=off?Math.max(0,parseInt(($('#adm-x')||{}).value)||0):0,a=off?Math.max(0,parseInt(($('#adm-xa')||{}).value)||0):0;const t=planPrice(pl,mo,x,a),c=fdCut(t,mo,F);
  el.insertAdjacentHTML('afterbegin',`🏅 خصم المؤسس <span class="num">${F.pct}%</span>: − <b class="num">${fmt(c)}</b> · المطلوب <b class="num">${monU(t-c,'د.ع')}</b><br>`)};
const _admActivateFD=admActivate;admActivate=async function(id){if(!fdOf(id))return _admActivateFD(id);const off=admVal('adm-plan')!=='فرد';const pl=admVal('adm-plan'),mo=+admVal('adm-months');
  const x=off?(parseInt($('#adm-x').value)||0):0,a=off&&$('#adm-xa')?(parseInt($('#adm-xa').value)||0):0;
  const body={action:'activate',org_id:id,plan:pl,months:mo,method:admVal('adm-method'),receipt:$('#adm-rc').value.trim(),extra_eng:x,extra_asst:a,amount:fdAmt(id,pl,mo,x,a)};
  const{data,error}=await SB.functions.invoke('asas-admin',{body:usdFix(body)});if(error){let m='تعذّر التفعيل';try{const j=await error.context.json();if(j.msg)m=j.msg}catch(e){}return toast(m)}
  toast('تم التفعيل حتى '+data.paid_until.slice(0,10)+' ✓');await admReload();PAYS=null;actDone(id,data.paid_until,body.plan)};
admReq=(function(prev){return function(id){const F=fdOf(id);if(!F||!(F.left>0))return prev(id);const o=ADM.orgs.find(x=>x.id===id);const R=renewOf(o);if(!R||!R.plan)return;
  const full=planPrice(R.plan,R.months,R.x||0,R.a||0),amt=fdAmt(id,R.plan,R.months,R.x||0,R.a||0);
  admConfirm(`✓ تفعيل طلب ${esc(o.owner||o.name)}`,`🏅 مؤسس رقم <span class="num">${F.no}</span><br>باقة <b>${esc(R.plan)}</b> لمدة <b>${moTxt(R.months)}</b>${R.x?' + <span class="num">'+R.x+'</span> مهندس':''}${R.a?' + <span class="num">'+R.a+'</span> مساعد':''}<br>السعر <span class="num">${fmt(full)}</span> − خصم المؤسس <span class="num">${F.pct}%</span> = <b class="num">${monU(amt,'د.ع')}</b> (ماستر كارد).<br>المدة تبدأ من نهاية اشتراكه الحالي.`,'تفعيل',
    ()=>admDo(id,'activate',{plan:R.plan,months:R.months,method:'ماستر كارد',receipt:'طلب تجديد',extra_eng:R.x||0,extra_asst:R.a||0,amount:amt},'تم التفعيل ✓'),'y')}})(admReq);
admRenew=(function(prev){return function(id){const F=fdOf(id);if(!F||!(F.left>0))return prev(id);const o=ADM.orgs.find(x=>x.id===id);const p=(o.payments||[]).find(x=>x.months>0);if(!p)return;const mo=[1,6,12].includes(p.months)?p.months:12;
  const amt=fdAmt(id,p.plan,mo,p.extra_eng||0,p.extra_asst||0);
  admConfirm(`🔄 تجديد اشتراك ${esc(o.owner||o.name)}`,`🏅 مؤسس · باقة <b>${esc(p.plan)}</b> لمدة <b>${moTxt(mo)}</b> بمبلغ <b class="num">${monU(amt,'د.ع')}</b> بعد خصم المؤسس (ماستر كارد).<br>المدة تبدأ من نهاية اشتراكه الحالي.`,'تجديد',
    async()=>{const d=await admCall({action:'activate',org_id:id,plan:p.plan,months:mo,method:'ماستر كارد',receipt:'تجديد',extra_eng:p.extra_eng||0,extra_asst:p.extra_asst||0,amount:amt});if(d){toast('تم التجديد ✓');await admReload();PAYS=null;actDone(id,d.paid_until,p.plan)}},'y')}})(admRenew);
/* المرفق المؤشَّر: نافذة الإضافات مختصرة (سطر واحد فقط) */
const _pvAddSecFD=pvAddSec;pvAddSec=function(){return _pvAddSecFD().replace(/<br>• تُحسب بمدة باقتك[^<]*<br>• إذا أضفتها لاحقاً[^<]*/,'')};


/* ===== 1.9.21 الدولار لغير العراقيين: لوحة الإدارة تعرض سعر المكتب بعملته، وتحفظ الدفعة بما يعادلها بالدينار مع ملاحظة المبلغ بالدولار ===== */
function usdFix(b){try{if(!b||b.action!=='activate'||typeof ADM==='undefined')return b;const o=(ADM.orgs||[]).find(x=>x.id===b.org_id);if(!orgUsd(o))return b;
  const pl=b.plan,mo=+b.months,x=b.extra_eng||0,a=b.extra_asst||0,F=typeof fdOf==='function'?fdOf(o.id):null;
  const calc=()=>{const t=planPrice(pl,mo,x,a);return t-(F&&F.left>0?fdCut(t,mo,F):0)};
  const usd=withOrg(o,calc),iqd=withOrg(null,calc);
  return Object.assign({},b,{amount:iqd,receipt:[(b.receipt||'').trim(),'دُفع '+fmt(usd)+'$'].filter(Boolean).join(' · ')})}catch(e){return b}}
(function(){const byId=id=>(typeof ADM!=='undefined'&&(ADM.orgs||[]).find(x=>x.id===id))||null;
  const W=(f,g)=>function(){const a=arguments;return withOrg(g.apply(null,a),()=>f.apply(this,a))};
  admSheet=W(admSheet,id=>byId(id));admSum=W(admSum,()=>curOrg());
  admReq=W(admReq,id=>byId(id));admRenew=W(admRenew,id=>byId(id));admActivate=W(admActivate,id=>byId(id))})();

/* 1.9.21 حفظ عملة المكتب الأجنبي تلقائياً أول مرة (حتى يراها الموظفون ورابط الزبون بنفس العملة) */
const _pullCUR=pull;pull=async function(f){const r=await _pullCUR(f);try{if(MODE==='cloud'&&ME&&ME.role==='owner'&&S&&S.co&&!S.co.cur){const c=curAuto();if(c!=='IQD'){S.co.cur=c;save()}}}catch(e){}return r};

/* ===== «استُلم من»: الشخص الذي سلّم المبلغ نيابةً عن الزبون (1.9.17) ===== */
function byNorm(x){return String(x||'').replace(/\s+/g,' ').replace(/^(السيد|السيدة|الأستاذ|الحاج|الحاجة|م\.|د\.)\s*/,'').trim()}
function byOf(e){if(!e||e.kind!=='in')return '';const n=String(e.party||'').trim();if(!n)return '';const c=C((P(e.pid)||{}).cid);if(!c)return '';
  return [byNorm(cName(c)),byNorm(c.name)].includes(byNorm(n))?'':n}
function byPickH(oth,val,w){const id=w==='q'?'q-by':'f-party';
  if(!oth)return `<button type="button" class="bylink ${w}" onclick="byPick('${w}',true)">+ سلّم المبلغ شخص آخر غير الزبون؟</button>`;
  return `<div class="byfld ${w}"><div class="byl"><label for="${id}">اسم الشخص الذي سلّم المبلغ</label><button type="button" class="byx" aria-label="إلغاء" onclick="byPick('${w}',false)">✕ الزبون نفسه</button></div><input id="${id}" class="${w==='q'?'qin':''}" value="${esc(val||'')}" placeholder="مثلاً: أحمد حسين" autocomplete="off"></div>`}
function byPick(w,v){if(w==='q'){const qb=$('#q-by');if(qb)Q.by=qb.value.trim();Q.oth=v;if(!v)Q.by='';render();if(v)setTimeout(()=>{const i=$('#q-by');if(i)i.focus()},60)}
  else{readF();F.oth=v;if(!v)F.party='';render();if(v)setTimeout(()=>{const i=$('#f-party');if(i)i.focus()},60)}}
function byPh(e){const c=C((P(e.pid)||{}).cid);return c?cName(c)+' (الزبون)':'اسم الزبون'}
function fromT(e){const c=C((P(e.pid)||{}).cid)||{};const b=byOf(e);return b?b+' بالنيابة عن الزبون '+cName(c):cName(c)}
function fromH(e){const c=C((P(e.pid)||{}).cid)||{};const b=byOf(e);return b?esc(b)+' <small>(بالنيابة عن الزبون '+esc(cName(c))+')</small>':esc(cName(c))}

