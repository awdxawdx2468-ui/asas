'use strict';
/* ===== التقرير الشهري للمهندس ===== */
const MONTHS=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
function monthName(ym){const[y,m]=ym.split('-');return (+m)+'/'+y}
function monthData(ym){const rows={};let inn=0,out=0,fee=0;const byCat={};
  const firstIn={};for(const e of live(S.entries).filter(e=>e.kind==='in').sort((a,b)=>a.date.localeCompare(b.date)))if(!firstIn[e.pid])firstIn[e.pid]=e.date;
  for(const e of live(S.entries)){const p=P(e.pid);if(!p||p.del||!e.date.startsWith(ym))continue;
    const r=rows[p.id]||(rows[p.id]={p,inn:0,out:0,fee:0,fixed:false});
    if(e.kind==='in'){r.inn+=e.amt;inn+=e.amt;if(p.feeType==='pct'){const f=feePct(p,e);r.fee+=f;fee+=f}}
    else{r.out+=e.amt;out+=e.amt;byCat[e.cat]=(byCat[e.cat]||0)+e.amt}}
  for(const p of live(S.projects))if(p.feeType!=='pct'&&+p.feeVal&&firstIn[p.id]&&firstIn[p.id].startsWith(ym)){const r=rows[p.id]||(rows[p.id]={p,inn:0,out:0,fee:0});r.fee+=+p.feeVal;r.fixed=true;fee+=+p.feeVal}
  return{rows:Object.values(rows).sort((a,b)=>b.inn-a.inn||b.out-a.out),inn,out,fee,byCat}}
function prevYm(ym){const[y,m]=ym.split('-').map(Number);const d=new Date(y,m-2,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
function showMonthly(ym){if(!/^\d{4}-\d{2}$/.test(ym||''))return toast('اكتب الشهر هكذا: 2026-11');
  const d=monthData(ym),pv=monthData(prevYm(ym));const net=d.inn-d.out-d.fee;
  const delta=(a,b)=>!b?'':`<small class="${a>=b?'g':'r'}">${a>=b?'▲':'▼'} ${Math.abs(Math.round((a-b)/b*100))}%</small>`;
  const html=docHead('التقرير الشهري',`<span class="num">${monthName(ym)}</span>`)+`<div class="st-b">
   ${stKpis([['المقبوض من الزبائن',d.inn],['المصروف على المشاريع',d.out],['أتعاب المهندس',d.fee],['الصافي بعد الأتعاب',net,net<0?'neg':'']])}
   <div class="mcmp">مقارنة بالشهر السابق (${monthName(prevYm(ym))}): المقبوض <b class="num">${fmt(pv.inn)}</b> ${delta(d.inn,pv.inn)} · المصروف <b class="num">${fmt(pv.out)}</b> ${delta(d.out,pv.out)} · الأتعاب <b class="num">${fmt(pv.fee)}</b> ${delta(d.fee,pv.fee)}</div>
   <div class="st-h3">حسب المشروع</div>
   <table class="t"><thead><tr><th>ت</th><th>الزبون</th><th>المشروع</th><th class="n">المقبوض</th><th class="n">المصروف</th><th class="n">الأتعاب</th><th class="n">الصافي</th></tr></thead><tbody>
   ${d.rows.map((r,i)=>{const c=C(r.p.cid)||{};const n=r.inn-r.out-r.fee;return `<tr><td>${i+1}</td><td>${esc(c.name||'')}</td><td>${esc(r.p.name)}</td><td class="n g">${fmt(r.inn)}</td><td class="n r">${fmt(r.out)}</td><td class="n">${fmt(r.fee)}${r.fixed?' <span class="mut">(مقطوعة)</span>':''}</td><td class="n ${n<0?'r':''}">${sfmt(n)}</td></tr>`}).join('')||'<tr><td colspan="7" style="text-align:center">لا توجد حركات في هذا الشهر</td></tr>'}
   <tr class="tot"><td colspan="3">المجموع</td><td class="n">${fmt(d.inn)}</td><td class="n">${fmt(d.out)}</td><td class="n">${fmt(d.fee)}</td><td class="n">${sfmt(net)}</td></tr></tbody></table>
   ${d.out?`<div class="keep"><div class="st-h3">المصروف حسب البند</div>${stDonut(d.byCat,d.out)}</div>`:''}
   <div class="st-note">الأتعاب بالنسبة تُحسب من مقبوضات هذا الشهر، والأتعاب المقطوعة تُحسب في شهر أول دفعة من المشروع.</div>
  </div>`;
  docOpen('التقرير الشهري '+monthName(ym),html,{no:ym,who:S.co.short||'',sigs:['المحاسب','المهندس المشرف','المدقق']})}

/* --- المساعدون --- */
VIEWS.members=()=>`<header class="top short"><div class="hdr"><div><h1>فريق العمل</h1><p id="seatinfo">${esc(seatInfo())}</p></div><button class="back" onclick="go('more')">→</button></div></header>
  <div class="wrap" style="margin-top:14px">
   <button class="btn y" onclick="memberSheet()">+ إضافة مستخدم</button>
   <div class="list" id="mlist">${memberRows()}</div>
   <div class="card" style="padding:12px 14px;font-size:13px;line-height:1.9"><b>الصلاحيات</b><br>
    <b>مهندس:</b> يضيف ويعدّل ويحذف الزبائن والمشاريع والمبالغ ويطبع الكشوف، ولا يغيّر هوية الشركة أو الفريق.<br>
    <b>مساعد:</b> يضيف ويعدّل الزبائن والمشاريع والمبالغ ويطبع الكشوف، ولا يحذف.<br>
    <b>مشاهدة فقط:</b> يعرض الكشوف ويطبعها فقط.<br><b>صاحب الحساب:</b> جميع الصلاحيات.</div>
  </div>`;
function seatInfo(){if(IS_ADMIN)return 'حساب الإدارة · بلا حدود للمهندسين والمساعدين والمشاريع';const paid=S.sub&&S.sub.paid&&S.sub.plan;const pl=paid?S.sub.plan:'فريق';const L=({'فرد':[0,0],'فريق':[(paid&&S.sub.xe||0),3+(paid&&S.sub.xa||0)],'مكتب':[4+(paid&&S.sub.xe||0),10+(paid&&S.sub.xa||0)]}[pl]||[0,3]).slice();
  const e=MEMBERS.filter(m=>m.role!=='owner'&&m.is_engineer).length,a=MEMBERS.filter(m=>m.role!=='owner'&&!m.is_engineer).length;
  return (paid?'باقة '+pl:'الفترة التجريبية (حدود باقة فريق)')+' · المهندسون '+(1+e)+'/'+(1+L[0])+' · المساعدون '+a+'/'+L[1]}
function memberRows(){if(!MEMBERS.length)return '<div class="empty">لحظة…</div>';
  return MEMBERS.map(m=>`<div class="li ${m.active?'':'off'}"><div class="ic">${m.role==='owner'?'⭐':roleOf(m)==='engineer'?'👷':'🧑‍💼'}</div><div class="mid"><div class="t">${esc(m.name)}${m.user_id===ME.uid?' (أنت)':''}</div>
    <div class="s"><span class="num">${esc(m.phone||'')}</span> · ${ROLE_N[roleOf(m)]}${m.active?'':' · موقوف'}</div></div>
    ${m.role==='owner'?'':`<button class="chip n" onclick="memberSheet('${m.user_id}')">تعديل</button>`}</div>`).join('')}
async function loadMembers(){const{data}=await SB.from('asas_members').select('user_id,role,name,phone,active,created_at,is_engineer,projects').eq('org_id',ME.org).order('created_at');MEMBERS=data||[];const l=$('#mlist');if(l)l.innerHTML=memberRows();const si=$('#seatinfo');if(si)si.textContent=seatInfo()}
const _render=render;render=function(){_render();if(V.v==='members'&&MODE==='cloud')loadMembers();ensureBadge();trialBar();adminBtn();netBar();if(typeof SETS!=='undefined'){annBar();if(MODE==='cloud'&&ME&&ME.org&&!SETS.tried)setsLoad()}};
function trialBar(){const n=subLeft();if(n!==null&&S.sub.susp&&V.v==='home'&&!$('#trialbar')){const w=$('#app .wrap');if(!w)return;const d=document.createElement('div');d.id='trialbar';d.className='trialbar end';d.innerHTML=`<span>⛔ الحساب موقوف مؤقتاً من إدارة أسس. بياناتك محفوظة وللعرض فقط</span><a href="https://wa.me/964${PLATFORM.contact.replace(/^0/,'')}" target="_blank" rel="noopener" style="border:0;border-radius:10px;padding:6px 12px;background:#B42318;color:#fff;text-decoration:none;white-space:nowrap">تواصل</a>`;const sy=$('#sync');if(sy&&sy.parentNode===w)sy.after(d);else w.prepend(d);return}if(n===null||V.v!=='home'||S.sub.susp||(S.sub.paid&&n>7)||(!S.sub.paid&&n>30))return;const w=$('#app .wrap');if(!w||$('#trialbar'))return;
  const d=document.createElement('div');d.id='trialbar';d.className='trialbar'+(n<=0?' end':'');
  d.innerHTML=n<=0?`<span>انتهت ${S.sub.paid?'مدة الاشتراك':'الفترة التجريبية'}. الحساب للعرض فقط</span><button onclick="subSheet()">اشترك</button>`:`<span>${S.sub.paid?'الاشتراك':'الفترة التجريبية المجانية'}: متبقٍّ <span class="num">${n}</span> يوماً</span><button onclick="subSheet()">الاشتراك</button>`;
  const sy=$('#sync');if(sy&&sy.parentNode===w)sy.after(d);else w.prepend(d)}
function adminBtn(){if(!IS_ADMIN||V.v!=='home'||$('#admbtn'))return;const w=$('#app .wrap');if(!w)return;
  const b=document.createElement('button');b.id='admbtn';b.className='btn';b.style.cssText='background:var(--navy);color:#fff;margin:0 0 4px';b.innerHTML='🛠️ لوحة إدارة أسس';b.onclick=()=>go('admin');
  const t=$('#trialbar')||$('#sync');if(t&&t.parentNode===w)t.after(b);else w.prepend(b)}
function ensureBadge(){if(['home','more'].includes(V.v)&&!$('#sync')){const bell=$('#app header .ib');const b=document.createElement('div');b.id='sync';
  if(bell){const col=document.createElement('div');col.className='bellcol';bell.replaceWith(col);col.appendChild(bell);col.appendChild(b)}
  else{const h=$('#app header .hdr');if(h){b.classList.add('inhdr');h.appendChild(b)}else{const w=$('#app .wrap');if(w)w.prepend(b)}}}syncBadge()}
const roleSel=(v)=>`<div class="fld"><div class="bx"><label for="m-role">الصلاحية</label><select id="m-role"><option value="engineer" ${v==='engineer'?'selected':''}>مهندس (يضيف ويعدّل ويحذف)</option><option value="assistant" ${v==='assistant'?'selected':''}>مساعد (يضيف ويعدّل)</option><option value="viewer" ${v==='viewer'?'selected':''}>مشاهدة فقط</option></select></div><span class="mut">▾</span></div>`;
function memberSheet(id){const m=id?MEMBERS.find(x=>x.user_id===id):null;
  if(!m)return sheet(`<h3>إضافة مستخدم</h3>
   <div class="fld"><div class="bx"><label for="m-name">الاسم</label><input id="m-name" placeholder="م. أحمد كريم"></div></div>
   <div class="fld"><div class="bx"><label for="m-ph">رقم الموبايل</label><input id="m-ph" class="num" inputmode="tel" placeholder="${ccPh(officeCC())}" style="text-align:right"></div>${ccPick('m-ph',officeCC())}</div>
   <div class="fld"><div class="bx"><label for="m-pw">كلمة السر</label><input id="m-pw" class="num" value="${Math.random().toString().slice(2,8)}" style="text-align:right"></div></div>
   ${roleSel('assistant')}<p class="note">أرسل الرقم وكلمة السر إلى المستخدم ليتمكّن من الدخول من هاتفه.</p>
   <button class="btn" onclick="memberAdd()"><span class="ck">✓</span> إضافة</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`);
  sheet(`<h3>${esc(m.name)}</h3><p class="note"><span class="num">${esc(m.phone||'')}</span></p>${roleSel(m.is_engineer?'engineer':m.role)}
   <button class="btn" onclick="memberAct('update','${id}',{role:$('#m-role').value})"><span class="ck">✓</span> حفظ الصلاحية</button>
   <div class="fld"><div class="bx"><label for="m-pw">كلمة سر جديدة</label><input id="m-pw" class="num" style="text-align:right" placeholder="6 أحرف على الأقل"></div></div>
   <button class="btn ghost" onclick="const p=$('#m-pw').value;if(p.length<6)return toast('كلمة السر 6 أحرف على الأقل');memberAct('password','${id}',{password:p})">تغيير كلمة السر</button>
   <button class="btn ghost" onclick="memberAct('update','${id}',{active:${!m.active}})">${m.active?'إيقاف الدخول مؤقتاً':'إعادة التفعيل'}</button>
   <button class="btn ghost" onclick="closeSheet();go('staff','${id}')">💼 العهدة والمشاريع</button>
   <button class="btn del" onclick="if(custOf('${id}').left)return toast('لديه عهدة متبقية '+fmt(custOf('${id}').left)+' ${OS()}. سجّل «استلمت الباقي» أولاً');ask('حذف ${esc(m.name)} نهائياً؟ لن يتمكّن من الدخول بعد الآن، وتبقى المبالغ التي سجّلها.','حذف المستخدم',()=>memberAct('remove','${id}'))">حذف المستخدم</button>`)}
async function callMember(body){const{data,error}=await SB.functions.invoke('asas-member',{body:Object.assign({org_id:ME.org},body)});
  if(error){let msg='تعذّر التنفيذ، تأكد من الإنترنت';try{const j=await error.context.json();if(j.msg)msg=j.msg}catch(e){}throw new Error(msg)}return data}
async function memberAdd(){const name=$('#m-name').value.trim(),ph=normPhone($('#m-ph').value,ccOf('m-ph')),pw=$('#m-pw').value.trim(),role=$('#m-role').value;
  if(!name)return toast('اكتب الاسم');if(!ph)return toast(phErr('m-ph'));if(pw.length<6)return toast('كلمة السر 6 أحرف على الأقل');
  try{await callMember({action:'add',name,phone:phoneDisp(ph),password:pw,role});closeSheet();toast('تمت إضافة '+name+' ✓');
    sheet(`<h3>تمت إضافة ${esc(name)} ✓</h3><p class="note">أرسل له هذه المعلومات ليتمكّن من الدخول:</p><div class="card" style="padding:14px;line-height:2">الرقم: <b class="num" dir="ltr">${phoneDisp(ph)}</b><br>كلمة السر: <b class="num">${esc(pw)}</b></div><button class="btn" onclick="closeSheet()">تم</button>`);loadMembers()}
  catch(e){toast(e.message)}}
async function memberAct(action,id,extra={}){try{await callMember(Object.assign({action,user_id:id},extra));closeSheet();toast('تم ✓');loadMembers()}catch(e){toast(e.message)}}


/* --- الاشتراك والتذكير --- */
function subLabel(){const n=subLeft();if(n===null)return 'تجريبي · باقٍ '+trialLeft()+' يوماً';const k=S.sub.paid?'مشترك'+(S.sub.plan?' ('+S.sub.plan+')':''):'فترة تجريبية';
  return n<=0?k+' · منتهٍ':k+' · متبقٍّ '+n+' يوماً'}
const WA='9647887878879';
const _subSheet=subSheet;
subSheet=function(){if(MODE!=='cloud')return _subSheet();const n=subLeft();
  const msg=encodeURIComponent('مرحباً، أرغب بالاشتراك في أسس\nالمكتب: '+(S.co.short||S.co.name||'')+'\nرقمي: '+(ME.phone||'')+'\nالباقة: ');
  sheet(`<h3>اشتراك أسس</h3><div class="hook in">مبلغٌ واحد تنسى تسجيله قد يكلّفك اشتراك سنة كاملة.<br><b>أسس هو الأساس المتين لحساباتك.</b></div>
   <div class="trialbar ${n!==null&&n<=0?'end':''}"><span>${subLabel()}${S.sub&&S.sub.until?' · ينتهي <span class="num">'+String(S.sub.until).slice(0,10)+'</span>':''}</span></div>
   <div class="list">${PLANS.map(([n,d,a,b,c])=>`<div class="li"><div class="mid"><div class="t">${n}</div><div class="s" style="white-space:normal;font-weight:700;color:var(--ink,#13294b)">👷 الموظفون: ${d.split(' · ')[0]}</div><div class="s" style="white-space:normal;font-weight:700;color:var(--ink,#13294b)">📁 المشاريع: ${d.split(' · ')[1]||''}</div>${n==='مكتب'?'<div class="s" style="white-space:normal;font-size:12px">➕ مهندس إضافي: '+addonTxt()+'</div>':''}</div><div style="text-align:left;font-size:12.5px;line-height:1.6"><div>3 أشهر <b class="num">${pfmt(a)}</b></div><div>6 أشهر <b class="num">${pfmt(b)}</b></div><div>سنة <b class="num">${pfmt(c)}</b></div></div></div>`).join('')}</div>
   <div class="card" style="padding:12px 14px;font-size:14px;line-height:1.9"><b>طريقة الاشتراك:</b><br>١. حوِّل المبلغ عبر ماستر كارد إلى الرقم <b class="num">${payPhone()}</b><br>٢. صوّر الوصل وأرسله عبر الواتساب<br>٣. يُفعَّل اشتراكك خلال ساعات، دون أن تفقد الأيام المتبقية من مدتك${SETS.pay&&SETS.pay.note?'<br>'+esc(SETS.pay.note):''}${SETS.pay&&SETS.pay.video?'<br><a href="'+esc(SETS.pay.video)+'" target="_blank" rel="noopener">▶️ فيديو شرح طريقة الاشتراك</a>':''}</div>
   <a class="btn y" style="text-decoration:none" href="https://wa.me/${WA}?text=${msg}" target="_blank" rel="noopener" onclick="renewReq()">📲 أرسل الوصل عبر الواتساب</a>
   <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)};
function remind(){const n=subLeft();if(n===null||n<=0||n>7||!CAN.admin)return;const step=n<=3?3:7;const k='asas_rem_'+ME.org+'_'+String(S.sub.until).slice(0,10)+'_'+step;
  try{if(localStorage.getItem(k))return;localStorage.setItem(k,'1')}catch(e){}
  sheet(`<h3>⏰ تبقّى <span class="num">${n}</span> ${n===1?'يوم':'أيام'} على انتهاء ${S.sub.paid?'اشتراكك':'الفترة التجريبية'}</h3>
   <p class="note" style="font-size:14px">عند انتهاء ${S.sub.paid?'الاشتراك':'الفترة التجريبية'} تبقى بياناتك محفوظة ويمكنك عرضها وطباعة الكشوف، ولكن لا يمكن إضافة مبالغ جديدة إلا بعد تجديد الاشتراك.</p>
   <button class="btn y" onclick="closeSheet();subSheet()">اشترك الآن</button><button class="btn ghost" onclick="closeSheet()">لاحقاً</button>`)}

/* --- لوحة إدارة أسس (لصاحب المنصة فقط) --- */
var IS_ADMIN=false,ADM={orgs:null,q:'',f:'all'};
async function checkAdmin(){try{const{data}=await SB.functions.invoke('asas-admin',{body:{action:'check'}});IS_ADMIN=!!(data&&data.admin);if(IS_ADMIN){setCan();render()}}catch(e){IS_ADMIN=false}}
async function admLoad(){const{data,error}=await SB.functions.invoke('asas-admin',{body:{action:'list'}});if(error){toast('تعذّر التحميل');return}ADM.orgs=data.orgs;ADM.v6=(data.v||0)>=6;if(V.v==='admin')render()}
const dLeft=o=>{const u=[o.trial_until,o.paid_until].filter(Boolean).sort().pop();return Math.ceil((Date.parse(u)-Date.now())/864e5)};
function admState(o){const n=dLeft(o);if(o.suspended_at)return['موقوف','r'];const paid=o.paid_until&&o.paid_until>=o.trial_until;
  if(n<=0)return['انتهى','r'];if(paid)return[n<=7?'مشترك · متبقٍّ '+n+' يوماً':'مشترك'+(o.plan?' · '+o.plan:''),n<=7?'':'g'];return['تجريبي · متبقٍّ '+n+' يوماً',n<=7?'':'n']}
VIEWS.admin=()=>{if(!ADM.orgs){admLoad();return `<header class="top short"><div class="hdr"><div><h1>لوحة إدارة أسس</h1><p>لحظة…</p></div><button class="back" onclick="go('more')">→</button></div></header><div class="wrap" style="margin-top:14px"><div class="card empty">جارٍ التحميل…</div></div>`}
  const all=ADM.orgs;const cnt={all:all.length,trial:0,paid:0,end:0,stop:0};for(const o of all){const n=dLeft(o);if(o.suspended_at){cnt.stop++;continue}if(n<=0)cnt.end++;else if(o.paid_until&&o.paid_until>=o.trial_until)cnt.paid++;else cnt.trial++}
  const q=ADM.q.trim();const list=all.filter(o=>{const n=dLeft(o),paid=o.paid_until&&o.paid_until>=o.trial_until;
    if(ADM.f==='stop')return !!o.suspended_at&&(!q||(o.name+' '+o.owner+' '+o.phone).includes(q));if(ADM.f!=='all'&&o.suspended_at)return false;if(ADM.f==='end'&&n>0)return false;if(ADM.f==='paid'&&(n<=0||!paid))return false;if(ADM.f==='trial'&&(n<=0||paid))return false;
    return !q||(o.name+' '+o.owner+' '+o.phone).includes(q)});
  const tab=(k,t)=>`<button class="${ADM.f===k?'on':''}" onclick="ADM.f='${k}';render()">${t} <span class="num">${cnt[k]}</span></button>`;
  return `<header class="top short"><div class="hdr"><div><h1>لوحة إدارة أسس</h1><p>${all.length} مكتب مسجّل</p></div><button class="back" onclick="go('more')">→</button></div></header>
  <div class="wrap" style="margin-top:14px">
   <div class="row2"><button class="btn" onclick="go('health')">🩺 صحة النظام</button><button class="btn ghost" onclick="remindList()">⏰ تذكير الاشتراكات <span class="num">${soonOrgs().length}</span></button></div>
   <button class="btn y" onclick="inviteSheet()">📨 إرسال دعوة لمهندس</button>
   <div class="cats">${tab('all','الكل')}${tab('trial','تجريبي')}${tab('paid','مشترك')}${tab('end','منتهي')}${cnt.stop?tab('stop','موقوف'):''}</div>
   <div class="fld"><div class="bx"><label for="adm-q">بحث بالاسم أو الرقم</label><input id="adm-q" value="${esc(ADM.q)}" oninput="ADM.q=this.value;clearTimeout(ADM.t);ADM.t=setTimeout(()=>{render();const i=$('#adm-q');i.focus();i.setSelectionRange(i.value.length,i.value.length)},300)"></div></div>
   <div class="list">${list.map(o=>{const[st,c]=admState(o);return `<button class="li" onclick="admSheet('${o.id}')"><div class="ic">🏢</div><div class="mid"><div class="t">${esc(o.name)}</div>
     <div class="s">${esc(o.owner)} · <span class="num">${esc(o.phone)}</span> · <span class="num">${o.projects||0}</span> مشروع · <span class="num">${o.entries}</span> حركة · ${o.members} ${o.members===1?'مستخدم':'مستخدمين'}<br>🕒 آخر دخول: ${o.last_login?agoTxt(o.last_login):'—'}${o.renew?'<br><b style="color:var(--yeld)">🔔 طلب تجديد · <span class="num">'+String(o.renew).slice(0,10)+'</span></b>':''}<br>💾 ${o.last_backup?'آخر نسخة <span class="num">'+bkWhen(o.last_backup).split(' · ')[0]+'</span> · '+o.backups+' نسخة':'<span style="color:var(--red)">لا توجد نسخة احتياطية</span>'}</div></div><span class="chip ${c}">${st}</span></button>`}).join('')||'<div class="empty">لا توجد نتائج</div>'}</div>
   <button class="btn ghost" onclick="ADM.orgs=null;render()">↻ تحديث</button>
  </div>`};
const APP_URL='https://awdxawdx2468-ui.github.io/asas/';
const INVITE=()=>`السلام عليكم ورحمة الله وبركاته،

حضرة المهندس المحترم،
يسرّنا أن نقدّم لك تطبيق «أسس»، المصمَّم خصيصاً للمهندسين لإدارة حسابات مشاريعهم بسهولة واحترافية:

• إدارة الزبائن والمشاريع في مكان واحد
• تسجيل المبالغ المقبوضة والمصروفة والمواد أولاً بأول
• احتساب أتعابك تلقائياً، نسبةً أو مبلغاً مقطوعاً
• طباعة كشوف حساب احترافية باسم شركتك وشعارها وختمها
• إضافة مهندسين ومساعدين للعمل معك، مع حفظ آمن لبياناتك على السيرفر

جرّبه مجاناً لمدة 30 يوماً دون أي التزام:
${APP_URL}

للاستفسار والمساعدة: ${PLATFORM.contact}`;
function inviteSheet(){sheet(`<h3>📨 دعوة مهندس إلى أسس</h3><p class="note" style="margin:0">رسالة جاهزة: انسخها أو أرسلها مباشرة عبر الواتساب واختر جهة الاتصال.</p>
  <textarea id="inv-t" readonly style="width:100%;height:330px;border-radius:12px;border:1px solid var(--line);padding:12px;font-size:14px;line-height:1.8;background:var(--soft);resize:none">${esc(INVITE())}</textarea>
  <button class="btn y" onclick="invCopy()">📋 نسخ الرسالة</button>
  <a class="btn" style="text-decoration:none;background:#25D366;color:#fff" href="https://wa.me/?text=${encodeURIComponent(INVITE())}" target="_blank" rel="noopener">💬 إرسال عبر واتساب</a>
  <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
function invCopy(){const t=$('#inv-t');const done=()=>toast('نُسخت الرسالة ✓');
  (navigator.clipboard?navigator.clipboard.writeText(t.value):Promise.reject()).then(done).catch(()=>{try{t.removeAttribute('readonly');t.select();document.execCommand('copy');t.setAttribute('readonly','');done()}catch(e){t.select();toast('حدّد النص وانسخه')}})}
function admSheet(id){const o=ADM.orgs.find(x=>x.id===id);if(!o)return;ADM.cur=id;const[st,c]=admState(o);const u=admEnd(o);const paid=o.paid_until&&o.paid_until>=o.trial_until;
  const B=o.suspended_at?['موقوف','r']:dLeft(o)<=0?['منتهي','r']:paid?['فعّال · '+(o.plan||'مشترك'),'g']:['تجريبي','y'];
  const ago=t=>t?agoTxt(t):'—';const box=(l,v,cl)=>`<div class="ab${cl?' '+cl:''}"><span>${l}</span><b>${v}</b></div>`;
  const last=(o.payments||[]).find(p=>p.months>0);
  sheet(`<div class="ahd"><div class="av">${esc((o.owner||o.name||'؟').replace(/^م\.\s*/,'').trim().charAt(0))}</div><div><h3 style="margin:0">${esc(o.owner||'—')}</h3><div class="mut" style="font-size:13px">${esc(o.name)}</div><span class="badge ${B[1]}">${B[0]}</span></div></div>
   ${o.suspended_at?`<div class="trialbar end"><span>⛔ الحساب موقوف منذ <span class="num">${o.suspended_at.slice(0,10)}</span> · للعرض فقط</span></div>`:''}
   <div class="agrid">
    ${box('الهاتف','<span class="num">'+esc(o.phone)+'</span>')}
    ${box('ينتهي في','<span class="num">'+u.slice(0,10)+'</span>',dLeft(o)<=7?'warn':'')}
    ${box('آخر دخول',ago(o.last_login))}
    ${box('آخر إضافة مبلغ',ago(o.last_entry))}
    ${box('الزبائن','<span class="num">'+(o.clients||0)+'</span>')}
    ${box('المشاريع','<span class="num">'+(o.projects||0)+'</span>')}
    ${box('عدد الحركات المسجلة','<span class="num">'+(o.entries||0)+'</span>')}
    ${box('المستخدمون','<span class="num">'+(o.members||0)+'</span>')}
    ${box('إجمالي ما دفعه','<span class="num">'+fmt(o.paid_total||0)+'</span> د.ع')}
    ${box('تاريخ التسجيل','<span class="num">'+o.created_at.slice(0,10)+'</span>')}
   </div>

   <div class="stopt"><b>✏️ الاسم والهاتف</b>
    <div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="adm-on">اسم المكتب / الشركة</label><input id="adm-on" value="${esc(o.name)}"></div></div>
    <div class="row2"><div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="adm-ow">اسم المهندس</label><input id="adm-ow" value="${esc(o.owner)}"></div></div>
    <div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="adm-ph">الهاتف (رقم الدخول · الرقم الدولي يبدأ بـ +)</label><input id="adm-ph" class="num" inputmode="tel" value="${esc(o.phone)}" style="text-align:right" dir="ltr"></div></div></div>
    <button class="btn ghost" onclick="admDo('${id}','info',{name:$('#adm-on').value,owner:$('#adm-ow').value,phone:$('#adm-ph').value},'حُفظت البيانات ✓')">حفظ البيانات</button></div>

   <div class="stopt"><b>📅 مدة الاشتراك</b>
    <div class="mut" style="font-size:13px">الحالة: ${st}</div>
    <div class="row2" style="align-items:end"><div>${dpk('adm-exp',u.slice(0,10))}</div><button class="btn ghost" style="margin:0" onclick="admDo('${id}','expiry',{date:$('#adm-exp').value},'تم ضبط تاريخ الانتهاء ✓')">ضبط التاريخ</button></div>
    <div class="mut" style="font-size:13px">تمديد مجاني (هدية أو تعويض):</div>
    <div class="cats">${[7,15,30].map(d=>`<button onclick="admDo('${id}','extend',{days:${d}},'تم التمديد ${d} يوماً ✓')">+ <span class="num">${d}</span> يوم</button>`).join('')}</div>
    ${last?`<button class="btn y" onclick="admRenew('${id}')">🔄 تجديد بنفس الباقة · ${esc(last.plan)} · ${last.months===12?'سنة':last.months+' أشهر'} · <span class="num">${fmt(last.amount)}</span> د.ع</button>`:''}</div>

   <details class="stopt" ${last?'':'open'}><summary><b>⭐ تفعيل باقة جديدة</b></summary>
    <div class="cats" id="adm-plan">${['فرد','فريق','مكتب'].map(k=>`<button class="${(o.plan||'فرد')===k?'on':''}" data-k="${k}" onclick="admPick(this,'plan')">${k}</button>`).join('')}</div>
    <div class="cats" id="adm-months">${[[1,'شهر'],[6,'6 أشهر'],[12,'سنة']].map(([m,t])=>`<button class="${m===12?'on':''}" data-k="${m}" onclick="admPick(this,'months')">${t}</button>`).join('')}</div>
    <div id="adm-xwrap" style="display:flex;align-items:center;gap:10px;justify-content:space-between;background:var(--soft);border-radius:12px;padding:10px 12px"><div><b style="font-size:14px">مهندسون إضافيون</b><div class="mut" style="font-size:12px;line-height:1.7">للمهندس: ${addonTxt()}</div></div><div style="display:flex;align-items:center;gap:8px"><button class="chip n" style="font-size:18px;min-width:36px" onclick="admX(1)">+</button><b id="adm-xv" class="num" style="font-size:18px;min-width:22px;text-align:center">${o.extra_eng||0}</b><button class="chip n" style="font-size:18px;min-width:36px" onclick="admX(-1)">−</button></div><input type="hidden" id="adm-x" value="${o.extra_eng||0}"></div>
    <div class="cats" id="adm-method"><button class="on" data-k="ماستر كارد" onclick="admPick(this,'method')">ماستر كارد</button></div>
    <div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="adm-rc">رقم الوصل أو ملاحظة (اختياري)</label><input id="adm-rc" class="num" style="text-align:right"></div></div>
    <div class="note" id="adm-sum" style="margin:0;font-size:14px"></div>
    <button class="btn y" onclick="admActivate('${id}')">✓ تفعيل الاشتراك</button></details>

   <div class="stopt"><b>📝 ملاحظة (تظهر لك فقط)</b>
    <textarea id="adm-note" placeholder="مثلاً: وعد بالدفع يوم الخميس" style="width:100%;min-height:70px;border-radius:12px;border:1px solid var(--line);padding:10px;font:inherit;background:var(--soft)">${esc(o.note||'')}</textarea>
    <button class="btn ghost" style="margin:0" onclick="admDo('${id}','note',{note:$('#adm-note').value},'حُفظت الملاحظة ✓',1)">حفظ الملاحظة</button></div>

   <div class="stopt"><b>💳 الدفعات</b>${(o.payments||[]).length?o.payments.map(p=>p.months>0?`<div class="s" style="font-size:13px">${esc(p.plan)} · ${moTxt(p.months)} · <span class="num">${fmt(p.amount)}</span> د.ع · ${esc(p.method||'')} ${p.receipt?'· '+esc(p.receipt):''} ${p.extra_eng?' · +'+p.extra_eng+' مهندس':''} · حتى <span class="num">${p.to_date.slice(0,10)}</span><span class="pe"><button onclick="payEdit(${p.id||0},'${id}')">تعديل</button><button class="r" onclick="payDel(${p.id||0},'${id}')">حذف</button></span></div>`:`<div class="s" style="font-size:13px;color:var(--red)">أُلغي التفعيل · <span class="num">${p.created_at.slice(0,10)}</span></div>`).join(''):'<div class="mut" style="font-size:13px">لا توجد دفعات مسجّلة</div>'}</div>

   <a class="btn" style="text-decoration:none;background:#169C55;color:#fff;margin:0" href="https://wa.me/${esc(waNum(o.phone))}?text=${encodeURIComponent(remindMsg(o))}" target="_blank" rel="noopener">💬 إرسال رسالة تذكير واتساب</a>
   <div class="aacts">
    ${o.suspended_at?`<button class="ok" onclick="admAsk('${id}','resume')">▶️ تشغيل الحساب</button>`:`<button class="bad" onclick="admAsk('${id}','suspend')">⏸️ إيقاف الحساب</button>`}
    <button onclick="admAsk('${id}','password')">🔑 كلمة مرور مؤقتة</button>
    <button class="bad" ${paid?'':'disabled'} onclick="admAsk('${id}','cancel')">✖️ إلغاء التفعيل</button>
   </div>
   <button class="adel" onclick="admDelAsk('${id}')">🗑️ حذف الحساب نهائياً</button>
   <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`);
  admYears();admSum()}
function admEnd(o){return [o.trial_until,o.paid_until].filter(Boolean).sort().pop()}
function admYears(){const s=$('#adm-exp');if(!s)return;const ys=s.closest('.dpk').querySelectorAll('select');const y=ys[ys.length-1];const have=[...y.options].map(x=>+x.value);const cy=new Date().getFullYear();for(let k=cy;k<=cy+3;k++)if(!have.includes(k))y.insertAdjacentHTML('beforeend',`<option value="${k}">${k}</option>`)}
async function admCall(body){const{data,error}=await SB.functions.invoke('asas-admin',{body:usdFix(body)});if(error){let m='تعذّر تنفيذ العملية';try{const j=await error.context.json();if(j.msg)m=j.msg}catch(e){}toast(m);return null}return data||{}}
async function admDo(id,action,extra,msg,keep){const d=await admCall(Object.assign({action,org_id:id},extra));if(!d)return null;toast(msg);
  if(!keep){await admReload();if(ADM.orgs.find(x=>x.id===id))admSheet(id);else closeSheet()}else{const o=ADM.orgs.find(x=>x.id===id);if(o&&action==='note')o.note=extra.note}return d}
async function admReload(){const{data}=await SB.functions.invoke('asas-admin',{body:{action:'list'}});if(data&&data.orgs){ADM.orgs=data.orgs;ADM.v6=(data.v||0)>=6}if(V.v==='admin')render()}
function admRenew(id){const o=ADM.orgs.find(x=>x.id===id);const p=(o.payments||[]).find(x=>x.months>0);if(!p)return;
  admConfirm(`🔄 تجديد اشتراك ${esc(o.owner||o.name)}`,`باقة <b>${esc(p.plan)}</b> لمدة <b>${moTxt(p.months)}</b> بمبلغ <b class="num">${fmt(p.amount)}</b> د.ع (ماستر كارد).<br>المدة تبدأ من نهاية اشتراكه الحالي.`,'تجديد',
    async()=>{const d=await admCall({action:'activate',org_id:id,plan:p.plan,months:p.months,method:'ماستر كارد',receipt:'تجديد',extra_eng:p.extra_eng||0});if(d){toast('تم التجديد ✓');await admReload();PAYS=null;actDone(id,d.paid_until,p.plan)}},'y')}
const ADM_ASK={
  suspend:['⏸️ إيقاف الحساب','يصبح الحساب <b>للعرض فقط</b>: يمكنه فتح بياناته ومشاهدتها، ولا يمكنه الإضافة أو التعديل حتى تعيد تفعيله. البيانات لا تُحذف.','إيقاف','تم إيقاف الحساب'],
  resume:['▶️ تشغيل الحساب','يعود الحساب للعمل بشكل طبيعي حسب مدة اشتراكه.','تشغيل','تم تشغيل الحساب ✓'],
  cancel:['✖️ إلغاء التفعيل','يُلغى الاشتراك المدفوع (مثلاً إذا تبيّن أن الوصل خاطئ). إذا انتهت فترته التجريبية يصبح الحساب منتهياً وللعرض فقط. البيانات لا تُحذف.','إلغاء التفعيل','أُلغي التفعيل'],
  password:['🔑 كلمة مرور مؤقتة','تُنشأ كلمة مرور جديدة من 6 أرقام لصاحب الحساب، وتُلغى القديمة. أرسلها له بالواتساب ليغيّرها لاحقاً.','إنشاء كلمة مرور','']};
function admAsk(id,a){const o=ADM.orgs.find(x=>x.id===id);const[t,txt,btn,msg]=ADM_ASK[a];
  admConfirm(t+' · '+esc(o.owner||o.name),txt,btn,async()=>{if(a!=='password')return admDo(id,a,{},msg);
    const d=await admCall({action:'password',org_id:id});if(!d)return;const m=`السلام عليكم م. ${o.owner}\nكلمة المرور المؤقتة لحسابك في أسس: ${d.password}\nرقم الدخول: ${o.phone}\nيرجى تغييرها بعد الدخول.\nإدارة أسس`;
    sheet(`<h3>🔑 كلمة المرور المؤقتة</h3><div class="pwbox num">${d.password}</div><p class="note" style="margin:0">لـ ${esc(o.owner)} · <span class="num">${esc(o.phone)}</span>. القديمة بطلت.</p>
     <a class="btn" style="text-decoration:none;background:#25D366;color:#fff" href="https://wa.me/${esc(waNum(o.phone))}?text=${encodeURIComponent(m)}" target="_blank" rel="noopener">💬 إرسالها له بالواتساب</a>
     <button class="btn ghost" onclick="admSheet('${id}')">رجوع</button>`)},a==='resume'?'y':'r')}
function admConfirm(t,txt,btn,fn,kind){sheet(`<h3>${t}</h3><p style="margin:0;line-height:1.9">${txt}</p>
  <button class="btn ${kind==='y'?'y':''}" id="adm-go" style="${kind==='r'?'background:var(--red);color:#fff':''}">${btn}</button><button class="btn ghost" onclick="admBack()">رجوع</button>`);
$('#adm-go').onclick=async e=>{e.target.disabled=true;e.target.textContent='لحظة…';await fn();if($('#adm-go')){e.target.disabled=false;e.target.textContent=btn}}}
function admBack(){if(ADM.cur)admSheet(ADM.cur);else closeSheet()}
function admDelAsk(id){const o=ADM.orgs.find(x=>x.id===id);
  sheet(`<h3 style="color:var(--red)">🗑️ حذف الحساب نهائياً</h3>
   <div class="trialbar end" style="display:block;line-height:1.9">سيُحذف <b>${esc(o.name)}</b> وكل بياناته: <span class="num">${o.clients||0}</span> زبون، <span class="num">${o.projects||0}</span> مشروع، <span class="num">${o.entries||0}</span> حركة، الصور، النسخ الاحتياطية، والمستخدمين (<span class="num">${o.members||0}</span>).<br><b>لا يمكن استرجاعه.</b> يبقى رقمه محجوزاً ولا يحصل على تجربة مجانية أخرى.</div>
   <div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="adm-del">للتأكيد اكتب رقم هاتفه: <span class="num">${esc(o.phone)}</span></label><input id="adm-del" class="num" inputmode="tel" style="text-align:right" oninput="$('#adm-delgo').disabled=phoneKey(this.value)!=='${esc(phoneKey(o.phone))}'"></div></div>
   <button class="btn" id="adm-delgo" disabled style="background:var(--red);color:#fff" onclick="admDel('${id}')">حذف نهائي</button>
   <button class="btn ghost" onclick="admSheet('${id}')">رجوع</button>`)}
async function admDel(id){const b=$('#adm-delgo');b.disabled=true;b.textContent='جارٍ الحذف…';const d=await admCall({action:'delete',org_id:id,confirm:$('#adm-del').value});
  if(!d){b.disabled=false;b.textContent='حذف نهائي';return}closeSheet();toast('حُذف الحساب نهائياً');ADM.cur=null;await admReload()}
function admX(d){const i=$('#adm-x');const v=Math.max(0,Math.min(50,(parseInt(i.value)||0)+d));i.value=v;$('#adm-xv').textContent=v;admSum()}
function admPick(b,k){b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));admSum()}
function admVal(id){const b=$('#'+id+' button.on');return b&&b.dataset.k}
function admSum(){const P=SETS.prices,A=SETS.addon;const el=$('#adm-sum');if(!el)return;
  const pl=admVal('adm-plan'),mo=admVal('adm-months'),w=$('#adm-xwrap');if(w)w.style.display=pl==='مكتب'?'flex':'none';
  const x=pl==='مكتب'?Math.max(0,Math.min(50,parseInt($('#adm-x').value)||0)):0;
  el.innerHTML=`المبلغ: <b class="num">${fmt(P[pl][mo]+x*A[mo])}</b> د.ع${x?` (الباقة <span class="num">${fmt(P[pl][mo])}</span> + <span class="num">${x}</span> مهندس إضافي <span class="num">${fmt(x*A[mo])}</span>)`:''}${pl==='مكتب'?` · المهندسون: <b class="num">${5+x}</b>`:''}<br>تبدأ المدة من نهاية مدته الحالية`}
async function admActivate(id){const body={action:'activate',org_id:id,plan:admVal('adm-plan'),months:+admVal('adm-months'),method:admVal('adm-method'),receipt:$('#adm-rc').value.trim(),extra_eng:admVal('adm-plan')==='مكتب'?(parseInt($('#adm-x').value)||0):0};
  const{data,error}=await SB.functions.invoke('asas-admin',{body:usdFix(body)});if(error){let m='تعذّر التفعيل';try{const j=await error.context.json();if(j.msg)m=j.msg}catch(e){}return toast(m)}
  toast('تم التفعيل حتى '+data.paid_until.slice(0,10)+' ✓');await admReload();PAYS=null;actDone(id,data.paid_until,body.plan)}

function addonTxt(){const A=(typeof SETS!=='undefined'?PR('addon'):{1:5000,6:25000,12:40000});return `<span class="num">${fmt(A[1])}</span> / شهر · <span class="num">${fmt(A[6])}</span> / 6 أشهر · <span class="num">${fmt(A[12])}</span> / سنة`}

