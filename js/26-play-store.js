'use strict';
/* ===== 1.9.51: نسخة Google Play ===== */

/* 1) نسخة المتجر (1.9.52): لا شاشة اشتراك إطلاقاً، ولا كلمة «اشتراك» بالقوائم ولا توجيه للدفع (سياسة الدفع في Google Play) */
{const _sub=subSheet;subSheet=function(){if(isPlay())return;return _sub.apply(this,arguments)}}
{const _r=remind;remind=function(){if(isPlay())return;return _r.apply(this,arguments)}}
{const _tb=trialBar;trialBar=function(){_tb.apply(this,arguments);if(!isPlay())return;const d=document.getElementById('trialbar');if(!d||/موقوف/.test(d.textContent))return;
  if(!d.classList.contains('end'))return d.remove();d.innerHTML='<span>انتهت مدة الاستخدام. الحساب للعرض فقط</span>'}}
{const _a=abSys;abSys=function(){return isPlay()?[]:_a.apply(this,arguments)}}
{const _f=fdWelcome;fdWelcome=function(){return isPlay()?'':_f.apply(this,arguments)}}
{const _m=VIEWS.more;VIEWS.more=function(){let h=_m.apply(this,arguments);if(!isPlay()||typeof h!=='string')return h;
  h=h.replace(/<button class="li"[^>]*onclick="subSheet\(\)"[^>]*>[\s\S]*?<\/button>/g,'').replace('الشركة والاشتراك','الشركة');
  if(!(typeof FR!=='undefined'&&FR.k&&+FR.k.quota))h=h.replace(/<button class="li"[^>]*onclick="go\('feat'\)"[^>]*>[\s\S]*?<\/button>/g,'');
  return h}}

/* 2) حذف الحساب من داخل التطبيق (شرط Google Play) */
function delAcctOpen(){const own=ME&&ME.role==='owner';
  if(IS_ADMIN)return toast('حساب الإدارة لا يُحذف من هنا');
  sheet(`<h3 style="color:var(--red)">🗑️ حذف حسابي</h3>
   <div class="trialbar end" style="display:block;line-height:1.9">${own?'سيُحذف حساب مكتبك <b>نهائياً</b> مع كل بياناته: الزبائن والمشاريع والحركات وصور الوصولات والنسخ الاحتياطية وحسابات فريق العمل. لا يمكن التراجع.':'سيُحذف حسابك أنت نهائياً من هذا المكتب، وتبقى بيانات المكتب عند صاحبه.'}</div>
   <div class="fld" style="box-shadow:none;background:var(--soft)"><div class="bx"><label for="da-ph">للتأكيد اكتب رقم هاتفك: <span class="num">${esc(ME.phone||'')}</span></label><input id="da-ph" class="num" inputmode="tel" style="text-align:right" oninput="$('#da-go').disabled=phoneKey(this.value)!=='${esc(phoneKey(ME.phone||''))}'"></div></div>
   <button class="btn" id="da-go" disabled style="background:var(--red);color:#fff" onclick="delAcctGo()">حذف نهائي</button>
   <button class="btn ghost" onclick="closeSheet()">رجوع</button>`)}
async function delAcctGo(){const b=$('#da-go');b.disabled=true;b.textContent='جارٍ الحذف…';
  try{const{data,error}=await SB.functions.invoke('asas-delete-account',{body:{confirm:$('#da-ph').value}});
    if(error){let m='تعذّر حذف الحساب، حاول لاحقاً';try{const j=await error.context.json();if(j.msg)m=j.msg}catch(e){}throw new Error(m)}
    closeSheet();await doLogout();toast('حُذف الحساب نهائياً')}
  catch(e){b.disabled=false;b.textContent='حذف نهائي';toast(e.message||'تعذّر حذف الحساب')}}
{const _more=VIEWS.more;VIEWS.more=function(a){let h=_more.apply(this,arguments);
  if(typeof h!=='string'||MODE!=='cloud'||!ME||DEMO_AS)return h;
  return h.replace(/(<button class="btn logout"[^>]*>[^<]*<\/button>)/,'$1<button class="btn ghost" style="color:var(--red)" onclick="delAcctOpen()">🗑️ حذف حسابي نهائياً</button>')}}

/* 3) جمع إيميل Gmail لمختبري Google Play — بطاقة مؤقتة لمستخدمي أندرويد (تُحذف بعد انتهاء الاختبار) */
var GM_PLAY='';/* رابط الاختبار من Google Play Console — يُملأ لاحقاً */
const GM_RE=/^[a-z0-9._%+-]{3,64}@(gmail|googlemail)\.com$/;
function gmK(){return'asas_gm_'+((ME&&ME.uid)||'')}
function gmSt(){try{return JSON.parse(localStorage.getItem(gmK())||'{}')}catch(e){return{}}}
function gmSet(o){try{localStorage.setItem(gmK(),JSON.stringify(o))}catch(e){}}
function gmShow(){try{if(MODE!=='cloud'||!ME||IS_ADMIN||isPlay()||!/Android/i.test(navigator.userAgent))return false;
  const s=gmSt();if(s.hid)return false;if(s.done)return true;return!(s.later&&Date.now()<s.later)}catch(e){return false}}
function gmCard(){if(!gmShow())return'';const s=gmSt();
  if(s.done)return`<div class="gmc ok" id="gmc"><span class="ic">✅</span><div class="tx"><b>تم استلام إيميلك</b><small>خلال يوم تصلك على Gmail دعوة لتجربة تطبيق «أسس» من متجر Google Play. ثبّته من المتجر بنفس الإيميل، وادخل بنفس رقمك ورمزك.</small></div>${GM_PLAY?`<button onclick="window.open(GM_PLAY,'_blank')">ثبّت التطبيق من المتجر</button>`:''}<a onclick="gmHide()">إخفاء</a></div>`;
  return`<div class="gmc" id="gmc"><span class="ic">🤖</span><div class="tx"><b>أسس صار تطبيقاً في متجر Google Play</b><small>اكتب إيميل Gmail المسجّل على هاتفك، ونرسل لك دعوة لتثبيته من المتجر مجاناً.</small></div>
   <input id="gmIn" type="email" inputmode="email" autocomplete="email" dir="ltr" placeholder="example@gmail.com" onkeydown="if(event.key==='Enter')gmSend()">
   <div class="bt"><button onclick="gmSend()">إرسال</button><a onclick="gmLater()">لاحقاً</a></div></div>`}
async function gmSend(){const e=$('#gmIn');let m=String(e&&e.value||'').trim().toLowerCase().replace(/\s+/g,'');
  if(m&&m.indexOf('@')<0)m+='@gmail.com';
  if(!GM_RE.test(m)){toast('اكتب إيميل Gmail صحيحاً ينتهي بـ @gmail.com');if(e)e.focus();return}
  try{const r=await SB.rpc('asas_set_gmail',{p_mail:m});if(r.error)throw r.error;gmSet({done:1,m});toast('تم الإرسال ✓');render()}
  catch(x){toast(/asas_set_gmail|schema cache|could not find/i.test(String(x&&x.message))?'الخدمة غير مفعّلة بعد، جرّب لاحقاً':'تعذّر الإرسال، تأكد من الإنترنت')}}
function gmLater(){gmSet({later:Date.now()+3*864e5});render()}
function gmHide(){const s=gmSt();s.done=0;s.hid=1;gmSet(s);render()}
{const _h=VIEWS.home;VIEWS.home=function(a){let h=_h.apply(this,arguments);if(typeof h!=='string')return h;const c=gmCard();if(!c)return h;
  const i=h.indexOf('</header>');return i<0?h:h.slice(0,i+9)+c+h.slice(i+9)}}
/* للإدارة: أداة «إيميلات مختبري Google Play» */
var GMS=null;
async function gmLoad(){try{const r=await SB.rpc('asas_admin_gmails');GMS=r.error?[]:(r.data||[])}catch(e){GMS=[]}}
function gmList(){return(GMS||[]).map(x=>x.gmail).filter((v,i,a)=>v&&a.indexOf(v)===i)}
async function gmSheet(){await gmLoad();const L=gmList();
  sheet(`<h3>📧 إيميلات مختبري Google Play</h3><p class="note" style="line-height:1.9;margin:0 0 10px">إيميلات مستخدمي أندرويد الذين طلبوا الدعوة. انسخها كلها والصقها في قائمة المختبرين في Play Console.</p>
   <button class="btn y" onclick="gmCopyAll()">📋 نسخ كل الإيميلات (<span class="num">${L.length}</span>)</button>
   <div class="list">${(GMS||[]).map(x=>`<div class="li"><div class="mid"><div class="t" dir="ltr" style="text-align:right">${esc(x.gmail)}</div><div class="s">${esc(x.org_name||'')} · <span class="num">${esc(x.phone||'')}</span></div></div></div>`).join('')||'<div class="empty">لا توجد إيميلات بعد</div>'}</div>
   <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
function gmCopyAll(){const L=gmList();if(!L.length)return toast('لا توجد إيميلات بعد');const t=L.join(', '),ok=()=>toast('نُسخ '+L.length+' إيميل ✓ الصقها بقائمة المختبرين');
  try{navigator.clipboard.writeText(t).then(ok,()=>prompt('انسخ الإيميلات:',t)).catch(()=>{})}catch(e){prompt('انسخ الإيميلات:',t)}}
TOOLS.push(['gm','📧','إيميلات مختبري Google Play','انسخ كل إيميلات مستخدمي أندرويد بزر واحد']);
{const _t=toolOpen;toolOpen=function(k){if(k==='gm')return gmSheet();return _t.apply(this,arguments)}}
{const st=document.createElement('style');st.textContent='.gmc{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;background:#eef5ff;border:1.5px solid #9cc0f0;border-radius:16px;padding:10px 12px;margin:10px 0}.gmc.ok{background:#f0faf4;border-color:#8fd3ab}.gmc .ic{flex:none;width:36px;height:36px;border-radius:12px;background:#dbe9fb;display:flex;align-items:center;justify-content:center;font-size:20px}.gmc.ok .ic{background:#dcf3e5}.gmc .tx{flex:1;min-width:0}.gmc b{display:block;font-size:15px;line-height:1.4}.gmc small{display:block;opacity:.75;font-size:12.5px;line-height:1.6}.gmc input{flex:1 1 100%;box-sizing:border-box;border:1.5px solid #b9cde8;border-radius:12px;padding:10px 12px;font-size:16px;font-family:inherit;text-align:left;background:#fff}.gmc .bt{flex:1 1 100%;display:flex;align-items:center;gap:12px}.gmc button{flex:1;background:#1a73e8;color:#fff;border:0;border-radius:12px;padding:10px;font-size:15px;font-weight:800;font-family:inherit;cursor:pointer}.gmc.ok button{flex:1 1 100%;background:#22a45d}.gmc a{opacity:.75;font-size:13.5px;cursor:pointer;text-decoration:underline;padding:6px}';document.head.appendChild(st)}

/* ===== 1.9.60: نسخة المتجر (Google Play ثم Apple لاحقاً): لا اشتراك ولا خصم ولا عرض ولا باقة ولا تثبيت في أي شاشة. رابط الويب لا يتأثر. ===== */
{const _is=instSheet;instSheet=function(){if(isPlay())return;return _is.apply(this,arguments)}}
{const _ia=instAuto;instAuto=function(){if(isPlay())return;return _ia.apply(this,arguments)}}
{const _tb2=tabbar;tabbar=function(){const h=_tb2.apply(this,arguments);return(isPlay()&&typeof h==='string')?h.replace(/<button class="tab inst"[\s\S]*?<\/button>/,''):h}}
{const _m2=VIEWS.more;VIEWS.more=function(){let h=_m2.apply(this,arguments);if(!isPlay()||typeof h!=='string')return h;
  return h.replace(/<button class="li[^"]*"[^>]*onclick="instSheet\(\)"[^>]*>[\s\S]*?<\/button>/g,'')}}
{const _pl=pvLock;pvLock=function(what){if(!isPlay())return _pl.apply(this,arguments);sheet(`<h3>🔒 ${what}</h3><p class="note">هذه الميزة غير متاحة في حسابك الحالي.</p><button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}}
/* «ما الجديد؟»: تُحذف منه أسطر الاشتراك والباقات والخصم والتثبيت */
const PLAY_HIDE=/اشتراك|الاشتراك|اشترك|باقة|الباقة|باقات|الباقات|المؤسس|خصم|مجاناً|مجانية|تثبيت|أثبّت|ماستر|الأسعار|سعر|العرض|عرض المؤسسين/;
{const _vn=verNews;verNews=function(f){if(!isPlay())return _vn.apply(this,arguments);const o=APP_LOG;
  try{APP_LOG=o.map(x=>({...x,n:x.n.filter(t=>!PLAY_HIDE.test(t))})).filter(x=>x.n.length);return _vn.apply(this,arguments)}finally{APP_LOG=o}}}

/* 1.9.60: الوضع التجريبي: شريط أصفر دائم بزر «خروج / تسجيل الدخول» (كل النسخ) */
{const _r3=render;render=function(){_r3.apply(this,arguments);try{
  if(MODE==='cloud'||V.v==='login'||DEMO_AS||document.getElementById('demobar'))return;const a=document.getElementById('app');if(!a)return;
  a.insertAdjacentHTML('afterbegin','<div class="demobar" id="demobar"><span>أنت في الوضع التجريبي</span><button onclick="toLogin()">🚪 خروج / تسجيل الدخول</button></div>')}catch(e){}}}
