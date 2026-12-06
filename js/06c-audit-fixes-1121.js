'use strict';
/* ===== بعد الفحص (2026-11-21): حدود الباقة، طلب التجديد بالباقة، أيام الراكد، بطاقة المكتب بتبويبات ===== */
const LIM={'فرد':{u:1,p:5},'فريق':{u:4,p:15},'مكتب':{u:15,p:0}};
function usage(o){const paid=o.paid_until&&o.paid_until>=o.trial_until;const pl=paid&&LIM[o.plan]?o.plan:'فريق';const L=LIM[pl];
  const u=L.u+(pl==='مكتب'?(o.extra_eng||0):0),pr=o.active_projects!=null?o.active_projects:(o.projects||0);
  return {pl,trial:!paid,u,used:o.members||0,p:L.p,pr}}
const pct=(a,b)=>b?a/b:0;
function useBox(l,a,b){const full=b&&a>=b,near=b&&pct(a,b)>=.8;return `<div class="ab${full?' warn':near?' near':''}"><span>${l}</span><b><span class="num">${a}</span>${b?` <small>من <span class="num">${b}</span></small>`:' <small>· غير محدود</small>'}</b>${b?`<i class="ub"><i style="width:${Math.min(100,Math.round(pct(a,b)*100))}%"></i></i>`:''}</div>`}
/* طلب التجديد: الباقة والمدة اللي اختارها المشترك تنحفظ ويا الطلب */
function renewOf(o){if(!o.renew)return null;const m=/\[plan:([^;\]]+);m:(\d+)(?:;x:(\d+))?\]/.exec(o.renew_note||'');return {at:o.renew,plan:m?m[1]:null,months:m?+m[2]:null,x:m&&m[3]?+m[3]:0}}
const moTxt=m=>m===12?'سنة':m===1?'شهر':m+' أشهر';
function planPrice(pl,m,x){const P=SETS.prices[pl]||{},A=SETS.addon||{};return (+P[m]||0)+(pl==='مكتب'?(x||0)*(+A[m]||0):0)}
var SUBP={pl:'فريق',m:12};
const _subSheetUA=subSheet;
subSheet=function(){_subSheetUA();if(MODE!=='cloud')return;const a=document.querySelector('#layer a.btn.y[onclick*="renewReq"]');if(!a)return;
  if(S.sub&&S.sub.plan&&LIM[S.sub.plan])SUBP.pl=S.sub.plan;
  a.insertAdjacentHTML('beforebegin',`<div class="card spick" style="padding:12px 14px"><b>اختر الباقة التي تريدها</b>
    <div class="cats" id="sp-pl">${['فرد','فريق','مكتب'].map(k=>`<button data-k="${k}" class="${SUBP.pl===k?'on':''}" onclick="SUBP.pl='${k}';spSet()">${k}</button>`).join('')}</div>
    <div class="cats" id="sp-m">${[1,6,12].map(m=>`<button data-k="${m}" class="${SUBP.m===m?'on':''}" onclick="SUBP.m=${m};spSet()">${moTxt(m)}</button>`).join('')}</div>
    <div id="sp-sum" class="note" style="margin:0;font-size:14.5px"></div></div>`);spSet()};
function spSet(){document.querySelectorAll('#sp-pl button').forEach(b=>b.classList.toggle('on',b.dataset.k===SUBP.pl));document.querySelectorAll('#sp-m button').forEach(b=>b.classList.toggle('on',+b.dataset.k===SUBP.m));
  const amt=planPrice(SUBP.pl,SUBP.m,0);const s=$('#sp-sum');if(s)s.innerHTML=`المبلغ: <b class="num">${fmt(amt)}</b> دينار · حوّله وأرسل الوصل`;
  const a=document.querySelector('#layer a.btn.y[onclick*="renewReq"]');if(a)a.href='https://wa.me/'+waNum(PLATFORM.contact)+'?text='+encodeURIComponent('مرحباً، أرغب بالاشتراك في أسس\nالمكتب: '+(S.co.short||S.co.name||'')+'\nرقمي: '+(ME.phone||'')+'\nالباقة: '+SUBP.pl+' · '+moTxt(SUBP.m)+' · '+fmt(amt)+' دينار\n(الوصل مرفق)')}
renewReq=function(){if(MODE==='cloud'&&CAN.admin)SB.rpc('asas_renew_request',{p_org:ME.org,p_note:(S.co.short||S.co.name||'')+' [plan:'+SUBP.pl+';m:'+SUBP.m+']'}).then(()=>{},()=>{})};
/* أيام الراكد تتعدّل */
function followSheet(){const d=dormD();sheet(shd('💤 المكاتب الراكدة','يُعدّ المكتب راكداً إذا لم يدخل ولم يسجّل أي مبلغ أكثر من هذا العدد من الأيام، ويظهر لك في النظرة العامة لتراسله.')+`
   <div class="cats" id="fl-d">${[7,10,14,21,30].map(n=>`<button class="${n===d?'on':''}" data-k="${n}" onclick="this.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===this))"><span class="num">${n}</span> يوم</button>`).join('')}</div>
   <button class="btn y" onclick="followSave()">✓ حفظ</button>${backB}`)}
async function followSave(){const b=$('#fl-d button.on');if(!b)return;if(await setSave('follow',{dorm:+b.dataset.k},'حُفظ ✓'))closeSheet(),render()}
/* بطاقة المكتب: تبويبات */
ADM.st='info';
admSheet=function(id,tab){const o=ADM.orgs.find(x=>x.id===id);if(!o)return;if(ADM.cur!==id&&!tab)ADM.st='info';if(tab)ADM.st=tab;ADM.cur=id;
  const[st]=admState(o);const u=admEnd(o);const paid=o.paid_until&&o.paid_until>=o.trial_until;
  const B=o.suspended_at?['موقوف','r']:dLeft(o)<=0?['منتهي','r']:paid?['فعّال · '+(o.plan||'مشترك'),'g']:['تجريبي','y'];
  const ago=t=>t?agoTxt(t):'—';const box=(l,v,cl)=>`<div class="ab${cl?' '+cl:''}"><span>${l}</span><b>${v}</b></div>`;
  const last=(o.payments||[]).find(p=>p.months>0);const R=renewOf(o);const U=usage(o);const T=ADM.st;
  const tabs=[['info','معلومات'],['sub','الاشتراك'],['pay','الدفعات'],['acc','الحساب']];
  let body='';
  if(T==='info')body=`<div class="agrid">
    ${box('الهاتف','<span class="num">'+esc(o.phone)+'</span>')}
    ${box('ينتهي في','<span class="num">'+u.slice(0,10)+'</span>',dLeft(o)<=7?'warn':'')}
    ${useBox('المستخدمون'+(U.trial?' (حد التجربة)':''),U.used,U.u)}
    ${useBox(o.active_projects!=null?'المشاريع الفعّالة':'المشاريع',U.pr,U.p)}
    ${box('آخر دخول',ago(o.last_login))}
    ${box('آخر إضافة مبلغ',ago(o.last_entry))}
    ${box('الزبائن','<span class="num">'+(o.clients||0)+'</span>')}
    ${box('عدد الحركات المسجلة','<span class="num">'+(o.entries||0)+'</span>')}
    ${box('إجمالي ما دفعه','<span class="num">'+fmt(o.paid_total||0)+'</span> د.ع')}
    ${box('تاريخ التسجيل','<span class="num">'+o.created_at.slice(0,10)+'</span>')}</div>
   ${U.p&&U.pr>=U.p*.8||U.used>=U.u?`<div class="okbox" style="background:#FFF6DC;color:#7A5300">📈 قرّب من حد باقته${U.trial?' (التجربة بحدود باقة فريق)':''}. فرصة تعرض عليه ${U.pl==='فرد'?'باقة فريق':U.pl==='فريق'?'باقة مكتب':'مهندس إضافي'}.</div>`:''}
   <div class="stopt"><b>✏️ الاسم والهاتف</b>
    <div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="adm-on">اسم المكتب / الشركة</label><input id="adm-on" value="${esc(o.name)}"></div></div>
    <div class="row2"><div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="adm-ow">اسم المهندس</label><input id="adm-ow" value="${esc(o.owner)}"></div></div>
    <div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="adm-ph">الهاتف (رقم الدخول · الرقم الدولي يبدأ بـ +)</label><input id="adm-ph" class="num" inputmode="tel" value="${esc(o.phone)}" style="text-align:right" dir="ltr"></div></div></div>
    <button class="btn ghost" style="margin:0" onclick="admDo('${id}','info',{name:$('#adm-on').value,owner:$('#adm-ow').value,phone:$('#adm-ph').value},'حُفظت البيانات ✓')">حفظ البيانات</button></div>
   <div class="stopt"><b>📝 ملاحظة (تظهر لك فقط)</b>
    <textarea id="adm-note" placeholder="مثلاً: وعد بالدفع يوم الخميس" style="width:100%;min-height:70px;border-radius:12px;border:1px solid var(--line);padding:10px;font:inherit;background:var(--soft)">${esc(o.note||'')}</textarea>
    <button class="btn ghost" style="margin:0" onclick="admDo('${id}','note',{note:$('#adm-note').value},'حُفظت الملاحظة ✓',1)">حفظ الملاحظة</button></div>`;
  if(T==='sub'){const pl=R&&R.plan||o.plan||'فرد',mo=R&&R.months||12;body=`
   ${R&&R.plan?`<div class="stopt rq"><b>📩 طلب تجديد · ${agoTxt(R.at)}</b><div style="font-size:15px">اختار: <b>${esc(R.plan)} · ${moTxt(R.months)}</b> · <b class="num">${monU(planPrice(R.plan,R.months,R.x,R.a),'د.ع')}</b></div><div class="mut" style="font-size:13px">تأكد إن الوصل وصلك على الواتساب قبل التفعيل.</div>
     <button class="btn y" style="margin:0" onclick="admReq('${id}')">✓ تفعيل الطلب</button></div>`:''}
   <div class="stopt"><b>📅 مدة الاشتراك</b>
    <div class="mut" style="font-size:14px">الحالة: ${st}</div>
    <div class="row2" style="align-items:end"><div>${dpk('adm-exp',u.slice(0,10))}</div><button class="btn ghost" style="margin:0" onclick="admDo('${id}','expiry',{date:$('#adm-exp').value},'تم ضبط تاريخ الانتهاء ✓')">ضبط التاريخ</button></div>
    <div class="mut" style="font-size:14px">تمديد مجاني (هدية أو تعويض):</div>
    <div class="cats">${[7,15,30].map(d=>`<button onclick="admDo('${id}','extend',{days:${d}},'تم التمديد ${d} يوماً ✓')">+ <span class="num">${d}</span> يوم</button>`).join('')}</div>
    ${last&&!(R&&R.plan)?`<button class="btn y" style="margin:0" onclick="admRenew('${id}')">🔄 تجديد بنفس الباقة · ${esc(last.plan)} · ${moTxt(last.months)} · <span class="num">${fmt(last.amount)}</span> د.ع</button>`:''}</div>
   <details class="stopt" ${last||R&&R.plan?'':'open'}><summary><b>⭐ تفعيل باقة أخرى</b></summary>
    <div class="cats" id="adm-plan">${['فرد','فريق','مكتب'].map(k=>`<button class="${pl===k?'on':''}" data-k="${k}" onclick="admPick(this,'plan')">${k}</button>`).join('')}</div>
    <div class="cats" id="adm-months">${[[1,'شهر'],[6,'6 أشهر'],[12,'سنة']].map(([m,t])=>`<button class="${m===mo?'on':''}" data-k="${m}" onclick="admPick(this,'months')">${t}</button>`).join('')}</div>
    <div id="adm-xwrap" style="display:flex;align-items:center;gap:10px;justify-content:space-between;background:var(--soft);border-radius:12px;padding:10px 12px"><div><b style="font-size:14px">مهندسون إضافيون</b><div class="mut" style="font-size:12.5px;line-height:1.7">للمهندس: ${addonTxt()}</div></div><div style="display:flex;align-items:center;gap:8px"><button class="chip n" style="font-size:18px;min-width:40px;min-height:40px" onclick="admX(1)">+</button><b id="adm-xv" class="num" style="font-size:18px;min-width:22px;text-align:center">${o.extra_eng||0}</b><button class="chip n" style="font-size:18px;min-width:40px;min-height:40px" onclick="admX(-1)">−</button></div><input type="hidden" id="adm-x" value="${o.extra_eng||0}"></div>
    <div class="cats" id="adm-method"><button class="on" data-k="ماستر كارد" onclick="admPick(this,'method')">ماستر كارد</button></div>
    <div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="adm-rc">رقم الوصل أو ملاحظة (اختياري)</label><input id="adm-rc" class="num" style="text-align:right"></div></div>
    <div class="note" id="adm-sum" style="margin:0;font-size:14px"></div>
    <button class="btn y" style="margin:0" onclick="admActivate('${id}')">✓ تفعيل الاشتراك</button></details>`}
  if(T==='pay'){const ps=o.payments||[];body=`<div class="stopt"><b>💳 الدفعات</b>${ps.length?ps.map(p=>p.months>0?`<div class="opay"><div><b>${esc(p.plan)} · ${moTxt(p.months)}${p.extra_eng?' · +'+p.extra_eng+' مهندس':''}</b><small>${bgd(p.created_at)} · ${esc(p.method||'')}${p.receipt?' · '+esc(p.receipt):''} · حتى <span class="num">${p.to_date.slice(0,10)}</span></small></div><em class="num">${fmt(p.amount)}</em><span class="pbt"><button onclick="payEdit(${p.id||0},'${id}')">✏️ تعديل</button><button class="r" onclick="payDel(${p.id||0},'${id}')">🗑 حذف</button></span></div>`:`<div class="opay x"><div><b>أُلغي التفعيل</b><small class="num">${p.created_at.slice(0,10)}</small></div></div>`).join(''):'<div class="mut" style="font-size:14px">لا توجد دفعات مسجّلة</div>'}
    ${PAYS&&PAYS.part||!ADM.v6?'<div class="fn">تظهر آخر 5 دفعات. التعديل والحذف بعد «ارفع».</div>':''}</div>`}
  if(T==='acc')body=`<div class="aacts">
    ${o.suspended_at?`<button class="ok" onclick="admAsk('${id}','resume')">▶️ تشغيل الحساب</button>`:`<button class="warnb" onclick="admAsk('${id}','suspend')">⏸️ إيقاف مؤقت</button>`}
    <button onclick="admAsk('${id}','password')">🔑 كلمة مرور مؤقتة</button></div>
    <div class="fn" style="margin:-2px 2px 0">الإيقاف: يصبح الحساب للعرض فقط، وتبقى البيانات. يمكنك إعادته متى شئت.</div>
   <div class="dz"><b>منطقة الخطر</b>
    <button class="bad" ${paid?'':'disabled'} onclick="admAsk('${id}','cancel')">✖️ إلغاء التفعيل${paid?'':' (ليس لديه اشتراك مدفوع)'}</button>
    <button class="bad" onclick="admDelAsk('${id}')">🗑️ حذف الحساب نهائياً</button></div>`;
  sheet(`<div class="ahd"><div class="av">${esc((o.owner||o.name||'؟').replace(/^م\.\s*/,'').trim().charAt(0))}</div><div style="flex:1;min-width:0"><h3 style="margin:0">${esc(o.owner||'—')}</h3><div class="mut" style="font-size:14px">${esc(o.name)}</div><span class="badge ${B[1]}">${B[0]}</span>${R?` <span class="badge y">📩 طلب تجديد</span>`:''}</div>
    <a class="ib wa" style="width:46px;height:46px" href="${waTo(o,remindMsg(o))}" target="_blank" rel="noopener" aria-label="رسالة واتساب">💬</a></div>
   ${o.suspended_at?`<div class="trialbar end"><span>⛔ الحساب موقوف منذ <span class="num">${o.suspended_at.slice(0,10)}</span> · للعرض فقط</span></div>`:''}
   <div class="otabs">${tabs.map(([k,l])=>`<button class="${T===k?'on':''}" onclick="admSheet('${id}','${k}')">${l}${k==='sub'&&R?' •':''}</button>`).join('')}</div>
   ${body}
   <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`);
  if(T==='sub'){admYears();admSum()}}
function admReq(id){const o=ADM.orgs.find(x=>x.id===id);const R=renewOf(o);if(!R||!R.plan)return;const amt=planPrice(R.plan,R.months,R.x);
  admConfirm(`✓ تفعيل طلب ${esc(o.owner||o.name)}`,`باقة <b>${esc(R.plan)}</b> لمدة <b>${moTxt(R.months)}</b> بمبلغ <b class="num">${monU(amt,'د.ع')}</b> (ماستر كارد).<br>المدة تبدأ من نهاية اشتراكه الحالي.`,'تفعيل',
    ()=>admDo(id,'activate',{plan:R.plan,months:R.months,method:'ماستر كارد',receipt:'طلب تجديد',extra_eng:R.x||0},'تم التفعيل ✓'),'y')}
admBack=function(){if(ADM.cur)admSheet(ADM.cur,ADM.st);else closeSheet()};

/* --- الإقلاع --- */
function offUid(se){if(!(se||navigator.onLine===false))return null;if(se&&!isNetErr(se))return null; // الجلسة محفوظة لكن لا يوجد نت لتجديدها
  try{const a=JSON.parse(localStorage.getItem('asas-auth')||'null');const id=a&&(a.user||(a.currentSession||{}).user||{}).id;if(id&&(localStorage.getItem('asas_c_'+id)||true))return id}catch(e){}return null}

