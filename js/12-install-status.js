/* ===== 1.9.22 (مثل مندوبي): مقاعد المؤسسين الباقية + من ثبّت التطبيق ومن يفتحه من المتصفح ===== */
/* (1) كل مستخدم يبلّغ السيرفر مرة بكل فتح: مثبّت على الشاشة أو متصفح، ونوع الجهاز */
async function appPing(){if(MODE!=='cloud'||!SB||window.__appPinged)return;window.__appPinged=1;
  try{await SB.rpc('asas_app_ping',{p_mode:isInstalled()?'app':'web',p_os:devKind()})}catch(e){}}
const _chkAdmINS=checkAdmin;checkAdmin=async function(){appPing();return _chkAdmINS()};
/* (2) الإدارة: حالة التثبيت لكل مستخدم */
async function insAdmLoad(){try{const{data,error}=await SB.rpc('asas_install_admin');ADM.ins=error?null:(data||[])}catch(e){ADM.ins=null}}
const _admReloadINS=admReload;admReload=async function(){await insAdmLoad();return _admReloadINS()};
const _admLoadINS=admLoad;admLoad=async function(){await Promise.all([insAdmLoad(),ADM.fd?null:fdAdmLoad()]);return _admLoadINS()};
const OS_L={ios:'آيفون',android:'أندرويد',pc:'حاسبة'};
function insOf(m){return !m?'none':m.inst?'app':m.at?'web':'none'}
function insOwner(o){return (ADM.ins||[]).find(m=>m.org===o.id&&m.role==='owner')||null}
function insKey(o){return insOwner(o)?insOf(insOwner(o)):(ADM.ins?'none':'')}
const INS_L={app:'📲 مثبّت',web:'🌐 متصفح فقط',none:'⏳ لم يفتح بعد'};
function insBadge(k){return k?`<span class="ins-b ${k}">${INS_L[k]}</span>`:''}
function insDesc(m){const k=insOf(m);if(k==='none')return 'لم يفتح التطبيق منذ هذا التحديث';const os=OS_L[m.os]||'';
  return k==='app'?`مثبّت على الشاشة${os?' ('+os+')':''}${m.mode==='web'?' · آخر فتح من المتصفح':''} · آخر فتح ${agoTxt(m.at)}`:`يفتحه من المتصفح فقط${os?' ('+os+')':''} · آخر فتح ${agoTxt(m.at)}`}
/* قائمة المكاتب بترتيب مندوبي: مربع المؤسسين، ثم أزرار التصفية بأعدادها، ثم بطاقات مختصرة */
function fdTiles(){const F=ADM.fd;const max=F?F.max:50,left=F?Math.max(0,F.max-F.n):null;
  return `<div class="fdt one"><button onclick="grpSheet('fd')"><span class="h">🏅 المؤسسون</span><span class="v">باقٍ <span class="num">${left==null?'—':left}</span> <small>من <span class="num">${max}</span> مقعداً</small></span><em>‹</em></button></div>`}
/* 1.9.64: اسم المشترك كاملاً، وتحته صاحب المكتب (إن اختلف عن اسم المكتب) ورقم هاتفه */
function ownName(o){const w=String((o&&o.owner)||'').trim();return w&&w!==String(o.name||'').trim()?w:''}
function ownTxt(o){const w=ownName(o),p=String((o&&o.phone)||'').trim();return [w?esc(w):'',p?'<span class="num" dir="ltr">'+esc(p)+'</span>':''].filter(Boolean).join(' · ')}
function ownLine(o){const t=ownTxt(o);return t?`<div class="os own">${t}</div>`:''}
const ORG_AV={stop:'#8b95a7',end:'#B42318',soon:'#C98A00',paid:'#169C55',trial:'#14294A'};
admOrgs=function(){const O=realOrgs();const all=ADM.orgs;ADM.f=ADM.f||'all';
  const isPaid=o=>o.paid_until&&o.paid_until>=o.trial_until;
  const F={all:()=>true,call:isCall,paid:o=>!o.suspended_at&&dLeft(o)>0&&isPaid(o),trial:o=>!o.suspended_at&&dLeft(o)>0&&!isPaid(o),soon:o=>akey(o)==='soon',end:o=>akey(o)==='end',dorm:isDorm,stop:o=>!!o.suspended_at,
    used:o=>(o.entries||0)>0,noent:o=>!(o.entries>0),app:o=>insKey(o)==='app',web:o=>insKey(o)==='web',none:o=>insKey(o)==='none',new:o=>Date.now()-Date.parse(o.created_at)<7*864e5,new24:o=>Date.now()-Date.parse(o.created_at)<864e5,act:o=>!o.suspended_at&&dLeft(o)>0};
  const chips=[['all','الكل'],['call','متابعة'],['paid','مشترك'],['trial','تجريبي'],['soon','ينتهي قريباً'],['end','منتهي'],['dorm','راكد'],['stop','موقوف'],['used','سجّل حركات'],['noent','بلا حركات']]
    .concat(ADM.ins?[['app','📱 مثبّت'],['web','🌐 متصفح'],['none','⏳ لم يفتح']]:[]).concat(ADM.f==='new'?[['new','جدد هذا الأسبوع']]:[]).concat(ADM.f==='new24'?[['new24','جدد (24 ساعة)']]:[]).concat(ADM.f==='act'?[['act','الفعّالون الآن']]:[]);
  const cnt=k=>(k==='all'?all:O).filter(F[k]).length;
  const so=[['pri','الأولوية'],['end','الأقرب انتهاءً'],['new','الأحدث تسجيلاً'],['ent','الأكثر حركات'],['paid','الأكثر دفعاً'],['idle','الأقدم نشاطاً'],['mem','الأكثر مستخدمين'],['proj','الأكثر مشاريع']];
  const pri=o=>({end:1,soon:0,stop:4,trial:2,paid:3})[akey(o)]-(o.renew?1:0);
  const S_={pri:(a,b)=>pri(a)-pri(b)||dLeft(a)-dLeft(b),end:(a,b)=>dLeft(a)-dLeft(b),new:(a,b)=>String(b.created_at).localeCompare(String(a.created_at)),ent:(a,b)=>(b.entries||0)-(a.entries||0),paid:(a,b)=>(b.paid_total||0)-(a.paid_total||0),idle:(a,b)=>idleDays(b)-idleDays(a),mem:(a,b)=>(b.members||0)-(a.members||0),proj:(a,b)=>(b.projects||0)-(a.projects||0)};
  if(!F[ADM.f])ADM.f='all';
  const q=(ADM.q||'').trim();const list=(ADM.f==='all'?all:O).filter(F[ADM.f]).filter(o=>!q||(o.name+' '+o.owner+' '+o.phone).includes(q)).sort(S_[ADM.s]);
  const card=o=>{const k=akey(o),n=dLeft(o),end=[o.trial_until,o.paid_until].filter(Boolean).sort().pop(),fd=fdOf(o.id),ik=insKey(o);
    const ch=k==='paid'?'مشترك':k==='trial'?'تجريبي':AK_L[k];const ini=esc(String(o.owner||o.name||'؟').replace(/^م\.\s*/,'').trim().charAt(0));
    return `<button class="oc" onclick="admSheet('${o.id}')"><span class="av" style="background:${ORG_AV[k]}">${ini}</span><div class="om">
      <div class="ot"><b>${esc(o.name)}</b></div>
      ${ownLine(o)}
      <div class="obd"><span class="ost" style="color:${AK_C[k]};background:${AK_C[k]}1a">${ch}</span>${fd?'<span class="fdb">🏅 مؤسس</span>':''}${isDorm(o)?'<span class="drb">💤 راكد</span>':''}${ik==='app'?'<i title="مثبّت">📱</i>':ik==='web'?'<i title="متصفح فقط">🌐</i>':''}</div>
      <div class="os">حتى <span class="num">${end?bkWhen(end).split(' · ')[0]:'—'}</span>${n>0?' · <span class="num">'+n+'</span> يوماً':''}</div>
      <div class="os">🕒 آخر دخول: ${o.last_login?agoTxt(o.last_login):'لم يدخل بعد'} · <span class="num">${o.entries||0}</span> حركة</div>
      ${o.renew?'<div class="os" style="color:var(--yeld);font-weight:700">🔔 طلب تجديد · <span class="num">'+bkWhen(o.renew).split(' · ')[0]+'</span></div>':''}</div>
      <em>‹</em></button>`};
  return fdTiles()+`<div class="cats oc-f">${chips.map(([k,t])=>`<button class="${ADM.f===k?'on':''}" onclick="ADM.f='${k}';render()">${t} <span class="num">${cnt(k)}</span></button>`).join('')}</div>
   <div class="srow"><div class="fld" style="flex:1;margin:0"><div class="bx"><label for="adm-q">بحث بالاسم أو الرقم</label><input id="adm-q" value="${esc(ADM.q||'')}" oninput="ADM.q=this.value;clearTimeout(ADM.t);ADM.t=setTimeout(()=>{render();const i=$('#adm-q');i.focus();i.setSelectionRange(i.value.length,i.value.length)},300)"></div></div>
    <div class="fld" style="margin:0;min-width:124px"><div class="bx"><label for="adm-s">ترتيب</label><select id="adm-s" onchange="ADM.s=this.value;render()">${so.map(([k,t])=>`<option value="${k}" ${ADM.s===k?'selected':''}>${t}</option>`).join('')}</select></div></div></div>
   ${ADM.f==='call'&&list.length?'<button class="btn" style="background:#25D366;color:#fff" onclick="bulkSheet()">💬 تذكير جماعي للكل</button>':''}
   ${(ADM.f==='web'||ADM.f==='none')&&list.length?`<button class="btn ghost" onclick="grpSheet('${ADM.f}')">💬 أرسل لهم شرح التثبيت</button>`:''}
   <div class="ocl">${list.map(card).join('')||'<div class="card empty">لا توجد نتائج</div>'}</div>
   <div class="row2"><button class="btn ghost" onclick="csvOrgs()">⬇️ تصدير Excel</button><button class="btn ghost" onclick="ADM.orgs=null;PAYS=null;render()">↻ تحديث</button></div>`};
/* قائمة المجموعة عند الضغط على المربع */
let GRP='fd';
function grpRow(o,sub){const ph=String(o.phone||'');return `<div class="gl"><div class="gm" onclick="closeSheet();admSheet('${o.id}')"><b>${esc(o.name)}</b><small>${esc(o.owner||'')} · <span class="num">${esc(ph)}</span></small>${sub?`<small>${sub}</small>`:''}</div>
  <a class="wa" href="${waTo(o,grpMsg(o))}" target="_blank" rel="noopener" aria-label="واتساب">💬</a><a class="tel" href="tel:${ph.replace(/[^\d+]/g,'')}" aria-label="اتصال">📞</a></div>`}
function grpMsg(o){const nm=String(o.owner||'').trim();const hi=`السلام عليكم ${nm||'حضرة المهندس'}،\n`;
  if(GRP==='web'||GRP==='none'){const m=insOwner(o);const os=m&&m.os;
    const ios='• آيفون: افتح الرابط في متصفح Safari، ثم اضغط زر المشاركة ⬆️ في الأسفل، ثم «إضافة إلى الشاشة الرئيسية».';
    const and='• أندرويد: افتح الرابط في متصفح Chrome، ثم اضغط ⋮ في الأعلى، ثم «تثبيت التطبيق».';
    return hi+`لتسهيل استخدام «أسس»، يمكنك تثبيته على شاشة موبايلك ليفتح مثل أي تطبيق، بضغطة واحدة ودون الحاجة إلى المتصفح:\n${os==='ios'?ios:os==='android'?and:ios+'\n'+and}\n\nالرابط: ${APP_URL}\nوإذا احتجت أي مساعدة فأنا حاضر.`}
  return hi+'شكراً لانضمامك إلى «المؤسسين» في أسس. هل تحتاج إلى أي مساعدة في تسجيل أول مشروع أو أول مبلغ؟'}
function grpSheet(k){GRP=k;const O=realOrgs();let h='';
  if(k==='fd'){const F=ADM.fd;const list=(ADM.orgs||[]).filter(o=>fdOf(o.id)).sort((a,b)=>fdOf(a.id).no-fdOf(b.id).no);const left=F?Math.max(0,F.max-F.n):0;
    h=`<h3>🏅 المؤسسون</h3><p class="note" style="margin:0 0 8px">باقٍ <b class="num">${left}</b> مقعداً من <span class="num">${F?F.max:50}</span> · المسجّلون <b class="num">${list.length}</b></p>
     ${list.map(o=>{const f=fdOf(o.id),days=Math.floor((Date.now()-Date.parse(o.created_at))/864e5),idle=!f.used&&!(o.entries>0);
       return grpRow(o,`مؤسس رقم <span class="num">${f.no}</span> · ${idle?`<b style="color:var(--red)">⚠️ لم يسجّل أي مبلغ بعد${days>0?' (سجّل '+agoTxt(o.created_at)+')':''}</b>`:`<span class="num">${o.entries||0}</span> حركة`}${ADM.ins?' · '+insBadge(insKey(o)):''}`)}).join('')||'<div class="empty">لا يوجد مؤسسون بعد</div>'}`}
  else{const c={app:[],web:[],none:[]};O.forEach(o=>{const kk=insKey(o);if(kk)c[kk].push(o)});
    const tb=(t,l)=>`<button class="${k===t?'on':''}" onclick="grpSheet('${t}')">${l} <span class="num">${c[t].length}</span></button>`;
    h=`<h3>📲 تثبيت التطبيق</h3>${ADM.ins?'':'<div class="srvnote">يعمل بعد «ارفع»: يبدأ التسجيل من أول فتح للتطبيق بعد التحديث.</div>'}
     <div class="gl-t">${tb('app','📲 مثبّت')}${tb('web','🌐 متصفح فقط')}${tb('none','⏳ لم يفتح')}</div>
     <p class="note" style="margin:0 0 6px">${k==='app'?'فتحوا أسس من أيقونته على الشاشة.':k==='web'?'يفتحون أسس من المتصفح فقط. اضغط 💬 لترسل لهم شرح التثبيت.':'لم يفتحوا التطبيق منذ هذا التحديث، فلا نعرف حالتهم بعد.'}</p>
     ${c[k].sort((a,b)=>String((insOwner(b)||{}).at||'').localeCompare(String((insOwner(a)||{}).at||''))).map(o=>grpRow(o,insDesc(insOwner(o)))).join('')||'<div class="empty">لا يوجد</div>'}`}
  sheet(h+'<button class="btn ghost" onclick="closeSheet()">إغلاق</button>')}
/* صفحة المكتب: حالة التثبيت لكل مستخدم */
const _admSheetINS=admSheet;admSheet=function(id,tab){_admSheetINS(id,tab);const o=(ADM.orgs||[]).find(x=>x.id===id);const h=document.querySelector('#layer .sheet h3');
  if(!o||!h||document.querySelector('#layer .ins-adm'))return;const ms=(ADM.ins||[]).filter(m=>m.org===id).sort((a,b)=>(b.role==='owner')-(a.role==='owner'));
  const bk=`💾 ${o.last_backup?'آخر نسخة احتياطية <span class="num">'+bkWhen(o.last_backup).split(' · ')[0]+'</span> · <span class="num">'+o.backups+'</span> نسخة':'<span style="color:var(--red)">لا توجد نسخة احتياطية</span>'}`;
  let el=h;while(el.parentElement&&!el.parentElement.classList.contains('sheet'))el=el.parentElement;const at=document.querySelector('#layer .fd-adm')||el;
  at.insertAdjacentHTML('afterend',`<div class="ins-adm">${ms.length?'<b>📲 تثبيت التطبيق</b>':''}${ms.map(m=>`<br>${insBadge(insOf(m))} ${esc(m.name||'')}${m.role==='owner'?' (صاحب الحساب)':''}: <small style="color:var(--mut)">${insDesc(m)}</small>`).join('')}${ms.length?'<br>':''}${bk}</div>`)};
