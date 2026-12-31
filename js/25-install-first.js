'use strict';
/* ===== 1.9.64: على الموبايل: يفهم ← يثبّت ← يسجّل =====
   التسجيل والدخول يكونان من التطبيق المثبّت فقط، حتى يسجّل المستخدم مرة واحدة (متصفح الآيفون وأيقونته لكلٍّ منهما ذاكرة منفصلة).
   لا يشمل: الحاسبة، ونسخة Google Play، ومن لديه جلسة أو بيانات محفوظة في هذا المتصفح، وروابط الكشوف والوصولات. يُحمَّل قبل js/11 (الإقلاع). */
const IF={step:'',j:'',info:null,err:'',steps:false,wait:false,busy:false};
function ifInst(){if(isInstalled())return true;try{return ['fullscreen','minimal-ui'].some(m=>matchMedia('(display-mode: '+m+')').matches)}catch(e){return false}}
/* متصفح داخل تطبيق آخر (إنستغرام، فيسبوك…): التثبيت لا يعمل منه */
function ifInApp(){const u=navigator.userAgent||'';if(/Instagram|FBAN|FBAV|FB_IAB|Snapchat|musical_ly|BytedanceWebview|TikTok|GSA\/|Line\//i.test(u))return true;
  return devKind()==='ios'?!/Safari\//.test(u):/; wv\)/.test(u)}
/* له جلسة أو بيانات محفوظة هنا: لا يُحجب أبداً (قد تكون لديه مبالغ لم تُرفع بعد) */
function ifHas(){try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i)||'';if(k==='asas-auth'||k.startsWith('asas_c_'))return true}}catch(e){}return false}
function ifNeed(){return HAS_CLOUD&&!isPlay()&&devKind()!=='pc'&&!ifInst()&&!ifHas()&&!pwaLs('asas_web')}
/* رمز الدعوة ينتقل إلى الأيقونة بطريقين: رابط الصفحة نفسه (?j=)، وملف تعريف ارتباط (الآيفون ينسخه عند الإضافة من iOS 17.2، وأندرويد يشاركه) */
const IF_DIR=location.pathname.replace(/[^/]*$/,'');
function ifCk(k,v){try{if(v===undefined){const m=document.cookie.match(new RegExp('(?:^|; )'+k+'=([^;]*)'));return m?decodeURIComponent(m[1]):''}
  document.cookie=k+'='+encodeURIComponent(v||'')+'; path='+IF_DIR+'; max-age='+(v?604800:0)+'; samesite=lax'+(location.protocol==='https:'?'; secure':'')}catch(e){}return ''}
const ifCode=s=>{s=String(s||'').trim();const m=s.match(/[?&]j=([A-Za-z0-9]+)/);return (m?m[1]:s).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,16)};
function ifStrip(){try{const u=new URL(location.href);u.searchParams.delete('j');history.replaceState(null,'',u.href)}catch(e){}}
/* عند الإقلاع: يعيد رمز الدعوة إن كانت شاشة الانضمام هي المطلوبة الآن */
function ifInvite(){let q=ifCode(new URLSearchParams(location.search).get('j'));
  if(q&&q===pwaLs('asas_jd')){ifStrip();q=''} /* دعوة استُعملت على هذا الجهاز: رابط الأيقونة يبقى فيه الرمز، فلا نفتحها ثانية */
  if(ifNeed()){if(q){IF.j=q;ifCk('asas_j',q);pwaLs('asas_mode',null);if(devKind()==='ios'){const l=document.querySelector('link[rel=manifest]');if(l)l.remove()}ifInfo()}return ''}
  if(ifInst()&&!isPlay()){const s=ifHas();if(q&&s&&devKind()==='ios'){ifStrip();return ''}if(!q&&!s){q=ifCode(ifCk('asas_j'));if(q===pwaLs('asas_jd'))q=''}
    if(!q&&!s&&ifCk('asas_in'))AUTH.tab='in'}
  return q}
async function ifInfo(){IF.err='';try{IF.info=await joinCall({action:'info',code:IF.j})}catch(e){const net=isNetErr(e)||e.message==='Failed to fetch'||/الاتصال|محاولات/.test(e.message);IF.err=net?'':e.message}if(V.v==='login'&&ifNeed())render()}
function ifJoined(code){pwaLs('asas_jd',code);ifCk('asas_j','')}
function ifJoinExit(){ifJoined(JOIN.code);ifStrip();AUTH={tab:'in',busy:false,err:''};go('login')}

/* ---------- الشاشات ---------- */
/* #new من صفحة التعريف، و?go= من رابط «فتح في Chrome» (روابط intent لا تحمل ما بعد #) */
const IF_GO=location.hash==='#new'?'new':(location.search.match(/[?&]go=(new|in)\b/)||[])[1]||'';
function ifStep(){if(IF.step)return IF.step;if(IF.j)return IF.step='inst';if(pwaLs('asas_inst'))return IF.step='done';
  let wel=false;try{wel=/\/welcome\//.test(document.referrer)}catch(e){}
  return IF.step=(IF_GO||wel||pwaLs('asas_known'))?'inst':'intro'}
if(IF_GO){ifCk('asas_in',IF_GO==='in'?'1':'');ifStep()}
function ifGo(s,acc){if(acc!==undefined)ifCk('asas_in',acc?'1':'');IF.step=s;render();scrollTo(0,0)}
function ifLink(){return location.origin+IF_DIR+(IF.j?'?j='+IF.j:'?go='+(ifCk('asas_in')?'in':'new'))}
const ifIntent=()=>{const u=ifLink();return 'intent://'+u.replace(/^https?:\/\//,'')+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(u)+';end'};
function ifWaUrl(){const k=devKind()==='ios'?'آيفون':'أندرويد';return 'https://wa.me/'+waNum(PLATFORM.contact)+'?text='+encodeURIComponent('مرحباً، أحتاج مساعدة بتثبيت تطبيق أسس.\nنوع هاتفي: '+k)}
const ifWaBtn=()=>`<a class="btn wa" href="${ifWaUrl()}" target="_blank" rel="noopener">💬 مراسلتنا على واتساب</a>`;
const ifHelp=()=>`<div class="if-c if-h"><b>لم تعرف كيف تثبّت التطبيق؟</b><span>تواصل معنا ونثبّته لك خطوة بخطوة: <b class="num">${PLATFORM.contact}</b></span>${ifWaBtn()}
  <button class="if-l" onclick="ifFail()">لم ينجح التثبيت على هاتفك؟</button></div>`;
const ifTop=(h,p,logo)=>`<div class="auth-top"><div class="auth-logo">${logo?`<img src="${esc(logo)}" alt="">`:helmet(64)}</div><h1>${h}</h1><p class="tag">${p}</p></div>`;
const ifIc=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IF_PTS=[['<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 15h2"/>','كل مبلغ محفوظ','دفعات الزبون ومصاريف الموقع، مع صور الوصولات.'],
  ['<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>','كشف جاهز لكل زبون','يصدر باسم شركتك، وترسله على واتساب.'],
  ['<path d="M4 20h16M7 16v-4M12 16V8M17 16V4"/>','أتعابك وأرباحك واضحة','تُحسب تلقائياً، دون دفاتر ولا حاسبة.']];
function ifIntro(){return ifTop('أسس','حسابات مشاريعك وزبائنك بمكان واحد')+`<div class="wrap auth-card">
  <div class="if-c"><h2>ما هو أسس؟</h2><p>تطبيق لحسابات المهندسين: تسجّل فيه ما تستلمه من الزبون وما تصرفه على مشروعه، فتعرف حساب كل مشروع في أي لحظة.</p>
   <ul class="if-p">${IF_PTS.map(x=>`<li><i>${ifIc(x[0])}</i><div><b>${x[1]}</b><span>${x[2]}</span></div></li>`).join('')}</ul></div>
  <button class="btn y" onclick="ifGo('inst',0)">ابدأ الآن</button>
  <button class="btn ghost" onclick="ifGo('inst',1)">لديّ حساب</button>
  <div class="if-ls"><a class="if-l" href="${APP_URL}welcome/">اعرف أكثر عن أسس</a><button class="if-l" onclick="startDemo()">جرّب دون حساب</button></div></div>`}
function ifSteps(){const ios=devKind()==='ios',cr=/CriOS|EdgiOS/.test(navigator.userAgent),st=IGS[ios?'ios':'android'].st.slice(1).map(x=>x.slice());
  if(ios){if(cr)st[0]=['اضغط زر المشاركة '+igK('share')+' في شريط العنوان بأعلى الشاشة','',''];st[2][1]='إذا ظهر خيار «فتح كتطبيق ويب» فاتركه مفعّلاً.'}
  st[st.length-1]=['افتح أسس من أيقونته الجديدة على شاشتك (الخوذة الصفراء)',IF.j?'ستجد دعوتك جاهزة، فتختار كلمة السر وتبدأ.':ifCk('asas_in')||pwaLs('asas_known')?'ثم سجّل دخولك من داخله، مرة واحدة فقط.':'ثم أنشئ حسابك من داخله، مرة واحدة فقط.',IGP.home()];
  return `<ol class="ig-steps">${st.map((s,i)=>`<li class="ig-step"><span class="ig-n num">${i+1}</span><div class="ig-t">${s[0]}${s[1]?`<small>${s[1]}</small>`:''}</div>${s[2]?`<div class="ig-pic" aria-hidden="true">${s[2]}</div>`:''}</li>`).join('')}</ol>`}
function ifHead(t,p){const i=IF.info;return IF.j&&i?ifTop(esc(i.office),'يدعوك للعمل معه على أسس',i.logo):ifTop(IF.j?'دعوة للعمل على أسس':t,IF.j?'ثبّت التطبيق أولاً لتفعيل حسابك':p)}
function ifInstall(){const ios=devKind()==='ios';
  if(IF.j&&IF.err)return ifTop('دعوة للعمل على أسس','')+`<div class="wrap auth-card"><div class="auth-err">${esc(IF.err)}</div>
    <div class="if-c"><b>فعّلت حسابك من قبل؟</b><p>افتح أسس من أيقونته على شاشة هاتفك.</p></div><button class="btn ghost" onclick="ifNoInv()">لديّ حساب، والتطبيق غير مثبّت</button>${ifHelp()}</div>`;
  const acc=ifCk('asas_in')||pwaLs('asas_known'),hd=ifHead('ثبّت أسس على هاتفك',acc?'ثم سجّل دخولك من داخل التطبيق':'ثم أنشئ حسابك من داخل التطبيق');
  const why=`<div class="if-c"><h2>${IF.j?(IF.info?'أهلاً '+esc(IF.info.name)+'، ثبّت أسس أولاً':'ثبّت أسس أولاً'):'التثبيت أولاً، والتسجيل مرة واحدة'}</h2><p>${IF.j?'بعد التثبيت افتح أسس من أيقونته، وستجد دعوتك جاهزة لتختار كلمة السر.':'يصبح أسس أيقونة على شاشتك، وتبقى داخلاً إلى حسابك دون كتابة الرقم وكلمة السر كل مرة.'}</p></div>`;
  let b;
  if(ifInApp())b=`<div class="if-c"><h2>افتح الرابط في ${ios?'Safari':'Chrome'} أولاً</h2><p>أنت الآن داخل متصفح تطبيق آخر، والتثبيت لا يعمل منه.</p>
    ${ios?`<ol class="if-o"><li>اضغط النقاط الثلاث ${igK('hdots')} في أعلى الشاشة أو أسفلها.</li><li>اختر «فتح في المتصفح الخارجي» أو «فتح في Safari».</li></ol><p>إذا لم تجد هذا الخيار، انسخ الرابط والصقه في Safari.</p>`
     :`<a class="btn y" href="${esc(ifIntent())}">فتح في Chrome</a><p>إذا لم يُفتح، انسخ الرابط والصقه في Chrome.</p>`}
    <button class="btn ghost" onclick="copyTxt(ifLink(),'تم نسخ الرابط ✓')">نسخ الرابط</button></div>`;
  else if(ios)b=ifSteps();
  else{const other=/SamsungBrowser|Firefox|OPR\/|MiuiBrowser|HuaweiBrowser|HeyTapBrowser|VivoBrowser|UCBrowser|EdgA/.test(navigator.userAgent);
    b=`<button class="btn y" ${IF.wait?'disabled':''} onclick="ifNow()">${IF.wait?'لحظة…':'ثبّت الآن'}</button>`+(IF.steps?`<div class="if-c"><p><b>هاتفك يحتاج إلى التثبيت يدوياً.</b> ${other?'الأسهل فتح الرابط في Chrome:':'اتبع هذه الخطوات:'}</p>${other?`<a class="btn ghost" href="${esc(ifIntent())}">فتح في Chrome</a>`:''}</div>${ifSteps()}`:'')}
  return hd+`<div class="wrap auth-card">${AUTH.err?`<div class="auth-err">${esc(AUTH.err)}</div>`:''}${why}${b}${IF.j&&!ifInApp()?`<p class="note if-code">إذا طلب منك التطبيق رمز الدعوة فاكتب: <b class="num">${esc(IF.j)}</b></p>`:''}${ifHelp()}
   ${IF.j?'':`<div class="if-ls"><button class="if-l" onclick="ifGo('intro')">ما هو أسس؟</button></div>`}</div>`}
function ifDone(){return ifHead(IF.busy?'جارٍ التثبيت…':'أسس مثبّت على هاتفك','افتحه من أيقونته على شاشتك')+`<div class="wrap auth-card"><div class="if-c if-d"><div class="if-ph">${IGP.home()}</div>
   <h2>افتح أسس من الأيقونة</h2><p>${IF.busy?'تظهر الأيقونة خلال لحظات. ':''}ابحث عن الخوذة الصفراء على الشاشة الرئيسية أو بين التطبيقات. ${IF.j?'ستجد دعوتك جاهزة داخله.':'التسجيل والدخول من داخله فقط.'}</p></div>
   <button class="btn ghost" onclick="ifAgain()">لا أجد الأيقونة</button>${ifHelp()}</div>`}
function ifAgain(){pwaLs('asas_inst',null);IF.busy=false;IF.steps=!window.__bip;ifGo('inst')}
function ifNoInv(){IF.j='';IF.err='';IF.info=null;ifCk('asas_j','');ifStrip();ifGo('inst',1)}
function ifFail(){sheet(`<h3>لم ينجح التثبيت؟</h3><p class="note" style="font-size:14.5px;line-height:1.9">راسلنا على واتساب ونثبّته معك. وإذا كان هاتفك لا يقبل التثبيت، فيمكنك المتابعة من المتصفح.</p>${ifWaBtn()}
  <button class="btn ghost" onclick="ifWeb()">المتابعة من المتصفح</button><button class="btn ghost" onclick="closeSheet()">رجوع</button>`)}
function ifWeb(){pwaLs('asas_web','1');closeSheet();if(IF.j&&!IF.err)return joinView(IF.j);if(ifCk('asas_in')||pwaLs('asas_known'))AUTH.tab='in';render();scrollTo(0,0)}
async function ifNow(){if(IF.wait)return;
  if(!window.__bip){IF.wait=true;render();for(let i=0;i<10&&!window.__bip;i++)await new Promise(r=>setTimeout(r,250));IF.wait=false}
  const e=window.__bip;if(!e){IF.steps=true;render();const s=document.querySelector('.ig-steps');if(s)s.scrollIntoView({behavior:'smooth',block:'center'});return}
  render();
  try{e.prompt();const r=await e.userChoice;window.__bip=null;if(r&&r.outcome==='accepted'){pwaLs('asas_inst','1');IF.busy=IF.step!=='done';ifGo('done')}}catch(x){window.__bip=null;IF.steps=true;render()}}
addEventListener('appinstalled',()=>{if(V.v==='login'&&ifNeed()){IF.busy=false;ifGo('done')}});
/* المتصفح يعرض التثبيت فقط إذا لم يكن أسس مثبّتاً: علامة «مثبّت» القديمة لم تعد صحيحة */
addEventListener('beforeinstallprompt',()=>{if(pwaLs('asas_inst')&&!IF.busy){pwaLs('asas_inst',null);if(V.v==='login'&&ifNeed()&&IF.step==='done')ifGo('inst')}});

{const _lg=VIEWS.login;VIEWS.login=function(){
  if(ifNeed()){const s=ifStep();return `<div class="auth ifv">${s==='intro'?ifIntro():s==='done'?ifDone():ifInstall()}</div>`}
  const h=_lg.apply(this,arguments);if(isPlay()||!ifInst())return h;
  return h.replace(/(<button class="btn ghost" onclick="startDemo\(\)">)/,'<button class="btn ghost" onclick="ifCodeAsk()">لديّ دعوة للعمل مع مكتب</button>$1')}}
function ifCodeAsk(){sheet(`<h3>دعوة للعمل مع مكتب</h3><p class="note" style="font-size:14.5px;line-height:1.9">انسخ رابط الدعوة من رسالة واتساب والصقه هنا، أو اكتب رمز الدعوة.</p>
  <div class="fld"><div class="bx"><label for="if-cd">رابط الدعوة أو رمزها</label><input id="if-cd" dir="ltr" autocomplete="off" autocapitalize="characters" onkeydown="if(event.key==='Enter')ifCodeGo()"></div></div>
  <button class="btn y" onclick="ifCodeGo()">متابعة</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function ifCodeGo(){const c=ifCode($('#if-cd').value);if(c.length<8)return toast('الرمز غير مكتمل');closeSheet();joinView(c)}
{const _tl=toLogin;toLogin=function(){IF.step='inst';return _tl.apply(this,arguments)}}
