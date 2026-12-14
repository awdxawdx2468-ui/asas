/* ===== 1.9.47: بطاقة «نظام التجربة» أعلى شاشة الدفعات في لوحة الإدارة (للأدمن فقط) ===== */
/* الأرقام تُقرأ من إعدادات launch (asas_settings) وعدّاد المؤسسين، والافتراضي يطابق الإعداد الحالي */
function trCfg(){return Object.assign({max:50,free_months:3,trial_months:1,disc_pct:50,disc_months:12},(typeof SETS!=='undefined'&&SETS.launch)||{})}
function trMo(n){n=+n||0;return n===1?'شهر واحد':n===2?'شهران':'<span class="num">'+n+'</span> '+(n>=3&&n<=10?'أشهر':'شهراً')}
function trCard(){const c=trCfg(),F=ADM.fd,left=F?Math.max(0,(+F.max||+c.max)-(+F.n||0)):null,mx=F?(+F.max||+c.max):+c.max;
  return `<div class="trc"><h3>🎁 نظام التجربة</h3>
   <div class="tr1"><b>أول <span class="num">${c.max}</span> مكتباً جديداً (المؤسسون)</b><p>${trMo(c.free_months)} مجاناً بباقة «فريق» كاملة، ثم خصم <span class="num">${c.disc_pct}%</span> لأول ${trMo(c.disc_months)} مدفوعاً.</p></div>
   <div class="tr1"><b>بعد اكتمال المؤسسين</b><p>${trMo(c.trial_months)} مجاناً بالباقة نفسها، ثم السعر العادي.</p></div>
   <div class="tr1"><b>التجربة مرة واحدة</b><p>كل رقم موبايل يحصل على التجربة مرة واحدة فقط.</p></div>
   <div class="trl"><span>مقاعد المؤسسين المتبقية</span><b class="num">${left===null?'—':left+' / '+mx}</b></div>
   <small>تظهر هذه البطاقة للإدارة فقط، ولا يرى المشتركون عدد المقاعد.</small></div>`}
const _admPay47=admPay;admPay=function(){if(!ADM.fd&&!ADM._fdTry){ADM._fdTry=1;fdAdmLoad().then(()=>{if(V.v==='admin'&&ADM.tab==='pay')render()})}
  const h=_admPay47.apply(this,arguments);return IS_ADMIN?trCard()+h:h};
