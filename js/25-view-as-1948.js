/* ===== 1.9.48/1.9.50: «وضع المشاهدة فقط» (1.9.50: متوقف افتراضياً، الإدارة تشغّله وتوقفه بزر، والسيرفر يرفض الفتح وهو متوقف)
    — الإدارة تشاهد حساب أي مكتب كما يراه صاحبه، بدون أي تعديل =====
   - الزر بصفحة المكتب في لوحة الإدارة (اضغط المكتب من القائمة).
   - البيانات تأتي من دالة السيرفر asas-viewas (تتحقق أن المتصل من الإدارة، وتقرأ فقط).
   - أثناء المشاهدة: كل اتصال بالسيرفر للكتابة متوقف، وأزرار الإضافة والتعديل والحذف والإرسال مخفية وممنوعة.
   - المهندس لا يصله أي إشعار. الخروج يعيد حساب الإدارة كما كان. */
var VA=null,VAON=null;
const VA_MSG='وضع المشاهدة: لا يمكن التعديل أو الإرسال';
/* اتصال وهمي يرفض كل شيء (قراءة أو كتابة) أثناء المشاهدة */
function vaBlk(){const res={data:null,error:{message:'view-only'}};const p=new Proxy(function(){},{get(_,k){if(k==='then')return(r,j)=>Promise.resolve(res).then(r,j);return()=>p},apply(){return p}});return p}
function vaSB(real){return{auth:{getSession:()=>real.auth.getSession(),getUser:()=>real.auth.getUser(),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>({})},
  from:()=>vaBlk(),rpc:()=>vaBlk(),functions:{invoke:async()=>({data:null,error:{message:'view-only'}})},
  storage:{from:()=>({createSignedUrl:async p=>({data:{signedUrl:(VA&&VA.urls[p])||null}}),upload:async()=>({error:{message:'view-only'}}),remove:async()=>({error:{message:'view-only'}}),list:async()=>({data:[]})})},
  channel:()=>({on(){return this},subscribe(){return this}}),removeChannel(){}}}

async function vaOpen(id){if(VA||!IS_ADMIN||MODE!=='cloud')return;if(typeof DEMO_AS!=='undefined'&&DEMO_AS)exitAs();const o=(ADM.orgs||[]).find(x=>x.id===id);toast('جارٍ فتح الحساب…');
  let d=null;try{const r=await SB.functions.invoke('asas-viewas',{body:{org_id:id}});if(r.error){let m='تعذّر فتح الحساب';try{const j=await r.error.context.json();if(j.msg)m=j.msg;if(j.error==='off'){VAON=false;render()}}catch(e){}return toast(m)}d=r.data}catch(e){return toast('تعذّر فتح الحساب، تأكد من الإنترنت')}
  if(!d||!d.ok)return toast('تعذّر فتح الحساب');
  const g=d.org||{},owner=(d.members||[]).find(m=>m.role==='owner')||{};
  VA={id,name:(o&&o.owner)||owner.name||g.name||'المكتب',office:(o&&o.name)||g.name||'',errors:d.errors||[],urls:d.urls||{},
    keep:{S,BASE,SINCE,ME,MEMBERS,SB,IS_ADMIN,SYNC_st:SYNC.st,cur:ADM.cur}};
  closeSheet();
  const until=[g.trial_until,g.paid_until].filter(Boolean).sort().pop();
  S=Object.assign(emptyS(),{co:Object.assign({eng:'',name:'',short:'',city:'',phone:'',logo:'',stamp:'',stampText:''},g.co||{}),clients:d.clients||[],projects:d.projects||[],entries:d.entries||[],
    created:String(g.created_at||'').slice(0,10)||today(),me:owner.name||'',sub:{until,paid:!!g.paid_until&&g.paid_until>=g.trial_until,plan:g.plan||'',xe:g.extra_eng||0,xa:g.extra_asst||0,susp:!!g.suspended_at}});
  BASE={clients:{},projects:{},entries:{},co:J(S.co)};for(const t of ['clients','projects','entries'])for(const r of S[t])BASE[t][r.id]=J(r);
  SINCE={};MEMBERS=d.members||[];
  ME={uid:'view-'+id,org:id,role:'owner',eng:true,name:owner.name||'',phone:'',projects:null,perms:{},title:''};
  SB=vaSB(VA.keep.SB);IS_ADMIN=false;SYNC.st='ok';
  setCan();document.body.classList.add('va');go('home');window.scrollTo(0,0)}

function vaExit(){if(!VA)return;const k=VA.keep;S=k.S;BASE=k.BASE;SINCE=k.SINCE;ME=k.ME;MEMBERS=k.MEMBERS;SB=k.SB;IS_ADMIN=k.IS_ADMIN;SYNC.st=k.SYNC_st;
  const id=VA.id;VA=null;document.body.classList.remove('va');const b=document.getElementById('vabar');if(b)b.remove();
  setCan();closeSheet();ADM.tab='orgs';go('admin');setTimeout(()=>{if(ADM.orgs&&ADM.orgs.find(x=>x.id===id))admSheet(id)},150)}

/* أخطاء هذا المكتب (من «صحة النظام») */
function vaErrs(){if(!VA)return;const L=VA.errors||[];
  sheet(`<h3>🐞 أخطاء حساب ${esc(VA.name)}</h3><p class="note" style="margin:0">الأخطاء التقنية التي حدثت عنده (آخر <span class="num">50</span>).</p>
   ${L.length?`<div class="list">${L.map(x=>`<div class="li erc"><div class="mid"><div class="t" style="font-size:13.5px;white-space:normal;color:${x.status==='fixed'?'var(--mut)':'var(--red)'}">${esc(x.msg||'')}</div>
     <div class="s"><span class="num">${bkWhen(x.last_at||x.at)}</span>${x.screen?' · الشاشة: '+esc(x.screen):''}${x.device?' · '+esc(x.device):''}${x.cnt>1?' · تكرّر <span class="num">'+x.cnt+'</span> مرة':''}${x.status==='fixed'?' · ✓ أُصلح':''}</div></div></div>`).join('')}</div>`:'<div class="card hok">لا توجد أخطاء مسجّلة لهذا الحساب ✅</div>'}
   <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}

/* الشريط الثابت أعلى الشاشة */
function vaBar(){if(!VA){const b=document.getElementById('vabar');if(b)b.remove();return}
  let b=document.getElementById('vabar');if(!b){b=document.createElement('div');b.id='vabar';document.body.appendChild(b)}
  const n=(VA.errors||[]).filter(x=>x.status!=='fixed').length;
  b.innerHTML=`<div class="vat"><b>👁 وضع المشاهدة</b><span>حساب ${esc(VA.name)}</span></div><button class="vae" onclick="vaErrs()">🐞 الأخطاء${n?` <i class="eb num">${n}</i>`:''}</button><button class="vax" onclick="vaExit()">خروج</button>`}
{const _r=render;render=function(){const x=_r.apply(this,arguments);vaBar();return x}}

/* الصلاحيات: مشاهدة فقط مهما كان */
{const _sc=setCan;setCan=function(){_sc.apply(this,arguments);if(VA){CAN.edit=false;CAN.del=false;document.body.classList.add('ro','nodel')}}}
/* إيقاف كل ما يكتب أو يرسل أثناء المشاهدة */
['push','pull','persist','schedPush','poolFill','poolRelease','attUpload','refresh','renewReq','checkAdmin','logout','doLogout','subSheet'].forEach(n=>{
  if(typeof window[n]!=='function')return;const f=window[n];window[n]=function(){if(VA){if(n==='logout'||n==='doLogout'||n==='subSheet')toast('اخرج من وضع المشاهدة أولاً');return n==='pull'?Promise.resolve(false):undefined}return f.apply(this,arguments)}});
{const _t=toast;toast=function(m){if(VA&&[ENDMSG,RO,NODEL,NOADM].includes(m))m=VA_MSG;return _t.call(this,m)}}
{const _sv=save;save=function(){if(VA)return;return _sv.apply(this,arguments)}}
{const _g=go;go=function(v,a){if(VA&&['settings','members','team','backups','admin','health','entry'].includes(v)&&!(v==='entry'&&a&&a.id)){return toast(v==='admin'||v==='health'?'اضغط «خروج» أولاً للرجوع إلى لوحة الإدارة':VA_MSG)}return _g(v,a)}}
/* الإرسال (واتساب / المشاركة) ممنوع */
document.addEventListener('click',e=>{if(!VA)return;const a=e.target.closest&&e.target.closest('a[href*="wa.me"],a[href^="tel:"],a[href^="sms:"]');if(a){e.preventDefault();e.stopPropagation();toast(VA_MSG)}},true);
{const _wo=window.open;window.open=function(u){if(VA&&/wa\.me|whatsapp/i.test(String(u||''))){toast(VA_MSG);return null}return _wo.apply(window,arguments)}}
if(navigator.share){const _sh=navigator.share.bind(navigator);try{navigator.share=function(){if(VA){toast(VA_MSG);return Promise.reject(new Error('view-only'))}return _sh.apply(null,arguments)}}catch(e){}}
if(typeof waOpen==='function'){const _wa=waOpen;waOpen=function(){if(VA)return toast(VA_MSG);return _wa.apply(this,arguments)}}

/* زر «👁 مشاهدة الحساب» بصفحة المكتب */
{const _as=admSheet;admSheet=function(id,tab){_as(id,tab);const o=(ADM.orgs||[]).find(x=>x.id===id);const h=document.querySelector('#layer .sheet .ahd');
  if(VAON!==true||!o||!h||document.querySelector('#layer .vabtn'))return;
  h.insertAdjacentHTML('afterend',`<button class="btn vabtn" onclick="vaOpen('${o.id}')">👁 مشاهدة الحساب <small>للمشاهدة فقط · لا يصله أي إشعار</small></button>`)}}


/* 1.9.50: زر التشغيل والإيقاف (أدوات الإدارة). الحالة محفوظة بالسيرفر، والافتراضي «متوقف». */
async function vaCall(body){try{const r=await SB.functions.invoke('asas-viewas',{body});if(r.error){let j={};try{j=await r.error.context.json()}catch(e){}return{_err:1,msg:j.msg||'تعذّر تنفيذ العملية'}}return r.data||{}}catch(e){return{_err:1,msg:'تعذّر الاتصال'}}}
async function vaLoad(){const d=await vaCall({action:'status'});VAON=d&&d.ok?!!d.on:false;if(V.v==='admin'&&ADM.tab==='tools')render()}
async function vaToggle(){const to=!VAON;const b=document.getElementById('vatg');if(b)b.disabled=true;
  const d=await vaCall({action:'set',on:to});if(b)b.disabled=false;if(d._err||!d.ok)return toast(d.msg||'تعذّر تنفيذ العملية');
  VAON=!!d.on;toast(VAON?'فُعّلت المشاهدة ✓ يظهر الزر بصفحة كل مكتب':'أُوقفت المشاهدة ✓');render()}
function vaCard(){const on=VAON===true;
  return `<div class="trc"><h3>👁 مشاهدة حسابات المشتركين</h3>
   <div class="tr1"><b>الحالة: ${VAON===null?'جارٍ التحميل…':on?'<span style="color:var(--green)">مفعّلة</span>':'متوقفة'}</b><p>${on?'يظهر زر «مشاهدة الحساب» بصفحة كل مكتب. المشاهدة للقراءة فقط، ولا يصل المشترك أي إشعار، ويُسجَّل كل فتح في سجل النشاط.':'متوقفة: لا يظهر أي زر مشاهدة، والسيرفر يرفض فتح أي حساب.'}</p></div>
   <button id="vatg" class="btn ${on?'ghost':'y'}" ${VAON===null?'disabled':''} onclick="vaToggle()" style="margin:8px 0 0">${on?'🚫 إيقاف المشاهدة':'👁 تفعيل مشاهدة الحسابات'}</button></div>`}
{const _at=admTools;admTools=function(){if(VAON===null&&!VA&&!window._vaLd){window._vaLd=1;vaLoad()}return IS_ADMIN&&!VA?vaCard()+_at.apply(this,arguments):_at.apply(this,arguments)}}
