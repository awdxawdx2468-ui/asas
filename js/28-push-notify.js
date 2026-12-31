'use strict';
/* ===== 1.9.62: إشعارات الهاتف (Web Push): تصل والتطبيق مغلق، والضغط عليها يفتح المكان المطلوب ===== */
var PN={ready:false,on:false,busy:false,off:null};
(function(){
const SUP=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const IOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const DK='asas_push_later';
const LIVE=()=>window.PN_DEMO||(typeof MODE!=='undefined'&&MODE==='cloud'&&typeof ME!=='undefined'&&ME&&typeof SB!=='undefined'&&SB);
const b64u=s=>{const p='='.repeat((4-s.length%4)%4),b=(s+p).replace(/-/g,'+').replace(/_/g,'/'),r=atob(b),o=new Uint8Array(r.length);for(let i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o};
async function call(body){if(window.PN_DEMO)return{ok:true,key:''};const{data,error}=await SB.functions.invoke('asas-push',{body});if(error)throw error;return data||{}}
async function curSub(){try{const reg=await navigator.serviceWorker.ready;return await reg.pushManager.getSubscription()}catch(e){return null}}
async function check(){if(!SUP()){PN.ready=true;return}
  const s=await curSub();PN.on=!!s&&Notification.permission==='granted';PN.ready=true;
  if(PN.on&&LIVE()&&!window.PN_DEMO){try{await call({action:'subscribe',sub:s.toJSON()})}catch(e){}} /* تجديد التسجيل بصمت */
  try{if(typeof V!=='undefined'&&(V.v==='home'||V.v==='more'))render()}catch(e){}}
window.pnNeedsInstall=()=>IOS&&!isInstalled();
window.pnShow=()=>{if(window.PN_DEMO)return PN.ready&&!PN.on;if(!SUP()&&!pnNeedsInstall())return false;if(!LIVE()||!PN.ready||PN.on)return false;
  if(typeof ME!=='undefined'&&ME&&ME.role==='viewer')return false;
  if(typeof Notification!=='undefined'&&Notification.permission==='denied')return false;
  try{const t=+localStorage.getItem(DK)||0;if(Date.now()-t<3*864e5)return false}catch(e){}return true};
window.pnLater=()=>{try{localStorage.setItem(DK,String(Date.now()))}catch(e){}render()};
window.pnEnable=async function(){
  if(PN.busy)return;
  if(pnNeedsInstall()){sheet(`<h3>🔔 ثبّت التطبيق أولاً</h3><p class="note">في الآيفون لا تصل الإشعارات إلا من التطبيق المثبّت على الشاشة الرئيسية. ثبّته ثم افتحه من الأيقونة، واضغط «فعّل الإشعارات» مرة أخرى.</p><button class="btn" onclick="closeSheet();instSheet()">كيف أثبّت التطبيق؟</button><button class="btn ghost" onclick="closeSheet()">إغلاق</button>`);return}
  if(!SUP()){toast('هذا المتصفح لا يدعم الإشعارات');return}
  PN.busy=true;
  try{const perm=await Notification.requestPermission();
    if(perm!=='granted'){PN.busy=false;sheet(`<h3>🔕 الإشعارات غير مسموحة</h3><p class="note">لتفعيلها: افتح إعدادات الهاتف ← الإشعارات ← أسس، ثم اسمح بالإشعارات، وارجع واضغط «فعّل الإشعارات».</p><button class="btn" onclick="closeSheet()">حسناً</button>`);return}
    const k=await call({action:'key'});if(!k.key)throw new Error('nokey');
    const reg=await navigator.serviceWorker.ready;let s=await reg.pushManager.getSubscription();
    if(!s)s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(k.key)});
    await call({action:'subscribe',sub:s.toJSON()});
    PN.on=true;await call({action:'test'});toast('فُعّلت الإشعارات ✓ أُرسل إليك إشعار تجريبي')}
  catch(e){toast('تعذّر تفعيل الإشعارات، حاول مرة أخرى')}
  PN.busy=false;try{closeSheet()}catch(e){}render()};
window.pnTest=async function(){try{await call({action:'test'});toast('أُرسل إشعار تجريبي إلى هذا الجهاز ✓')}catch(e){toast('تعذّر إرسال الإشعار')}};
window.pnOff=async function(){try{const s=await curSub();if(s){try{await call({action:'unsubscribe',endpoint:s.endpoint})}catch(e){}await s.unsubscribe()}PN.on=false;closeSheet();render();toast('أُوقفت الإشعارات على هذا الجهاز')}catch(e){toast('تعذّر الإيقاف')}};
/* 1.9.63: مفتاح لكل نوع. المحفوظ في السيرفر هو الأنواع الموقوفة فقط (asas_push_prefs.off)، والسيرفر يحترمها عند الإرسال */
const isAdm=()=>window.PN_DEMO?!!window.PN_ADMIN:typeof IS_ADMIN!=='undefined'&&IS_ADMIN;
const isOwn=()=>window.PN_DEMO||(typeof ME!=='undefined'&&ME&&ME.role==='owner');
const G_ADM=[['a_pay','طلب اشتراك أو تجديد','مشترك أرسل طلباً ومعه وصل الدفع'],['a_new','مكتب جديد','مهندس سجّل في أسس'],['a_feat','طلب ميزة جديدة','مشترك اقترح إضافة على النظام'],['a_sys','توقف الموقع والأخطاء المهمة','وفشل النسخة الاحتياطية']];
const G_OWN=[['rq','طلبات التعديل والحذف','طلب ينتظر موافقتك، مع تذكير بعد ساعتين'],['low','رصيد زبون يحتاج إلى دفعة','قارب على النفاد، أو نفد، أو تجاوزه المصروف'],['ed','تعديل الموظف أو حذفه','حركة عدّلها أو حذفها موظف بنفسه'],['cust','تجاوز العهدة','موظف صرف أكثر مما استلم'],['join','موظف جديد','قُبلت دعوتك ودخل الموظف إلى المكتب'],['sub','الاشتراك','تفعيل اشتراكك وقرب انتهائه'],['feat','الرد على طلب ميزتك','قبول الطلب أو تنفيذه أو رفضه']];
const G_STF=[['rr','الرد على طلباتك','موافقة المهندس المسؤول أو رفضه']];
const pnTg=([k,t,d])=>`<label class="sip"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" ${PN.off.includes(k)?'':'checked'} onchange="pnSet('${k}',this.checked)"><i></i></label>`;
const pnBox=(h,L)=>`${h?`<div class="pn-g">${h}</div>`:''}<div class="siperms">${L.map(pnTg).join('')}</div>`;
const pnUid=async()=>{const{data}=await SB.auth.getSession();return data&&data.session&&data.session.user.id};
async function prefLoad(){if(window.PN_DEMO){PN.off=PN.off||[];return}
  const u=await pnUid();const{data,error}=await SB.from('asas_push_prefs').select('off').eq('user_id',u).maybeSingle();if(error)throw error;PN.off=(data&&data.off)||[]}
let PQ=Promise.resolve();
window.pnSet=function(k,on){PN.off=PN.off.filter(x=>x!==k).concat(on?[]:[k]);if(window.PN_DEMO)return;
  const off=PN.off.slice();
  PQ=PQ.then(async()=>{const{error}=await SB.from('asas_push_prefs').upsert({user_id:await pnUid(),off},{onConflict:'user_id'});if(error)throw error})
    .catch(async()=>{toast('تعذّر حفظ الاختيار، تأكد من الإنترنت');try{await prefLoad();if(document.getElementById('pn-sh'))pnPaint()}catch(e){closeSheet()}})};
function pnPaint(){const a=isAdm(),o=isOwn();
  sheet(`<div id="pn-sh"><h3>🔔 إشعارات الهاتف</h3><p class="note" style="margin-top:0">مفعّلة على هذا الجهاز. اختر ما يصلك، والاختيار يشمل كل أجهزتك. من 12 ليلاً إلى 8 صباحاً تتأجل الإشعارات إلى الثامنة${a?'، إلا توقف الموقع فيصلك فوراً':''}.</p>
  ${a?pnBox('إدارة أسس',G_ADM):''}${o?pnBox(a?'حسابات مكتبك':'',G_OWN):pnBox('',G_STF)}
  <button class="btn" style="margin-top:14px" onclick="closeSheet();pnTest()">إرسال إشعار تجريبي</button><button class="btn ghost" onclick="pnOff()">إيقاف كل الإشعارات على هذا الجهاز</button></div>`)}
window.pnSheet=async function(){if(!PN.on)return pnEnable();
  sheet('<div id="pn-sh"><h3>🔔 إشعارات الهاتف</h3><p class="note">لحظة…</p></div>');
  try{await PQ;await prefLoad();if(document.getElementById('pn-sh'))pnPaint()}catch(e){closeSheet();toast('تعذّر تحميل الإشعارات، تأكد من الإنترنت')}};
const CARD=()=>`<div class="card pn-card" id="pn-card"><div class="pn-t">🔔 فعّل الإشعارات</div><div class="pn-s">${pnNeedsInstall()?'لتصلك الإشعارات على الآيفون ثبّت التطبيق على الشاشة الرئيسية أولاً.':isOwn()?'يصلك على هاتفك ما يحتاج إلى انتباهك: طلبات الموظفين، والزبون الذي يحتاج إلى دفعة، والاشتراك، حتى والتطبيق مغلق.':'يصلك على هاتفك الرد على طلباتك، حتى والتطبيق مغلق.'}</div><div class="pn-b"><button class="btn" onclick="pnEnable()">${pnNeedsInstall()?'كيف أثبّت التطبيق؟':'فعّل الإشعارات'}</button><button class="btn ghost" onclick="pnLater()">لاحقاً</button></div></div>`;
{const _h=VIEWS.home;VIEWS.home=function(){const h=_h.apply(this,arguments);if(!pnShow())return h;return h.replace(/(<div class="wrap[^"]*"[^>]*>)/,'$1'+CARD())}}
{const _m=VIEWS.more;VIEWS.more=function(){const h=_m.apply(this,arguments);if(!LIVE()||(!SUP()&&!pnNeedsInstall()))return h;
  const row=`<button class="li ${PN.on?'':'hl'}" onclick="pnSheet()"><div class="ic">🔔</div><div class="mid"><div class="t">إشعارات الهاتف</div><div class="s">${PN.on?'✓ مفعّلة · اضغط لاختيار ما يصلك':'تصلك الأمور المهمة على هاتفك'}</div></div></button>`;
  const re=/<div class="list">(<button class="li[^"]*" onclick="instSheet\(\)")/;
  if(re.test(h))return h.replace(re,'<div class="list">'+row+'$1');
  const li=`<div class="list">${row}</div>`;
  return h.includes('<button class="btn logout"')?h.replace('<button class="btn logout"',li+'<button class="btn logout"'):h}}
/* الضغط على الإشعار: يفتح المكان المطلوب */
function rrSheet(){const L=abActs(ME&&ME.uid).filter(x=>x.k==='rr').slice(0,10);
  sheet(`<h3>الرد على طلباتي</h3><div class="ab-l">${L.map(x=>abActCard(x,Infinity)).join('')||'<div class="empty">لا توجد ردود</div>'}</div><button class="btn" onclick="closeSheet()">تم</button>`)}
async function openAt(k){
  if(k==='sub')return subSheet();
  if(k==='feat'){FR.k=null;return go('feat')}
  if(k==='aorg'||k==='apay'){ADM.orgs=null;go('admin');return admGo(k==='aorg'?'new':'call')}
  if(k==='afeat'){FRA.list=null;FRA.f='pending';return go('feata')}
  if(k==='ahealth'){HL.d=null;ERRS.items=null;return go('health')}
  if(!window.PN_DEMO)await refresh(); /* أحدث البيانات قبل فتح المكان */
  const id=k.slice(2);
  if(k.startsWith('p:'))return P(id)&&!P(id).del?go('project',id):bellOpen('mn');
  if(k.startsWith('s:')){if(MODE==='cloud'&&!TEAM().some(x=>x.uid===id))await loadMembers();return go('staff',id)}
  if(k==='rr')return rrSheet();
  bellOpen(k==='ed'?'ed':'rq')}
const ADMK=['aorg','apay','afeat','ahealth'];
function go2(k){k=String(k||'rq');let n=0;const t=setInterval(()=>{n++;
  if(typeof bellOpen==='function'&&typeof V!=='undefined'&&V.v&&V.v!=='login'&&LIVE()&&S&&(!ADMK.includes(k)||isAdm())){clearInterval(t);
    closeSheet();openAt(k).catch(()=>{})}
  else if(n>60)clearInterval(t)},500)}
window.pnGo=go2;
try{const u=new URL(location.href),k=u.searchParams.get('pn');if(k){u.searchParams.delete('pn');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash);go2(k)}}catch(e){}
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{const m=e.data;if(m&&m.asasPush){try{go2(new URL(m.asasPush).searchParams.get('pn')||'rq')}catch(x){}}});
/* ابدأ الفحص عند جاهزية الحساب */
if(window.PN_DEMO){PN.ready=true}else{let n=0;const t=setInterval(()=>{n++;if(LIVE()){clearInterval(t);check()}else if(n>120)clearInterval(t)},1000)}
})();
