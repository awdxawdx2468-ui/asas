'use strict';
/* ===== الإدارة الموحّدة (نفس نظام مندوبي): الدخل، المتابعة، الدفعات، الأدوات ===== */
var SETS_D={prices:{'فرد':{1:15000,6:75000,12:100000},'فريق':{1:30000,6:150000,12:250000},'مكتب':{1:50000,6:250000,12:450000}},addon:{1:5000,6:25000,12:40000},addon_a:{1:3000,6:15000,12:25000},pay:{phone:'07713275983',note:'',video:''},ann:{text:''}};
var SETS=JSON.parse(JSON.stringify(SETS_D));SETS.tpl={};SETS.notify={};
/* 1.9.21 العملة: رقم المكتب عراقي (+964) = دينار، أي دولة أخرى = دولار أمريكي */
var USD_D={prices:{'فرد':{1:12,6:57,12:78},'فريق':{1:23,6:115,12:190},'مكتب':{1:38,6:190,12:345}},addon:{1:4,6:19,12:31},addon_a:{1:2,6:12,12:19}};
var CUR_ORG=null;
const orgUsd=o=>!!(o&&o.phone)&&ccOfKey(phoneKey(o.phone))!=='964';
function isUsd(){if(CUR_ORG)return orgUsd(CUR_ORG);if(typeof IS_ADMIN!=='undefined'&&IS_ADMIN)return false;try{return officeCC()!=='964'}catch(e){return false}}
function PR(k){if(!isUsd())return SETS[k]||SETS_D[k];const u=(SETS.usd&&SETS.usd[k])||USD_D[k];return k==='prices'?u:Object.assign({},USD_D[k],u)}
const CU=()=>isUsd()?'دولار':'دينار',CUs=()=>isUsd()?'دولار':'د.ع';
const fmtU=v=>fmt(v)+(isUsd()?'$':'');
const monU=(v,w)=>isUsd()?fmt(v)+'$':fmt(v)+' '+(w||'دينار');
function withOrg(o,f){const p=CUR_ORG;CUR_ORG=o||null;try{return f()}finally{CUR_ORG=p}}
const curOrg=()=>(typeof ADM!=='undefined'&&ADM.cur&&(ADM.orgs||[]).find(x=>x.id===ADM.cur))||null;
const PLANS0=PLANS.map(r=>r.slice());
function setsLocal(){try{return JSON.parse(localStorage.getItem('asas_sets_local')||'{}')}catch(e){return{}}}
function setsApply(o){for(const k in (o||{})){const v=o[k];if(v==null)continue;SETS[k]=(typeof v==='object'&&!Array.isArray(v))?Object.assign({},SETS_D[k]||{},v):v}
  for(const r of PLANS){const p=SETS.prices[r[0]]||{};r[2]=(+p[1]||0)/1000;r[3]=(+p[6]||0)/1000;r[4]=(+p[12]||0)/1000}}
function payPhone(){return (SETS.pay&&SETS.pay.phone)||PLATFORM.phone}
function pfmt(k){return fmt(Math.round(k*1000))}
async function setsLoad(){if(MODE!=='cloud')return;SETS.tried=1;let ok=false;
  try{const{data,error}=await SB.rpc('asas_public_settings');if(!error&&data){setsApply(data);ok=true;SETS.srv=true}}catch(e){}
  if(!ok){const l=setsLocal();if(Object.keys(l).length)setsApply(l)}render()}

/* --- إعلان لكل المشتركين: شريط أعلى الرئيسية يقدر يسدّه --- */
function annBar(){const t=(SETS.ann&&SETS.ann.text||'').trim();if(V.v!=='home'||!t||$('#annbar'))return;if(lsGet('asas_ann_seen')===t)return;const w=$('#app .wrap');if(!w)return;
  const d=document.createElement('div');d.id='annbar';d.className='annbar';d.innerHTML=`<span>📢</span><p>${esc(t)}</p><button aria-label="إغلاق" onclick="lsSet('asas_ann_seen',${esc(JSON.stringify(t))});this.parentNode.remove()">×</button>`;
  const a=$('#admbtn')||$('#trialbar')||$('#sync');if(a&&a.parentNode===w)a.after(d);else w.prepend(d)}

/* --- أدوات مساعدة --- */
const NEEDSRV='تعمل هذه الميزة بعد «ارفع» (تحتاج تحديث السيرفر)';
async function admTry(body){try{const{data,error}=await SB.functions.invoke('asas-admin',{body:usdFix(body)});if(error){let j={};try{j=await error.context.json()}catch(e){}return{_err:1,msg:j.msg||'تعذّر تنفيذ العملية'}}return data||{}}catch(e){return{_err:1,msg:'تعذّر الاتصال'}}}
const bgd=t=>t?new Date(Date.parse(t)+3*36e5).toISOString().slice(0,10):'';
const isAdmOrg=o=>phoneKey(o.phone)===phoneKey(PLATFORM.phone);
var DORM=14;const dormD=()=>(SETS&&SETS.follow&&+SETS.follow.dorm)||14;
function idleDays(o){const r=[o.last_login,o.last_entry,o.created_at].filter(Boolean).sort().pop();return r?Math.max(0,Math.floor((Date.now()-Date.parse(r))/864e5)):0}
function akey(o){const n=dLeft(o),paid=o.paid_until&&o.paid_until>=o.trial_until;if(o.suspended_at)return 'stop';if(n<=0)return 'end';if(n<=7)return 'soon';return paid?'paid':'trial'}
const AK_L={stop:'موقوف',end:'منتهي',soon:'ينتهي قريباً',paid:'مشترك',trial:'تجريبي'};
const AK_C={stop:'#8b95a7',end:'#B42318',soon:'#C98A00',paid:'#169C55',trial:'#14294A'};
const realOrgs=()=>(ADM.orgs||[]).filter(o=>!isAdmOrg(o));
const isDorm=o=>!o.suspended_at&&dLeft(o)>0&&idleDays(o)>dormD();
const isCall=o=>!o.suspended_at&&(!!o.renew||dLeft(o)<=7);
function callList(){return realOrgs().filter(isCall).sort((a,b)=>(!!b.renew-!!a.renew)||(dLeft(a)>0&&dLeft(b)>0?dLeft(a)-dLeft(b):dLeft(b)-dLeft(a)))}
const waTo=(o,t)=>`https://wa.me/${waNum(o.phone)}?text=${encodeURIComponent(t)}`;
function dlText(name,txt,type){const b=new Blob([txt],{type});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove()}
function copyTxt(t,ok){const done=()=>toast(ok||'تم النسخ ✓');(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(done).catch(()=>{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy');done()}catch(e){toast('حدّد النص وانسخه')}x.remove()})}
const numIn=v=>+(AR2EN(v).replace(/[^\d]/g,''))||0;

/* --- قوالب الرسائل --- */
const TPL_N={soon:'قرب انتهاء الاشتراك',end:'اشتراك منتهٍ',dorm:'مكتب راكد (ما يستخدم الحساب)',done:'تأكيد التفعيل'};
const TPL_D={
 soon:'السلام عليكم م. {الاسم}\nنودّ تذكيركم بأن {المدة} في نظام أسس تنتهي بعد {الأيام} يوم (بتاريخ {التاريخ}).\nبياناتكم محفوظة بالكامل، وللاستمرار في إضافة المبالغ يرجى التجديد بتحويل المبلغ عبر ماستر كارد إلى الرقم {رقم_الدفع} وإرسال صورة الوصل.\nالأسعار: {الأسعار}.\nمع التقدير، إدارة أسس',
 end:'السلام عليكم م. {الاسم}\nنودّ إعلامكم بأن {المدة} في نظام أسس انتهت بتاريخ {التاريخ}.\nبياناتكم محفوظة بالكامل وللعرض فقط، وللاستمرار في إضافة المبالغ يرجى التجديد بتحويل المبلغ عبر ماستر كارد إلى الرقم {رقم_الدفع} وإرسال صورة الوصل.\nالأسعار: {الأسعار}.\nمع التقدير، إدارة أسس',
 dorm:'السلام عليكم م. {الاسم}\nلاحظنا أنكم لم تستخدموا حسابكم في نظام أسس منذ {الخمول} يوماً. إذا تحتاجون مساعدة في البداية أو عندكم أي سؤال، نحن بالخدمة.\nمع التقدير، إدارة أسس',
 done:'السلام عليكم م. {الاسم}\nتم تفعيل اشتراككم في نظام أسس (باقة {الباقة}) وينتهي بتاريخ {التاريخ}.\nشكراً لثقتكم، إدارة أسس'};
function tplGet(k){return (SETS.tpl&&SETS.tpl[k])||TPL_D[k]}
function tplFill(k,o,x){const n=dLeft(o),paid=o.paid_until&&o.paid_until>=o.trial_until;x=x||{};
  const pr=withOrg(o,()=>{const P=PR('prices');return 'فرد '+fmtU(P['فرد'][1])+' · فريق '+fmtU(P['فريق'][1])+' · مكتب '+fmt(P['مكتب'][1])+(isUsd()?'$':' دينار')+' شهرياً'});
  const M={'الاسم':(o.owner||'').replace(/^م\.\s*/,''),'المكتب':o.name||'','التاريخ':(x.until||admEnd(o)||'').slice(0,10),'الأيام':Math.max(0,n),'المدة':paid?'مدة اشتراككم':'الفترة التجريبية','رقم_الدفع':payPhone(),'الأسعار':pr,'الخمول':idleDays(o),'الباقة':x.plan||o.plan||''};
  return tplGet(k).replace(/\{([^}]+)\}/g,(m,a)=>a in M?String(M[a]):m)}
remindMsg=function(o){return tplFill(dLeft(o)>0?'soon':'end',o)};

/* --- الدفعات والدخل --- */
var PAYS=null;
async function paysLoad(){let d=ADM.v6?await admTry({action:'payments'}):null;
  if(d&&!d._err&&d.payments){PAYS=d.payments;PAYS.part=false}
  else{PAYS=[];for(const o of ADM.orgs||[])for(const p of o.payments||[])PAYS.push(Object.assign({},p,{org_id:o.id,org_name:o.name,owner:o.owner}));PAYS.sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));PAYS.part=true}
  if(V.v==='admin')render()}
const realPays=()=>(PAYS||[]).filter(p=>p.months>0);
const incOf=pre=>realPays().filter(p=>bgd(p.created_at).startsWith(pre)).reduce((s,p)=>s+(+p.amount||0),0);
function ymShift(ym,d){const[y,m]=ym.split('-').map(Number);const t=new Date(y,m-1+d,1);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')}
function repData(ym){const P=realPays().filter(p=>bgd(p.created_at).startsWith(ym));const O=realOrgs();
  return{inc:P.reduce((s,p)=>s+(+p.amount||0),0),ren:P.length,nw:O.filter(o=>bgd(o.created_at).startsWith(ym)).length,end:O.filter(o=>bgd(admEnd(o)).startsWith(ym)&&dLeft(o)<=0).length,act:O.filter(o=>!o.suspended_at&&dLeft(o)>0).length}}
function repTxt(ym){const d=repData(ym);return `تقرير «أسس» · ${monthName(ym)}\nالدخل: ${fmt(d.inc)} دينار\nعدد التجديدات: ${d.ren}\nمكاتب جديدة: ${d.nw}\nاشتراكات انتهت ولم تُجدَّد: ${d.end}\nالفعّالون الآن: ${d.act}`}

/* --- لوحة الإدارة (تبويبات مثل مندوبي) --- */
ADM.tab=ADM.tab||'ov';ADM.s=ADM.s||'pri';ADM.rm=ADM.rm||today().slice(0,7);
VIEWS.admin=()=>{const H=(p)=>`<header class="top short"><div class="hdr"><div><h1>لوحة إدارة أسس</h1><p>${p}</p></div><button class="back" onclick="go('more')">→</button></div></header>`;
  if(!ADM.orgs){admLoad();return H('لحظة…')+`<div class="wrap" style="margin-top:14px"><div class="card empty">جارٍ التحميل…</div></div>`}
  if(!PAYS){paysLoad()}
  if(!SETS.adm){SETS.adm=1;admSetsLoad()}
  const O=realOrgs(),call=callList().length;
  const tabs=[['ov','📊 نظرة عامة'],['orgs','🏢 المكاتب <span class="num">'+O.length+'</span>'],['pay','💳 الدفعات'],['tools','🛠️ الأدوات'+(typeof errBadge==='function'?errBadge():'')]];
  const body={ov:admOv,orgs:admOrgs,pay:admPay,tools:admTools}[ADM.tab]();
  return H(`<span class="num">${O.length}</span> مكتب مسجّل${call?' · <span class="num">'+call+'</span> يحتاجون متابعة':''}`)+`<div class="wrap" style="margin-top:14px">
   ${ADM.v6?'':'<div class="srvnote">🧪 <b>النسخة التجريبية:</b> الأرقام والتقارير والمتابعة والتصدير تعمل الآن. حفظ الأسعار والقوالب والإعلان والإشعارات، وتعديل الدفعات وسجل النشاط تعمل بعد «ارفع».</div>'}
   <div class="atabs">${tabs.map(([k,t])=>`<button class="${ADM.tab===k?'on':''}" onclick="ADM.tab='${k}';render();window.scrollTo(0,0)">${t}</button>`).join('')}</div>
   ${body}</div>`};
function admGo(f){ADM.tab='orgs';ADM.f=f;render();window.scrollTo(0,0)}

function admOv(){const t=today(),m=t.slice(0,7),pm=ymShift(m,-1),inc=incOf(m),pinc=incOf(pm),y=incOf(t.slice(0,4));
  let g='';if(pinc>0){const d=Math.round((inc-pinc)/pinc*100);g=`<span class="gw ${d>=0?'up':'dn'}">${d>=0?'↑':'↓'} <span class="num">${Math.abs(d)}%</span> عن الشهر الماضي</span>`}else if(inc>0)g='<span class="gw up">↑ أول دخل مسجّل</span>';
  const O=realOrgs();const rn=O.filter(o=>o.renew&&!o.suspended_at).length,soon=O.filter(o=>akey(o)==='soon').length,end=O.filter(o=>akey(o)==='end').length,nw=O.filter(o=>Date.now()-Date.parse(o.created_at)<7*864e5).length;
  const al=[];if(rn)al.push(['🔔',`<span class="num">${rn}</span> طلب تجديد بانتظار التفعيل`,'call']);if(soon)al.push(['⏰',`<span class="num">${soon}</span> ${soon===1?'اشتراك ينتهي':'اشتراكات تنتهي'} خلال 7 أيام`,'soon']);if(end)al.push(['⛔',`<span class="num">${end}</span> ${end===1?'اشتراك منتهٍ':'اشتراكات منتهية'} لم تُجدَّد`,'end']);if(typeof ERRS!=='undefined'&&ERRS.n)al.unshift(['🐞',`<span class="num">${ERRS.n}</span> ${ERRS.n===1?'خطأ جديد':'أخطاء جديدة'} في التطبيق`,'health']);if(nw)al.push(['🆕',`<span class="num">${nw}</span> ${nw===1?'مكتب جديد':'مكاتب جديدة'} هذا الأسبوع`,'new']);
  const cl=callList(),D=O.filter(isDorm).sort((a,b)=>idleDays(b)-idleDays(a));const r=repData(ADM.rm),cur=ADM.rm===m;
  return `<div class="hero"><div class="hl">دخل هذا الشهر</div><div class="hv"><span class="num">${fmt(inc)}</span> <small>دينار</small></div><div class="hs">${g}<span>هذه السنة: <b class="num">${fmt(y)}</b></span></div></div>
   ${al.length?`<div class="alist">${al.map(x=>`<button onclick="${x[2]==='health'?"go('health')":"admGo('"+x[2]+"')"}"><span>${x[0]}</span><b>${x[1]}</b><em>‹</em></button>`).join('')}</div>`:''}
   ${cl.length?`<div class="callc"><span class="ci">📞</span><div style="flex:1" onclick="admGo('call')"><b>قائمة المتابعة</b><small><span class="num">${cl.length}</span> مكتب تحتاج إلى متابعة: ينتهي قريباً أو منتهي أو طلب تجديد</small></div><button onclick="bulkSheet()">تذكير جماعي</button></div>`:''}
   ${D.length?`<div class="dorm"><div class="dh"><span>💤</span><div><b>مكاتب راكدة (<span class="num">${D.length}</span>)</b><small>ما استخدموا حساباتهم أكثر من <span class="num">${dormD()}</span> يوماً. راسلهم حتى لا تفقدهم. <button class="lk" onclick="followSheet()">تغيير</button></small></div></div>
     ${D.slice(0,4).map(o=>`<div class="dr"><span class="av" style="background:#8b95a7">${esc((o.owner||o.name||'؟').replace(/^م\.\s*/,'').trim().charAt(0))}</span><div class="dn" onclick="admSheet('${o.id}')"><b>${esc(o.name)}</b><small>${ownTxt(o)}</small><small>راكد منذ <span class="num">${idleDays(o)}</span> يوم · ${esc(AK_L[akey(o)])}</small></div><a class="ib wa" href="${waTo(o,tplFill('dorm',o))}" target="_blank" rel="noopener" aria-label="واتساب">💬</a></div>`).join('')}
     ${D.length>4?`<button class="more" onclick="admGo('dorm')">عرض الكل (<span class="num">${D.length}</span>) ‹</button>`:''}
     <div class="fn">يُحسب الخمول من آخر دخول أو آخر إضافة مبلغ أو تاريخ التسجيل.</div></div>`:''}
   <div class="rep"><div class="rh"><b>التقرير الشهري</b><div class="rm"><button onclick="ADM.rm=ymShift(ADM.rm,-1);render()" aria-label="الشهر السابق">›</button><span>${monthName(ADM.rm)}</span><button onclick="ADM.rm=ymShift(ADM.rm,1);render()" ${cur?'disabled':''} aria-label="الشهر التالي">‹</button></div></div>
    <div class="rg"><div><b class="num">${fmt(r.inc)}</b><span>الدخل (دينار)</span></div><div><b class="num">${r.ren}</b><span>تجديدات</span></div><div><b class="num">${r.nw}</b><span>مكاتب جديدة</span></div><div><b class="num" style="${r.end?'color:var(--red)':''}">${r.end}</b><span>انتهت ولم تُجدَّد</span></div></div>
    <div class="row2"><button class="btn ghost" style="margin:0" onclick="copyTxt(repTxt(ADM.rm),'نُسخ التقرير ✓')">📋 نسخ التقرير</button><a class="btn" style="margin:0;text-decoration:none;background:#25D366;color:#fff" href="https://wa.me/?text=${encodeURIComponent(repTxt(ADM.rm))}" target="_blank" rel="noopener">💬 واتساب</a></div>
    ${PAYS&&PAYS.part?'<div class="fn">الدخل محسوب من آخر 5 دفعات لكل مكتب. بعد «ارفع» يُحسب من السجل الكامل.</div>':''}</div>
`}

function admOrgs(){const O=realOrgs();const all=ADM.orgs;ADM.f=ADM.f||'all';
  const F={all:()=>true,call:isCall,paid:o=>akey(o)==='paid'||(akey(o)==='soon'&&o.paid_until>=o.trial_until),trial:o=>akey(o)==='trial'||(akey(o)==='soon'&&!(o.paid_until>=o.trial_until)),soon:o=>akey(o)==='soon',end:o=>akey(o)==='end',dorm:isDorm,stop:o=>!!o.suspended_at,new:o=>Date.now()-Date.parse(o.created_at)<7*864e5};
  const chips=[['all','الكل'],['call','متابعة'],['paid','مشترك'],['trial','تجريبي'],['soon','ينتهي قريباً'],['end','منتهي'],['dorm','راكد'],['stop','موقوف']].concat(ADM.f==='new'?[['new','جدد هذا الأسبوع']]:[]);
  const cnt=k=>(k==='all'?all:O).filter(F[k]).length;
  const so=[['pri','الأولوية'],['end','الأقرب انتهاءً'],['new','الأحدث تسجيلاً'],['ent','الأكثر حركات'],['paid','الأكثر دفعاً'],['idle','الأقدم نشاطاً']];
  const pri=o=>({end:1,soon:0,stop:4,trial:2,paid:3})[akey(o)]-(o.renew?1:0);
  const S_={pri:(a,b)=>pri(a)-pri(b)||dLeft(a)-dLeft(b),end:(a,b)=>dLeft(a)-dLeft(b),new:(a,b)=>String(b.created_at).localeCompare(String(a.created_at)),ent:(a,b)=>(b.entries||0)-(a.entries||0),paid:(a,b)=>(b.paid_total||0)-(a.paid_total||0),idle:(a,b)=>idleDays(b)-idleDays(a)};
  const q=(ADM.q||'').trim();const list=(ADM.f==='all'?all:O).filter(F[ADM.f]).filter(o=>!q||(o.name+' '+o.owner+' '+o.phone).includes(q)).sort(S_[ADM.s]);
  return `<div class="cats">${chips.map(([k,t])=>`<button class="${ADM.f===k?'on':''}" onclick="ADM.f='${k}';render()">${t} <span class="num">${cnt(k)}</span></button>`).join('')}</div>
   <div class="srow"><div class="fld" style="flex:1;margin:0"><div class="bx"><label for="adm-q">بحث بالاسم أو الرقم</label><input id="adm-q" value="${esc(ADM.q||'')}" oninput="ADM.q=this.value;clearTimeout(ADM.t);ADM.t=setTimeout(()=>{render();const i=$('#adm-q');i.focus();i.setSelectionRange(i.value.length,i.value.length)},300)"></div></div>
    <div class="fld" style="margin:0;min-width:124px"><div class="bx"><label for="adm-s">ترتيب</label><select id="adm-s" onchange="ADM.s=this.value;render()">${so.map(([k,t])=>`<option value="${k}" ${ADM.s===k?'selected':''}>${t}</option>`).join('')}</select></div></div></div>
   ${ADM.f==='call'&&list.length?'<button class="btn" style="background:#25D366;color:#fff" onclick="bulkSheet()">💬 تذكير جماعي للكل</button>':''}
   <div class="list">${list.map(o=>{const k=akey(o);return `<button class="li" onclick="admSheet('${o.id}')"><div class="ic">🏢</div><div class="mid"><div class="t">${esc(o.name)} <span class="stc" style="background:${AK_C[k]}">${AK_L[k]}${k==='soon'?' · <span class="num">'+dLeft(o)+'</span> يوم':''}</span>${isDorm(o)?' <span class="stc" style="background:#8b95a7">💤 راكد</span>':''}</div>
     <div class="s">${esc(o.owner)} · <span class="num">${esc(o.phone)}</span> · <span class="num">${o.projects||0}</span> مشروع · <span class="num">${o.entries}</span> حركة · ${o.members} ${o.members===1?'مستخدم':'مستخدمين'}<br>🕒 آخر دخول: ${o.last_login?agoTxt(o.last_login):'—'}${o.paid_total?' · 💰 <span class="num">'+fmt(o.paid_total)+'</span>':''}${o.renew?'<br><b style="color:var(--yeld)">🔔 طلب تجديد · <span class="num">'+String(o.renew).slice(0,10)+'</span></b>':''}<br>💾 ${o.last_backup?'آخر نسخة <span class="num">'+bkWhen(o.last_backup).split(' · ')[0]+'</span> · '+o.backups+' نسخة':'<span style="color:var(--red)">لا توجد نسخة احتياطية</span>'}${o.note?'<br>📝 '+esc(o.note.slice(0,60)):''}</div></div><span class="chip n">‹</span></button>`}).join('')||'<div class="empty">لا توجد نتائج</div>'}</div>
   <div class="row2"><button class="btn ghost" onclick="csvOrgs()">⬇️ تصدير Excel</button><button class="btn ghost" onclick="ADM.orgs=null;PAYS=null;render()">↻ تحديث</button></div>`}

function payWho(p){const o=(ADM.orgs||[]).find(x=>x.id===p.org_id)||{name:p.org_name,owner:p.owner};const t=ownTxt(o);return t?`<div class="s">${t}</div>`:''}
function admPay(){if(!PAYS)return '<div class="card empty">جارٍ التحميل…</div>';const t=today(),R=realPays();const tot=R.reduce((s,p)=>s+(+p.amount||0),0);
  const mon={};R.forEach(p=>{const k=bgd(p.created_at).slice(0,7);mon[k]=(mon[k]||0)+(+p.amount||0)});const ks=Object.keys(mon).sort().reverse().slice(0,6),mx=Math.max(1,...ks.map(k=>mon[k]));
  return `<div class="tl3"><div><b class="num">${fmt(incOf(t.slice(0,7)))}</b><span>هذا الشهر</span></div><div><b class="num">${fmt(incOf(t.slice(0,4)))}</b><span>هذه السنة</span></div><div><b class="num">${fmt(tot)}</b><span>الإجمالي</span></div></div>
   ${ks.length?`<div class="bars"><h4>الدخل الشهري</h4>${ks.map(k=>`<div class="bi"><span>${monthName(k)}</span><i><u style="width:${Math.max(4,mon[k]/mx*100)}%"></u></i><b class="num">${fmt(mon[k])}</b></div>`).join('')}</div>`:''}
   <div class="sec"><h2>سجل الدفعات</h2><button class="chip n" style="display:inline-block!important" onclick="csvPays()">⬇️ Excel</button></div>
   ${PAYS.part?'<div class="fn" style="margin:0">يظهر آخر 5 دفعات لكل مكتب. السجل الكامل بعد «ارفع».</div>':''}
   <div class="list">${PAYS.length?PAYS.slice(0,200).map(p=>p.months>0?`<div class="li"><div class="mid"><div class="t">${esc(p.org_name||'')}</div>${payWho(p)}<div class="s"><span class="num">${bgd(p.created_at)}</span> · ${esc(p.plan)} · ${moTxt(p.months)} · ${esc(p.method||'')}${p.receipt?' · '+esc(p.receipt):''}${p.extra_eng?' · +<span class="num">'+p.extra_eng+'</span> مهندس':''}</div></div>
     <div class="pa"><b class="num">${fmt(p.amount)}</b><span><button onclick="payEdit(${p.id||0},'${p.org_id}')">تعديل</button><button class="r" onclick="payDel(${p.id||0},'${p.org_id}')">حذف</button></span></div></div>`
     :`<div class="li"><div class="mid"><div class="t">${esc(p.org_name||'')}</div>${payWho(p)}<div class="s" style="color:var(--red)">أُلغي التفعيل · <span class="num">${bgd(p.created_at)}</span></div></div></div>`).join(''):'<div class="empty">💰 لا توجد دفعات مسجّلة بعد<br><small>تظهر هنا بعد أول تفعيل</small></div>'}</div>`}

const TOOLS=[['prices','⚙️','الباقات والأسعار','سعر كل باقة ومدة، والمهندس الإضافي'],['pay','💳','بيانات الدفع والمساعدة','رقم التحويل الذي يظهر للمشترك وفيديو الشرح'],['tpl','✉️','قوالب الرسائل','عدّل نص رسائل الواتساب لكل حالة'],['ann','📢','إعلان للمشتركين','شريط يظهر بتطبيق الجميع'],['ntf','🔔','الإشعارات (تيليجرام / واتساب)','تنبيه فوري لكل مكتب جديد أو طلب تجديد'],['health','🩺','صحة النظام','حجم القاعدة والنشاط والأخطاء'],['audit','🧾','سجل النشاط','من غيّر ماذا ومتى'],['bk','💾','النسخ الاحتياطي','نسخة كاملة، النسخة الليلية، فحص الاسترجاع الشهري'],['up','🚨','تنبيه توقف الموقع','يوصلك تنبيه إذا الموقع وقف'],['follow','💤','المتابعة والمكاتب الراكدة','بعد كم يوم دون استخدام يُعدّ المكتب راكداً'],['csvo','⬇️','تصدير المكاتب (Excel)','ملف يفتح بـ Excel'],['csvp','⬇️','تصدير الدفعات (Excel)','ملف يفتح بـ Excel'],['inv','📨','دعوة مهندس','رسالة جاهزة للواتساب']];
function admTools(){return `<div class="tl2">${TOOLS.map(x=>`<button onclick="toolOpen('${x[0]}')"><span>${x[1]}</span><div><b>${x[2]}${x[0]==='health'&&typeof errBadge==='function'?errBadge():''}</b><small>${x[3]}</small></div><em>‹</em></button>`).join('')}</div>`}
function toolOpen(k){({prices:pricesSheet,pay:payInfoSheet,tpl:tplSheet,ann:annSheet,ntf:ntfSheet,health:()=>go('health'),audit:auditSheet,bk:bkToolSheet,up:upSheet,follow:followSheet,csvo:csvOrgs,csvp:csvPays,inv:inviteSheet})[k]()}

/* --- الإعدادات (السيرفر بعد «ارفع»، وقبلها على هذا الجهاز للتجربة) --- */
async function admSetsLoad(){if(ADM.v6){const d=await admTry({action:'settings_get'});if(d&&!d._err&&d.settings){setsApply(d.settings);SETS.srv=true}}else{const l=setsLocal();if(Object.keys(l).length)setsApply(l)}}
async function setSave(key,value,msg){if(ADM.v6){const d=await admTry({action:'settings_set',key,value});if(d._err){toast(d.msg);return false}const o={};o[key]=value;setsApply(o);toast(msg||'حُفظ ✓');return true}
  const l=setsLocal();l[key]=value;try{localStorage.setItem('asas_sets_local',JSON.stringify(l))}catch(e){}const o={};o[key]=value;setsApply(o);toast('🧪 حُفظ على هذا الجهاز للتجربة · يُطبَّق على الجميع بعد «ارفع»');return true}
const shd=(t,sub)=>`<h3>${t}</h3>${sub?`<p class="note" style="margin:0">${sub}</p>`:''}`;
const fin=(id,lab,val,extra)=>`<div class="fld" style="box-shadow:none;background:var(--soft);margin:0"><div class="bx"><label for="${id}">${lab}</label><input id="${id}" value="${esc(val==null?'':String(val))}" ${extra||''}></div></div>`;
const closeB='<button class="btn ghost" onclick="closeSheet()">إغلاق</button>';
const backB='<button class="btn ghost" onclick="admBackT()">رجوع</button>';
function admBackT(){ADM.tab='tools';closeSheet();render()}

function pricesSheet(){const P=SETS.prices,A=SETS.addon;const ni=(id,v)=>`<input id="${id}" class="num pin" inputmode="numeric" value="${fmt(v||0)}" oninput="this.value=fmt(numIn(this.value))">`;
  sheet(shd('⚙️ الباقات والأسعار','الأسعار بالدينار. تظهر للمشترك بشاشة الاشتراك، وبالرسائل، وتنعبّأ تلقائياً عند التفعيل.')+`
   <table class="ptab"><thead><tr><th>الباقة</th><th>شهر</th><th>6 أشهر</th><th>سنة</th></tr></thead><tbody>
   ${['فرد','فريق','مكتب'].map(k=>`<tr><td><b>${k}</b></td>${[1,6,12].map(m=>`<td>${ni('pr-'+k+'-'+m,P[k][m])}</td>`).join('')}</tr>`).join('')}
   <tr><td><b>مهندس إضافي</b><br><small class="mut">باقتا فريق ومكتب، لكل مهندس</small></td>${[1,6,12].map(m=>`<td>${ni('pr-x-'+m,A[m])}</td>`).join('')}</tr></tbody></table>
   <button class="btn y" onclick="pricesSave()">✓ حفظ الأسعار</button><button class="btn ghost" onclick="pricesReset()">استرجاع الأسعار الأصلية</button>${backB}`)}
async function pricesSave(){const P={},A={};for(const k of ['فرد','فريق','مكتب']){P[k]={};for(const m of [1,6,12]){const v=numIn($('#pr-'+k+'-'+m).value);if(v<1000)return toast('اكتب سعر '+k+' بشكل صحيح');P[k][m]=v}}
  for(const m of [1,6,12])A[m]=numIn($('#pr-x-'+m).value);if(await setSave('prices',P,'حُفظت الأسعار ✓'))await setSave('addon',A,'حُفظت الأسعار ✓');setTimeout(pricesSheet,0);return true}
function pricesReset(){ask('إعادة الأسعار كما كانت (فرد 15,000 · فريق 30,000 · مكتب 50,000 للشهر)؟','استرجاع',async()=>{await setSave('prices',SETS_D.prices);await setSave('addon',SETS_D.addon);pricesSheet()})}

function payInfoSheet(){const p=SETS.pay||{};sheet(shd('💳 بيانات الدفع والمساعدة','تظهر للمشترك لما يضغط «الاشتراك»، وبرسائل التذكير. الأسعار من «الباقات والأسعار».')+`
   ${fin('pi-ph','رقم التحويل (ماستر كارد)',p.phone||PLATFORM.phone,'class="num" inputmode="tel" style="text-align:right"')}
   <div class="fld" style="box-shadow:none;background:var(--soft);margin:0"><div class="bx"><label for="pi-n">ملاحظة إضافية للمشترك (اختياري)</label><textarea id="pi-n" rows="3" style="border:0;background:none;width:100%;font:inherit;resize:vertical" placeholder="مثلاً: اكتب اسم مكتبك بملاحظة التحويل">${esc(p.note||'')}</textarea></div></div>
   ${fin('pi-v','رابط فيديو الشرح (اختياري)',p.video||'','dir="ltr" placeholder="https://youtube.com/..."')}
   <button class="btn y" onclick="payInfoSave()">✓ حفظ</button>${backB}`)}
async function payInfoSave(){const ph=normPhone($('#pi-ph').value);if(!ph)return toast('رقم الهاتف غير صحيح');const v=$('#pi-v').value.trim();if(v&&!/^https:\/\//.test(v))return toast('يجب أن يبدأ الرابط بـ https://');
  if(await setSave('pay',{phone:'0'+ph,note:$('#pi-n').value.trim().slice(0,300),video:v.slice(0,300)},'حُفظت بيانات الدفع ✓'))payInfoSheet()}

function tplSheet(){sheet(shd('✉️ قوالب الرسائل','عدّل نص رسالة الواتساب لكل حالة. يمكنك استخدام: <b>{الاسم}</b> اسم المهندس، <b>{المكتب}</b>، <b>{التاريخ}</b> تاريخ الانتهاء، <b>{الأيام}</b> المتبقية، <b>{المدة}</b> (مدة اشتراككم/الفترة التجريبية)، <b>{رقم_الدفع}</b>، <b>{الأسعار}</b>، <b>{الخمول}</b> أيام الركود، <b>{الباقة}</b>.')+
   Object.keys(TPL_D).map(k=>`<div class="stopt" style="background:var(--soft)"><b>${TPL_N[k]}</b><textarea id="tp-${k}" rows="6" style="width:100%;border:1px solid var(--line);border-radius:12px;padding:10px;font:inherit;font-size:14px;line-height:1.7;background:#fff">${esc(tplGet(k))}</textarea></div>`).join('')+
   `<button class="btn y" onclick="tplSave()">✓ حفظ القوالب</button><button class="btn ghost" onclick="ask('إعادة كل النصوص كما كانت؟','استرجاع',async()=>{await setSave('tpl',{});tplSheet()})">استرجاع النصوص الأصلية</button>${backB}`)}
async function tplSave(){const t={};for(const k of Object.keys(TPL_D)){const v=$('#tp-'+k).value.trim();if(v&&v!==TPL_D[k])t[k]=v.slice(0,1500)}if(await setSave('tpl',t,'حُفظت القوالب ✓'))tplSheet()}

function annSheet(){const t=(SETS.ann&&SETS.ann.text)||'';sheet(shd('📢 إعلان للمشتركين','يظهر شريط أعلى الرئيسية لدى كل المكاتب، ويمكنهم إغلاقه. اتركه فارغاً لإخفاء الإعلان.')+`
   <textarea id="an-t" rows="4" maxlength="400" oninput="$('#an-pv').innerHTML=this.value.trim()?'<div class=\\'annbar\\'><span>📢</span><p>'+esc(this.value.trim())+'</p><button>×</button></div>':'<div class=\\'mut\\' style=\\'font-size:13px\\'>لا يوجد إعلان</div>'" placeholder="مثلاً: تحديث جديد بالتطبيق، أو عطلة العيد…" style="width:100%;border:1px solid var(--line);border-radius:12px;padding:10px;font:inherit;background:var(--soft)">${esc(t)}</textarea>
   <div class="mut" style="font-size:13px;font-weight:700">ما يراه المشترك:</div><div id="an-pv">${t?`<div class="annbar"><span>📢</span><p>${esc(t)}</p><button>×</button></div>`:'<div class="mut" style="font-size:13px">لا يوجد إعلان</div>'}</div>
   <button class="btn y" onclick="annSave()">📢 نشر الإعلان</button>${t?'<button class="btn ghost" onclick="$(\'#an-t\').value=\'\';annSave()">إخفاء الإعلان</button>':''}${backB}`)}
async function annSave(){const t=$('#an-t').value.trim().slice(0,400);if(await setSave('ann',{text:t,at:new Date().toISOString()},t?'نُشر الإعلان ✓':'أُخفي الإعلان')){const b=$('#annbar');if(b)b.remove();annSheet()}}

function ntfSheet(){const n=SETS.notify||{};sheet(shd('🔔 الإشعارات','يوصلك تنبيه فوري لما يسجّل مكتب جديد، أو يضغط مكتب «أرسل الوصل» (طلب تجديد).')+`
   <div class="okbox"><b>✈️ تيليجرام (موصى به: فوري ومجاني)</b><br>١. افتح تيليجرام وابحث عن <b dir="ltr">@BotFather</b> ← أرسل <b dir="ltr">/newbot</b> واختر أي اسم. سيعطيك رمزاً طويلاً (Token)، انسخه هنا.<br>٢. افتح البوت الجديد الذي أنشأته وأرسل له كلمة <b dir="ltr">start</b>.<br>٣. اضغط «جلب المعرّف» ثم «حفظ».</div>
   ${fin('tg-t','رمز البوت (Token)',n.tg_token||'','dir="ltr" placeholder="123456:ABC..."')}
   <div class="row2" style="align-items:end">${fin('tg-c','معرّف المحادثة (Chat ID)',n.tg_chat||'','dir="ltr" inputmode="numeric"')}<button class="btn ghost" style="margin:0" onclick="tgFind()">جلب المعرّف</button></div>
   <label class="ck"><input type="checkbox" id="tg-on" ${n.tg_on?'checked':''}> تفعيل إشعارات تيليجرام</label>
   <div class="row2"><button class="btn ghost" style="margin:0" onclick="tgTest()">إرسال رسالة تجربة</button><button class="btn y" style="margin:0" onclick="ntfSave()">✓ حفظ</button></div>
   <hr style="border:0;border-top:1px solid var(--line);margin:4px 0">
   <div class="okbox" style="background:#EEF5FF;color:#1C3D7A"><b>💬 واتساب (بديل)</b><br>يعمل عبر خدمة CallMeBot المجانية. للتفعيل مرة واحدة: أرسل من واتسابك الرسالة <b dir="ltr">I allow callmebot to send me messages</b> إلى الرقم <b dir="ltr" class="num">+34 644 71 81 99</b>، فيردّ عليك برمز (apikey)، انسخه هنا.</div>
   ${fin('wa-p','رقم واتسابك مع رمز الدولة',n.wa_phone||'9647713275983','dir="ltr" class="num" inputmode="tel"')}
   ${fin('wa-k','الرمز (apikey)',n.wa_key||'','dir="ltr" inputmode="numeric"')}
   <label class="ck"><input type="checkbox" id="wa-on" ${n.wa_on?'checked':''}> تفعيل إشعارات الواتساب</label>
   <div class="row2"><button class="btn ghost" style="margin:0" onclick="waTest()">إرسال رسالة تجربة</button><button class="btn y" style="margin:0" onclick="ntfSave()">✓ حفظ</button></div>
   ${backB}`)}
async function tgFind(){const t=$('#tg-t').value.trim();if(!t)return toast('الصق رمز البوت أولاً');
  try{const r=await fetch('https://api.telegram.org/bot'+encodeURIComponent(t)+'/getUpdates');const d=await r.json();if(!d.ok)throw 0;const u=(d.result||[]).map(x=>x.message||x.my_chat_member||x.channel_post).filter(Boolean).pop();
    if(!u||!u.chat)return toast('أرسل كلمة start للبوت أولاً ثم أعد المحاولة');$('#tg-c').value=String(u.chat.id);toast('تم جلب المعرّف ✓')}catch(e){toast('الرمز غير صحيح أو لا يوجد اتصال')}}
async function tgTest(){const t=$('#tg-t').value.trim(),c=$('#tg-c').value.trim();if(!t||!c)return toast('أدخل الرمز والمعرّف أولاً');
  try{const r=await fetch('https://api.telegram.org/bot'+encodeURIComponent(t)+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:c,text:'✅ تجربة إشعارات لوحة إدارة أسس'})});const d=await r.json();toast(d.ok?'أُرسلت رسالة التجربة ✓ تحقق من تيليجرام':'ما وصلت: تأكد من الرمز والمعرّف')}catch(e){toast('لا يوجد اتصال')}}
function waTest(){const p=$('#wa-p').value.replace(/\D/g,''),k=$('#wa-k').value.trim();if(!p||!k)return toast('أدخل الرقم والرمز أولاً');
  fetch('https://api.callmebot.com/whatsapp.php?phone='+p+'&apikey='+encodeURIComponent(k)+'&text='+encodeURIComponent('✅ تجربة إشعارات لوحة إدارة أسس'),{mode:'no-cors'}).then(()=>toast('أُرسلت ✓ تحقق من الواتساب خلال دقيقة'),()=>toast('لا يوجد اتصال'))}
async function ntfSave(){const v={tg_token:$('#tg-t').value.trim(),tg_chat:$('#tg-c').value.trim(),tg_on:$('#tg-on').checked,wa_phone:$('#wa-p').value.replace(/\D/g,''),wa_key:$('#wa-k').value.trim(),wa_on:$('#wa-on').checked};
  if(v.tg_on&&(!v.tg_token||!v.tg_chat))return toast('أدخل رمز البوت والمعرّف أولاً');if(v.wa_on&&(!v.wa_phone||!v.wa_key))return toast('أدخل الرقم والرمز أولاً');
  if(await setSave('notify',v,(v.tg_on||v.wa_on)?'فُعّلت الإشعارات ✓':'أُوقفت الإشعارات'))ntfSheet()}

const AUD_L={viewas_on:'👁 تفعيل مشاهدة الحسابات',viewas_off:'🚫 إيقاف مشاهدة الحسابات',view:'👁 مشاهدة الحساب',activate:'تفعيل / تجديد',info:'تعديل بيانات',expiry:'ضبط تاريخ الانتهاء',extend:'تمديد مجاني',suspend:'إيقاف',resume:'تشغيل',cancel:'إلغاء التفعيل',password:'كلمة مرور مؤقتة',note:'ملاحظة',delete:'حذف حساب',pay_edit:'تعديل دفعة',pay_del:'حذف دفعة',settings_set:'تغيير الإعدادات',drive_token:'رمز Google Drive'};
async function auditSheet(){sheet(shd('🧾 سجل النشاط','آخر العمليات التي أجريتها على المكاتب والإعدادات.')+`<div id="aud" class="list"><div class="empty">جارٍ التحميل…</div></div>${backB}`);
  if(!ADM.v6){$('#aud').innerHTML=`<div class="empty">🧾 ${NEEDSRV}.<br><small>بعدها يُسجَّل هنا كل تفعيل أو تمديد أو إيقاف أو تعديل دفعة أو إعداد مع وقته.</small></div>`;return}
  const d=await admTry({action:'audit'});const L=d&&d.audit;const el=$('#aud');if(!el)return;
  el.innerHTML=d._err?'<div class="empty">تعذّر التحميل</div>':L.length?L.map(x=>`<div class="li"><div class="mid"><div class="t">${esc(AUD_L[x.action]||x.action)}${x.org_name?' · '+esc(x.org_name):''}</div><div class="s">${esc(x.detail||'')}</div></div><span class="num mut" style="font-size:12px;white-space:nowrap">${bkWhen(x.at)}</span></div>`).join(''):'<div class="empty">🧾 لا توجد عمليات مسجّلة بعد</div>'}

/* --- تعديل وحذف الدفعة (مثل مندوبي) --- */
function payFind(id,org){if(PAYS){const p=PAYS.find(x=>x.id===id);if(p)return p}const o=(ADM.orgs||[]).find(x=>x.id===org);return o&&(o.payments||[]).find(x=>x.id===id)}
function payEdit(id,org){if(!id||!ADM.v6)return toast(NEEDSRV);const p=payFind(id,org);if(!p)return;const o=(ADM.orgs||[]).find(x=>x.id===org)||{};ADM.pe={id,org,m:p.months};
  sheet(shd('✏️ تعديل دفعة',esc(o.name||p.org_name||'')+' · بتاريخ <span class="num">'+bgd(p.created_at)+'</span>')+`
   <div class="mut" style="font-size:13px;font-weight:700">المدة</div><div class="cats" id="pe-m">${[[1,'شهر'],[6,'6 أشهر'],[12,'سنة']].map(([m,t])=>`<button class="${p.months===m?'on':''}" data-k="${m}" onclick="admPick(this);ADM.pe.m=${m};peHint()">${t}</button>`).join('')}</div>
   ${fin('pe-a','المبلغ (دينار)',fmt(p.amount),'class="num" inputmode="numeric" oninput="this.value=fmt(numIn(this.value))"')}
   ${fin('pe-r','رقم الوصل أو ملاحظة',p.receipt||'')}
   <label class="ck"><input type="checkbox" id="pe-adj" checked onchange="peHint()"> عدّل تاريخ الاشتراك تلقائياً بفرق المدة</label>
   <div class="note" id="pe-h" style="margin:0"></div>
   <button class="btn y" onclick="paySave()">✓ حفظ التعديل</button><button class="btn ghost" onclick="${ADM.tab==='pay'&&V.v==='admin'?'closeSheet()':`admSheet('${org}')`}">رجوع</button>`);peHint()}
function peHint(){const p=payFind(ADM.pe.id,ADM.pe.org);const d=ADM.pe.m-p.months,adj=$('#pe-adj').checked;$('#pe-h').innerHTML=!d?'المدة نفسها، ولا يتغيّر تاريخ الانتهاء.':adj?`تاريخ الانتهاء ${d>0?'يزيد':'ينقص'} <b class="num">${Math.abs(d)}</b> ${Math.abs(d)===1?'شهر':'أشهر'}.`:'يبقى تاريخ الانتهاء كما هو.'}
async function paySave(){const a=numIn($('#pe-a').value);const d=await admTry({action:'pay_edit',id:ADM.pe.id,org_id:ADM.pe.org,months:ADM.pe.m,amount:a,receipt:$('#pe-r').value.trim(),adjust:$('#pe-adj').checked});
  if(d._err)return toast(d.msg);toast('تم تعديل الدفعة ✓');await admReload();PAYS=null;await paysLoad();if(ADM.tab==='pay'&&V.v==='admin')closeSheet();else admSheet(ADM.pe.org)}
function payDel(id,org){if(!id||!ADM.v6)return toast(NEEDSRV);const p=payFind(id,org);if(!p)return;
  sheet(`<h3 style="color:var(--red)">🗑️ حذف دفعة</h3><p style="margin:0;line-height:1.9">${esc(p.org_name||'')} · ${esc(p.plan)} · ${moTxt(p.months)} · <b class="num">${fmt(p.amount)}</b> د.ع · <span class="num">${bgd(p.created_at)}</span><br>تُحذف الدفعة من السجل ومن حساب الدخل.</p>
   <label class="ck"><input type="checkbox" id="pd-adj" checked> انقص <span class="num">${p.months}</span> ${p.months===1?'شهر':'أشهر'} من تاريخ انتهاء الاشتراك</label>
   <button class="btn" style="background:var(--red);color:#fff" id="pd-go" onclick="payDelGo(${id},'${org}')">حذف الدفعة</button><button class="btn ghost" onclick="${ADM.tab==='pay'&&V.v==='admin'?'closeSheet()':`admSheet('${org}')`}">رجوع</button>`)}
async function payDelGo(id,org){const b=$('#pd-go');b.disabled=true;b.textContent='لحظة…';const d=await admTry({action:'pay_del',id,org_id:org,adjust:$('#pd-adj').checked});
  if(d._err){b.disabled=false;b.textContent='حذف الدفعة';return toast(d.msg)}toast('حُذفت الدفعة');await admReload();PAYS=null;await paysLoad();if(ADM.tab==='pay'&&V.v==='admin')closeSheet();else admSheet(org)}

/* --- تذكير جماعي --- */
function bulkSheet(){const L=callList();const sent=k=>lsGet('asas_sent_'+k+'_'+today());
  sheet(shd('💬 تذكير جماعي','اضغط «إرسال» بجانب كل مكتب، فيُفتح الواتساب برسالة جاهزة من القوالب. تظهر علامة ✓ بعد الفتح.')+
   (L.length?`<div class="list">${L.map(o=>{const k=akey(o);return `<div class="li"><span class="av" style="background:${AK_C[k]}">${esc((o.owner||o.name||'؟').replace(/^م\.\s*/,'').trim().charAt(0))}</span><div class="mid"><div class="t">${esc(o.name)}</div><div class="s">${ownTxt(o)}</div><div class="s" style="color:${AK_C[k]};font-weight:700">${o.renew?'🔔 طلب تجديد':AK_L[k]+(dLeft(o)>0?' · باقٍ <span class="num">'+dLeft(o)+'</span> يوم':'')}</div></div>
    <a class="chip snd ${sent(o.id)?'done':''}" href="${waTo(o,remindMsg(o))}" target="_blank" rel="noopener" onclick="lsSet('asas_sent_${o.id}_'+today(),'1');this.classList.add('done');this.textContent='✓ فُتح'">${sent(o.id)?'✓ فُتح':'إرسال'}</a></div>`}).join('')}</div>`:'<div class="empty">🎉 لا يوجد من يحتاج تذكير الآن</div>')+
   `<button class="btn ghost" onclick="tplSheet()">✉️ تعديل نص الرسائل</button>${closeB}`)}

/* --- تصدير Excel (CSV يفتح بـ Excel) --- */
function csvOut(name,h,rows){const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';dlText(name,'﻿'+[h].concat(rows).map(r=>r.map(q).join(',')).join('\r\n'),'text/csv;charset=utf-8');toast('تم التنزيل ✓')}
function csvOrgs(){if(!ADM.orgs)return;csvOut('asas-offices-'+today()+'.csv',['المكتب','المهندس','الهاتف','الحالة','الباقة','ينتهي في','الأيام المتبقية','الزبائن','المشاريع','الحركات','المستخدمون','إجمالي المدفوع','آخر دخول','آخر إضافة مبلغ','سُجّل في','ملاحظة'],
  realOrgs().map(o=>[o.name,o.owner,o.phone,AK_L[akey(o)]+(isDorm(o)?' (راكد)':''),o.plan||'',bgd(admEnd(o)),dLeft(o),o.clients||0,o.projects||0,o.entries||0,o.members||0,o.paid_total||0,bgd(o.last_login),bgd(o.last_entry),bgd(o.created_at),o.note||'']))}
async function csvPays(){if(!PAYS)await paysLoad();csvOut('asas-payments-'+today()+'.csv',['التاريخ','المكتب','المهندس','الباقة','المدة (شهر)','المبلغ','الطريقة','الوصل / ملاحظة','من','إلى','مهندس إضافي'],
  realPays().map(p=>[bgd(p.created_at),p.org_name||'',p.owner||'',p.plan,p.months,p.amount,p.method||'',p.receipt||'',bgd(p.from_date),bgd(p.to_date),p.extra_eng||0]))}

/* --- حماية النسخ: Drive أسبوعي، فحص الاسترجاع، تنبيه توقف الموقع --- */
const fresh2=(x,d)=>x&&Date.now()-Date.parse(x)<d*864e5;
function bkToolSheet(){const d=HL.d||{};const rc=d.restore_check,dr=d.drive;if(!HL.d)hlLoad().then(()=>{if($('#bkt'))bkToolSheet()});
  const row=(ic,ok,t,sub,fn)=>`<button class="li" ${fn?`onclick="${fn}"`:''}><div class="ic">${ic}</div><div class="mid"><div class="t">${t}</div><div class="s" style="white-space:normal">${sub}</div></div><b class="${ok===true?'ok':ok===false?'no':'na'} bkm">${ok===true?'✓':ok===false?'✕':'—'}</b></button>`;
  sheet(`<div id="bkt"></div>`+shd('💾 النسخ الاحتياطي','كل طبقات الحماية بمكان واحد.')+`<div class="list">
   ${row('☁️',d.last_backup?(fresh2(d.last_backup,2.2)||!!(d.offsite&&d.offsite.ok&&fresh2(d.offsite.at,2.2))):null,'نسخة يومية على السيرفر','تُؤخذ للمكاتب التي تغيّرت بياناتها، وتُحفظ 30 يوماً'+(d.last_backup?' · آخرها '+agoTxt(d.last_backup):''))}
   ${row('🔐',d.offsite?(d.offsite.ok&&fresh2(d.offsite.at,2.2)):null,'نسخة ليلية مشفّرة (GitHub)','تُحفظ 90 يوماً'+(d.offsite?' · آخرها '+agoTxt(d.offsite.at):''))}
   ${row('🔁',rc?(rc.ok&&fresh2(rc.at,35)):null,'فحص الاسترجاع الشهري',rc?(rc.ok?'آخر فحص ناجح '+agoTxt(rc.at):'<b style="color:var(--red)">فشل آخر فحص</b> · '+agoTxt(rc.at)):'أول كل شهر يتأكد تلقائياً إن النسخة تنفتح وكاملة · يبدأ بعد «ارفع»')}
   ${row('🚨',d.uptime?d.uptime.ok:null,'تنبيه توقف الموقع',d.uptime?(d.uptime.ok?'الموقع شغّال · آخر فحص '+agoTxt(d.uptime.at):'<b style="color:var(--red)">الموقع كان واقف</b> · '+agoTxt(d.uptime.at)):'اضغط للتفاصيل','upSheet()')}
   </div>
   <button class="btn y" onclick="admExport()">⬇️ تنزيل نسخة كاملة على جوالي</button><button class="btn ghost" onclick="offKey()">🔑 مفتاح فك التشفير</button>${backB}`)}
function driveScript(tok){return `// نسخة أسس الأسبوعية إلى Google Drive — لا تشارك هذا السكربت مع أحد
const URL_ = 'https://nlwlopwewqebdawkgtbk.supabase.co/functions/v1/asas-offsite';
const TOKEN = '${tok||'ضع_الرمز_هنا'}';
const KEEP = 8; // عدد النسخ اللي تبقى بالمجلد

function weeklyBackup() {
  const call = (body) => UrlFetchApp.fetch(URL_, {method: 'post', contentType: 'application/json',
    headers: {'x-drive-token': TOKEN}, payload: JSON.stringify(body), muteHttpExceptions: true});
  const r = call({action: 'drive'});
  const ok = r.getResponseCode() === 200;
  let bytes = 0;
  if (ok) {
    const it = DriveApp.getFoldersByName('نسخ أسس');
    const folder = it.hasNext() ? it.next() : DriveApp.createFolder('نسخ أسس');
    const name = 'asas-backup-' + Utilities.formatDate(new Date(), 'Asia/Baghdad', 'yyyy-MM-dd') + '.json.gz.enc';
    const blob = r.getBlob().setName(name); bytes = blob.getBytes().length;
    folder.createFile(blob);
    const files = []; const fi = folder.getFiles(); while (fi.hasNext()) files.push(fi.next());
    files.sort((a, b) => b.getDateCreated() - a.getDateCreated()).slice(KEEP).forEach(f => f.setTrashed(true));
  }
  call({action: 'drive_report', ok: ok, bytes: bytes});
  if (!ok) throw new Error('فشلت نسخة أسس الأسبوعية: ' + r.getResponseCode());
}`}
function driveSheet(tok){sheet(shd('📁 نسخة أسبوعية على Google Drive','سكربت صغير بحسابك على Google يسحب نسخة كاملة مشفّرة كل أسبوع لمجلد «نسخ أسس» بالـ Drive، ويحتفظ بآخر 8 نسخ. نفس «مفتاح فك التشفير» يفتحها. إذا فشلت، يرسل لك Google رسالة بريد تلقائياً.')+`
   <div class="okbox" style="background:#EEF5FF;color:#1C3D7A;line-height:2"><b>الخطوات (مرة واحدة، والأسهل من الحاسبة):</b><br>١. اضغط «إنشاء رمز Drive» تحت، وبعدها «نسخ السكربت».<br>٢. افتح <b dir="ltr">script.google.com</b> بحساب Google مالتك ← «مشروع جديد».<br>٣. امسح الموجود والصق السكربت، واحفظ.<br>٤. اضغط ▶️ «تشغيل» مرة واحدة ووافق على الصلاحيات.<br>٥. من ⏰ «المشغّلات» أضف مشغّل: الدالة <b dir="ltr">weeklyBackup</b> · حسب الوقت · أسبوعي · يوم الجمعة.</div>
   ${tok?`<div class="pwbox num" style="font-size:15px;word-break:break-all">${esc(tok)}</div><p class="note" style="margin:0">احفظه، فلن يظهر مرة أخرى. إنشاء رمز جديد يُلغي القديم.</p>`:`<button class="btn y" onclick="driveTok()">🔑 إنشاء رمز Drive</button>`}
   <textarea id="drv-s" readonly style="width:100%;height:190px;direction:ltr;text-align:left;font:12px/1.5 monospace;border:1px solid var(--line);border-radius:12px;padding:10px;background:var(--soft)">${esc(driveScript(tok))}</textarea>
   <button class="btn ${tok?'y':'ghost'}" onclick="copyTxt($('#drv-s').value,'نُسخ السكربت ✓')">📋 نسخ السكربت</button>
   <button class="btn ghost" onclick="bkToolSheet()">رجوع</button>`)}
async function driveTok(){if(!ADM.v6)return toast(NEEDSRV);const d=await admTry({action:'drive_token'});if(d._err)return toast(d.msg);driveSheet(d.token)}
function upSheet(){const u=HL.d&&HL.d.uptime;sheet(shd('🚨 تنبيه توقف الموقع','لتعرف فور توقف الموقع أو قاعدة البيانات، قبل أن يتصل بك أي مشترك.')+`
   ${u?`<div class="trialbar ${u.ok?'':'end'}"><span>${u.ok?'✅ الموقع شغّال':'⛔ الموقع كان واقف'} · آخر فحص ${agoTxt(u.at)}</span></div>`:''}
   <div class="okbox"><b>فحص تلقائي كل 30 دقيقة (بعد «ارفع»)</b><br>يفحص GitHub الموقع وقاعدة البيانات كل نصف ساعة. إذا توقف أحدهما يصلك تنبيه تيليجرام/واتساب (من «الإشعارات») وبريد من GitHub، وتظهر الحالة هنا.</div>
${backB}`)}

/* --- تأكيد التفعيل للمشترك بعد التجديد --- */
function actDone(id,until,plan){const o=(ADM.orgs||[]).find(x=>x.id===id);if(!o)return;
  sheet(`<h3>✅ تم التفعيل</h3><p class="note" style="margin:0;font-size:14px">${esc(o.name)} · ينتهي <b class="num">${String(until||admEnd(o)).slice(0,10)}</b></p>
   <a class="btn" style="text-decoration:none;background:#25D366;color:#fff" href="${waTo(o,tplFill('done',o,{until,plan}))}" target="_blank" rel="noopener">📲 أرسل له تأكيد بالواتساب</a>
   <button class="btn ghost" onclick="admSheet('${id}')">رجوع لصفحة المكتب</button>`)}

/* --- استرجاع: «المحذوف فقط» أو «الكل» (مثل مكتبي) --- */
var BKD=null;
function bkDelCount(d){let n=0;for(const t of ['clients','projects','entries'])for(const x of (d[t]||[])){if(!x||!x.id||x.del)continue;const r=S[t].find(y=>y.id===x.id);if(!r||r.del)n++}return n}
function bkMode(d){BKD=d;const n=bkDelCount(d);
  sheet(`<h3>↩️ طريقة الاسترجاع</h3><p class="note" style="margin:0">قبل أي استرجاع تُؤخذ نسخة من وضعك الحالي، فلا يضيع شيء.</p>
   <button class="btn y bkopt" ${n?'':'disabled'} onclick="closeSheet();bkRestore(BKD,'del')">♻️ استرجاع المحذوف فقط<small>${n?'يرجّع <b class="num">'+n+'</b> '+(n===1?'عنصر':'عنصر')+' حُذف بعد النسخة، ولا يمسّ باقي بياناتك':'لا يوجد في هذه النسخة شيء محذوف يحتاج إلى استرجاع'}</small></button>
   <button class="btn bkopt" onclick="closeSheet();bkRestore(BKD,'all')">↩️ استرجاع الكل<small>تعود البيانات كما كانت وقت النسخة، وما أُضيف بعدها يُنقل إلى السلة</small></button>
   <button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}

