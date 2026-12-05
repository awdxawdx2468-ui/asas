'use strict';
/* ===== الباقات الجديدة (1.9.7 · 2026-11-22): شهر / 6 أشهر / سنة، بطاقات مفصّلة، إضافات باقتي فريق ومكتب، ميزات كل باقة ===== */
var PV={pl:'فريق',m:12,xe:0,xa:0};
const PV_INFO={
 'فرد':{t:'المهندس المستقل',lim:['👷 الموظفون: مهندس واحد بلا مساعدين','📁 المشاريع: 5 مشاريع نشطة'],
   f:['المشاريع والزبائن والقبض والصرف','الكشوف والوصولات باسم شركتك وختمها','إرسال الوصل والتذكير بالدفعة عبر الواتساب','صور الوصولات والنسخ الاحتياطي اليومي'],
   hook:'سجّل كل دينار تستلمه أو تصرفه، وأرسل الوصل والكشف لزبونك خلال ثوانٍ.'},
 'فريق':{t:'المهندس ومساعدوه',tag:'⭐ الأكثر اختياراً',lim:['👷 الموظفون: مهندس + 3 مساعدين','📁 المشاريع: 15 مشروعاً نشطاً'],plus:'كل ما في باقة فرد، إضافةً إلى:',
   f:['مساعدون بصلاحيات تحدّدها أنت','الموظفون والعهدة: ما أعطيته، وما صرفه، والباقي لديه','«صافي الأرباح»: أتعابك بعد مصاريف المكتب','التقرير الشهري','إضافة مهندس أو مساعد متى احتجت'],
   hook:'تابِع أين صُرف كل دينار سلّمته لموظفيك، واعرف صافي ربحك كل شهر.'},
 'مكتب':{t:'المكاتب والشركات',tag:'🏢 للمكاتب',lim:['👷 الموظفون: 5 مهندسين + 10 مساعدين','📁 المشاريع: غير محدودة'],plus:'كل ما في باقة فريق، إضافةً إلى:',
   f:['عدة مهندسين في حساب واحد','دعم فني بأولوية'],
   hook:'أدِر مكتبك كاملاً بمهندسيه ومساعديه ومشاريعه في حساب واحد، ودون حدّ للمشاريع.'}};
const PV_M=[[1,'شهر'],[6,'6 أشهر'],[12,'سنة']];
function pvA(){return PR('addon_a')||{1:3000,6:15000,12:25000}}
planPrice=function(pl,m,x,a){const P=PR('prices')[pl]||{},A=PR('addon')||{},B=pvA();return (+P[m]||0)+(pl!=='فرد'?(x||0)*(+A[m]||0)+(a||0)*(+B[m]||0):0)};
function pvSave(pl,m){const P=PR('prices')[pl]||{};return m>1?Math.max(0,(+P[1]||0)*m-(+P[m]||0)):0}
function pvMaxPct(m){let x=0;for(const k of ['فرد','فريق','مكتب']){const P=PR('prices')[k]||{};if(+P[1])x=Math.max(x,Math.round(pvSave(k,m)/((+P[1])*m)*100))}return x}
function pvCurPlan(){return S.sub&&S.sub.paid&&PV_INFO[S.sub.plan]?S.sub.plan:''}
function pvCard(k){const I=PV_INFO[k],P=PR('prices')[k]||{},m=PV.m,on=PV.pl===k,cur=pvCurPlan()===k,sv=pvSave(k,m),per=m===1?'شهر':m===12?'سنة':'6 أشهر';
  return `<div class="pv-card${on?' on':''}${I.tag&&k==='فريق'?' star':''}" role="radio" aria-checked="${on}" tabindex="0" onclick="PV.pl='${k}';pvDraw()">
   <div class="pv-h"><div style="display:flex;gap:10px"><span class="pv-rd"></span><div><b class="pv-n">${k}</b><span class="pv-t">${I.t}</span></div></div>${cur?'<span class="pv-tag cur">✓ باقتك الحالية</span>':I.tag?`<span class="pv-tag">${I.tag}</span>`:''}</div>
   <div class="pv-pr">${PV_M.map(([mm,t])=>{const v=+P[mm]||0,s=pvSave(k,mm),sel=on&&PV.m===mm;return `<button class="${sel?'on':''}" onclick="event.stopPropagation();PV.pl='${k}';PV.m=${mm};pvDraw()"><span class="pt">${t}</span><b class="num">${fmtU(v)}</b><small>${mm>1?'أي <span class="num">'+fmtU(Math.round(v/mm))+'</span> شهرياً':CU()}</small>${s?`<i>وفّر <span class="num">${fmtU(s)}</span></i>`:'<i class="n">&nbsp;</i>'}</button>`}).join('')}</div>
   <div class="pv-lim">${I.lim.map(x=>`<span>${x.replace(/(\d+)/g,'<span class="num">$1</span>')}</span>`).join('')}</div>
   ${I.plus?`<div class="pv-plus">${I.plus}</div>`:''}<ul>${I.f.map(x=>`<li>${x}</li>`).join('')}</ul>
   ${I.hook?`<div class="pv-hook">💡 ${I.hook}</div>`:''}</div>`}
function pvX(k,d){if(PV.pl==='فرد'&&d>0)return toast('الإضافات لباقة فريق أو مكتب فقط');PV[k]=Math.max(0,Math.min(50,PV[k]+d));pvDraw()}
function pvAddAmt(){if(PV.pl==='فرد')return 0;const A=PR('addon')||{},B=pvA();return PV.xe*(+A[PV.m]||0)+PV.xa*(+B[PV.m]||0)}
function pvMsgAmt(){return planPrice(PV.pl,PV.m,0,0)+pvAddAmt()}
function pvAddTxt(){if(PV.pl==='فرد')return '';const q=[];if(PV.xe)q.push('مهندس إضافي: '+PV.xe);if(PV.xa)q.push('مساعد إضافي: '+PV.xa);return q.join(' · ')}
function pvAddSec(){const off=PV.pl==='فرد';const row=(k,t,T,d)=>`<div class="pv-arow"><div class="pv-ar"><div>${t}<small class="pv-ad-d">${d}</small></div><div class="pv-st"><button onclick="pvX('${k}',1)">+</button><b class="num">${PV[k]}</b><button onclick="pvX('${k}',-1)">−</button></div></div>
   <div class="pv-pr sm">${PV_M.map(([mm,tt])=>{const v=+T[mm]||0,sv=mm>1?Math.max(0,(+T[1]||0)*mm-v):0;return `<div class="pc${!off&&PV.m===mm?' on':''}"><span class="pt">${tt}</span><b class="num">${fmtU(v)}</b>${sv?`<i>وفّر <span class="num">${fmtU(sv)}</span></i>`:'<i class="n">&nbsp;</i>'}</div>`}).join('')}</div></div>`;
  return `<div class="pv-ad card${off?' off':''}"><h4>➕ إضافات لباقة فريق أو مكتب</h4>
   <div class="pv-adn">${off?'<b>⚠️ اختر باقة فريق أو مكتب أولاً.</b><br>':''}• تُضاف إلى باقة فريق أو مكتب فقط، ولا تُضاف إلى باقة فرد.<br>• تُحسب بمدة باقتك نفسها وتتجدّد معها: الشهري يتجدّد شهرياً، و6 أشهر كل 6 أشهر، والسنوي كل سنة.<br>• إذا أضفتها لاحقاً تدفع عن الأشهر المتبقية فقط.</div>
   ${row('xe','👷 مهندس إضافي',PR('addon')||{},'يدير المشاريع كاملة، ويملك صلاحية الحذف')}${row('xa','🧑‍💼 مساعد إضافي',pvA(),'يسجّل ويستلم ضمن ما تسمح له به، ولا يحذف')}</div>`}
function pvBody(){const n=typeof subLeft==='function'?subLeft():null;const amt=pvMsgAmt(),add=pvAddTxt(),aa=pvAddAmt();
  const msg='مرحباً، أرغب بالاشتراك في أسس\nالمكتب: '+(S.co.short||S.co.name||'')+(typeof ME!=='undefined'&&ME&&ME.phone?'\nرقمي: '+ME.phone:'')+'\nالباقة: '+PV.pl+' · '+moTxt(PV.m)+' · '+monU(planPrice(PV.pl,PV.m,0,0))+(add&&aa?'\nالإضافات: '+add+' · '+monU(aa)+'\nالمجموع: '+monU(amt):'')+'\n(الوصل مرفق)';
  return `<h3>اشتراك أسس</h3>
   ${n!==null&&S.sub?`<div class="trialbar ${n<=0?'end':''}"><span>${subLabel()}${S.sub.until?' · ينتهي <span class="num">'+String(S.sub.until).slice(0,10)+'</span>':''}</span></div>`:''}
   <div class="pv-hint">اضغط على السعر المناسب لك (شهر، أو 6 أشهر، أو سنة)</div>
   ${['فرد','فريق','مكتب'].map(pvCard).join('')}
   ${pvAddSec()}
   <div class="pv-note">📁 <b>المشروع المنتهي لا يُحسب</b> ضمن عدد المشاريع في باقتك، ويبقى محفوظاً للعرض وطباعة الكشوف.</div>
   <div class="pv-pay card"><h4>طريقة الاشتراك</h4>${isUsd()?'<div class="pv-usd">💵 الأسعار بالدولار الأمريكي لأن رقم مكتبك من خارج العراق، ويكون التحويل بالدولار.</div>':''}١. حوِّل المبلغ${isUsd()?' بالدولار':''} عبر ماستر كارد إلى الرقم <b class="num">${payPhone()}</b><br>٢. صوّر الوصل وأرسله عبر الواتساب<br>٣. يُفعَّل اشتراكك خلال ساعات، دون أن تفقد الأيام المتبقية من مدتك${SETS.pay&&SETS.pay.note?'<br>'+esc(SETS.pay.note):''}${SETS.pay&&SETS.pay.video?'<br><a href="'+esc(SETS.pay.video)+'" target="_blank" rel="noopener">▶️ فيديو شرح طريقة الاشتراك</a>':''}</div>
   <a class="btn y" style="text-decoration:none" href="https://wa.me/${waNum(PLATFORM.contact)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener" onclick="renewReq()">📲 أرسل الوصل عبر الواتساب</a>
   <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`}
function pvDraw(){const sh=document.querySelector('#layer .sheet');if(!sh||!sh.classList.contains('pvs'))return;const y=sh.scrollTop;sh.innerHTML=pvBody();sh.scrollTop=y}
subSheet=function(){const c=pvCurPlan();if(c)PV.pl=c;if(c&&c!=='فرد'&&S.sub){PV.xe=S.sub.xe||0;PV.xa=S.sub.xa||0}
  sheet(pvBody());const sh=document.querySelector('#layer .sheet');if(sh)sh.classList.add('pvs')};
renewReq=function(){if(MODE==='cloud'&&CAN.admin)SB.rpc('asas_renew_request',{p_org:ME.org,p_note:(S.co.short||S.co.name||'')+' [plan:'+PV.pl+';m:'+PV.m+(PV.pl!=='فرد'?';x:'+PV.xe+';a:'+PV.xa+'':'')+']'}).then(()=>{},()=>{})};
renewOf=function(o){if(!o.renew)return null;const m=/\[plan:([^;\]]+);m:(\d+)(?:;x:(\d+))?(?:;a:(\d+))?(?:;am:(\d+))?\]/.exec(o.renew_note||'');return {at:o.renew,plan:m?m[1]:null,months:m?+m[2]:null,x:m&&m[3]?+m[3]:0,a:m&&m[4]?+m[4]:0,am:m&&m[5]?+m[5]:(m?+m[2]:12)}};

/* --- حدود الباقات للإدارة والمستخدم --- */
usage=function(o){const paid=o.paid_until&&o.paid_until>=o.trial_until;const pl=paid&&LIM[o.plan]?o.plan:'فريق';const L=LIM[pl];
  const u=L.u+(pl!=='فرد'?(o.extra_eng||0)+(o.extra_asst||0):0),pr=o.active_projects!=null?o.active_projects:(o.projects||0);
  return {pl,trial:!paid,u,used:o.members||0,p:L.p,pr}};

/* --- لوحة الإدارة: مساعد إضافي بجانب المهندس الإضافي --- */
function admXA(d){const i=$('#adm-xa');if(!i)return;const v=Math.max(0,Math.min(100,(parseInt(i.value)||0)+d));i.value=v;$('#adm-xav').textContent=v;admSum()}
const _admSheetPV=admSheet;admSheet=function(id,tab){_admSheetPV(id,tab);const o=(ADM.orgs||[]).find(x=>x.id===id);const w=$('#adm-xwrap');if(!o||!w||$('#adm-awrap'))return;
  const B=pvA();w.insertAdjacentHTML('afterend',`<div id="adm-awrap" style="display:flex;align-items:center;gap:10px;justify-content:space-between;background:var(--soft);border-radius:12px;padding:10px 12px"><div><b style="font-size:14px">مساعدون إضافيون</b><div class="mut" style="font-size:12.5px;line-height:1.7">للمساعد: <span class="num">${fmt(B[1])}</span> / شهر · <span class="num">${fmt(B[6])}</span> / 6 أشهر · <span class="num">${fmt(B[12])}</span> / سنة</div></div><div style="display:flex;align-items:center;gap:8px"><button class="chip n" style="font-size:18px;min-width:40px;min-height:40px" onclick="admXA(1)">+</button><b id="adm-xav" class="num" style="font-size:18px;min-width:22px;text-align:center">${o.extra_asst||0}</b><button class="chip n" style="font-size:18px;min-width:40px;min-height:40px" onclick="admXA(-1)">−</button></div><input type="hidden" id="adm-xa" value="${o.extra_asst||0}"></div>`);admSum()};
admSum=function(){const el=$('#adm-sum');if(!el)return;const pl=admVal('adm-plan'),mo=+admVal('adm-months');const off=pl!=='فرد';const bE=pl==='مكتب'?5:1,bA=pl==='مكتب'?10:3;
  [['adm-xwrap'],['adm-awrap']].forEach(([i])=>{const w=$('#'+i);if(w)w.style.display=off?'flex':'none'});
  const x=off?Math.max(0,parseInt(($('#adm-x')||{}).value)||0):0,a=off?Math.max(0,parseInt(($('#adm-xa')||{}).value)||0):0;
  const base=planPrice(pl,mo,0,0),tot=planPrice(pl,mo,x,a);
  el.innerHTML=`المبلغ: <b class="num">${monU(tot,'د.ع')}</b>${x||a?` (الباقة <span class="num">${fmt(base)}</span>${x?` + <span class="num">${x}</span> مهندس إضافي`:''}${a?` + <span class="num">${a}</span> مساعد إضافي`:''})`:''}${off?` · المهندسون: <b class="num">${bE+x}</b> · المساعدون: <b class="num">${bA+a}</b>`:''}<br>تبدأ المدة من نهاية مدته الحالية`};
admActivate=async function(id){const off=admVal('adm-plan')!=='فرد';const body={action:'activate',org_id:id,plan:admVal('adm-plan'),months:+admVal('adm-months'),method:admVal('adm-method'),receipt:$('#adm-rc').value.trim(),extra_eng:off?(parseInt($('#adm-x').value)||0):0,extra_asst:off&&$('#adm-xa')?(parseInt($('#adm-xa').value)||0):0};
  const{data,error}=await SB.functions.invoke('asas-admin',{body:usdFix(body)});if(error){let m='تعذّر التفعيل';try{const j=await error.context.json();if(j.msg)m=j.msg}catch(e){}return toast(m)}
  toast('تم التفعيل حتى '+data.paid_until.slice(0,10)+' ✓');await admReload();PAYS=null;actDone(id,data.paid_until,body.plan)};
admReq=function(id){const o=ADM.orgs.find(x=>x.id===id);const R=renewOf(o);if(!R||!R.plan)return;const A=SETS.addon||{},B=pvA(),am=R.months;const amt=planPrice(R.plan,R.months,0,0)+(R.plan!=='فرد'?(R.x||0)*(+A[am]||0)+(R.a||0)*(+B[am]||0):0);
  admConfirm(`✓ تفعيل طلب ${esc(o.owner||o.name)}`,`باقة <b>${esc(R.plan)}</b> لمدة <b>${moTxt(R.months)}</b>${R.x?' + <span class="num">'+R.x+'</span> مهندس':''}${R.a?' + <span class="num">'+R.a+'</span> مساعد':''} بمبلغ <b class="num">${monU(amt,'د.ع')}</b> (ماستر كارد).<br>المدة تبدأ من نهاية اشتراكه الحالي.`,'تفعيل',
    ()=>admDo(id,'activate',{plan:R.plan,months:R.months,method:'ماستر كارد',receipt:'طلب تجديد',extra_eng:R.x||0,extra_asst:R.a||0,amount:amt},'تم التفعيل ✓'),'y')};
admRenew=function(id){const o=ADM.orgs.find(x=>x.id===id);const p=(o.payments||[]).find(x=>x.months>0);if(!p)return;const mo=[1,6,12].includes(p.months)?p.months:12;
  admConfirm(`🔄 تجديد اشتراك ${esc(o.owner||o.name)}`,`باقة <b>${esc(p.plan)}</b> لمدة <b>${moTxt(mo)}</b> بمبلغ <b class="num">${monU(planPrice(p.plan,mo,p.extra_eng||0,p.extra_asst||0),'د.ع')}</b> (ماستر كارد).<br>المدة تبدأ من نهاية اشتراكه الحالي.`,'تجديد',
    async()=>{const d=await admCall({action:'activate',org_id:id,plan:p.plan,months:mo,method:'ماستر كارد',receipt:'تجديد',extra_eng:p.extra_eng||0,extra_asst:p.extra_asst||0});if(d){toast('تم التجديد ✓');await admReload();PAYS=null;actDone(id,d.paid_until,p.plan)}},'y')};
/* أسعار المساعد الإضافي ضمن شاشة الأسعار */
const _pricesSheetPV=pricesSheet;pricesSheet=function(){_pricesSheetPV();const tb=document.querySelector('#layer .ptab tbody');if(!tb)return;const B=pvA();
  tb.insertAdjacentHTML('beforeend',`<tr><td><b>مساعد إضافي</b><br><small class="mut">باقتا فريق ومكتب، لكل مساعد</small></td>${[1,6,12].map(m=>`<td><input id="pr-a-${m}" class="num pin" inputmode="numeric" value="${fmt(B[m]||0)}" oninput="this.value=fmt(numIn(this.value))"></td>`).join('')}</tr>`)};
const _pricesSavePV=pricesSave;pricesSave=async function(){const B={};for(const m of [1,6,12]){const el=$('#pr-a-'+m);if(el)B[m]=numIn(el.value)}const ok=await _pricesSavePV();if(Object.keys(B).length)await setSave('addon_a',B,'حُفظت الأسعار ✓');return ok};

/* --- ميزات باقة فريق فما فوق: تُقفل لمشترك باقة فرد مع عرض الترقية --- */
function pvSolo(){return !IS_ADMIN&&!AS&&!!S&&!!S.sub&&!!S.sub.paid&&S.sub.plan==='فرد'}
function pvLock(what){const I=PV_INFO['فريق'];sheet(`<h3>🔒 ${what}</h3><p class="note">هذه الميزة متاحة في باقة «فريق» فما فوق. باقتك الحالية «فرد» مخصّصة للمهندس وحده.</p>
  <div class="pv-lk"><b>باقة فريق تضيف لك:</b><ul>${I.lim.map(x=>x.replace(/^\S+ /,'')).concat(I.f).map(x=>`<li>${x}</li>`).join('')}</ul></div>
  <button class="btn y" onclick="closeSheet();PV.pl='فريق';subSheet();PV.pl='فريق';pvDraw()">عرض الباقات</button><button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
const PV_LOCK={net:'صافي الأرباح',team:'الموظفون',staff:'الموظفون',members:'الموظفون'};
const _goPV=go;go=function(v,a){if(pvSolo()&&PV_LOCK[v])return pvLock(PV_LOCK[v]);return _goPV(v,a)};
const _htShowPV=htShow;htShow=function(k){if(pvSolo()&&({cust:'عهدة الموظفين',off:'مصاريف المكتب',net:'صافي الأرباح'})[k])return pvLock(({cust:'عهدة الموظفين',off:'مصاريف المكتب',net:'صافي الأرباح'})[k]);return _htShowPV(k)};
const _qStartPV=qStart;qStart=function(kind,pid){if(pvSolo()&&pid==='office')return pvLock('مصاريف المكتب');return _qStartPV(kind,pid)};
const _showMonthlyPV=showMonthly;showMonthly=function(ym){if(pvSolo())return pvLock('التقرير الشهري');return _showMonthlyPV(ym)};
/* علامة القفل على مربعات الرئيسية */
const _homePV=VIEWS.home;VIEWS.home=a=>{let h=_homePV(a);if(!pvSolo())return h;
  for(const k of ['cust','off','net'])h=h.replace(new RegExp(`(onclick="htShow\\('${k}'\\)"><i>‹</i><span class="l">)`),'$1🔒 ');return h};

/* ============ جرس المالك + طلبات التعديل والحذف (1.9.8) ============ */
/* القواعد:
   - المساعد لا يعدّل ولا يحذف مباشرة، بل يرسل «طلب تعديل/حذف» للمالك.
   - المهندس الموظف يصحّح حركته هو خلال 24 ساعة من تسجيلها (ويصل للمالك إشعار قبل ← بعد)، وبعدها يصبح التعديل/الحذف طلباً.
   - المالك يعدّل ويحذف بحرية، والمحذوف يبقى في السلة 30 يوماً.
   الطلب يُحفظ داخل الحركة نفسها: e.rq={t:'e'|'d',u,by,ts,nw,why,st:''|'ok'|'no',dt,db,nr}
   تعديل الموظف المباشر يُعلَّم في السجل: log[i].u = رقم الموظف، و ts. الحذف: del.u و del.ts */
const AB_H=864e5;
const AB_FN=Object.assign({},FIELDN,{mat:'المادة',qty:'الكمية',unit:'الوحدة',note:'الملاحظة',atts:'صور الوصل'});
function STF(){if(DEMO_AS){const t=TEAM().find(x=>x.uid===DEMO_AS.uid)||{};return{uid:DEMO_AS.uid,name:DEMO_AS.name,eng:/مهندس/.test(t.job||'')}}
  if(MODE==='cloud'&&ME&&ME.role!=='owner')return{uid:ME.uid,name:ME.name,eng:!!ME.eng};return null}
function abOwner(){if(MODE==='cloud'){const m=MEMBERS.find(x=>x.role==='owner');return m?m.name:(ME&&ME.role==='owner'?ME.name:'')}return (FULL||S).me}
function abMine(e,s){return e.cu===s.uid||(!e.cu&&e.by===s.name)}
function abWhy(e){const s=STF();if(!s||!e)return '';if(e.kind==='cg'||e.kind==='cr')return 'حركات العهدة يسجّلها المهندس المسؤول فقط';
  if(!s.eng)return 'التعديل والحذف يتمّان بطلب يوافق عليه المهندس المسؤول';
  if(!abMine(e,s))return 'سجّل هذه الحركة شخص آخر، فالتعديل والحذف بطلب يوافق عليه المهندس المسؤول';
  return 'مضت أكثر من 24 ساعة على تسجيل الحركة، فالتعديل والحذف بطلب يوافق عليه المهندس المسؤول'}
function abDirect(e){const s=STF();if(!s||!e)return true;if(e.kind==='cg'||e.kind==='cr')return false;return s.eng&&abMine(e,s)&&Date.now()-(e.ts||0)<AB_H}
canEditE=function(e){return abDirect(e)};
const abPend=e=>e&&e.rq&&!e.rq.st;
const ab2=n=>String(n).padStart(2,'0');
function abDT(ts){const d=new Date(ts);if(isNaN(d))return '';return ab2(d.getDate())+'/'+ab2(d.getMonth()+1)+'/'+d.getFullYear()+' '+ab2(d.getHours())+':'+ab2(d.getMinutes())}
function abD(s){const m=String(s||'').match(/^(\d{4})-(\d\d)-(\d\d)/);return m?m[3]+'/'+m[2]+'/'+m[1]:String(s||'')}
function abV(k,v){if(k==='amt')return fmt(v);if(k==='cat')return CATN[v]||'—';if(k==='pid')return v==='office'?'المكتب':((P(v)||{}).name||'—');if(k==='kind')return v==='in'?'مقبوض':'مصروف';if(k==='date')return abD(v);if(k==='atts')return v.length?'📎 '+v.length+(v.length>1?' صور':' صورة'):'بلا صورة';return (v===undefined||v===null||v==='')?'—':String(v)}
function abDiff(old,nw){const out=[];for(const k of Object.keys(AB_FN)){if(!(k in nw))continue;const a=k==='atts'?attsOf(old):(old[k]??''),b=k==='atts'?attsOf(nw):(nw[k]??'');if(String(a)!==String(b))out.push({k,n:AB_FN[k],a:abV(k,a),b:abV(k,b)})}return out}
function abDiffHtml(L){return `<div class="ab-df">${L.map(x=>`<div><span>${esc(x.n)}</span><s class="num">${esc(x.a)}</s><i>←</i><b class="num">${esc(x.b)}</b></div>`).join('')}</div>`}
function abLogDiff(ch){return String(ch||'').split(' · ').map(p=>{const m=p.match(/^([^:]+):\s*(.*?)\s*←\s*(.*)$/);return m?{n:m[1],a:m[2],b:m[3]}:{n:'',a:'',b:p}})}
function abWhere(e){const p=P(e.pid),c=p&&C(p.cid);return e.pid==='office'?'🏢 المكتب':(p?esc(cName(c||{}))+' · '+esc(p.name):'—')}
function abSum(e){const isIn=e.kind==='in';return `<div class="ab-e"><b class="amt ${isIn?'pos':'neg'}">${isIn?'+':'−'}${fmt(e.amt)} <small>${OS()}</small></b><span>${esc(e.det||(isIn?'دفعة':'—'))} · <span class="num">${abD(e.date)}</span>${e.no?' · <span class="num">'+esc(e.no)+'</span>':''}</span><span>${abWhere(e)}${byOf(e)?' · استُلم من '+esc(byOf(e)):''}</span></div>`}

/* ---- قائمة الحركة (⋮) ---- */
entMenu=function(id){const e=S.entries.find(x=>x.id===id);if(!e)return;const p=P(e.pid),isIn=e.kind==='in',c=p&&C(p.cid);const s=STF();const dir=abDirect(e),done=p&&p.done;
  const open=`closeSheet();go('entry',{id:'${id}',pid:'${e.pid}'})`;const pend=abPend(e);
  let btns='';
  if(pend&&s){btns=`<div class="ab-wait">⏳ أرسلت طلب ${e.rq.t==='d'?'حذف':'تعديل'} بتاريخ <span class="num">${abDT(e.rq.ts)}</span>، وهو بانتظار موافقة المهندس المسؤول.</div>
    <button onclick="${open}"><i>👁️</i><div><b>عرض التفاصيل</b></div></button>
    <button class="dl" onclick="abCancel('${id}')"><i>↩</i><div><b>إلغاء الطلب</b></div></button>`}
  else{
   if(CAN.edit&&!done&&dir)btns+=`<button onclick="${open}"><i>✏️</i><div><b>تعديل</b><span>${s?'يصل للمهندس المسؤول إشعار بما تغيّر':'المبلغ، التاريخ، البيان، البند، الصورة…'}</span></div></button>`;
   else btns+=`<button onclick="${open}"><i>👁️</i><div><b>عرض التفاصيل</b>${done?'<span>المشروع منتهٍ، أعد فتحه للتعديل</span>':''}</div></button>`;
   if(s&&CAN.edit&&!done&&!dir&&e.kind!=='cg'&&e.kind!=='cr')btns+=`<button onclick="closeSheet();abReqEdit('${id}')"><i>📝</i><div><b>طلب تعديل</b><span>عدّل الحقول، ويُرسل التعديل للمهندس المسؤول للموافقة</span></div></button>`;
   if(isIn&&c)btns+=`<button onclick="closeSheet();rcptSheet('${id}')"><i>🧾</i><div><b>الوصل</b><span>عرض، طباعة، إرسال بالواتساب</span></div></button>`;
   if(!done&&!s&&CAN.del)btns+=`<button class="dl" onclick="entDelAsk('${id}')"><i>🗑️</i><div><b>حذف</b><span>ينتقل لسلة المحذوفات ويمكن استرجاعه خلال 30 يوماً</span></div></button>`;
   if(!done&&s&&CAN.edit&&e.kind!=='cg'&&e.kind!=='cr'){if(dir&&CAN.del)btns+=`<button class="dl" onclick="entDelAsk('${id}')"><i>🗑️</i><div><b>حذف</b><span>ينتقل للسلة ويصل للمهندس المسؤول إشعار بالحذف</span></div></button>`;
     else btns+=`<button class="dl" onclick="closeSheet();abReqDel('${id}')"><i>🗑️</i><div><b>طلب حذف</b><span>يُرسل للمهندس المسؤول للموافقة</span></div></button>`}}
  const own=!s&&pend?`<div class="ab-wait">⏳ ${esc(e.rq.by)} طلب ${e.rq.t==='d'?'حذف':'تعديل'} هذه الحركة. <button class="link" onclick="closeSheet();bellOpen('rq')">عرض الطلب</button></div>`:'';
  sheet(`<div class="emh"><div class="dot ${e.kind}">${isIn?'↓':'↑'}</div><div class="mid"><b class="amt ${isIn?'pos':'neg'}">${isIn?'+':'−'}${fmt(e.amt)} <small>${OS()}</small></b>
   <span>${esc(e.det||(isIn?'دفعة':'—'))} · <span class="num">${e.date}</span>${e.no?' · <span class="num">'+esc(e.no)+'</span>':''}</span>${c?'<span>'+esc(c.name)+' · '+esc(p.name)+'</span>':e.pid==='office'?'<span>🏢 المكتب</span>':''}${s&&!dir&&!pend?'<span class="lockn">🔒 '+abWhy(e)+'</span>':''}${s&&dir&&!pend?'<span class="lockn ab-ok">✏️ يمكنك تصحيحها خلال 24 ساعة من تسجيلها</span>':''}</div></div>
  ${own}<div class="emenu">${btns}</div><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)};

/* ---- طلب التعديل: نفس شاشة التعديل، والحفظ يرسل طلباً ---- */
let AB_RQ=null;
function abReqEdit(id){AB_RQ=id;F=null;go('entry',{id,pid:(S.entries.find(x=>x.id===id)||{}).pid})}
{const _vE=VIEWS.entry;VIEWS.entry=a=>{let h=_vE(a);if(F&&F.id&&STF()&&!abDirect(S.entries.find(x=>x.id===F.id))){
   if(AB_RQ===F.id)h=h.replace(/<h1>تعديل مبلغ [^<]*<\/h1><p>[^<]*<\/p>/,'<h1>طلب تعديل</h1><p>يُرسل للمهندس المسؤول للموافقة</p>').replace(/(<div class="wrap[^"]*"[^>]*>)/,'$1<div class="ab-note">📝 عدّل ما تريد ثم اضغط «إرسال الطلب». لن يتغيّر شيء حتى يوافق المهندس المسؤول.</div>').replace('<span class="ck">✓</span> حفظ المبلغ','📤 إرسال الطلب');
   else h=h.replace(/(<div class="wrap[^"]*"[^>]*>)/,`$1<div class="ab-note">🔒 ${abWhy(S.entries.find(x=>x.id===F.id))}. <button class="link" onclick="abReqEdit('${F.id}');render()">طلب تعديل</button></div>`)}
  return h}}
{const _eS=entrySave;entrySave=function(){const s=STF();const old=F&&F.id&&S.entries.find(x=>x.id===F.id);
  if(s&&old&&!abDirect(old)){if(!F.quick)readF();if(AB_RQ!==F.id)return toast(abWhy(old));
    if(!F.amt)return toast('اكتب المبلغ');if(!okDate(F.date))return toast('اختر التاريخ');if(F.date>today())return toast('لا يمكن اختيار تاريخ بعد اليوم');
    const nw={};for(const k of Object.keys(AB_FN))if(k in F&&String(old[k]??'')!==String(F[k]??''))nw[k]=F[k];
    if(!Object.keys(nw).length)return toast('لم تغيّر شيئاً');
    return abWhySheet('تعديل',r=>{old.rq={t:'e',u:s.uid,by:s.name,ts:Date.now(),nw,why:r,st:''};AB_RQ=null;const pid=old.pid;F=null;save();toast('أُرسل الطلب إلى المهندس المسؤول ✓');pid==='office'?go('home'):go('project',pid)})}
  const id=F&&F.id;const r=_eS.apply(this,arguments);
  if(s&&id){const i=S.entries.findIndex(x=>x.id===id);const e=S.entries[i];const l=e&&e.log&&e.log[e.log.length-1];
    if(l&&!l.u&&l.by===s.name){l.u=s.uid;l.ts=Date.now();if(FULL){const j=FULL.entries.findIndex(x=>x.id===id);if(j>=0)FULL.entries[j]=e}save()}}
  return r}}
function abWhySheet(t,cb){window._abCb=cb;sheet(`<h3>طلب ${t}</h3><p class="note">يصل الطلب للمهندس المسؤول، ويُنفَّذ بعد موافقته.</p>
  <div class="fld"><div class="bx"><label for="ab-why">السبب (اختياري)</label><input id="ab-why" placeholder="مثلاً: المبلغ الصحيح حسب الوصل"></div></div>
  <button class="btn" onclick="const r=$('#ab-why').value.trim();closeSheet();_abCb(r)">📤 إرسال الطلب</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function abReqDel(id){const e=S.entries.find(x=>x.id===id);const s=STF();if(!e||!s)return;
  abWhySheet('حذف',r=>{e.rq={t:'d',u:s.uid,by:s.name,ts:Date.now(),why:r,st:''};save();render();toast('أُرسل طلب الحذف إلى المهندس المسؤول ✓')})}
function abCancel(id){const e=S.entries.find(x=>x.id===id);if(!e||!abPend(e))return;delete e.rq;save();closeSheet();render();toast('أُلغي الطلب')}
{const _dA=entDelAsk;entDelAsk=function(id,back){const s=STF();const e=S.entries.find(x=>x.id===id);
  if(s&&e&&!abDirect(e)){closeSheet();return abReqDel(id)}
  const r=_dA.apply(this,arguments);
  if(s&&e){const cb=askCb;askCb=()=>{cb&&cb();if(e.del){e.del.u=s.uid;e.del.ts=Date.now();save()}}}
  else if(e){const cb=askCb;askCb=()=>{cb&&cb();if(e.del&&!e.del.ts){e.del.ts=Date.now();save()}}}
  return r}}

/* ---- موافقة / رفض المالك ---- */
function abOk(id){const e=S.entries.find(x=>x.id===id);if(!abPend(e))return;const q=e.rq,me=S.me;
  if(q.t==='e'){const L=abDiff(e,q.nw);if(q.nw.kind&&q.nw.kind!==e.kind)e.no=nextNo(q.nw.kind);Object.assign(e,q.nw);
    e.log=[...(e.log||[]),{at:new Date().toISOString().slice(0,16).replace('T',' '),ts:Date.now(),by:me,rq:q.by,ch:L.map(x=>x.n+': '+x.a+' ← '+x.b).join(' · ')}]}
  else e.del={at:today(),ts:Date.now(),by:me,rq:q.by};
  q.st='ok';q.dt=Date.now();q.db=me;save();render();if($('#ab-bell'))bellPaint();toast(q.t==='d'?'تمت الموافقة، ونُقلت الحركة للسلة ✓':'تمت الموافقة، وطُبّق التعديل ✓')}
function abNo(id){const e=S.entries.find(x=>x.id===id);if(!abPend(e))return;
  window._abNoId=id;sheet(`<h3>رفض الطلب</h3><p class="note">يصل لـ ${esc(e.rq.by)} أن الطلب مرفوض، وتبقى الحركة كما هي.</p>
  <div class="fld"><div class="bx"><label for="ab-nr">سبب الرفض (اختياري)</label><input id="ab-nr" placeholder="مثلاً: المبلغ مطابق للوصل"></div></div>
  <button class="btn redf" onclick="abNoDo($('#ab-nr').value.trim())">✕ رفض الطلب</button><button class="btn ghost" onclick="bellOpen('rq')">رجوع</button>`)}
function abNoDo(r){const e=S.entries.find(x=>x.id===window._abNoId);if(!abPend(e))return;Object.assign(e.rq,{st:'no',dt:Date.now(),db:S.me,nr:r});save();render();bellOpen('rq');toast('رُفض الطلب')}

/* ---- عناصر الجرس ---- */
function abUid(x,name){if(x)return x;const t=TEAM().find(q=>q.name===name);return t?t.uid:''}
function abActs(u){const own=abOwner();const out=[];const S0=FULL||S;
  for(const e of S0.entries){
    for(const l of (e.log||[])){if(l.rq)continue;if(!(l.u||(l.by&&own&&l.by!==own)))continue;const id=abUid(l.u,l.by);if(u&&id!==u)continue;
      out.push({k:'ed',ts:l.ts||Date.parse((l.at||'').replace(' ','T')+'Z')||0,who:tmName(id)!=='موظف'?tmName(id):l.by,e,l})}
    const d=e.del;if(d&&!d.rq&&(d.u||(d.by&&own&&d.by!==own))){const id=abUid(d.u,d.by);if(!u||id===u)out.push({k:'dl',ts:d.ts||Date.parse(d.at)||0,who:tmName(id)!=='موظف'?tmName(id):d.by,e})}
    if(u&&e.rq&&e.rq.st&&e.rq.u===u)out.push({k:'rr',ts:e.rq.dt||e.rq.ts,who:e.rq.by,e})}
  return out.sort((a,b)=>b.ts-a.ts)}
function abReqs(){return (FULL||S).entries.filter(e=>!e.del&&abPend(e)).sort((a,b)=>b.rq.ts-a.rq.ts)}
function abSys(){const L=[];const n=subLeft();if(n!==null&&n<=7)L.push({ic:'⭐',t:n<=0?'انتهى الاشتراك':'الاشتراك ينتهي بعد '+n+' يوم',s:'جدّد الاشتراك حتى لا تتوقف الإضافة والتعديل',go:'subSheet()'});
  return L}
const AB_SK=()=>'asas_bell_seen_'+(MODE==='cloud'&&ME?ME.org:'demo');
function abSeen(){try{return +localStorage.getItem(AB_SK())||0}catch(e){return 0}}
function abCount(){if(STF()||!CAN.admin)return 0;const sn=abSeen();return abReqs().length+abActs().filter(x=>x.ts>sn).length+abCust().length+needList().length+abSys().length}
const AB_T=[['all','الكل'],['rq','الطلبات'],['ed','التعديلات والحذف'],['mn','المبالغ'],['sy','النظام']];
let AB_TAB='all';
function abReqCard(e){const q=e.rq;const L=q.t==='e'?abDiff(e,q.nw):[];
  return `<div class="ab-it rq"><div class="ab-h"><b>👷 ${esc(q.by)}</b><span class="num">${abDT(q.ts)}</span></div>
   <div class="ab-t">${q.t==='d'?'🗑️ يطلب حذف حركة':'📝 يطلب تعديل حركة'}</div>${abSum(e)}
   ${q.t==='e'?abDiffHtml(L):''}${q.why?`<div class="ab-w">السبب: ${esc(q.why)}</div>`:''}
   <div class="ab-b"><button class="ok" onclick="abOk('${e.id}')">✓ موافقة</button><button class="no" onclick="abNo('${e.id}')">✕ رفض</button></div></div>`}
function abActCard(x,sn){const e=x.e;const nw=x.ts>sn;
  if(x.k==='rr'){const q=e.rq;return `<div class="ab-it"><div class="ab-h"><b>${q.st==='ok'?'✅ تمت الموافقة':'❌ رُفض'} طلب ${q.t==='d'?'الحذف':'التعديل'}</b><span class="num">${abDT(q.dt)}</span></div>${abSum(e)}${q.nr?`<div class="ab-w">سبب الرفض: ${esc(q.nr)}</div>`:''}</div>`}
  if(x.k==='dl')return `<div class="ab-it${nw?' nw':''}"><div class="ab-h"><b>👷 ${esc(x.who)}</b><span class="num">${abDT(x.ts)}</span></div><div class="ab-t r">🗑️ حذف حركة</div>${abSum(e)}<div class="ab-w">الحركة في سلة المحذوفات، ويمكنك استرجاعها خلال 30 يوماً.</div></div>`;
  return `<div class="ab-it${nw?' nw':''}"><div class="ab-h"><b>👷 ${esc(x.who)}</b><span class="num">${abDT(x.ts)}</span></div><div class="ab-t">✏️ عدّل حركة</div>${abSum(e)}${abDiffHtml(abLogDiff(x.l.ch))}</div>`}
function abCust(){const L=[];for(const t of TEAM()){const c=custOf(t.uid);if(c.left<0)L.push({t,c})}return L}
function abCustCard(x){return `<div class="ab-it rq"><div class="ab-h"><b>👷 ${esc(x.t.name)}</b></div><div class="ab-t r">صرف أكثر من عهدته</div>
   <div class="ab-e"><b class="amt neg">${fmt(-x.c.left)} <small>${OS()}</small></b><span>استلم <span class="num">${fmt(x.c.g+x.c.col)}</span> · صرف <span class="num">${fmt(x.c.sp)}</span> · المبلغ له بذمة المكتب</span></div>
   <div class="ab-b"><button class="ok" onclick="closeSheet();custSheet('${x.t.uid}','cg')">+ أعطيته مبلغ</button><button class="no g" onclick="closeSheet();go('staff','${x.t.uid}')">صفحته</button></div></div>`}
function abMoney(){return abCust().map(abCustCard).concat(needList().map(({p,z})=>{const c=C(p.cid)||{};return `<div class="ab-it"><div class="ab-h"><b>💰 ${esc(cName(c))}</b></div><div class="ab-t">${esc(p.name)} · ${z.bal<0?'المصروف تجاوز المستلم':(z.bal===0?'نفد رصيد الزبون':'رصيد الزبون قارب على النفاد')}</div>
   <div class="ab-e"><b class="amt ${z.bal<0?'neg':''}">${sfmt(z.bal)} <small>${OS()}</small></b><span>${z.bal<0?'التجاوز':'المتبقي'} · يستحق مطالبة الزبون بدفعة</span></div>
   <div class="ab-b"><button class="ok" onclick="closeSheet();payReqSheet('${p.id}')">📤 طلب دفعة</button><button class="no g" onclick="closeSheet();go('project','${p.id}')">فتح المشروع</button></div></div>`}))}
function bellBody(){const sn=abSeen();const R=abReqs(),A=abActs(),M=abMoney(),Y=abSys();const cnt={all:R.length+A.filter(x=>x.ts>sn).length+M.length+Y.length,rq:R.length,ed:A.filter(x=>x.ts>sn).length,mn:M.length,sy:Y.length};
  const sec=(k,t,arr)=>(AB_TAB==='all'||AB_TAB===k)&&arr.length?`${AB_TAB==='all'?`<h4 class="ab-s">${t}</h4>`:''}${arr.join('')}`:'';
  let h=sec('rq','طلبات تنتظر موافقتك',R.map(abReqCard))+sec('ed','تعديلات وحذف الفريق',A.slice(0,AB_TAB==='ed'?60:8).map(x=>abActCard(x,sn)))+sec('mn','المبالغ: العهد ومطالبة الزبائن',M)+sec('sy','النظام',Y.map(y=>`<div class="ab-it"${y.go?` onclick="${y.go}" style="cursor:pointer"`:''}><div class="ab-h"><b>${y.ic} ${y.t}</b></div><div class="ab-w">${y.s}</div></div>`));
  if(!h)h=`<div class="empty">لا توجد إشعارات ${AB_TAB==='all'?'':'في هذا القسم'}</div>`;
  return `<div id="ab-bell"><h3>🔔 الإشعارات</h3><p class="sb">الأمور المهمة فقط. مصروفات كل موظف بالتفصيل في صفحته من «الموظفون».</p>
   <div class="ab-tabs">${AB_T.map(([k,n])=>`<button class="${AB_TAB===k?'on':''}" onclick="AB_TAB='${k}';bellPaint()">${n}${cnt[k]?` <b class="num">${cnt[k]}</b>`:''}</button>`).join('')}</div>
   <div class="ab-l">${h}</div><button class="btn" onclick="bellDone()">تم</button></div>`}
function abTabVis(){const o=$('.ab-tabs .on');if(o)o.scrollIntoView({inline:'nearest',block:'nearest'})}
function bellOpen(t){if(t)AB_TAB=t;sheet(bellBody());const sh=$('.sheet');if(sh)sh.classList.add('ab-sh');abTabVis()}
function bellPaint(){const b=$('#ab-bell');if(b){b.outerHTML=bellBody();abTabVis()}else bellOpen()}
function bellDone(){try{localStorage.setItem(AB_SK(),String(Date.now()))}catch(e){}closeSheet();render()}

/* ---- زر الجرس بأعلى الرئيسية (للمالك) ---- */
{const _hAB=VIEWS.home;VIEWS.home=a=>{let h=_hAB(a);if(STF()||!CAN.admin)return h;const n=abCount();
  return h.replace(`<button class="ib" aria-label="التنبيهات" onclick="toast('لا توجد تنبيهات جديدة')">${IC.bell}</button>`,`<button class="ib ab-ib" aria-label="الإشعارات" onclick="bellOpen('all')">${IC.bell}${n?`<b class="ab-n num">${n>99?'99+':n}</b>`:''}</button>`)}}

/* ---- شارة على الحركة التي عليها طلب ---- */
{const _eR=entryRow;entryRow=function(e){let r=_eR(e);if(abPend(e))r=r.replace('<div class="s">',`<div class="s"><span class="ab-chip">⏳ طلب ${e.rq.t==='d'?'حذف':'تعديل'}</span> `);return r}}

/* ---- الموظف: طلباتي ---- */
{const _wH=workerHome;workerHome=function(){let h=_wH();const s=STF();if(!s)return h;
  const L=(FULL||S).entries.filter(e=>e.rq&&e.rq.u===s.uid).sort((a,b)=>(b.rq.dt||b.rq.ts)-(a.rq.dt||a.rq.ts)).slice(0,8);
  const rule=s.eng?'يمكنك تصحيح حركتك خلال 24 ساعة من تسجيلها، وبعدها يكون التعديل والحذف بطلب يوافق عليه المهندس المسؤول.':'التعديل والحذف يتمّان بطلب يوافق عليه المهندس المسؤول.';
  const box=`<div class="sec"><h2>طلباتي</h2>${L.length?'<span class="num">'+L.length+'</span>':''}</div><div class="list">${L.map(e=>{const q=e.rq;const st=!q.st?'<span class="ab-st w">⏳ بانتظار الموافقة</span>':q.st==='ok'?'<span class="ab-st ok">✅ تمت الموافقة</span>':'<span class="ab-st no">❌ مرفوض</span>';
    return `<button class="li" onclick="entMenu('${e.id}')"><div class="ic">${q.t==='d'?'🗑️':'📝'}</div><div class="mid"><div class="t">طلب ${q.t==='d'?'حذف':'تعديل'} · ${fmt(e.amt)} ${OS()}</div><div class="s">${esc(e.det||'—')} · <span class="num">${abDT(q.dt||q.ts)}</span>${q.nr?' · السبب: '+esc(q.nr):''}</div></div>${st}</button>`}).join('')||'<div class="empty">لا توجد طلبات</div>'}</div><p class="note">✏️ ${rule}</p>`;
  return h.replace('<div class="sec"><h2>مشاريعي</h2>',box+'<div class="sec"><h2>مشاريعي</h2>')}}

/* ---- صفحة الموظف: سجل التعديلات والحذف والطلبات ---- */
{const _sV=VIEWS.staff;VIEWS.staff=u=>{let h=_sV(u);if(STF()||!CAN.admin)return h;
  const A=abActs(u).slice(0,30);const R=abReqs().filter(e=>e.rq.u===u);
  const box=`<div class="sec"><h2>سجل التعديلات والحذف</h2>${A.length+R.length?'<span class="num">'+(A.length+R.length)+'</span>':''}</div>
   <div class="ab-l ab-pg">${R.map(abReqCard).join('')}${A.map(x=>abActCard(x,Infinity)).join('')||(!R.length?'<div class="card empty">لم يعدّل ولم يحذف أي حركة</div>':'')}</div>`;
  return h.replace('<div class="sec"><h2>المشاريع التي يراها</h2>',box+'<div class="sec"><h2>المشاريع التي يراها</h2>')}}

/* المهندس الموظف (في وضع «شاهد كما يراه») يحذف حركته خلال 24 ساعة مثل التعديل */
{const _eA=enterAs;enterAs=function(u){const r=_eA.apply(this,arguments);const s=STF();if(s&&s.eng){CAN.del=true;document.body.classList.remove('nodel');render()}return r}}

/* ============ صور الوصولات في كشف الزبون (1.9.8) ============ */
/* كل بند له صورة وصل يأخذ علامة 📎 برقم الصورة. في آخر الكشف ملحق «صور الوصولات» مرقّم.
   بالشاشة وبرابط الكشف المرسل للزبون: الضغط على 📎 يفتح الصورة. بالطباعة: الرقم يدل على صفحة الصور. */
STM.ph=true;STM.pa=false;
const RP={on:false,list:[],map:{}};
function rpNo(e,n){if(!RP.on||!STM.ph||!e||!attsOf(e).length)return 0;if(RP.map[e.id])return RP.map[e.id];RP.list.push(e);return RP.map[e.id]=n||RP.list.length}
function rpMark(a,b){if(!a)return '<span class="rp-no">—</span>';const r=b&&b!==a;return `<a class="rp-m" data-a="${a}" data-b="${b||a}">🧾 عرض <span class="num">${r?a+'–'+b:a}</span><span class="rp-pg"></span></a>`}
const RP_LEG='<div class="rp-leg"><b>صورة الوصل</b>: اضغط على «🧾 عرض» لمشاهدة صورة الوصل.</div>';
stOuts=function(outs,dense){let cum=0;const ns=outs.map((e,i)=>rpNo(e,i+1)),ph=ns.some(Boolean);
  /* «المدفوع له» و«المستند» يظهران فقط إذا كتب المستخدم بياناتهما؛ والمستند = رقم فاتورة المحل المكتوب يدوياً (لا رقم النظام) */
  const hp=outs.some(e=>String(e.party||'').trim()),hd=outs.some(e=>String(e.docNo||'').trim());
  const dc=e=>String(e.docNo||'').trim()?((e.docType&&e.docType!=='دون مستند'?esc(e.docType)+' ':'')+'<span class="num">'+esc(e.docNo)+'</span>'):'';
  const nc=6+(hp?1:0)+(hd?1:0)+(ph?1:0);
  return `<table class="t ${dense?'dense':''}"><thead><tr><th>ت</th><th>التاريخ</th><th>البيان</th><th>البند</th>${hp?'<th>المدفوع له</th>':''}${hd?'<th>المستند</th>':''}<th class="n">المبلغ (${OS()})</th><th class="n">التراكمي</th>${ph?'<th class="rp-th">صورة الوصل</th>':''}</tr></thead><tbody>
  ${outs.map((e,i)=>{cum+=e.amt;return `<tr><td>${i+1}</td><td class="num">${e.date}</td><td>${esc(e.det)}</td><td><span class="cat">${catLab(e)}</span></td>${hp?'<td>'+esc(e.party)+'</td>':''}${hd?'<td>'+dc(e)+'</td>':''}<td class="n r">${fmt(e.amt)}</td><td class="n mut">${fmt(cum)}</td>${ph?'<td class="rp-td">'+rpMark(ns[i])+'</td>':''}</tr>`}).join('')||`<tr><td colspan="${nc}" class="mut">لا توجد مصروفات</td></tr>`}
  <tr class="tot"><td colspan="${4+(hp?1:0)+(hd?1:0)}">مجموع المصروفات</td><td class="n">${fmt(cum)}</td><td></td>${ph?'<td></td>':''}</tr></tbody></table>${ph?RP_LEG:''}`};
stSum=function(outs){const g={};for(const e of outs){const k=e.cat+'|'+(e.catx||'')+'|'+itemKey(e);const r=g[k]||(g[k]={cat:e.cat,catx:e.catx||'',name:itemKey(e),n:0,amt:0,qty:0,unit:'',from:e.date,to:e.date,es:[]});
    r.n++;r.amt+=e.amt;r.es.push(e);if(e.qty){r.qty+=+e.qty;r.unit=e.unit||r.unit}if(e.date<r.from)r.from=e.date;if(e.date>r.to)r.to=e.date}
  const ord=Object.fromEntries(CATS.map((c,i)=>[c.k,i]));const rows=Object.values(g).sort((a,b)=>ord[a.cat]-ord[b.cat]||b.amt-a.amt);const t=outs.reduce((a,e)=>a+e.amt,0);
  for(const r of rows){const ns=r.es.map(rpNo).filter(Boolean);r.pa=ns.length?Math.min(...ns):0;r.pb=ns.length?Math.max(...ns):0}const ph=rows.some(r=>r.pa);
  return `<table class="t"><thead><tr><th>البند</th><th>المادة / العمل</th><th class="n">عدد الوصولات</th><th>الكمية</th><th>الفترة</th><th class="n">المبلغ (${OS()})</th><th class="n">النسبة</th>${ph?'<th class="rp-th">صورة الوصل</th>':''}</tr></thead><tbody>
  ${rows.map(r=>`<tr><td><span class="cat">${r.catx||CATN[r.cat]||''}</span></td><td><b>${esc(r.name)}</b></td><td class="n">${r.n}</td><td>${r.qty?'<span class="num">'+(+r.qty).toLocaleString('en-US')+'</span> '+esc(r.unit):'—'}</td><td class="mut" style="white-space:nowrap">${r.from===r.to?'<span class="num">'+r.from+'</span>':'<span class="num">'+r.from+'</span> إلى <span class="num">'+r.to+'</span>'}</td><td class="n r"><b>${fmt(r.amt)}</b></td><td class="n mut">${t?Math.round(r.amt/t*100):0}%</td>${ph?'<td class="rp-td">'+rpMark(r.pa,r.pb)+'</td>':''}</tr>`).join('')||'<tr><td colspan="7" class="mut">لا توجد مصروفات</td></tr>'}
  <tr class="tot"><td colspan="2">مجموع المصروفات</td><td class="n">${outs.length}</td><td></td><td></td><td class="n">${fmt(t)}</td><td class="n">100%</td>${ph?'<td></td>':''}</tr></tbody></table>${ph?RP_LEG:''}`};
function rpItems(){return RP.list.slice().sort((a,b)=>RP.map[a.id]-RP.map[b.id]).map(e=>{const L=attsOf(e),n=RP.map[e.id];
  const kv=(k,v)=>String(v||'').trim()?`<div class="rp-kv"><i>${k}</i><b>${v}</b></div>`:'';
  const det=kv('البيان',esc(e.det||'—'))+kv('البند',esc(catLab(e)||''))+kv('المدفوع له',esc(e.party||''))+kv('المبلغ','<span class="num">'+fmt(e.amt)+' '+OS()+'</span>')+kv('التاريخ','<span class="num">'+e.date+'</span>')+(e.docType&&e.docType!=='دون مستند'?kv('المستند',esc(e.docType)+' <span class="num">'+esc(e.docNo||'')+'</span>'):'');
  return L.map((a,j)=>`<div class="rp-ph${j?' rp-more':''}" data-n="${n}"><img src="${a}" alt="صورة الوصل ${n}"><div class="rp-d"><div class="rp-c"><b class="rp-n num">${n}</b><span class="rp-t">صرف رقم <span class="num">${n}</span> من الصرفيات</span>${L.length>1?`<span class="rp-k">صورة <span class="num">${j+1}</span> من <span class="num">${L.length}</span></span>`:''}</div><div class="rp-kvs">${det}</div></div></div>`).join('')}).join('')}
function rpAnnex(){if(!RP.list.length)return '';
  if(!STM.pa)return `<div class="rp-store" style="display:none">${rpItems()}</div>`;
  return `<div class="pgbrk"></div><div class="ax-h"><b>ملحق: صور الوصولات</b><span><span class="num">${RP.list.reduce((n,e)=>n+attsOf(e).length,0)}</span> صورة · الرقم مطابق لعمود «صورة الوصل» في الكشف</span></div><div class="st-b">${rpItems()}</div>`}
function rpReset(){RP.list=[];RP.map={}}
let RP_LAST=null;
for(const n of ['showPayment','showFinal','showPeriod','payReqSend']){const f=window[n];window[n]=function(){RP.on=true;rpReset();if(n!=='payReqSend')RP_LAST={f:window[n],a:[].slice.call(arguments)};try{return f.apply(this,arguments)}finally{RP.on=false}}}
{const _dO=docOpen;docOpen=function(title,html,meta){if(RP.on&&RP.list.length)html+=rpAnnex();rpReset();RP.on=false;rpSB();const r=_dO.call(this,title,html,meta);try{rpPages()}catch(e){}return r}}
/* 1.9.39: عند وجود ملحق الصور يُكتب بجانب «عرض» رقم الصفحة التي فيها الصورة */
function rpPages(){const pg=[...document.querySelectorAll('#paper .apage')];if(!pg.length)return;const at=(n,last)=>{let r=0;for(let i=0;i<pg.length;i++){if(pg[i].querySelector('.rp-ph[data-n="'+n+'"]')){r=i+1;if(!last)return r}}return r};
  document.querySelectorAll('#paper .rp-m').forEach(m=>{const a=at(+m.dataset.a),b=at(+m.dataset.b,true);const t=m.querySelector('.rp-pg');if(!t||!a)return;m.classList.add('hp');t.innerHTML=' · ص <span class="num">'+((b&&b!==a)?a+'–'+b:a)+'</span>'})}
{const _rS=readSTM;readSTM=function(){_rS();const a=$('#st-ph');if(a)STM.pa=a.checked}}

/* فتح الصورة عند الضغط على 📎 (في التطبيق وبرابط الكشف) */
let RPV={a:1,b:1,n:1};
function rpImg(n){const L=[...document.querySelectorAll(`#paper .rp-ph[data-n="${n}"]`)];return L.length?{srcs:L.map(ph=>ph.querySelector('img').src),cap:L[0].querySelector('.rp-c').innerHTML+'<div class="rp-kvs">'+L[0].querySelector('.rp-kvs').innerHTML+'</div>'}:null}
function rpShow(){const x=rpImg(RPV.n);if(!x)return;let w=$('#rp-lb');if(!w){w=document.createElement('div');w.id='rp-lb';w.onclick=e=>{if(e.target===w)rpClose()};document.body.appendChild(w)}
  const many=RPV.b>RPV.a;w.innerHTML=`<div class="rp-bx"><div class="rp-top"><b>🧾 صورة الوصل ${many?'<span class="num">'+RPV.n+'</span> من <span class="num">'+RPV.a+'–'+RPV.b+'</span>':''}</b><button onclick="rpClose()" aria-label="إغلاق">✕</button></div>
   <div class="rp-cap"><div class="rp-c">${x.cap}</div></div><div class="rp-imgs">${x.srcs.map((u,k)=>`<img src="${u}" alt="صورة الوصل">`).join('')}</div>
   ${many?`<div class="rp-nav"><button ${RPV.n<=RPV.a?'disabled':''} onclick="RPV.n--;rpShow()">→ السابقة</button><button ${RPV.n>=RPV.b?'disabled':''} onclick="RPV.n++;rpShow()">التالية ←</button></div>`:''}</div>`}
function rpClose(){const w=$('#rp-lb');if(w)w.remove()}
document.addEventListener('click',ev=>{const m=ev.target.closest&&ev.target.closest('.rp-m');if(!m)return;ev.preventDefault();ev.stopPropagation();RPV={a:+m.dataset.a,b:+m.dataset.b,n:+m.dataset.a};rpShow()},true);

/* رابط الكشف: إذا كبر حجم الصور نصغّرها قبل الرفع (حد السيرفر 3 ميغا) */
function rpShrink1(src,max,q){return new Promise(res=>{const im=new Image();im.onload=()=>{const sc=Math.min(1,max/Math.max(im.width,im.height));const cv=document.createElement('canvas');cv.width=Math.round(im.width*sc);cv.height=Math.round(im.height*sc);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);res(cv.toDataURL('image/jpeg',q))};im.onerror=()=>res(src);im.src=src})}
async function rpShrink(html){for(const [max,q] of [[800,.6],[600,.5],[420,.45]]){if(html.length<2.7e6)break;const srcs=[...new Set((html.match(/data:image\/[a-z]+;base64,[A-Za-z0-9+/=]+/g)||[]).filter(s=>s.length>30000))];
    for(const s of srcs){const n=await rpShrink1(s,max,q);if(n.length<s.length)html=html.split(s).join(n)}}return html}
function rpSB(){if(!SB||SB.__rp)return;const o=SB.rpc.bind(SB);SB.rpc=async function(n,a){if(n==='asas_share_create'&&a&&a.p_html&&a.p_html.length>2.7e6)a=Object.assign({},a,{p_html:await rpShrink(a.p_html)});return o(n,a)};SB.__rp=1}

/* إصلاح: دالة waOpen الخاصة بدعوة الفريق (رقم هاتف) غطّت دالة الزبون (كائن الزبون)، فصار إرسال الكشف/الوصل يفتح الواتساب بدون رقم الزبون */
{const _wo=waOpen;waOpen=function(a,text){if(a&&typeof a==='object'){const n=waNum(a.phone);if(!n){toast('أضف رقم موبايل الزبون أولاً');if(a.id)setTimeout(()=>clientSheet(a.id),300);return}
    const l=document.createElement('a');l.href='https://wa.me/'+n+(text?'?text='+encodeURIComponent(text):'');l.target='_blank';l.rel='noopener';document.body.appendChild(l);l.click();l.remove();return}
  return _wo.apply(this,arguments)}}

/* إرسال الكشف بالواتساب: ملف PDF + رابط لمشاهدة صور الوصولات */
let RPS=null;
{const _sS=stSend;stSend=async function(pid){const hasR=!!document.querySelector('#paper .rp-m');if(!hasR&&!(MODE==='cloud'&&ME&&ME.org&&SB))return _sS.apply(this,arguments);
  const p=P(pid),c=C(p.cid)||{},k=calc(p);const title=DOCMETA.title||'كشف حساب';
  /* إذا في صور وصولات: يُعاد فتح الكشف مع ملحق الصور حتى يكون كل شي بملف PDF واحد */
  const pa0=STM.pa;let reopen=false;
  if(hasR&&!STM.pa&&RP_LAST){STM.pa=true;try{RP_LAST.f.apply(null,RP_LAST.a);reopen=true}catch(e){STM.pa=pa0}await new Promise(r=>setTimeout(r,250))}
  sheet(`<h3>⏳ جارٍ تجهيز الكشف…</h3><p class="note">نجهّز ملف PDF واحداً فيه الكشف${hasR?' وملحق صور الوصولات':''}، لحظات.</p>`);
  try{await rpResolve()}catch(e){}
  let url='';const html=$('#paper').innerHTML;
  if(MODE==='cloud'&&ME&&ME.org&&SB){try{rpSB();const r=await SB.rpc('asas_share_create',{p_org:ME.org,p_pid:pid,p_title:title+' · '+p.name,p_html:html});if(r.error)throw r.error;url=APP_URL+'?s='+r.data}catch(e){logErr&&logErr('share',e)}}
  else url=APP_URL+'?s=…';
  let f=null,pages=0;try{const r=await pagesToPdf();const name=pdfName();f=new File([r.blob],name,{type:'application/pdf'});pages=r.pages;PDFF={blob:r.blob,f,name,pages}}catch(e){}
  const annex=hasR&&!!document.querySelector('#paper .rp-ph');
  if(reopen)STM.pa=pa0;
  const mk=u=>`السلام عليكم ${cName(c)} المحترم،\n\n📄 *${title}*\n🏗️ ${p.name}\nرقم الكشف: ${DOCMETA.no||''} · ${DOCMETA.date||today()}\n\n${balWa(k.bal)}\n\n${f?'الكشف مرفق بملف PDF'+(annex?'، وفي آخره ملحق صور الوصولات (رقم الصفحة مكتوب بجانب «عرض»).':'.')+'\n':''}${u?'🔗 لعرض الكشف بالمتصفح'+(hasR?' والضغط على «🧾 عرض» لمشاهدة الصور':'')+':\n'+u+'\n':''}\nمع التقدير، ${waSign()}\n— أُعدّ بنظام أسس`;
  RPS={t:mk(''),mk,f,c,url,pages,hasR,annex};rpSendSheet()}}
function rpSendSheet(){const x=RPS;sheet(`<h3>✓ الكشف جاهز للإرسال</h3>
  <div class="rp-snd"><div class="${x.f?'':'off'}"><i>📄</i><div><b>الكشف بملف PDF واحد</b><span>${x.f?(x.pages===1?'ورقة A4 واحدة':'<span class="num">'+x.pages+'</span> أوراق A4')+(x.annex?' · بآخره ملحق صور الوصولات':''):'تعذّر تجهيز الملف'}</span></div></div></div>
  ${x.url?`<label class="ck2"><input type="checkbox" id="rp-lk"><span>🔗 أضف رابطاً لعرض الكشف بالمتصفح (اختياري)</span></label>`:''}
  <button class="btn wa" onclick="rpSendGo()">💬 إرسال بالواتساب</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function rpSendGo(){const x=RPS;if(!x)return;const lk=$('#rp-lk');const t=pfDates(x.mk(lk&&lk.checked?x.url:''));x.t=t;
  if(x.f&&navigator.canShare&&navigator.canShare({files:[x.f],text:t})){navigator.share({files:[x.f],text:t}).then(()=>closeSheet(),e=>{if(e&&e.name==='AbortError')return;closeSheet();waOpen(x.c,t)})}
  else{closeSheet();waOpen(x.c,t);if(x.f)setTimeout(()=>toast('أُرسلت الرسالة. لإرفاق ملف PDF استعمل «طباعة / PDF» ثم مشاركة'),600)}}

/* ===== طلب ميزة جديدة (2026-11-22): مكتب سنوي 5 طلبات، فريق سنوي طلبان، بكل سنة مدفوعة. المرفوض لا يُحسب ===== */
var FR={k:null,list:null,busy:false},FRA={list:null,f:'pending'};
const FR_Q={'فريق':2,'مكتب':5};
const FR_ST={pending:['قيد المراجعة','#B7791F'],accepted:['مقبول · قيد التنفيذ','#14294A'],done:['تمّ التنفيذ ✓','var(--green)'],rejected:['مرفوض · لا يُحسب من عددك','#8b95a7']};
const frD=t=>{const d=bgd(t);return d?dmy(d):''};
const frCan=()=>MODE==='cloud'&&ME&&ME.role==='owner'&&!(typeof AS!=='undefined'&&AS);
const frLeft=()=>FR.k?Math.max(0,(+FR.k.quota||0)-(+FR.k.used||0)):0;
async function frLoad(){if(!frCan()||FR.busy)return;FR.busy=true;
  try{const[q,l]=await Promise.all([SB.rpc('asas_feature_quota',{p_org:ME.org}),SB.from('asas_feature_requests').select('*').eq('org_id',ME.org).order('created_at',{ascending:false})]);
    FR.k=q.error?{quota:0,used:0,err:1}:q.data||{quota:0,used:0};FR.list=l.error?[]:(l.data||[])}catch(e){FR.k={quota:0,used:0,err:1};FR.list=[]}
  FR.busy=false;if(V.v==='feat'||V.v==='more')render()}
function frSub(){if(!FR.k)return 'طلب إضافة جديدة على النظام';const q=+FR.k.quota||0;
  return q?`باقي لك <b class="num">${frLeft()}</b> من <b class="num">${q}</b> لهذه السنة`:'مع الاشتراك السنوي لباقتي فريق ومكتب'}
{const _mFR=VIEWS.more;VIEWS.more=a=>{let h=_mFR(a);if(!frCan())return h;if(!FR.k&&!FR.busy)setTimeout(frLoad,0);
  const it=`<button class="li" onclick="go('feat')"><div class="ic">💡</div><div class="mid"><div class="t">اطلب ميزة جديدة</div><div class="s">${frSub()}</div></div></button>`;
  const i=h.indexOf('onclick="subSheet()"');if(i>0){const j=h.indexOf('</button>',i)+9;return h.slice(0,j)+it+h.slice(j)}
  return h.replace('<div class="list">','<div class="list">'+it)}}

VIEWS.feat=()=>{const H=`<header class="top short"><div class="hdr"><div><h1>اطلب ميزة جديدة</h1><p>اقترح إضافةً تحتاجها في عملك ولا توجد في النظام</p></div><button class="back" onclick="go('more')">→</button></div></header>`;
  if(!FR.k){frLoad();return H+'<div class="wrap" style="margin-top:14px"><div class="card empty">جارٍ التحميل…</div></div>'}
  const q=+FR.k.quota||0,L=FR.list||[],left=frLeft();
  let top;
  if(q){top=`<div class="frq"><div class="frq-n"><b class="num">${left}</b><span>من <span class="num">${q}</span></span></div><div class="frq-t"><b>${left?'باقي لك '+(left===1?'طلب واحد':left===2?'طلبان':'<span class="num">'+left+'</span> طلبات'):'استُخدمت طلبات هذه السنة'}</b>
     <small>اشتراكك السنوي في باقة ${esc(FR.k.plan||'')} حتى <span class="num">${frD(FR.k.to)}</span>. يتجدّد العدد مع تجديد الاشتراك السنوي.</small></div></div>
     <div class="frdots">${Array.from({length:q},(_,i)=>`<i class="${i<q-left?'u':''}"></i>`).join('')}</div>
     ${left?`<button class="btn y" onclick="frNew()">✍️ اكتب طلبك</button>`:`<div class="srvnote">يمكنك طلب ميزات جديدة مرةً أخرى عند تجديد اشتراكك السنوي.</div>`}`}
  else{top=`<div class="frlock"><div class="frl-i">💡</div><b>هذه الميزة مع الاشتراك السنوي</b>
     <p>اطلب إضافات جديدة على النظام يبنيها فريق أسس لك:</p>
     <div class="frl-r"><span>باقة فريق · سنة</span><b>طلبان كل سنة</b></div><div class="frl-r"><span>باقة مكتب · سنة</span><b><span class="num">5</span> طلبات كل سنة</b></div>
     <small>الاشتراك الشهري و6 أشهر وباقة فرد لا تشمل طلب الميزات.</small>
     <button class="btn y" onclick="subSheet()">⭐ عرض الباقات</button></div>`}
  const how=`<div class="frhow"><b>كيف يعمل الطلب؟</b><ol><li>تكتب الميزة التي تحتاجها وسبب حاجتك إليها.</li><li>يراجعها فريق أسس ويردّ عليك بالقبول أو الرفض.</li><li>الطلب المرفوض لا يُحسب من عددك.</li><li>الميزة المقبولة تُضاف إلى النظام، فيستفيد منها جميع المشتركين في باقتك.</li></ol></div>`;
  return H+`<div class="wrap" style="margin-top:14px">${top}
   <div class="sec"><h2>طلباتي</h2></div>
   ${L.length?L.map(frCard).join(''):'<div class="card empty">لم ترسل أي طلب بعد</div>'}
   ${how}</div>`};
function frCard(r,adm){const s=FR_ST[r.status]||FR_ST.pending;
  return `<div class="frc"><div class="frc-h"><b>${esc(r.title)}</b><span class="stc" style="background:${s[1]}">${adm&&r.status==='rejected'?'مرفوض':s[0]}</span></div>
   ${r.details?`<div class="frc-d">${esc(r.details).replace(/\n/g,'<br>')}</div>`:''}
   <div class="frc-m">أُرسل في <span class="num">${frD(r.created_at)}</span>${r.done_at?' · نُفّذ في <span class="num">'+frD(r.done_at)+'</span>':r.decided_at?' · رُدّ عليه في <span class="num">'+frD(r.decided_at)+'</span>':''}</div>
   ${r.admin_note?`<div class="frc-n"><b>ردّ فريق أسس:</b> ${esc(r.admin_note)}</div>`:''}</div>`}
function frNew(){if(!frLeft())return toast('استُخدمت طلبات هذه السنة');
  sheet(`<h3>💡 اطلب ميزة جديدة</h3><p class="note" style="margin-top:0">باقي لك <b class="num">${frLeft()}</b> من <b class="num">${FR.k.quota}</b>. الطلب المرفوض لا يُحسب.</p>
   <div class="fld" style="box-shadow:none;background:var(--soft);margin-bottom:10px"><div class="bx"><label for="fr-t">اسم الميزة</label><input id="fr-t" maxlength="120" placeholder="مثلاً: جدول دفعات المقاول الفرعي"></div></div>
   <div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="fr-d">التفاصيل: ماذا تريد أن تعمل الميزة، ولماذا تحتاجها؟</label><textarea id="fr-d" rows="5" maxlength="2000" style="border:0;background:none;width:100%;font:inherit;resize:vertical" placeholder="اكتب بالتفصيل، وكلما كان الوصف أوضح كان التنفيذ أدق"></textarea></div></div>
   <button class="btn y" style="margin-top:14px" onclick="frSend()">إرسال الطلب</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`);setTimeout(()=>{const i=$('#fr-t');if(i)i.focus()},150)}
async function frSend(){const t=$('#fr-t').value.trim(),d=$('#fr-d').value.trim();if(t.length<3)return toast('اكتب اسم الميزة');if(d.length<10)return toast('اكتب تفاصيل أكثر عن الميزة');
  const b=document.querySelector('.sheet .btn.y');if(b){b.disabled=true;b.textContent='جارٍ الإرسال…'}
  try{const r=await SB.rpc('asas_feature_request',{p_org:ME.org,p_title:t,p_details:d});if(r.error)throw r.error;
    closeSheet();FR.list=[r.data].concat(FR.list||[]);FR.k.used=(+FR.k.used||0)+1;render();toast('أُرسل طلبك ✓ سيصلك الردّ هنا')}
  catch(e){if(b){b.disabled=false;b.textContent='إرسال الطلب'}toast(/no_quota/.test(e&&e.message||'')?'استُخدمت طلبات هذه السنة':'تعذّر الإرسال، تأكد من الإنترنت')}}

/* ---- الباقات: سطر طلب الميزات ---- */
if(typeof PV_INFO!=='undefined'){PV_INFO['فريق'].f.push('طلب ميزتين جديدتين كل سنة (مع الاشتراك السنوي)');PV_INFO['مكتب'].f.push('طلب 5 ميزات جديدة كل سنة (مع الاشتراك السنوي)')}

/* ---- لوحة الإدارة: طلبات الميزات ---- */
async function fraLoad(){try{const r=await SB.rpc('asas_feature_admin_list');FRA.list=r.error?[]:(r.data||[])}catch(e){FRA.list=[]}if(V.v==='feata'||V.v==='admin')render()}
const fraN=()=>(FRA.list||[]).filter(r=>r.status==='pending').length;
if(typeof TOOLS!=='undefined'){TOOLS.splice(1,0,['feat','💡','طلبات الميزات','ما يطلبه المشتركون من إضافات: قبول أو رفض']);
  const _tO=toolOpen;toolOpen=function(k){if(k==='feat')return go('feata');return _tO(k)}}
if(typeof admOv!=='undefined'){const _ov=admOv;admOv=function(){const h=_ov.apply(this,arguments);if(!FRA.list){setTimeout(fraLoad,0);return h}const n=fraN();if(!n)return h;
  const c=`<button onclick="go('feata')"><span>💡</span><b><span class="num">${n}</span> ${n===1?'طلب ميزة جديدة ينتظر':'طلبات ميزات جديدة تنتظر'} الردّ</b><em>‹</em></button>`;
  if(h.includes('<div class="alist">'))return h.replace('<div class="alist">','<div class="alist">'+c);
  for(const k of ['<div class="callc">','<div class="dorm">','<div class="rep">']){if(h.includes(k))return h.replace(k,'<div class="alist">'+c+'</div>'+k)}return h}}
VIEWS.feata=()=>{const H=`<header class="top short"><div class="hdr"><div><h1>طلبات الميزات</h1><p>${FRA.list?'<span class="num">'+fraN()+'</span> بانتظار الردّ':'لحظة…'}</p></div><button class="back" onclick="go('admin')">→</button></div></header>`;
  if(!FRA.list){fraLoad();return H+'<div class="wrap" style="margin-top:14px"><div class="card empty">جارٍ التحميل…</div></div>'}
  const A=FRA.list,ch=[['pending','بانتظار الردّ'],['accepted','مقبولة'],['done','نُفّذت'],['rejected','مرفوضة'],['all','الكل']];
  const L=A.filter(r=>FRA.f==='all'||r.status===FRA.f);
  return H+`<div class="wrap" style="margin-top:14px"><div class="cats">${ch.map(([k,t])=>`<button class="${FRA.f===k?'on':''}" onclick="FRA.f='${k}';render()">${t} <span class="num">${k==='all'?A.length:A.filter(r=>r.status===k).length}</span></button>`).join('')}</div>
   ${L.length?L.map(r=>{const q=r.quota||{};return `<div class="fra"><div class="fra-o"><b>🏢 ${esc(r.org_name||'')}</b><span>${esc(q.plan||r.plan||'')} · سنوي · باقي له <span class="num">${Math.max(0,(q.quota||0)-(q.used||0))}</span> من <span class="num">${q.quota||0}</span></span></div>${frCard(r,1)}
     <div class="fra-b">${r.status==='pending'?`<button class="g" onclick="fraDo(${r.id},'accepted')">✓ قبول</button><button class="r" onclick="fraRej(${r.id})">✕ رفض</button>`:r.status==='accepted'?`<button class="g" onclick="fraDo(${r.id},'done')">✔ تمّ التنفيذ</button><button onclick="fraNote(${r.id})">✏️ ردّ للمشترك</button>`:`<button onclick="fraNote(${r.id})">✏️ ردّ للمشترك</button>${r.status==='rejected'?`<button onclick="fraDo(${r.id},'pending')">↺ إعادة للمراجعة</button>`:''}`}</div></div>`}).join(''):'<div class="card empty">لا توجد طلبات هنا</div>'}
   <p class="note">الطلب المرفوض لا يُحسب من عدد المشترك. الميزة المقبولة تُبنى للنظام كاملاً، لا لمكتب واحد.</p></div>`};
async function fraDo(id,st,note){const r=(FRA.list||[]).find(x=>x.id===id);if(!r)return;
  try{const d=await SB.rpc('asas_feature_decide',{p_id:id,p_status:st,p_note:note!=null?note:(r.admin_note||'')});if(d.error)throw d.error;Object.assign(r,d.data);
    if(r.quota){r.quota.used=(FRA.list||[]).filter(x=>x.org_id===r.org_id&&x.status!=='rejected').length}
    closeSheet();render();toast({accepted:'قُبل الطلب ✓',rejected:'رُفض الطلب، ولا يُحسب من عدده',done:'سُجّل التنفيذ ✓',pending:'أُعيد للمراجعة'}[st]||'تم ✓')}catch(e){toast('تعذّر الحفظ')}}
function fraRej(id){sheet(`<h3 style="color:var(--red)">✕ رفض الطلب</h3><p class="note" style="margin-top:0">لا يُحسب الطلب المرفوض من عدد المشترك.</p>
   <div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="fra-n">سبب الرفض (يظهر للمشترك، اختياري)</label><textarea id="fra-n" rows="3" style="border:0;background:none;width:100%;font:inherit;resize:vertical" placeholder="مثلاً: الميزة موجودة في شاشة الكشوف"></textarea></div></div>
   <button class="btn" style="margin-top:14px;background:var(--red);color:#fff" onclick="fraDo(${id},'rejected',$('#fra-n').value.trim())">رفض الطلب</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function fraNote(id){const r=(FRA.list||[]).find(x=>x.id===id);if(!r)return;sheet(`<h3>✏️ ردّ للمشترك</h3>
   <div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="fra-n">يظهر تحت الطلب في تطبيق المشترك</label><textarea id="fra-n" rows="3" style="border:0;background:none;width:100%;font:inherit;resize:vertical" placeholder="مثلاً: ستُضاف في التحديث القادم">${esc(r.admin_note||'')}</textarea></div></div>
   <button class="btn y" style="margin-top:14px" onclick="fraDo(${id},'${r.status}',$('#fra-n').value.trim())">حفظ</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}

