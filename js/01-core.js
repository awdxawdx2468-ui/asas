'use strict';
/* ===== مراقبة فشل الطلبات (1.9.34): تُسجَّل رسالة الفشل ومسار الطلب فقط، بلا أي بيانات ===== */
(function(){const F=window.fetch;if(!F||window.__asasFetchWrap)return;window.__asasFetchWrap=1;
  window.fetch=function(i,o){const u=typeof i==='string'?i:((i&&i.url)||'');const p=F.apply(this,arguments);
    if(u.indexOf('.supabase.co/')<0||u.indexOf('asas_log_error')>=0)return p;
    const path=u.replace(/^https?:\/\/[^\/]+/,'').split('?')[0].replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g,'…');
    return p.then(r=>{if(r&&r.status>=500&&typeof logErr==='function')logErr('فشل طلب ('+r.status+'): '+path,'request');return r},
      e=>{if(navigator.onLine!==false&&!(e&&e.name==='AbortError')&&typeof logErr==='function')logErr('تعذّر الاتصال بالخادم: '+path,'request');throw e})}})();
/* ============ ثوابت المنصة (لا يغيّرها المهندس) ============ */
const PLANS=[['فرد','مهندس واحد بلا مساعدين · 5 مشاريع نشطة',15,75,100],['فريق','مهندس واحد + 3 مساعدين · 15 مشروعاً نشطاً',30,150,250],['مكتب','5 مهندسين + 10 مساعدين · غير محدودة',50,250,450]];
const PROJ_LIM={'فرد':5,'فريق':15,'مكتب':0};
const curPlan=()=>S.sub&&S.sub.paid&&PROJ_LIM[S.sub.plan]!==undefined?S.sub.plan:'فريق';
const activeProjects=()=>live(S.projects).filter(p=>!p.done);
function projFull(){if(MODE!=='cloud'||IS_ADMIN)return false;const l=PROJ_LIM[curPlan()];return !!l&&activeProjects().length>=l}
function limitSheet(){const pl=curPlan(),l=PROJ_LIM[pl],P=isPlay();sheet(`<h3>بلغت الحد الأقصى للمشاريع</h3><p class="note">${P?'الحد الأقصى':'تسمح '+(S.sub&&S.sub.paid?'باقة «'+pl+'»':'الفترة التجريبية')+' بـ'} <b class="num">${l}</b> ${P?'مشروعاً نشطاً. لإضافة مشروع جديد يمكنك إنهاء مشروع مكتمل.':'مشروعاً نشطاً. لإضافة مشروع جديد يمكنك إنهاء مشروع مكتمل، أو الترقية إلى باقة أعلى.'}<br>تبقى المشاريع المنتهية محفوظة ومتاحة للعرض وطباعة الكشوف.</p>${P?'':'<button class="btn y" onclick="closeSheet();subSheet()">عرض الباقات</button>'}<button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
function projectDone(id,on){const p=P(id);if(!on&&projFull())return limitSheet();if(on)p.done={at:today(),by:S.me};else delete p.done;save();closeSheet();render();toast(on?'تم إنهاء المشروع ✓':'أُعيد فتح المشروع ✓')}
/* 1.9.51: نسخة متجر Google Play (تطبيق أندرويد المغلَّف): تخفي الأسعار وطريقة الدفع وأرقام الاشتراك والدعم */
function isPlay(){try{const C=window.Capacitor;return!!(C&&C.isNativePlatform&&C.isNativePlatform())}catch(e){return false}}
function subTail(){return isPlay()?'':' · للاشتراك: <span class="num">'+PLATFORM.contact+'</span>'}
const PLATFORM={name:'أسس',footer:'أُعدّ بنظام أسس لإدارة أعمال المهندسين',phone:'07713275983',contact:'07887878879',trialDays:30};
const KEY='asas_demo_v2';
const CATS=[{k:'mat',n:'مواد',c:'var(--c-mat)',h:'#14294A'},{k:'lab',n:'عمالة',c:'var(--c-lab)',h:'#4F6D99'},{k:'eq',n:'آليات',c:'var(--c-eq)',h:'#E0A200'},{k:'tr',n:'نقل',c:'var(--c-tr)',h:'#C3CCDA'},{k:'oth',n:'أخرى',c:'var(--c-oth)',h:'#9AA5B8'}];
const CATN=Object.fromEntries(CATS.map(c=>[c.k,c.n]));
const DOCTYPES=['فاتورة','وصل','سند','تحويل','دون مستند'];
const AUTOCAT=[['tr',/نقل|لوري|سائق|بيكب|حمل/],['eq',/شفل|قلاب|حفار|رافعة|آلي|حفر|مضخة|كرين/],['mat',/سمنت|اسمنت|حديد|طابوق|رمل|حصى|كونكريت|كاشي|بلوك|جص|مواد|بورك|أنابيب|اصباغ|صبغ|كهربائيات/],['lab',/عمال|خلفة|أجور|اجور|بناء|صب|عامل|لبخ|تأسيس/]];

/* ============ أدوات ============ */
const $=s=>document.querySelector(s);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>(Math.round(+n||0)).toLocaleString('en-US');
const sfmt=n=>(n<0?'−':'')+fmt(Math.abs(n));
const pad=n=>String(n).padStart(2,'0');
const today=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const MONS=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
function dpk(id,v,mode){const m1=mode==='m';if(!v||!(m1?/^\d{4}-\d{2}$/:/^\d{4}-\d{2}-\d{2}$/).test(v))v=m1?today().slice(0,7):today();const [y,m,d]=v.split('-').map(Number);const cy=new Date().getFullYear();const y0=Math.min(y,cy-5);
  const op=(a,b,cur,lab)=>Array.from({length:b-a+1},(_,i)=>a+i).map(n=>`<option value="${n}" ${n===cur?'selected':''}>${lab?lab(n):n}</option>`).join('');
  return `<div class="dpk${m1?' m':''}" data-mode="${m1?'m':'d'}">${m1?'':`<select aria-label="اليوم" class="num" onchange="dpkSet(this)">${op(1,31,d)}</select>`}<select aria-label="الشهر" class="num" onchange="dpkSet(this)">${op(1,12,m,n=>String(n))}</select><select aria-label="السنة" class="num" onchange="dpkSet(this)">${op(y0,cy+1,y)}</select><input type="hidden" id="${id}" value="${v}"></div>`}
function dpkSet(el){const w=el.closest('.dpk'),s=w.querySelectorAll('select'),m1=w.dataset.mode==='m';const y=+s[s.length-1].value,m=+s[s.length-2].value;
  let v=y+'-'+String(m).padStart(2,'0');if(!m1){const dim=new Date(y,m,0).getDate();if(+s[0].value>dim)s[0].value=dim;v+='-'+String(s[0].value).padStart(2,'0')}w.querySelector('input').value=v}
function dpkPut(id,v){const i=$('#'+id);if(!i)return;const w=i.closest('.dpk'),s=w.querySelectorAll('select'),p=v.split('-').map(Number);
  const ys=s[s.length-1];if(![...ys.options].some(o=>+o.value===p[0]))ys.insertAdjacentHTML('afterbegin',`<option value="${p[0]}">${p[0]}</option>`);
  ys.value=p[0];s[s.length-2].value=p[1];if(w.dataset.mode!=='m')s[0].value=p[2];dpkSet(ys)}
const okDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'');
const AR2EN=s=>String(s==null?'':s).replace(/[٠-٩۰-۹٬٫]/g,c=>{const i='٠١٢٣٤٥٦٧٨٩'.indexOf(c);if(i>-1)return i;const j='۰۱۲۳۴۵۶۷۸۹'.indexOf(c);if(j>-1)return j;return c==='٬'?',':'.'});
const parseAmt=s=>+AR2EN(s).replace(/[^\d.]/g,'')||0;
/* حقل المبلغ: 12 رقماً كحد أقصى (نفس حد لوحة الأرقام في التسجيل السريع) */
const amtIn=s=>parseAmt(AR2EN(s).replace(/[^\d.]/g,'').replace(/^0+/,'').slice(0,12));

/* تفقيط المبالغ بالعربية */
const ONES=['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة'];
const TENS=['','عشرة','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'];
const HUN=['','مائة','مائتان','ثلاثمائة','أربعمائة','خمسمائة','ستمائة','سبعمائة','ثمانمائة','تسعمائة'];
const SCALE=[null,['ألف','ألفان','آلاف'],['مليون','مليونان','ملايين'],['مليار','ملياران','مليارات'],['ترليون','ترليونان','ترليونات']];
function w999(n){const h=Math.floor(n/100),r=n%100,p=[];if(h)p.push(HUN[h]);
  if(r){if(r<10)p.push(ONES[r]);else if(r===10)p.push('عشرة');else if(r===11)p.push('أحد عشر');else if(r===12)p.push('اثنا عشر');
    else if(r<20)p.push(ONES[r-10]+' عشر');else{const u=r%10,t=Math.floor(r/10);p.push(u?ONES[u]+' و'+TENS[t]:TENS[t])}}
  return p.join(' و')}
function words(n){n=Math.round(Math.abs(n));if(!n)return 'صفر';if(!(n<1e15))return 'مبلغ كبير جداً';const parts=[];let i=0;
  while(n>0){const g=n%1000;if(g){let s;if(i===0)s=w999(g);else{const[one,two,few]=SCALE[i];
    s=g===1?one:g===2?two:(g<=10?w999(g)+' '+few:w999(g)+' '+one)}parts.unshift(s)}n=Math.floor(n/1000);i++}
  return parts.join(' و')}

/* ============ البيانات ============ */
let S;
function load(){try{S=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){S=null}if(!S||S.v!==1)S=demo()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('تعذّر الحفظ في هذا المتصفح')}}
const P=id=>S.projects.find(p=>p.id===id);
const C=id=>S.clients.find(c=>c.id===id);
const live=a=>a.filter(x=>!x.del);
const entriesOf=pid=>live(S.entries).filter(e=>e.pid===pid).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:(b.pre?1:0)-(a.pre?1:0)||a.ts-b.ts);

/* دالة واحدة لكل أرقام المشروع (تُستعمل في كل الشاشات والكشف) */
/* الرصيد السابق: مبلغ استُلم قبل استعمال النظام (pre). إن كانت الأتعاب قد أُخذت منه (ft) فلا تُحسب عليه أتعاب */
const noFee=e=>!!(e&&e.pre&&e.ft);
const feePct=(p,e)=>p&&p.feeType==='pct'&&!noFee(e)?Math.round(e.amt*(+p.feeVal||0)/100):0;
function calc(p){const es=entriesOf(p.id);let inn=0,out=0,pre=0;const byCat={},mats={};
  for(const e of es){if(e.kind==='in'){inn+=e.amt;if(e.pre)pre+=e.amt}else{out+=e.amt;byCat[e.cat]=(byCat[e.cat]||0)+e.amt;
    if(e.cat==='mat'&&e.mat&&e.qty){const k=e.mat.trim();const m=mats[k]||(mats[k]={name:k,unit:e.unit||'',qty:0,amt:0});m.qty+=+e.qty;m.amt+=e.amt}}}
  const fee=p.feeType==='pct'?es.reduce((a,e)=>a+(e.kind==='in'?feePct(p,e):0),0):(+p.feeVal||0);
  return{es,inn,out,pre,fee,bal:inn-out-fee,byCat,mats:Object.values(mats)}}
function feeLabel(p){return p.feeType==='pct'?`${+p.feeVal||0}% من المقبوض`:`مقطوعة ${fmt(p.feeVal)} ${OS()}`}
function cashTotals(){let inn=0,out=0,mon=0;const m=today().slice(0,7);
  for(const e of live(S.entries)){const off=e.pid==='office';if(!off&&(!P(e.pid)||P(e.pid).del))continue;
    if(e.kind==='cg'){out+=e.amt;continue}if(e.kind==='cr'){inn+=e.amt;continue}
    if(e.cu){if(e.kind==='out'&&e.date.startsWith(m))mon+=e.amt;continue}
    /* مصاريف المكتب تُخصم من الأتعاب، فلا تدخل في مبلغ الزبائن */
    if(e.kind==='in'){if(!off)inn+=e.amt}else{if(!off)out+=e.amt;if(e.date.startsWith(m))mon+=e.amt}}
  /* الأتعاب المستحقة حتى اليوم (نسبة كل دفعة، والمقطوعة عند أول دفعة) تُفصل مباشرة عن مبلغ الزبائن */
  const fees=feesIn('0000-01-01','9999-12-31').tot;
  return{inn,out,cash:inn-out-fees,mon,fees}}
function nextNo(kind){const k=kind==='in'?'in':'out';S.seq[k]=(S.seq[k]||0)+1;return(kind==='in'?'ق-':'ص-')+String(S.seq[k]).padStart(4,'0')}
function autoCat(t){for(const[k,re]of AUTOCAT)if(re.test(t||''))return k;return 'oth'}

function demo(){
  const s={v:1,created:today(),me:'م. علي طامي',
    co:{eng:'المهندس علي طامي',name:'شركة الطامي للبناء والإنشاءات الهندسية',short:'شركة الطامي',city:'الديوانية',phone:'0780 000 0000',logo:'',stamp:'',stampText:'شركة الطامي للبناء والإنشاءات'},
    clients:[],projects:[],entries:[],trash:[],seq:{in:0,out:0,st:2},demo:true};
  const c1={id:'c1',name:'حسين عبد الله',title:'السيد',phone:'0770 000 0000'},c2={id:'c2',name:'حيدر كاظم',title:'السيد',phone:'0781 000 0000'},c3={id:'c3',name:'كرار جاسم',title:'السيد',phone:'0772 000 0000'};
  s.clients.push(c1,c2,c3);
  s.projects.push(
    {id:'p1',cid:'c1',name:'بيت سكني',desc:'250 م² · طابقان',loc:'الديوانية، حي العسكري',feeType:'pct',feeVal:10,start:'2026-06-01'},
    {id:'p2',cid:'c2',name:'مجمع النخيل السكني',desc:'12 دار · مرحلة الهيكل',loc:'الديوانية، طريق الحلة',feeType:'fixed',feeVal:5000000,start:'2026-07-01'},
    {id:'p3',cid:'c3',name:'ترميم',desc:'ترميم دار قديمة',loc:'الديوانية، حي الجمهوري',feeType:'pct',feeVal:10,start:'2026-10-01'},
    {id:'p4',cid:'c1',name:'محل تجاري',desc:'واجهة 6 م',loc:'الديوانية، شارع السراي',feeType:'fixed',feeVal:500000,start:'2026-11-01'});
  const add=(pid,kind,date,amt,det,cat,party,dt,dn,extra={})=>{s.seq[kind]=(s.seq[kind]||0)+1;
    s.entries.push(Object.assign({id:uid(),pid,kind,date,amt,det,cat:kind==='out'?cat:'',party,docType:dt,docNo:dn,
      no:(kind==='in'?'ق-':'ص-')+String(s.seq[kind]).padStart(4,'0'),ts:Date.parse(date)+s.entries.length,by:s.me,log:[]},extra))};
  add('p1','in','2026-06-02',15000000,'دفعة أولى','', 'حسين عبد الله','سند','');
  add('p1','out','2026-06-04',1500000,'حفر الأسس ورفع الأتربة','eq','شفل وقلاب','فاتورة','112');
  add('p1','out','2026-06-07',1080000,'سمنت 120 كيس','mat','معمل الفرات','فاتورة','4471',{mat:'سمنت',qty:120,unit:'كيس'});
  add('p1','out','2026-06-08',4950000,'حديد تسليح 4.5 طن','mat','محل الحديد','فاتورة','908',{mat:'حديد تسليح',qty:4.5,unit:'طن'});
  add('p1','out','2026-06-15',1800000,'صب الأسس والجسور','lab','خلفة الصب','وصل','36');
  add('p1','out','2026-07-02',4140000,'طابوق 18,000 قطعة','mat','معمل طابوق','فاتورة','2210',{mat:'طابوق',qty:18000,unit:'قطعة'});
  add('p1','out','2026-07-03',350000,'نقل طابوق','tr','سائق لوري','وصل','51');
  add('p1','out','2026-07-20',2400000,'بناء الطابق الأرضي','lab','خلفة البناء','وصل','58');
  add('p1','in','2026-08-10',10000000,'دفعة أخرى','','حسين عبد الله','سند','');
  add('p1','out','2026-08-14',5280000,'صب سقف الطابق الأرضي','mat','معمل الكونكريت','فاتورة','3305',{mat:'كونكريت جاهز',qty:48,unit:'م³'});
  add('p1','out','2026-08-14',2000000,'عمال صب السقف','lab','خلفة الصب','وصل','64');
  add('p1','out','2026-09-09',1650000,'رمل وحصى','mat','محل مواد','فاتورة','775',{mat:'رمل وحصى',qty:30,unit:'م³'});
  add('p1','out','2026-09-10',300000,'نقل رمل وحصى','tr','سائق لوري','وصل','70');
  add('p1','in','2026-10-05',10000000,'دفعة ثالثة · تحويل','','حسين عبد الله','تحويل','');
  add('p1','out','2026-10-12',1350000,'سمنت 150 كيس','mat','معمل الفرات','فاتورة','4590',{mat:'سمنت',qty:150,unit:'كيس'});
  add('p2','in','2026-07-01',30000000,'دفعة أولى','','حيدر كاظم','سند','');
  add('p2','out','2026-07-10',20000000,'حديد وسمنت للأسس','mat','محل الحديد','فاتورة','1210');
  add('p2','out','2026-08-01',15000000,'أجور بناء الهيكل','lab','خلفة البناء','وصل','88');
  add('p2','in','2026-09-01',30000000,'دفعة أخرى','','حيدر كاظم','تحويل','');
  add('p2','out','2026-09-15',12000000,'كونكريت جاهز للسقوف','mat','معمل الكونكريت','فاتورة','3390');
  add('p2','out','2026-10-03',6150000,'حفر وتسوية الموقع','eq','شفل وقلاب','فاتورة','140');
  add('p2','out','2026-11-10',4000000,'نقل مواد للموقع','tr','سائق لوري','وصل','95');
  add('p4','in','2026-11-03',5000000,'دفعة أولى','','حسين عبد الله','سند','');
  add('p4','out','2026-11-06',1200000,'سمنت وطابوق للمحل','mat','معمل الفرات','فاتورة','4702');
  add('p3','in','2026-10-02',3000000,'دفعة أولى','','كرار جاسم','سند','');
  add('p3','out','2026-10-06',1000000,'كاشي أرضيات','mat','معرض الكاشي','فاتورة','560');
  add('p3','out','2026-10-20',600000,'أجور تركيب الكاشي','lab','أسطة الكاشي','وصل','12');
  add('p3','out','2026-11-15',250000,'نقل أنقاض','tr','سائق بيكب','دون مستند','');
  s.team=[{uid:'t-ali',name:'م. علي حسن',job:'مهندس موقع',phone:'0770 111 2222',projects:['p1','p2']},{uid:'t-sara',name:'سارة كاظم',job:'محاسبة',phone:'0781 333 4444',projects:['p4']}];
  for(const ym of ['2026-06','2026-07','2026-08','2026-09','2026-10','2026-11']){const mo=+ym.slice(5);
    add('office','out',ym+'-01',600000,'راتب المهندس علي حسن','','م. علي حسن','دون مستند','');
    if(mo>=8)add('office','out',ym+'-01',400000,'راتب المحاسبة سارة كاظم','','سارة كاظم','دون مستند','');
    add('office','out',ym+'-02',300000,'إيجار المكتب','','صاحب الملك','وصل','');
    add('office','out',ym+'-06',110000+(mo%4)*15000,'اشتراك المولدة','','صاحب المولدة','وصل','');
    add('office','out',ym+'-15',90000+(mo%3)*20000,'بنزين السيارة','','محطة الوقود','دون مستند','')}
  add('office','out','2026-09-18',250000,'صيانة السيارة','','ورشة كريم','فاتورة','77');
  add('office','out','2026-10-08',95000,'حبر وورق للطابعة','','مكتبة النور','فاتورة','310');
  const cg=(kind,date,amt,cu,det)=>s.entries.push({id:uid(),pid:'office',kind,date,amt,det,cu,party:'',by:s.me,ts:Date.parse(date)+s.entries.length,log:[]});
  add('p1','in','2026-11-19',25000000,'دفعة رابعة','','حسين عبد الله','سند','');
  cg('cg','2026-11-02',3000000,'t-ali','عهدة نقدية');
  add('p1','out','2026-11-08',360000,'سمنت 40 كيس','mat','معمل الفرات','وصل','4810',{mat:'سمنت',qty:40,unit:'كيس',cu:'t-ali',by:'م. علي حسن'});
  add('p2','out','2026-11-12',250000,'أجور تنظيف الموقع','lab','عمال يومية','دون مستند','',{cu:'t-ali',by:'م. علي حسن'});
  add('office','out','2026-11-14',60000,'بنزين للموقع','','محطة الوقود','دون مستند','',{cu:'t-ali',by:'م. علي حسن'});
  cg('cg','2026-11-16',1000000,'t-ali','عهدة نقدية');
  add('p1','out','2026-11-18',1500000,'طابوق 6000 قطعة','mat','معمل طابوق','فاتورة','2290',{mat:'طابوق',qty:6000,unit:'قطعة',cu:'t-ali',by:'م. علي حسن'});
  cg('cg','2026-11-10',500000,'t-sara','عهدة نقدية');
  add('office','out','2026-11-11',85000,'قرطاسية وأختام','','مكتبة النور','وصل','',{cu:'t-sara',by:'سارة كاظم'});
  return s}

/* ============ الحالة والتنقّل ============ */
let V={v:'home'};let F=null;
function go(v,a){V={v,a};F=null;render();window.scrollTo(0,0)}
function render(){const fn=VIEWS[V.v]||VIEWS.home;$('#app').innerHTML=fn(V.a)+tabbar();bindAfter()}
function bindAfter(){if(V.v==='entry')entryBind();if(typeof attShow==='function')attShow()}
const IC={
 home:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 2.5 11h2.5v9h5.5v-6h3v6H19v-9h2.5z"/></svg>',
 users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M17 14.3c2.3.3 4 1.8 4.5 4.7"/></svg>',
 doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
 more:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 7h14M5 12h14M5 17h14"/></svg>',
 bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>'};
const MAINTABS=['home','clients','reports','more'];
function tabbar(){if(!MAINTABS.includes(V.v))return '';const t=(k,n,ic)=>`<button class="tab ${V.v===k?'on':''}" onclick="go('${k}')">${IC[ic]}<span>${n}</span></button>`;
  return `<nav class="tabbar"><div class="in">${t('home','الرئيسية','home')}${t('clients','الزبائن','users')}
  <div class="fabw"><button class="fab" aria-label="إضافة مبلغ" onclick="fabPick()">+</button>إضافة مبلغ</div>
  ${t('reports','الكشوف','doc')}${t('more','المزيد','more')}</div></nav>`}
function logoHtml(){return S.co.logo?`<img src="${S.co.logo}" alt="">`:defLogo()}
function defLogo(sz=34){return `<svg width="${sz}" height="${sz}" viewBox="0 0 40 40"><path d="M4 4h32v6H10v26H4z" fill="#14294A"/><path d="M14 14h22v5H19v17h-5z" fill="#14294A"/><rect x="23" y="23" width="13" height="13" fill="#E0A200"/></svg>`}
function trialLeft(){const d=Math.floor((Date.now()-Date.parse(S.created))/864e5);return Math.max(0,PLATFORM.trialDays-d)}

