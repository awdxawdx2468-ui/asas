'use strict';
/* ============ السحابة: الحساب، الحفظ على السيرفر، المساعدون ============ */
const CLOUD={url:'https://nlwlopwewqebdawkgtbk.supabase.co',key:'sb_publishable_alHRZ0jFi5uK1dP8o4tm2Q_DW12s8kc'};
const HAS_CLOUD=/^https:\/\//.test(CLOUD.url)&&!!window.supabase;
const TBL={clients:'asas_clients',projects:'asas_projects',entries:'asas_entries'};
const ROLE_N={owner:'صاحب الحساب',engineer:'مهندس',assistant:'مساعد',viewer:'مشاهدة فقط'};
const roleOf=m=>m.role==='assistant'&&(m.is_engineer||m.eng)?'engineer':m.role;
let MODE='demo',SB=null,ME=null,BASE={clients:{},projects:{},entries:{},co:''},SINCE={},SYNC={st:'ok',busy:false,again:false,t:null},MEMBERS=[];
const CAN={edit:true,del:true,admin:true};
function subLeft(){if(MODE!=='cloud'||IS_ADMIN||!S||!S.sub||!S.sub.until)return null;return Math.ceil((Date.parse(S.sub.until)-Date.now())/864e5)}
function subEnded(){const n=subLeft();return n!==null&&(n<=0||!!(S.sub&&S.sub.susp))}
function setCan(){const r=MODE==='cloud'?ME.role:'owner';const end=subEnded();CAN.edit=r!=='viewer'&&!end;CAN.del=(r==='owner'||(MODE==='cloud'&&r==='assistant'&&ME.eng))&&!end;CAN.admin=r==='owner';
  document.body.classList.toggle('ro',!CAN.edit);document.body.classList.toggle('nodel',!CAN.del)}
const CCS=[['964','العراق','🇮🇶'],['249','السودان','🇸🇩'],['966','السعودية','🇸🇦'],['965','الكويت','🇰🇼'],['971','الإمارات','🇦🇪'],['974','قطر','🇶🇦'],['973','البحرين','🇧🇭'],['968','عُمان','🇴🇲'],['962','الأردن','🇯🇴'],['963','سوريا','🇸🇾'],['961','لبنان','🇱🇧'],['970','فلسطين','🇵🇸'],['20','مصر','🇪🇬'],['218','ليبيا','🇱🇾'],['216','تونس','🇹🇳'],['213','الجزائر','🇩🇿'],['212','المغرب','🇲🇦'],['967','اليمن','🇾🇪'],['90','تركيا','🇹🇷'],['98','إيران','🇮🇷']];
/* المفتاح: عراقي 7xxxxxxxxx (كما كان)، دولي = رمز الدولة + الرقم. cc = رمز الدولة المختارة (الافتراضي العراق) */
const normPhone=(p,cc)=>{const raw=String(p||'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).trim();let d=raw.replace(/\D/g,'');
  if(/^(\+|00)/.test(raw)){if(raw.startsWith('00'))d=d.slice(2);if(!d.startsWith('964'))return /^[1-9]\d{7,14}$/.test(d)?d:'';cc='964'}
  if(cc&&cc!=='964'){if(d.startsWith(cc)&&d.length>=cc.length+8)d=d.slice(cc.length);d=d.replace(/^0+/,'');return d.length>=6&&(cc+d).length<=15?cc+d:''}
  if(d.startsWith('00964'))d=d.slice(5);else if(d.startsWith('964'))d=d.slice(3);if(d.startsWith('0'))d=d.slice(1);return /^7\d{9}$/.test(d)?d:''};
const phoneDisp=k=>!k?'':/^7\d{9}$/.test(k)?'0'+k:'+'+k;
const phoneKey=x=>normPhone(x)||normPhone('+'+String(x||'').replace(/\D/g,''))||String(x||'').replace(/\D/g,'').replace(/^0+/,'');
const ccOfKey=k=>{k=String(k||'');if(!k||/^7\d{9}$/.test(k))return '964';const c=CCS.find(x=>k.startsWith(x[0]));return c?c[0]:''};
function officeCC(){const p=String((typeof ME!=='undefined'&&ME&&ME.phone)||(S&&S.co&&S.co.phone)||'').trim();return /^(\+|00)/.test(p)?(ccOfKey(normPhone(p))||'964'):'964'}
/* 1.9.21 عملة المكتب: تُختار تلقائياً من دولة رقم المكتب، ويمكن تغييرها من «هوية الشركة» */
const CURS={IQD:['د.ع','دينار','دينار عراقي'],USD:['$','دولار','دولار أمريكي'],SDG:['ج.س','جنيه','جنيه سوداني'],SAR:['ر.س','ريال','ريال سعودي'],KWD:['د.ك','دينار','دينار كويتي'],AED:['د.إ','درهم','درهم إماراتي'],QAR:['ر.ق','ريال','ريال قطري'],BHD:['د.ب','دينار','دينار بحريني'],OMR:['ر.ع','ريال','ريال عُماني'],JOD:['د.أ','دينار','دينار أردني'],SYP:['ل.س','ليرة','ليرة سورية'],LBP:['ل.ل','ليرة','ليرة لبنانية'],ILS:['₪','شيكل','شيكل'],EGP:['ج.م','جنيه','جنيه مصري'],LYD:['د.ل','دينار','دينار ليبي'],TND:['د.ت','دينار','دينار تونسي'],DZD:['د.ج','دينار','دينار جزائري'],MAD:['د.م','درهم','درهم مغربي'],YER:['ر.ي','ريال','ريال يمني'],TRY:['₺','ليرة','ليرة تركية'],IRR:['ر.إ','ريال','ريال إيراني']};
const CC_CUR={'964':'IQD','249':'SDG','966':'SAR','965':'KWD','971':'AED','974':'QAR','973':'BHD','968':'OMR','962':'JOD','963':'SYP','961':'LBP','970':'ILS','20':'EGP','218':'LYD','216':'TND','213':'DZD','212':'MAD','967':'YER','90':'TRY','98':'IRR'};
function curAuto(){let cc='964';try{const p=String((S&&S.co&&S.co.phone)||'').trim();if(/^(\+|00)/.test(p))cc=ccOfKey(normPhone(p))||'';else if(typeof ME==='undefined'||!ME||ME.role==='owner')cc=officeCC()}catch(e){}return CC_CUR[cc]||(cc==='964'?'IQD':'USD')}
function OCc(){const c=S&&S.co&&S.co.cur;return CURS[c]?c:curAuto()}
const OS=()=>CURS[OCc()][0],OW=()=>CURS[OCc()][1],OF=()=>CURS[OCc()][2];
const CCSEL={};
const ccLbl=c=>{const x=CCS.find(y=>y[0]===c)||CCS[0];return x[2]+' <span class="num" dir="ltr">+'+x[0]+'</span>'};
const ccPh=c=>c==='964'?'07xx xxx xxxx':'الرقم دون رمز الدولة';
const ccMem=()=>{try{return localStorage.getItem('asas_cc')||''}catch(e){return ''}};
function ccPick(id,def){const c=CCSEL[id]||def||(id==='a-ph'&&ccMem())||'964';CCSEL[id]=c;return `<label class="ccp" title="رمز الدولة"><span id="${id}-ccl">${ccLbl(c)}</span><select id="${id}-cc" aria-label="الدولة" onchange="ccSet('${id}',this.value)">${CCS.map(x=>`<option value="${x[0]}" ${x[0]===c?'selected':''}>${x[2]} ${x[1]} (+${x[0]})</option>`).join('')}</select></label>`}
function ccSet(id,c){CCSEL[id]=c;if(id==='a-ph')try{localStorage.setItem('asas_cc',c)}catch(e){}const l=$('#'+id+'-ccl');if(l)l.innerHTML=ccLbl(c);const i=$('#'+id);if(i){i.placeholder=ccPh(c);i.focus()}}
const ccOf=id=>{const e=$('#'+id+'-cc');return (e&&e.value)||CCSEL[id]||'964'};
const phErr=id=>ccOf(id)==='964'?'رقم الموبايل غير صحيح، اكتبه مثل 07701234567':'رقم الموبايل غير صحيح، اكتبه دون رمز الدولة';
const cacheKey=()=>'asas_c_'+(ME&&ME.uid);
const J=x=>JSON.stringify(x);
/* --- الحفظ المضمون على الجهاز (بدون إنترنت): نسختان، localStorage + IndexedDB --- */
let IDB_C=null,PERSIST_WARN=0;const IDB={db:null};
function idbOpen(){return new Promise(res=>{if(IDB.db)return res(IDB.db);try{const r=indexedDB.open('asas',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{IDB.db=r.result;res(IDB.db)};r.onerror=()=>res(null)}catch(e){res(null)}})}
async function idbPut(k,v){const db=await idbOpen();if(!db)return false;return new Promise(res=>{try{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>res(true);tx.onerror=tx.onabort=()=>res(false)}catch(e){res(false)}})}
async function idbGet(k){const db=await idbOpen();if(!db)return null;return new Promise(res=>{try{const r=db.transaction('kv').objectStore('kv').get(k);r.onsuccess=()=>{try{res(r.result?JSON.parse(r.result):null)}catch(e){res(null)}};r.onerror=()=>res(null)}catch(e){res(null)}})}
async function idbDel(k){const db=await idbOpen();if(!db)return;try{db.transaction('kv','readwrite').objectStore('kv').delete(k)}catch(e){}}
function persist(){if(MODE!=='cloud'||!ME||!S)return;const s=J({org:ME.org,ME,S,BASE,SINCE,ts:Date.now()});let ok=true;
  try{localStorage.setItem(cacheKey(),s)}catch(e){ok=false}
  idbPut(cacheKey(),s).then(ok2=>{if(!ok&&!ok2&&Date.now()-PERSIST_WARN>60000){PERSIST_WARN=Date.now();toast('⚠️ ذاكرة الجهاز ممتلئة — لا تغلق التطبيق حتى يعود الإنترنت')}})}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const isNetErr=e=>!!e&&/fetch|network|load failed|timeout|abort/i.test(String(e.message||e));
const withTO=(pr,ms)=>Promise.race([pr,new Promise(r=>setTimeout(()=>r({data:null,error:{message:'timeout'}}),ms))]);
const isOff=()=>MODE==='cloud'&&(navigator.onLine===false||SYNC.st==='off');
const pendE=e=>MODE==='cloud'&&BASE.entries&&BASE.entries[e.id]!==J(e);

/* --- التخزين المحلي --- */
load=function(){if(MODE==='cloud'){let c=null;try{c=JSON.parse(localStorage.getItem(cacheKey())||'null')}catch(e){}
    if(IDB_C&&IDB_C.org===ME.org&&(!c||(IDB_C.ts||0)>(c.ts||0)))c=IDB_C;
    if(c&&c.S&&c.S.v===1&&c.org===ME.org){S=c.S;BASE=c.BASE||BASE;SINCE=c.SINCE||{}}else{S=emptyS();BASE={clients:{},projects:{},entries:{},co:''};SINCE={}}
    S.me=ME.name;S.demo=false;return}
  try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){S=null}if(!S||S.v!==1)S=demo()};
save=function(){if(MODE==='cloud'){persist();schedPush();return}
  try{localStorage.setItem(KEY,J(S))}catch(e){toast('تعذّر الحفظ في هذا المتصفح')}};
/* --- أرقام ثابتة بدون إنترنت: كل جهاز يحجز أرقاماً مسبقاً من السيرفر وهو متصل --- */
let NOFIX=false;const POOL_N={in:5,out:10};
async function poolFill(){if(MODE!=='cloud'||!ME||!S||!CAN.edit||navigator.onLine===false||POOL_BUSY)return;POOL_BUSY=true;
  try{S.pool=S.pool||{in:[],out:[]};for(const k of ['in','out']){const have=S.pool[k]||(S.pool[k]=[]);if(have.length>=Math.ceil(POOL_N[k]/2))continue;
      const{data,error}=await withTO(SB.rpc('asas_reserve_nos',{p_org:ME.org,p_kind:k,p_count:POOL_N[k]-have.length}),10000);
      if(!error&&Array.isArray(data)){for(const n of data)if(!have.includes(n))have.push(n);have.sort((a,b)=>a-b)}}
    persist()}catch(e){}POOL_BUSY=false}
let POOL_BUSY=false;
async function poolRelease(){if(MODE!=='cloud'||!S||!S.pool)return;for(const k of ['in','out']){const a=S.pool[k]||[];if(!a.length)continue;
  try{await withTO(SB.rpc('asas_release_nos',{p_org:ME.org,p_kind:k,p_nos:a}),6000)}catch(e){}}}
const noFixed=e=>MODE!=='cloud'||BASE.entries[e.id]!==undefined||!!e.nf;
function emptyS(){return{v:1,created:today(),me:ME?ME.name:'',co:{},clients:[],projects:[],entries:[],trash:[],seq:{in:0,out:0,st:0},demo:false}}
nextNo=function(kind){const k=kind==='in'?'in':'out',pre=k==='in'?'ق-':'ص-';
  if(MODE==='cloud'){NOFIX=false;const pl=S.pool&&S.pool[k];if(pl&&pl.length){NOFIX=true;const n=pl.shift();persist();setTimeout(poolFill,500);return pre+String(n).padStart(4,'0')}
    const mx=S.entries.filter(e=>e.kind===k).reduce((m,e)=>Math.max(m,+String(e.no||'').replace(/\D/g,'')||0),0);return pre+String(mx+1).padStart(4,'0')}
  S.seq[k]=(S.seq[k]||0)+1;return pre+String(S.seq[k]).padStart(4,'0')};

/* --- المزامنة مع السيرفر --- */
function schedPush(){clearTimeout(SYNC.t);SYNC.t=setTimeout(push,350)}
function dirty(){const out={};for(const t in TBL){out[t]=S[t].filter(r=>J(r)!==BASE[t][r.id])}
  out.co=CAN.admin&&J(S.co)!==BASE.co;return out}
function pendingCount(){const d=dirty();return d.clients.length+d.projects.length+d.entries.length+(d.co?1:0)}
/* 1.9.55: ما يرفضه السيرفر لا يُحذف من الجهاز أبداً ولا يوقف حفظ غيره؛ يبقى ظاهراً «لم يُحفظ» حتى يُحفظ أو يحذفه المستخدم بنفسه */
const isReject=e=>!!e&&!isNetErr(e)&&(/^(22|23)|^42501$|^P0001$/.test(String(e.code||''))||/project limit|not allowed|only the owner|row-level|check constraint/i.test(e.message||''));
function rejWhy(e,r){const m=String(e.message||'');if(/project limit/i.test(m))return 'وصلتَ إلى حد المشاريع في باقتك';if(r&&typeof attPendAny==='function'&&attPendAny(r))return 'صورة الوصل لم تُرفع بعد، وسنعيد المحاولة';
  if(e.code==='42501'||/not allowed|only the owner|row-level/i.test(m))return 'ليست لديك صلاحية لهذا التعديل';return 'السيرفر لم يقبل هذه البيانات'}
function rejCount(){if(!SYNC.rej||!S)return 0;const d=dirty();let n=0;for(const t in TBL)n+=d[t].filter(r=>SYNC.rej[t+':'+r.id]).length;return n}
async function push(){if(MODE!=='cloud')return;if(SYNC.busy){SYNC.again=true;return}SYNC.busy=true;let bad=false,denied=false,net=false,lim=false,fresh=0;const old=SYNC.rej||{},rej=Object.assign({},old);
  try{const d=dirty();if(d.clients.length+d.projects.length+d.entries.length||d.co){const{data:ss}=await withTO(SB.auth.getSession(),10000);if(!ss||!ss.session)throw new Error('network: no session')}
    await attUpload();
    for(const t in TBL){if(!d[t].length)continue;const sent={};
      const rows=d[t].map(r=>{const s=J(r);sent[r.id]=s;return{org_id:ME.org,id:r.id,data:r}});
      const up=async part=>{const{data,error}=await SB.from(TBL[t]).upsert(part,{onConflict:'org_id,id'}).select('id,data,updated_at');
        if(error){if(isReject(error)&&part.length>1){for(const one of part)await up([one]);return}
          bad=true;if(isNetErr(error))net=true;
          if(isReject(error)){const k=t+':'+part[0].id;rej[k]=rejWhy(error,part[0].data);if(!old[k]){fresh++;if(/project limit/i.test(error.message))lim=true;else if(error.code==='42501'||/not allowed|only the owner|row-level/i.test(error.message))denied=true}}
          return}
        for(const row of data){delete rej[t+':'+row.id];const loc=S[t].find(r=>r.id===row.id);
          if(!loc){BASE[t][row.id]=J(row.data);continue}
          const same=J(loc)===sent[row.id];
          if(t==='entries'&&row.data.no&&loc.no!==row.data.no)loc.no=row.data.no; // رقم السند يحدده السيرفر
          BASE[t][row.id]=same?J(loc):sent[row.id]}};
      for(let i=0;i<rows.length;i+=200)await up(rows.slice(i,i+200))}
    if(d.co){const s=J(S.co);const{error}=await SB.from('asas_orgs').update({co:S.co,name:S.co.short||S.co.name||'مكتب'}).eq('id',ME.org);if(error){bad=true;if(isNetErr(error))net=true}else BASE.co=s}
  }catch(e){bad=true;net=true}
  SYNC.rej=rej;SYNC.busy=false;SYNC.st=bad?(net||navigator.onLine===false?'off':'err'):'ok';
  persist();
  syncBadge();
  if(fresh){if(lim)limitSheet();else toast(denied?'⚠️ لم يُحفظ على السيرفر: ليست لديك صلاحية. ما سجّلته باقٍ على جهازك':'⚠️ لم يُحفظ على السيرفر. ما سجّلته باقٍ على جهازك');await pull();if(idle())render()}
  if(!bad)poolFill();
  if(SYNC.again){SYNC.again=false;schedPush()}else if(bad)setTimeout(schedPush,net?10000:15000)}
function rejSheet(){const d=dirty();const L=[];for(const t in TBL)for(const r of d[t])if(SYNC.rej&&SYNC.rej[t+':'+r.id])L.push([t,r,SYNC.rej[t+':'+r.id]]);
  if(!L.length){closeSheet();return}
  const nm=(t,r)=>t==='entries'?(r.kind==='in'?'استلام ':'صرف ')+fmt(r.amt)+' '+OS():t==='projects'?'مشروع: '+esc(r.name||''):'زبون: '+esc(r.name||'');
  const sub=(t,r)=>t==='entries'?String(r.date||'').split('-').reverse().join('/')+((P(r.pid)||{}).name?' · '+esc(P(r.pid).name):'')+(r.det?' · '+esc(r.det):''):'';
  sheet(`<h3>⚠️ لم يُحفظ على السيرفر</h3><p class="note">هذه العمليات باقية على هذا الجهاز فقط. لا تخرج من الحساب ولا تحذف التطبيق قبل حفظها.</p>
   <div class="list">${L.map(([t,r,why])=>`<div class="li"><div class="mid"><div class="t" style="white-space:normal">${nm(t,r)}</div><div class="s" style="white-space:normal">${sub(t,r)}<br><span style="color:var(--red)">${why}</span></div></div><button class="btn sm ghost" style="width:auto;flex:none" onclick="rejDrop('${t}','${r.id}')">حذف</button></div>`).join('')}</div>
   <button class="btn y" onclick="closeSheet();push().then(()=>{if(!rejCount())toast('تم الحفظ على السيرفر ✓');render()})">🔄 أعد المحاولة</button><button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
function rejDrop(t,id){const had=BASE[t][id]!==undefined;
  ask(had?'التراجع عن هذا التعديل والعودة إلى النسخة المحفوظة على السيرفر؟':'حذف هذه العملية من الجهاز نهائياً؟ لم تُحفظ على السيرفر ولا يمكن استرجاعها.','نعم، احذف',()=>{
    const i=S[t].findIndex(r=>r.id===id);if(i>=0){if(had)S[t][i]=JSON.parse(BASE[t][id]);else S[t].splice(i,1)}delete SYNC.rej[t+':'+id];if(!pendingCount()){SYNC.st='ok';NET.off=false;NET.n=0}persist();syncBadge();render()})}
async function pageAll(q){const out=[];for(let from=0;;from+=1000){const{data,error}=await q().range(from,from+999);if(error)throw error;out.push(...data);if(data.length<1000)break}return out}
async function pull(force){if(MODE!=='cloud')return false;
  try{const{data:org,error:oe}=await SB.from('asas_orgs').select('co,created_at,trial_until,paid_until,plan,extra_eng,extra_asst,suspended_at').eq('id',ME.org).single();if(oe)throw oe;
    if(force||BASE.co===''||J(S.co)===BASE.co){S.co=Object.assign({eng:'',name:'',short:'',city:'',phone:'',logo:'',stamp:'',stampText:''},org.co||{});BASE.co=J(S.co)}
    S.created=(org.created_at||'').slice(0,10)||S.created;
    const until=[org.trial_until,org.paid_until].filter(Boolean).sort().pop();const was=subEnded();S.sub={until,paid:!!org.paid_until&&org.paid_until>=org.trial_until,plan:org.plan||'',xe:org.extra_eng||0,xa:org.extra_asst||0,susp:!!org.suspended_at};setCan();if(was!==subEnded())render();
    let changed=false;
    for(const t in TBL){const since=force?null:SINCE[t];
      const rows=await pageAll(()=>{let q=SB.from(TBL[t]).select('id,data,updated_at').eq('org_id',ME.org).order('updated_at').order('id');return since?q.gte('updated_at',since):q});
      for(const row of rows){const i=S[t].findIndex(r=>r.id===row.id);const loc=i>=0?S[t][i]:null;
        const localDirty=loc&&J(loc)!==BASE[t][row.id];
        if(!force&&localDirty)continue;
        if(!loc)S[t].push(row.data);else if(J(loc)!==J(row.data))S[t][i]=row.data;else continue;
        BASE[t][row.id]=J(row.data);changed=true}
      if(rows.length)SINCE[t]=rows[rows.length-1].updated_at}
    if(force){for(const t in TBL)S[t]=S[t].filter(r=>BASE[t][r.id]!==undefined)}
    SYNC.st=pendingCount()?SYNC.st:'ok';
    persist();
    syncBadge();return changed}
  catch(e){SYNC.st=(navigator.onLine===false||isNetErr(e))?'off':'err';syncBadge();return false}}
function idle(){return !$('#layer').innerHTML&&V.v!=='entry'&&!document.body.classList.contains('docopen')}
async function refresh(){if(MODE!=='cloud')return;if(pendingCount())await push();const ch=await pull();if(ch&&idle())render()}
function netWatch(){if(MODE!=='cloud')return;const off=isOff(),n=pendingCount();
  if(off&&!NET.off){NET.off=true;NET.n=n;toast('📴 انقطع الإنترنت — تابع عملك كالمعتاد، كل شيء يُحفظ على جهازك')}
  if(off)NET.n=Math.max(NET.n||0,n);
  if(!off&&NET.off&&!n){NET.off=false;toast(NET.n?'✓ عاد الإنترنت وتم الحفظ '+(NET.n===1?'مبلغ واحد':NET.n+' عمليات')+' على السيرفر':'✓ عاد الإنترنت');NET.n=0;if(idle())render()}
  else if(!off&&!n&&NET.had){NET.had=false;if(idle())render()}
  if(n)NET.had=true;netBar()}
const NET={off:false,n:0,had:false};
function netBar(){const w=$('#app .wrap');let d=$('#netbar');const off=isOff(),r=MODE==='cloud'?rejCount():0;const show=MODE==='cloud'&&['home','project','quick'].includes(V.v)&&(off||r);
  if(!show){if(d)d.remove();return}if(!w)return;const n=pendingCount();
  if(!d){d=document.createElement('div');d.id='netbar';w.prepend(d)}d.className='netbar'+(r&&!off?' rej':'');
  if(r&&!off){d.innerHTML=`<b>⚠️ لم يُحفظ على السيرفر: <span class="num">${r}</span></b><span>ما سجّلته باقٍ على جهازك ولم يصل إلى السيرفر بعد.</span><button type="button" onclick="rejSheet()">عرض التفاصيل</button>`;return}
  d.innerHTML=`<b>📴 أنت الآن غير متصل بالإنترنت</b><span>سجّل مبالغك كالمعتاد — تُحفظ على جهازك وتُرفع إلى السيرفر تلقائياً فور عودة الاتصال.</span>${n?`<span class="nb-n">⏳ بانتظار الحفظ على السيرفر: <b class="num">${n}</b></span>`:''}`}
function syncBadge(){netWatch();const b=$('#sync');if(!b)return;const n=MODE==='cloud'?pendingCount():0;
  const rj=MODE==='cloud'?rejCount():0;const st=MODE!=='cloud'?'demo':isOff()?'off':rj?'rej':n?'wait':'ok';b.className='sync '+st+(b.classList.contains('inhdr')?' inhdr':'');
  b.innerHTML='<i></i>'+(st==='demo'?'تجريبي':st==='ok'?'متزامن':st==='off'?'دون إنترنت'+(n?' ('+n+')':''):st==='rej'?'لم يُحفظ ('+rj+')':SYNC.st==='err'?'لم يُحفظ بعد ('+n+')':'يحفظ…');
  b.onclick=st==='rej'?rejSheet:null;
  b.title=st==='demo'?'تجربة · البيانات على هذا الجهاز فقط':st==='ok'?'كل شيء محفوظ على السيرفر':st==='off'?'دون إنترنت · ستُحفظ عند الاتصال':st==='rej'?'لم يُحفظ على السيرفر · اضغط للتفاصيل':'جارٍ الحفظ على السيرفر…'}
window.addEventListener('online',()=>{if(MODE==='cloud'){SYNC.st=pendingCount()?'wait':'ok';syncBadge();refresh()}});
window.addEventListener('offline',()=>{if(MODE==='cloud'){SYNC.st='off';syncBadge()}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh()});
setInterval(()=>{if(document.visibilityState==='visible')refresh()},45000);

/* --- تسجيل الدخول وإنشاء الحساب --- */
function authTab(){try{if(localStorage.getItem('asas_known'))return 'in';for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i)||'';if(k==='asas-auth'||k.startsWith('asas_c_'))return 'in'}}catch(e){}return 'up'}
let AUTH={tab:authTab(),busy:false,err:''};
VIEWS.login=()=>{const up=AUTH.tab==='up';return `<div class="auth">
  <div class="auth-top"><div class="auth-logo">${helmet(64)}</div><h1>أسس</h1><p class="tag">حسابات مشاريعك وزبائنك بمكان واحد</p><div class="hook">${isPlay()?'':'مبلغٌ واحد تنسى تسجيله قد يكلّفك اشتراك سنة كاملة.<br>'}<b>أسس هو الأساس المتين لحساباتك.</b></div></div>
  <div class="wrap auth-card">
   <div class="seg"><button class="${up?'':'on'}" onclick="AUTH.tab='in';AUTH.err='';render()">تسجيل دخول</button><button class="${up?'on':''}" onclick="AUTH.tab='up';AUTH.err='';render()">حساب جديد</button></div>
   ${up?`<div class="fld"><div class="bx"><label for="a-name">اسمك</label><input id="a-name" autocomplete="name" placeholder="م. علي الطامي"></div></div>
   <div class="fld"><div class="bx"><label for="a-co">اسم شركتك أو مكتبك (اختياري)</label><input id="a-co" placeholder="شركة الطامي للبناء"></div></div>`:''}
   <div class="fld"><div class="bx"><label for="a-ph">رقم الموبايل</label><input id="a-ph" class="num" inputmode="tel" autocomplete="username" placeholder="${ccPh(CCSEL['a-ph']||ccMem()||'964')}" style="text-align:right"></div>${ccPick('a-ph')}</div>
   <div class="fld"><div class="bx"><label for="a-pw">كلمة السر</label><input id="a-pw" type="password" autocomplete="${up?'new-password':'current-password'}" placeholder="${up?'6 أحرف أو أرقام على الأقل':''}" onkeydown="if(event.key==='Enter')authGo()"></div></div>
   ${AUTH.err?`<div class="auth-err">${esc(AUTH.err)}</div>`:''}
   <button class="btn y" ${AUTH.busy?'disabled':''} onclick="authGo()">${AUTH.busy?'لحظة…':up?'إنشاء الحساب':'دخول'}</button>
   ${up?`<p class="note">${isPlay()?'':'تبدأ بفترة تجريبية مجانية '+PLATFORM.trialDays+' يوماً. '}بياناتك محفوظة على السيرفر ولا يطّلع عليها أحد غيرك وغير فريق عملك.</p>`:`<button class="btn ghost" onclick="forgotPw()">🔑 نسيت كلمة السر؟</button><p class="note">اضغط الزر لمراسلة إدارة أسس على واتساب، وسنرسل لك كلمة سر مؤقتة على الرقم المسجّل في الحساب. ويطلبها المساعد من صاحب الحساب.</p>`}
   <button class="btn ghost" onclick="startDemo()">جرّب دون حساب (بيانات تجريبية)</button>
  </div>
  ${isPlay()?'':`<p class="note" style="text-align:center;font-size:14px">للمساعدة: <b class="num">${PLATFORM.contact}</b></p>`}${verLine()}</div>`};
function helmet(sz){return `<svg width="${sz}" height="${sz}" viewBox="0 0 64 64"><path d="M10 42a22 22 0 0 1 44 0z" fill="#F5B800"/><path d="M27 20h10v22H27z" fill="#E0A200"/><rect x="6" y="41" width="52" height="7" rx="3.5" fill="#F5B800"/></svg>`}
function forgotPw(){const e=document.getElementById('a-ph'),p=e?String(e.value||'').trim():'';
  const m='السلام عليكم، نسيت كلمة السر في نظام أسس.\nاسمي: \nرقم حسابي: '+p;
  window.open('https://wa.me/964'+PLATFORM.contact.replace(/^0/,'')+'?text='+encodeURIComponent(m),'_blank')}
async function authGo(){if(AUTH.busy)return;const up=AUTH.tab==='up';const ph=normPhone($('#a-ph').value,ccOf('a-ph')),pw=$('#a-pw').value;
  const name=up?$('#a-name').value.trim():'',co=up?$('#a-co').value.trim():'';
  const keep={ph:$('#a-ph').value,name,co};
  if(up&&!name)return authErr('اكتب اسمك',keep);if(!ph)return authErr(phErr('a-ph'),keep);if(!pw)return authErr('اكتب كلمة السر',keep);if(up&&pwWeak(pw))return authErr(PW_MSG,keep);
  AUTH.busy=true;AUTH.err='';render();refill(keep);let taken=false;
  try{if(up){const r=await fetch(CLOUD.url+'/functions/v1/asas-signup',{method:'POST',headers:{'Content-Type':'application/json',apikey:CLOUD.key,Authorization:'Bearer '+CLOUD.key},body:J({phone:phoneDisp(ph),password:pw,name,company:co})});
      const j=await r.json().catch(()=>({}));if(!r.ok&&j.error!=='taken')throw new Error(j.msg||'تعذّر إنشاء الحساب');if(j.error==='taken')taken=true}
    const{error}=await SB.auth.signInWithPassword({email:ph+'@asas.app',password:pw});
    if(error){if(taken&&/invalid/i.test(error.message)){AUTH.tab='in';throw new Error('هذا الرقم مسجّل مسبقاً، وكلمة السر غير صحيحة. إذا نسيتها اضغط «نسيت كلمة السر؟»')}throw new Error(/invalid/i.test(error.message)?'الرقم أو كلمة السر غير صحيحة':'تعذّر الدخول، تأكد من الإنترنت')}
    await pwaKeyMake(ph+'@asas.app',pw);
    AUTH.busy=false;if(up&&!taken)try{localStorage.setItem('asas_inst_due','1')}catch(e){}await enterCloud();pwaKeyShow();toast(up&&!taken?'أهلاً بك في أسس ✓':'تم الدخول ✓')}
  catch(e){AUTH.busy=false;authErr(e.message==='Failed to fetch'?'تعذّر الاتصال، تأكد من الإنترنت':e.message,keep)}}
/* 1.9.29: آيفون — المتصفح والتطبيق المثبّت على الشاشة الرئيسية لكلٍّ منهما ذاكرة منفصلة.
   عند الدخول من Safari نفتح جلسة ثانية مستقلة ونضع مفتاحها في رابط الصفحة، فيحفظه الآيفون عند «إضافة إلى الشاشة الرئيسية»،
   وأول فتح من الأيقونة يدخل به مباشرة ثم يمسحه من الرابط. المفتاح يُستعمل مرة واحدة، ولا يُقبل إلا في التطبيق المثبّت وعلى نفس الجهاز. */
function pwaIosBrowser(){try{return devKind()==='ios'&&!isInstalled()}catch(e){return false}}
function pwaLs(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null}
async function pwaKeyMake(email,pw){if(!HAS_CLOUD||!pwaIosBrowser())return;
  try{const c=window.supabase.createClient(CLOUD.url,CLOUD.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'asas-pwa-tmp'}});
    const{data,error}=await withTO(c.auth.signInWithPassword({email,password:pw}),8000);
    if(!error&&data&&data.session&&data.session.refresh_token){pwaLs('asas_pwa_k',data.session.refresh_token);pwaKeyShow()}}catch(e){}}
function pwaUrl(k){const u=new URL(location.href);if(k)u.searchParams.set('k',k);else u.searchParams.delete('k');return u}
function pwaKeyShow(){const k=pwaLs('asas_pwa_k');if(!k||!pwaIosBrowser()||MODE!=='cloud')return;
  const u=pwaUrl(k);try{history.replaceState(history.state,'',u.href)}catch(e){}
  try{const base=new URL('./',location.href).href,su=new URL(u.href);su.hash='';
    const m={name:'أسس — حسابات المهندسين',short_name:'أسس',lang:'ar',dir:'rtl',start_url:su.href,scope:base,id:base,display:'standalone',orientation:'portrait',background_color:'#14294A',theme_color:'#14294A',
      icons:[{src:base+'icons/icon-192.png?v=3',sizes:'192x192',type:'image/png'},{src:base+'icons/icon-512.png?v=3',sizes:'512x512',type:'image/png'}]};
    const l=document.querySelector('link[rel=manifest]');if(l)l.href='data:application/manifest+json,'+encodeURIComponent(JSON.stringify(m))}catch(e){}}
function pwaKeyClear(){pwaLs('asas_pwa_k',null);if(new URLSearchParams(location.search).get('k'))try{history.replaceState(history.state,'',pwaUrl('').href)}catch(e){}}
/* عند الإقلاع: يُمسح المفتاح من الرابط دائماً. في التطبيق المثبّت وبدون جلسة: يُستعمل للدخول. */
async function pwaKeyUse(){const k=new URLSearchParams(location.search).get('k');if(!k)return;
  try{history.replaceState(history.state,'',pwaUrl('').href)}catch(e){}
  if(!isInstalled())return;
  try{const g=await withTO(SB.auth.getSession(),8000);if(g.data&&g.data.session)return;
    await withTO(SB.auth.refreshSession({refresh_token:k}),8000)}catch(e){}}
function authErr(m,keep){AUTH.err=m;render();refill(keep)}
function refill(k){if(!k)return;const s=(id,v)=>{const el=$('#'+id);if(el&&v)el.value=v};s('a-ph',k.ph);s('a-name',k.name);s('a-co',k.co)}
function startDemo(){try{localStorage.setItem('asas_mode','demo')}catch(e){}MODE='demo';ME=null;load();setCan();go('home')}
function toLogin(){try{localStorage.removeItem('asas_mode')}catch(e){}MODE='demo';AUTH={tab:authTab(),busy:false,err:''};go('login')}
async function enterCloud(offUid){try{localStorage.setItem('asas_known','1')}catch(e){}let user=null;if(offUid)user={id:offUid};else{const{data:{session}}=await SB.auth.getSession();user=session&&session.user}if(!user)return go('login');
  IDB_C=await idbGet('asas_c_'+user.id);
  const{data:m,error}=offUid?{data:null,error:{message:'offline'}}:await withTO(SB.from('asas_members').select('org_id,role,name,phone,active,is_engineer,projects,title,perms').eq('user_id',user.id).eq('active',true).limit(1).maybeSingle(),8000);
  let me=null;
  if(m)me={uid:user.id,org:m.org_id,role:m.role,eng:!!m.is_engineer,name:m.name,phone:m.phone,projects:Array.isArray(m.projects)?m.projects:null,perms:m.perms||{},title:m.title||''};
  else if(error){let c=null;try{c=JSON.parse(localStorage.getItem('asas_c_'+user.id)||'null')}catch(e){}if(!(c&&c.ME))c=IDB_C;if(c&&c.ME){me=c.ME;SYNC.st='off'}} // بدون إنترنت: نشتغل من النسخة المحفوظة
  if(!me){if(!error)await SB.auth.signOut().catch(()=>{});AUTH.err=error?'تعذّر الاتصال، حاول مرة أخرى':'هذا الحساب موقوف أو غير مرتبط بمكتب';return go('login')}
  ME=me;MODE='cloud';try{localStorage.removeItem('asas_mode')}catch(e){}
  load();setCan();go('home');if(bioKey())bioShow();await pull();purgeOld();if(idle())render();push();poolFill();checkAdmin().then(remind)}
async function logout(){if(pendingCount()){await push();if(pendingCount())return ask('توجد تعديلات لم تُحفظ على السيرفر بسبب انقطاع الإنترنت، وستضيع عند الخروج. هل تريد الخروج؟','الخروج على أي حال',doLogout)}
  ask('تسجيل خروج من هذا الجهاز؟','تسجيل خروج',doLogout)}
async function doLogout(){pwaKeyClear();await poolRelease();try{localStorage.removeItem(cacheKey())}catch(e){}idbDel(cacheKey());await SB.auth.signOut().catch(()=>{});MODE='demo';ME=null;S=null;IS_ADMIN=false;ADM.orgs=null;BK.list=null;setCan();AUTH={tab:'in',busy:false,err:''};go('login')}

/* --- الصلاحيات في الواجهة --- */
const ENDMSG=(isPlay()?'انتهت مدة الاستخدام.':'انتهت الفترة التجريبية.')+' بياناتك محفوظة ويمكنك عرضها وطباعة الكشوف.'+(isPlay()?'':' للاشتراك: '+PLATFORM.contact);
const guard=(fn,need,msg)=>function(){if(!CAN[need])return toast(subEnded()?ENDMSG:msg);return fn.apply(this,arguments)};
const _trialLeft=trialLeft;trialLeft=function(){const n=subLeft();return n===null?_trialLeft():Math.max(0,n)};
const SUPPORT_NOTE='بياناتك محفوظة على السيرفر ولا يطّلع عليها أحد غيرك وغير فريق عملك.';
const RO='حسابك للمشاهدة فقط',NODEL='الحذف والاسترجاع لصاحب الحساب فقط',NOADM='هذا لصاحب الحساب فقط';
clientSheet=guard(clientSheet,'edit',RO);projectSheet=guard(projectSheet,'edit',RO);entrySave=guard(entrySave,'edit',RO);
clientDel=guard(clientDel,'del',NODEL);projectDel=guard(projectDel,'del',NODEL);entryDel=guard(entryDel,'del',NODEL);restore=guard(restore,'del',NODEL);
setSave=guard(setSave,'admin',NOADM);imgPick=guard(imgPick,'admin',NOADM);
const _go=go;go=function(v,a){if(v==='entry'&&!CAN.edit&&!(a&&a.id))return toast(RO);if((v==='settings'||v==='members')&&!CAN.admin)return toast(NOADM);if(v==='admin'&&!IS_ADMIN)return toast('هذه الصفحة مخصّصة لإدارة أسس فقط');return _go(v,a)};

/* --- شاشة المزيد --- */
const _more=VIEWS.more;
VIEWS.more=()=>{if(MODE!=='cloud')return _more().replace(`onclick="toast('إضافة المهندسين المساعدين تأتي مع ربط السحابة (المرحلة القادمة)')"`,'onclick="toLogin()"').replace('قريباً · مع حساب الفريق','تتطلب حساباً على السيرفر').replace('<div class="list">',`<div class="list"><button class="li hl" onclick="toLogin()"><div class="ic">☁️</div><div class="mid"><div class="t">أنشئ حساباً واحفظ بياناتك على السيرفر</div><div class="s">البيانات الحالية تجريبية ومحفوظة على هذا الجهاز فقط</div></div></button></div><div class="list">`).replace('<p class="note" style="text-align:center">','<button class="btn logout" onclick="toLogin()">🚪 تسجيل الدخول</button>'+verLine()+'<p class="note" style="text-align:center">');
  const n=S.entries.filter(e=>e.del).length+S.projects.filter(p=>p.del).length+S.clients.filter(c=>c.del).length;
  const li=(on,ic,t,s,cls='')=>`<button class="li ${cls}" onclick="${on}"><div class="ic">${ic}</div><div class="mid"><div class="t">${t}</div><div class="s">${s}</div></div></button>`;
  return `<header class="top short"><div class="hdr"><div><h1>المزيد</h1><p>${esc(S.co.name||S.co.short||'')}</p></div></div></header>
  <div class="wrap menu" style="margin-top:14px">
   <div class="list"><div class="li"><div class="ic">👤</div><div class="mid"><div class="t">${esc(ME.name)}</div><div class="s"><span class="num" dir="ltr">${esc(ME.phone||'')}</span> · ${ROLE_N[roleOf(ME)]}</div></div></div></div>
   <div class="list">
    ${CAN.admin?li("go('settings')",'🏢','هوية الشركة','الاسم، الشعار، الختم، العنوان، الهاتف'):''}
    ${CAN.admin?li("go('members')",'👷','فريق العمل','أضف مهندساً أو مساعداً وحدّد صلاحيته'):''}
    ${li("go('trash')",'🗑️','سلة المحذوفات',n+' عنصر'+(CAN.del?' قابل للاسترجاع':''))}
    ${li("go('backups')",'💾','النسخ الاحتياطي',CAN.admin?'كل النسخ في مكان واحد: على هاتفك، والسحابية، والخارجية':'تنزيل نسخة من بياناتك على هاتفك')}
    ${li('bioToggle()','🔐','القفل بالبصمة / Face ID',bioKey()?'مفعّل على هذا الجهاز · اضغط للإلغاء':'غير مفعّل · اضغط للتفعيل')}
    ${li('mfaOpen()','🛡️','التحقق بخطوتين','حماية إضافية برمز من تطبيق المصادقة عند الدخول')}
    ${IS_ADMIN?li("go('admin')",'🛠️','لوحة إدارة أسس','المكاتب المسجّلة وتفعيل الاشتراكات','hl'):''}
    ${CAN.admin?li('subSheet()','⭐','الاشتراك',subLabel()):''}
   </div>
   <button class="btn logout" onclick="logout()">🚪 تسجيل الخروج</button>
   <p class="note" style="text-align:center"><a href="privacy/" target="_blank" rel="noopener" style="color:inherit">🔒 سياسة الخصوصية</a></p>
   ${MODE==='cloud'?`<p class="note privnote">🔒 ${SUPPORT_NOTE}</p>`:''}
   ${verLine()}
   <p class="note" style="text-align:center">${PLATFORM.footer}${subTail()}</p>
  </div>`};
const _settings=VIEWS.settings;
VIEWS.settings=()=>{let h=_settings();if(MODE==='cloud')h=h.replace(/<div class="fld"><div class="bx"><label for="s-me">[\s\S]*?<\/div><\/div>/,'');return h};
const _setSave=setSave;setSave=function(){if(MODE==='cloud'&&!$('#s-me')){const i=document.createElement('input');i.id='s-me';i.type='hidden';i.value=S.me;document.body.appendChild(i);try{_setSave()}finally{i.remove()}}else _setSave()};
const _backup=backupSheet;
backupSheet=function(){if(MODE!=='cloud')return _backup();
  sheet(`<h3>نسخة من بياناتك</h3><p class="note">بياناتك محفوظة على السيرفر تلقائياً. إذا أردت نسخة لديك، نزّل هذا الملف واحفظه.</p>
   <button class="btn" onclick="dlBackup()">⬇️ تنزيل الملف</button><button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)};
function dlBackup(){const b=new Blob([J(S)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='asas-'+today()+'.json';document.body.appendChild(a);a.click();a.remove();dlMark();toast('تم التنزيل ✓');if(V.v==='backups')render()}


