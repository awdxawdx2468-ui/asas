'use strict';
/* ===== الرصيد السابق: مبلغ استلمه المهندس من الزبون قبل استعمال النظام ===== */
let PRE=null;
function preProjects(cid){return live(S.projects).filter(p=>!p.done&&(!cid||p.cid===cid))}
function preSheet(pid,cid){
  if(typeof AS!=='undefined'&&AS)return toast('هذه الميزة لصاحب الحساب');
  const ps=preProjects(cid);if(!ps.length)return toast('أضف زبوناً ومشروعاً أولاً');
  PRE={cid:cid||'',ft:null,pid:(pid&&ps.some(p=>p.id===pid))?pid:ps[0].id};PRE.date=preDefDate(PRE.pid);preDraw()}
function preDefDate(pid){const ds=entriesOf(pid).map(e=>e.date).filter(Boolean);return ds.length?ds[0]:today()}
function preRead(){const a=$('#pre-amt'),p=$('#pre-p'),d=$('#pre-d');if(a)PRE.amt=parseAmt(a.value);if(d)PRE.date=d.value;if(p){if(p.value!==PRE.pid)PRE.date=preDefDate(p.value);PRE.pid=p.value}}
function preDraw(){const ps=preProjects(PRE.cid);const p=P(PRE.pid)||ps[0];
  const how=p.feeType==='pct'?`نسبة <b class="num">${+p.feeVal||0}%</b> من هذا المبلغ`:'أتعابك المقطوعة لا تتغير بهذا المبلغ، وتُعدَّل من «تعديل المشروع» إن لزم';
  sheet(`<h3>إضافة رصيد سابق</h3><p class="note" style="margin:0">مبلغ استلمته من الزبون قبل استعمال النظام، ليبدأ حسابه صحيحاً.</p>
   <div class="fld"><div class="ic">🏠</div><div class="bx"><label for="pre-p">الزبون / المشروع</label><select id="pre-p" onchange="preRead();preDraw()">${ps.map(x=>`<option value="${x.id}" ${x.id===p.id?'selected':''}>${esc((C(x.cid)||{}).name||'')} · ${esc(x.name)}</option>`).join('')}</select></div><span class="mut">▾</span></div>
   <div class="card amtcard"><label for="pre-amt">مبلغ الرصيد السابق</label><input id="pre-amt" inputmode="numeric" autocomplete="off" placeholder="0" value="${PRE.amt?fmt(PRE.amt):''}" style="color:var(--green)" oninput="const n=amtIn(this.value);this.value=n?fmt(n):'';$('#pre-w').textContent=n?words(n)+' '+OW():'اكتب المبلغ'">
    <div class="w" id="pre-w">${PRE.amt?words(PRE.amt)+' '+OW():'اكتب المبلغ'}</div></div>
   <div class="fld"><div class="bx dprow"><label>تاريخ الاستلام</label>${dpk('pre-d',PRE.date||today())}</div></div>
   <div class="stopt"><b>هل أُخذت أتعابك من هذا المبلغ؟</b>
    <div class="qlist"><button class="qopt ${PRE.ft===1?'on':''}" onclick="preRead();PRE.ft=1;preDraw()"><b>نعم، أُخذت</b><span class="note">يدخل المبلغ بدون احتساب أتعاب عليه${p.feeType==="pct"?"":"، وأتعابك المقطوعة لا تتغير"}</span></button>
    <button class="qopt ${PRE.ft===0?'on':''}" onclick="preRead();PRE.ft=0;preDraw()"><b>لا، لم تُؤخذ</b><span class="note">${how}</span></button></div></div>
   <button class="btn y" onclick="preSave()">✓ حفظ الرصيد السابق</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function preSave(){preRead();if(!PRE.amt)return toast('اكتب المبلغ');if(!okDate(PRE.date||''))return toast('اختر التاريخ');if(PRE.date>today())return toast('لا يمكن اختيار تاريخ بعد اليوم');
  if(PRE.ft!==0&&PRE.ft!==1)return toast('اختر: هل أُخذت أتعابك من هذا المبلغ؟');
  const p=P(PRE.pid),c=C(p.cid)||{};
  S.entries.push({id:uid(),pid:p.id,kind:'in',date:PRE.date,amt:PRE.amt,det:'رصيد سابق',cat:'',party:cName(c),docType:'دون مستند',docNo:'',no:'',src:'الصندوق',note:'',ts:Date.now(),by:S.me,log:[],pre:1,ft:PRE.ft});
  const pid=p.id,stay=PRE.stay;PRE=null;save();closeSheet();toast('تمت إضافة الرصيد السابق ✓');if(stay)render();else go('project',pid)}

/* نقاط الدخول: صفحة المشروع، بطاقة الزبون، وإضافة مبلغ (استلمت) */
const _pjPB=VIEWS.project;VIEWS.project=id=>{let h=_pjPB(id);const p=P(id);if(p&&!p.done&&!AS&&CAN.inn!==false){const endB=/<button class="pd-end"[^>]*>[^<]*<\/button>/;const hasEnd=endB.test(h);h=h.replace(endB,'');
  const rows=`<button class="pj-tool pj-row" onclick="preSheet('${id}')">${pjIc('plus')}<span>إضافة رصيد سابق لهذا الزبون</span></button>`+(hasEnd?`<button class="pj-tool pj-row" onclick="projectDone('${id}',true)">${pjIc('done')}<span>إنهاء المشروع</span></button>`:'');
  h=h.replace(/(<div class="pj-tools">[\s\S]*?)(<\/div>)/,`$1${rows}$2`)}return h};
const _clPB=VIEWS.clients;VIEWS.clients=()=>{let h=_clPB();if(AS||CAN.inn===false)return h;return h.replace(/<button class="addp" onclick="projectSheet\(null,'([^']+)'\)">/g,(m,cid)=>`<button class="addp" onclick="preSheet(null,'${cid}')">+ رصيد سابق لهذا الزبون</button>${m}`)};
const _qPB=VIEWS.quick;VIEWS.quick=()=>{let h=_qPB();if(Q&&Q.kind==='in'&&qSteps()[Q.step]==='amt'&&!AS&&CAN.inn!==false)h=h.replace('<div class="qfoot">',`<button class="link prel" onclick="preSheet(${Q.fixP&&Q.pid?`'${Q.pid}'`:'null'})">+ هل هذا رصيد سابق لزبون؟</button><div class="qfoot">`);return h};
/* وصل الاستلام لا يُصدر للرصيد السابق */
const _enPB=VIEWS.entry;VIEWS.entry=(a={})=>{let h=_enPB(a);if(F&&F.pre)h=h.replace(/<div class="row2"><button class="btn ghost" onclick="showReceipt[\s\S]*?<\/div>/,'<div class="note" style="text-align:center">رصيد سابق · '+(F.ft?'أُخذت أتعابك منه':'تُحسب عليه أتعابك')+'</div>');return h};

/* نافذة تلقائية بعد حفظ أول مشروع لزبون جديد: هل لديك رصيد سابق؟ (مرة واحدة لكل زبون) */
function preAsk(pid,stay){const p=P(pid),c=p&&C(p.cid);if(!c||AS||CAN.inn===false||c.preAsked)return;
  if(live(S.projects).filter(x=>x.cid===c.id).length!==1)return;
  c.preAsked=1;save();
  sheet(`<h3>هل لديك رصيد سابق من هذا الزبون؟</h3>
   <p class="note" style="margin:0">المبلغ الذي استلمته من الزبون قبل استعمالك «أسس» وما زال عندك الآن. أضفه حتى يكون حساب القاصة مضبوطاً، ويكون لكل زبون رصيده الخاص.</p>
   <button class="btn y" onclick="PRE_STAY=${stay?1:0};preSheet('${pid}','${c.id}');PRE.stay=PRE_STAY">نعم، أضيفه</button>
   <button class="btn ghost" onclick="closeSheet()">لا يوجد</button>`)}
var PRE_STAY=0;
const _psPB=projectSave;projectSave=function(id){const n0=S.projects.length,rt=PG_RET;_psPB(id);if(!id&&S.projects.length>n0)preAsk(S.projects[S.projects.length-1].id,!!rt)};
