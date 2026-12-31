/* ===== سجل الأخطاء وصحة النظام (1.9.34) ===== */
var ERRS={ns:0,n:0,items:null,fx:0,ok:0,busy:0,shown:0,tl:0,tn:0};
(function(){
  const seen={};
  /* تسجيل الخطأ: نفس الخطأ مرة بالدقيقة، وحد 20 بالجلسة، والشاشة تُسجَّل مع الرسالة */
  /* 1.9.58: الأخطاء المهمة فقط = توقف شاشة، أو مبلغ لم يُحفظ، أو انقطاع السيرفر عن عدة طلبات معاً. غير ذلك يُهمل بصمت */
  const reqT=[];
  window.errImportant=function(msg,src){
    const m=String(msg||''),s=String(src||'');
    if(s==='outage')return true;
    if(/^فشل طلب \(5\d\d\)/.test(m))return /asas_entries/.test(m);
    if(/^تعذّر الاتصال بالخادم/.test(m))return false;
    if(s==='request')return false;
    if(/^(share|pdf|rcimg)$/.test(s))return false;
    if(/^تعذّر تحميل ملف/.test(m)||/Script error/.test(m)&&!/الشاشة/.test(m))return false;
    if(/permission denied|NotAllowedError|Write permission/i.test(m))return false;
    if(/Failed to fetch|NetworkError|Load failed|AbortError|ResizeObserver|timeout|offline/i.test(m))return false;
    return true};
  window.logErr=function(msg,src){
    if(typeof MODE==='undefined'||MODE!=='cloud'||typeof ME==='undefined'||!ME||!ME.org)return;
    if(String(src)==='request'){const t=Date.now();reqT.push(t);while(reqT.length&&t-reqT[0]>60000)reqT.shift();
      if(reqT.length>=5){reqT.length=0;msg='الخادم لا يستجيب: فشلت عدة طلبات معاً';src='outage'}}
    if(!window.errImportant(msg,src))return;
    const m=String(msg||'').slice(0,500),s=String(src||'').slice(0,300),k=m.slice(0,120)+'|'+s.slice(0,60),now=Date.now();
    if(seen[k]&&now-seen[k]<60000)return;seen[k]=now;
    if(ERRN>=20)return;ERRN++;
    const a={p_msg:m,p_src:s,p_ver:APP_V,p_ua:navigator.userAgent.slice(0,200),p_org:ME.org};
    try{SB.rpc('asas_log_error',Object.assign({p_screen:(typeof V!=='undefined'&&V.v)||''},a)).then(r=>{if(r&&r.error)return SB.rpc('asas_log_error',a)},()=>{}).catch(()=>{})}catch(e){}
    errUserNote()};
  /* المستخدم العادي: رسالة بسيطة بلا تفاصيل تقنية (مرة كل 10 دقائق) */
  function errUserNote(){if(typeof IS_ADMIN!=='undefined'&&IS_ADMIN)return;const n=Date.now();if(n-ERRS.tn<600000)return;ERRS.tn=n;
    try{toast('حدث خلل بسيط وسُجّل لدى الإدارة لمعالجته. يمكنك المتابعة، وإن تكرر فأعد فتح التطبيق.')}catch(e){}}
  window.errBadge=()=>ERRS.n?` <i class="eb num">${ERRS.n}</i>`:'';
  window.errLoad=async function(){
    if(ERRS.busy||typeof IS_ADMIN==='undefined'||!IS_ADMIN||typeof SB==='undefined')return;ERRS.busy=1;const was=ERRS.n+'|'+ERRS.items;
    try{const{data,error}=await SB.rpc('asas_admin_errors');if(!error&&data){ERRS.n=+data.new||0;ERRS.ns=+data.new_sentry||0;ERRS.fx=+data.fixed_7d||0;ERRS.items=data.items||[];ERRS.ok=1;
      {const a=ERRS.items.length,c3=Date.now()-3*864e5;ERRS.items=ERRS.items.filter(x=>errImportant(x.msg,x.src)&&!(Date.parse(x.last_at||x.at)<c3));const d=a-ERRS.items.length;if(d){ERRS.n=Math.max(ERRS.items.length,ERRS.n-d);ERRS.ns=Math.min(ERRS.ns,ERRS.n)}}}else{ERRS.ok=0;ERRS.items=[]}}catch(e){ERRS.ok=0;ERRS.items=[]}
    ERRS.busy=0;ERRS.tl=Date.now();
    if(was!==ERRS.n+'|'+ERRS.items&&typeof V!=='undefined'&&(V.v==='admin'||V.v==='health')&&!document.getElementById('layer').innerHTML)render()};
  window.errPanel=function(d){
    const head=n=>`<div class="sec"><h2>🐞 الأخطاء ${n?`<i class="eb num">${n}</i>`:''}</h2></div>`;
    if(ERRS.items===null){errLoad().then(()=>{if(V.v==='health')render()});return head(0)+'<div class="card empty">جارٍ التحميل…</div>'}
    if(!ERRS.ok){const L=(d&&d.errors)||[];return head(0)+(L.length?`<div class="list">${L.map(x=>`<div class="li"><div class="mid"><div class="t" style="font-size:13.5px;white-space:normal">${esc(x.msg)}</div><div class="s"><span class="num">${bkWhen(x.at)}</span> · إصدار <span class="num">${esc(x.ver||'')}</span></div></div></div>`).join('')}</div>`:'<div class="card hok">لا توجد أخطاء ✅</div>')}
    if(!ERRS.n)return head(0)+`<div class="card hok">لا توجد أخطاء جديدة ✅${ERRS.fx?`<div style="font-weight:500;font-size:12.5px;margin-top:4px">أُصلح خلال آخر 7 أيام: <span class="num">${ERRS.fx}</span></div>`:''}</div>`;
    return head(ERRS.n)+`<div class="list">${ERRS.items.map(x=>`<div class="li erc"><div class="mid"><div class="t" style="font-size:13.5px;white-space:normal;color:var(--red)">${esc(x.msg)}</div><div class="s"><span class="num">${bkWhen(x.at)}</span>${x.screen?' · الشاشة: '+esc(x.screen):''}${x.device?' · '+esc(x.device):''} · إصدار <span class="num">${esc(x.ver||'')}</span>${x.cnt>1?' · تكرر <span class="num">'+x.cnt+'</span> مرة':''}${x.src?'<br><span class="num" dir="ltr" style="font-size:11.5px">'+esc(x.src)+'</span>':''}</div></div><button class="fixb" onclick="errFix(${+x.eid})">تم الإصلاح</button></div>`).join('')}</div>
     ${ERRS.n>ERRS.items.length?`<p class="note">يظهر آخر <span class="num">${ERRS.items.length}</span> من <span class="num">${ERRS.n}</span></p>`:''}
     ${ERRS.n>1?'<button class="btn ghost" onclick="errFixAll()">✓ تم إصلاح الكل</button>':''}`};
  window.errFix=async function(id){const{data,error}=await SB.rpc('asas_admin_error_fix',{p_id:id});if(error)return toast('تعذّر التحديث');ERRS.items=(ERRS.items||[]).filter(x=>x.eid!==id);ERRS.n=Math.max(0,ERRS.n-(data?1:0));ERRS.fx++;toast('تم ✓ سُجّل كمُصلَح');render()};
  window.errFixAll=function(){ask('تعليم كل الأخطاء الجديدة كمُصلَحة؟','نعم، تم الإصلاح',async()=>{const{error}=await SB.rpc('asas_admin_error_fix',{p_id:null});if(error)return toast('تعذّر التحديث');ERRS.items=[];ERRS.n=0;toast('تم ✓');render()})};
  /* إشعار للإدارة عند فتح النظام إذا وُجدت أخطاء جديدة */
  window.errNoteGo=()=>{errNoteX();go('health')};
  window.errNoteX=()=>{const w=document.getElementById('errNBox');if(w)w.remove()};
  function errNoteShow(){
    if(typeof IS_ADMIN==='undefined'||!IS_ADMIN||!ERRS.n||ERRS.n<=ERRS.shown||document.getElementById('errNBox'))return;
    if((typeof V!=='undefined'&&V.v==='health')||document.getElementById('admNBox')||(document.getElementById('layer')&&document.getElementById('layer').innerHTML))return;
    ERRS.shown=ERRS.n;const w=document.createElement('div');w.id='errNBox';
    w.innerHTML=`<div class="wnc" role="dialog"><h3>🐞 يوجد ${ERRS.n===1?'خطأ جديد':'<span class="num">'+ERRS.n+'</span> أخطاء جديدة'} في التطبيق</h3><p class="sb">سُجّل تلقائياً من جهاز المستخدمين. افتح «صحة النظام» لمشاهدة التفاصيل ثم أبلغنا لنصلحه.</p><div class="admn-b"><button onclick="errNoteGo()">فتح صحة النظام</button><button class="g" onclick="errNoteX()">لاحقاً</button></div></div>`;
    w.onclick=e=>{if(e.target===w)errNoteX()};document.body.appendChild(w)}
  const st=document.createElement('style');st.textContent=`.eb{font-style:normal;background:var(--red,#B42318);color:#fff;border-radius:999px;font-size:11.5px;padding:0 7px;line-height:19px;display:inline-block;font-weight:800;vertical-align:middle}
#errNBox{position:fixed;inset:0;z-index:2147483100;background:rgba(10,20,40,.55);display:grid;place-items:center;padding:20px}
#errNBox .wnc{background:var(--card,#fff);color:var(--ink,#0f2342);border-radius:20px;padding:18px;max-width:400px;width:100%;box-shadow:0 10px 40px rgba(0,0,0,.3)}
#errNBox h3{margin:0 0 6px;font-size:17px;color:var(--red,#B42318)}#errNBox .sb{margin:0;font-size:13px;color:#6b7a90;line-height:1.7}
#errNBox .admn-b{display:flex;gap:8px;margin-top:14px}#errNBox .admn-b button{flex:1;padding:12px;border-radius:12px;border:0;font:inherit;font-weight:800;background:var(--navy,#14284b);color:#fff}#errNBox .admn-b button.g{background:#eef2f8;color:inherit}
.atabs button{position:relative}.atabs .eb{position:absolute;top:-5px;left:3px;padding:0 5px;line-height:16px;font-size:10.5px}.li.erc .s{white-space:normal;line-height:1.7}.li.erc{align-items:flex-start;border-inline-start:3px solid var(--red,#B42318)}.fixb{border:0;background:#EEF8F2;color:#17663A;font:inherit;font-weight:800;font-size:12.5px;border-radius:10px;padding:8px 10px;white-space:nowrap}`;
  document.head.appendChild(st);
  if(typeof checkAdmin==='function'){const c0=checkAdmin;checkAdmin=async function(){await c0.apply(this,arguments);if(IS_ADMIN)errLoad().then(()=>setTimeout(errNoteShow,700))}}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&typeof IS_ADMIN!=='undefined'&&IS_ADMIN&&Date.now()-ERRS.tl>300000)errLoad().then(errNoteShow)});
  setInterval(()=>{if(!document.hidden)errNoteShow()},4000);
})();

/* ===== أخطاء الموبايل القادمة من سنتري (1.9.44): خانة مستقلة داخل «صحة النظام»، وتُحتسب مع تنبيه الإدارة والشارة ===== */
(function(){
  const ep=window.errPanel,ef=window.errFix,efa=window.errFixAll;
  window.errPanel=function(d){
    if(ERRS.items===null||!ERRS.ok)return ep(d);
    const all=ERRS.items,n=ERRS.n,ns=Math.min(+ERRS.ns||0,n);
    const S=all.filter(x=>x.origin==='sentry'),A=all.filter(x=>x.origin!=='sentry');let a,b;
    try{ERRS.items=A;ERRS.n=n-ns;a=ep(d);ERRS.items=S;ERRS.n=ns;b=ep(d)}finally{ERRS.items=all;ERRS.n=n}
    b=b.replace('🐞 الأخطاء','📱 أخطاء الموبايل (سنتري)').replace('لا توجد أخطاء جديدة ✅','لا توجد أخطاء جديدة من أجهزة المستخدمين ✅');
    return a+b};
  window.errFix=function(id){const it=(ERRS.items||[]).find(x=>x.eid===id);if(it&&it.origin==='sentry')ERRS.ns=Math.max(0,(+ERRS.ns||0)-1);return ef(id)};
  window.errFixAll=function(){return efa()};
  
})();
