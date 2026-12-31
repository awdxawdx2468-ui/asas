/* ===== 1.9.45: بطاقة المكتب ولوحة الإدارة ===== */
/* (1) «آخر دخول» الدقيق: الأحدث بين تسجيل الدخول وآخر فتح للتطبيق (يُسجَّل عند كل فتح) */
function mergeSeen(){(ADM.orgs||[]).forEach(o=>{let t=o.last_login||null;(ADM.ins||[]).forEach(m=>{if(m.org===o.id&&m.at&&(!t||m.at>t))t=m.at});o.last_login=t})}
const _admLoad45=admLoad;admLoad=async function(){const r=await _admLoad45.apply(this,arguments);mergeSeen();if(V.v==='admin')render();return r};
const _admReload45=admReload;admReload=async function(){const r=await _admReload45.apply(this,arguments);mergeSeen();return r};
/* (2) بطاقة نوع الاشتراك بأعلى تبويب «معلومات» */
function subCard(o){const paid=o.paid_until&&o.paid_until>=o.trial_until,n=dLeft(o),end=admEnd(o).slice(0,10);
  const lp=(o.payments||[]).find(p=>p.months>0),stop=!!o.suspended_at,over=n<=0;
  const type=paid?'اشتراك '+esc(o.plan||'مدفوع'):'تجريبي';
  const dur=paid&&lp?moTxt(lp.months):paid?'—':'فترة تجريبية';
  const st=stop?['موقوف','r']:over?['منتهٍ','r']:['فعّال','g'];
  return `<div class="subc"><div class="sc1"><span>نوع الاشتراك الحالي</span><b>${type}</b></div>
   <div class="sc2"><div><span>المدة</span><b>${dur}</b></div><div><span>ينتهي في</span><b class="num">${end}</b></div><div><span>الحالة</span><b class="${st[1]}">${st[0]}</b></div></div></div>`}
const _admSheet45=admSheet;admSheet=function(id,tab){_admSheet45(id,tab);const o=(ADM.orgs||[]).find(x=>x.id===id);const g=document.querySelector('#layer .sheet .agrid');
  if(!o||!g||document.querySelector('#layer .subc')||ADM.st!=='info')return;g.insertAdjacentHTML('beforebegin',subCard(o))};
/* (3) مربعات «صحة النظام» قابلة للضغط */
function hGo(f,s){ADM.tab='orgs';ADM.f=f;if(s)ADM.s=s;go('admin')}
function hRenew(){const L=realOrgs().filter(o=>o.renew&&!o.suspended_at);
  sheet(`<h3>🔔 طلبات التجديد المعلّقة</h3><p class="note" style="margin:0">اضغط «موافقة» لمراجعة الطلب وتفعيله.</p><div class="list adm-names">${L.map(o=>{const R=renewOf(o);return `<div class="li"><div class="mid"><div class="t">${esc(o.name)}</div><div class="s">${ownTxt(o)}</div><div class="s"><span class="num">${bgd(o.renew)}</span>${R&&R.plan?' · '+esc(R.plan)+' · '+moTxt(R.months):''}</div></div>
   ${R&&R.plan?`<button class="chip" style="background:var(--navy);color:#fff" onclick="admReq('${o.id}')">✓ موافقة</button>`:`<button class="chip" onclick="closeSheet();admSheet('${o.id}','sub')">فتح</button>`}</div>`}).join('')||'<div class="empty">لا توجد طلبات ✓</div>'}</div><button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
function hFiles(){const d=HL.d;sheet(`<h3>🧾 صور الوصولات</h3><div class="agrid"><div class="ab"><span>عدد الصور</span><b class="num">${d.storage_files}</b></div><div class="ab"><span>الحجم</span><b><span class="num">${MB(d.storage_bytes).toFixed(1)}</span> ميغا من <span class="num">1000</span></b></div></div><p class="note" style="margin:0">المساحة المجانية للصور 1000 ميغا. عند اقترابها من الحد يُنصح بالاشتراك في Supabase Pro.</p><button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)}
const _vh45=VIEWS.health;VIEWS.health=function(){const h=_vh45.apply(this,arguments);const d=HL.d;if(!d||d.err)return h;
  const M={'المكاتب المسجّلة':"hGo('all')",'الفعّالون الآن':"hGo('act')",'المشتركون (مدفوع)':"hGo('paid')",'المستخدمون':"hGo('all','mem')",'جدد (24 ساعة)':"hGo('new24')",'جدد (7 أيام)':"hGo('new')",'تنتهي خلال 7 أيام':"hGo('soon')",'طلبات تجديد معلّقة':"hRenew()",'عدد الحركات المسجلة':"hGo('used','ent')",'المشاريع':"hGo('all','proj')",'النسخ على السيرفر':"var e=document.getElementById('bk-srv');e&&e.scrollIntoView({behavior:'smooth'})"};
  return h.replace(/<div class="hti ([^"]*)"><span>([^<]*)<\/span><b class="num">([^<]*)<\/b><\/div>/g,(m,c,l,v)=>{const a=M[l.trim()]||(l.indexOf('صور الوصولات')===0?'hFiles()':'');return a?`<button class="hti hb ${c}" onclick="${a}"><span>${l}</span><b class="num">${v}</b><em>‹</em></button>`:m})};
