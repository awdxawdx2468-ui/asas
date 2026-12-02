'use strict';
/* ===== تثبيت التطبيق على الموبايل والحاسبة ===== */
window.__bip=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.__bip=e;if($('#ig'))instRefresh();if(MAINTABS.includes(V.v)&&!$('#layer').innerHTML)render()});
addEventListener('appinstalled',()=>{window.__bip=null;try{localStorage.setItem('asas_inst','1')}catch(e){}if($('#ig'))closeSheet();toast('تم تثبيت أسس على هذا الجهاز ✓');if(MAINTABS.includes(V.v))render()});
function isInstalled(){try{return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: window-controls-overlay)').matches||navigator.standalone===true}catch(e){return false}}
function devKind(){const u=navigator.userAgent||'';if(/iPhone|iPod|iPad/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return 'ios';if(/Android/i.test(u))return 'android';return 'pc'}
const IGI={
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="#1E6FE0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9H6v11h12V9h-2"/><path d="M12 15V3M8.5 6.5 12 3l3.5 3.5"/></svg>',
 dots:'<svg viewBox="0 0 24 24" fill="#14294A"><circle cx="12" cy="5" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="19" r="2.2"/></svg>',
 hdots:'<svg viewBox="0 0 24 24" fill="#14294A"><circle cx="5" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="19" cy="12" r="2.2"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="#14294A" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
 inst:'<svg viewBox="0 0 24 24" fill="none" stroke="#14294A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 7v6M9.5 10.5 12 13l2.5-2.5"/></svg>'};
function igG(n){return IGI[n].replace('<svg viewBox="0 0 24 24"','<g').replace('</svg>','</g>')}
function igK(n,t){return `<span class="ig-k">${IGI[n]||''}${t||''}</span>`}
/* صور صغيرة توضّح مكان الزر */
const IGP={
 hl:(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r||8}" fill="#F5B800" opacity=".45"/><circle cx="${x}" cy="${y}" r="${r||8}" fill="none" stroke="#E0A200" stroke-width="1.6"/>`,
 frame:(inner)=>`<svg width="86" height="64" viewBox="0 0 86 64" direction="ltr" style="direction:ltr"><rect x="0.5" y="0.5" width="85" height="63" rx="10" fill="#fff" stroke="#D3DAE6"/>${inner}</svg>`,
 lines:(y0)=>[0,1,2].map(i=>`<rect x="12" y="${y0+i*8}" width="${62-i*14}" height="3.5" rx="1.75" fill="#E3E8F0"/>`).join(''),
 url:()=>IGP.frame(`<rect x="0.5" y="0.5" width="85" height="17" rx="10" fill="#F3F6FA"/><rect x="6" y="3" width="64" height="12" rx="6" fill="#FFF0BF" stroke="#E0A200" stroke-width="1.4"/><text x="38" y="11.5" font-size="6.5" text-anchor="middle" fill="#14294A" font-family="Arial">github.io/asas</text><circle cx="78" cy="9" r="2" fill="#C3CCDA"/>${IGP.lines(28)}`),
 topDots:()=>IGP.frame(`<rect x="0.5" y="0.5" width="85" height="17" rx="10" fill="#F3F6FA"/><rect x="8" y="4.5" width="56" height="9" rx="4.5" fill="#fff" stroke="#C3CCDA"/>${IGP.hl(75,9,7)}<g transform="translate(69 3) scale(.5)">${igG('dots')}</g>${IGP.lines(28)}`),
 botShare:()=>IGP.frame(`${IGP.lines(10)}<rect x="0.5" y="46" width="85" height="17.5" rx="0" fill="#F3F6FA"/><rect x="0.5" y="56" width="85" height="7.5" rx="10" fill="#F3F6FA"/>${IGP.hl(43,54.5,7.5)}<g transform="translate(37 48.5) scale(.5)">${igG('share')}</g><circle cx="16" cy="54.5" r="2.4" fill="#C3CCDA"/><circle cx="70" cy="54.5" r="2.4" fill="#C3CCDA"/>`),
 menu:(t)=>IGP.frame(`<rect x="6" y="6" width="74" height="12" rx="3" fill="#F3F6FA"/><rect x="6" y="20" width="74" height="15" rx="3" fill="#FFF0BF" stroke="#E0A200" stroke-width="1.4"/><text x="74" y="30.5" font-size="7.2" text-anchor="end" fill="#14294A" font-weight="700" font-family="Tajawal,Arial" ${t.length>14?'textLength="52" lengthAdjust="spacingAndGlyphs"':''}>${t}</text><rect x="9" y="23.5" width="8" height="8" rx="2" fill="none" stroke="#14294A" stroke-width="1.2"/><rect x="6" y="37" width="74" height="12" rx="3" fill="#F3F6FA"/><rect x="6" y="51" width="74" height="8" rx="3" fill="#F3F6FA"/>`),
 dlg:(t,top)=>IGP.frame(top?`<rect x="0.5" y="0.5" width="85" height="17" rx="10" fill="#F3F6FA"/><text x="78" y="11.5" font-size="6.5" text-anchor="end" fill="#7A879C" font-family="Tajawal,Arial">إلغاء</text>${IGP.hl(16,10,9)}<text x="16" y="12.6" font-size="7.5" text-anchor="middle" fill="#1E6FE0" font-weight="700" font-family="Tajawal,Arial">${t}</text><rect x="32" y="24" width="22" height="22" rx="6" fill="#14294A"/><path d="M36.5 39a6.5 6.5 0 0 1 13 0z" fill="#F5B800"/><rect x="35" y="38.5" width="16" height="2.4" rx="1.2" fill="#F5B800"/><text x="43" y="55" font-size="7" text-anchor="middle" fill="#14294A" font-family="Tajawal,Arial">أسس</text>`
   :`<rect x="10" y="10" width="66" height="44" rx="7" fill="#F3F6FA" stroke="#D3DAE6"/><rect x="16" y="16" width="10" height="10" rx="3" fill="#14294A"/><path d="M18 24a3 3 0 0 1 6 0z" fill="#F5B800"/><rect x="30" y="18" width="38" height="3.5" rx="1.75" fill="#C3CCDA"/><rect x="40" y="37" width="30" height="12" rx="6" fill="#1E6FE0"/><text x="55" y="45.5" font-size="7" text-anchor="middle" fill="#fff" font-weight="700" font-family="Tajawal,Arial">${t}</text><text x="26" y="45.5" font-size="6.5" text-anchor="middle" fill="#7A879C" font-family="Tajawal,Arial">إلغاء</text>`),
 home:()=>{let g='';for(let r=0;r<3;r++)for(let c=0;c<4;c++){const x=10+c*18,y=6+r*18;if(r===1&&c===2)g+=`<circle cx="${x+6}" cy="${y+6}" r="11" fill="#F5B800" opacity=".35"/><rect x="${x}" y="${y}" width="12" height="12" rx="3.2" fill="#14294A"/><path d="M${x+2.2} ${y+8.5}a3.8 3.8 0 0 1 7.6 0z" fill="#F5B800"/><rect x="${x+1.5}" y="${y+8}" width="9" height="1.6" rx=".8" fill="#F5B800"/>`;else g+=`<rect x="${x}" y="${y}" width="12" height="12" rx="3.2" fill="${['#C3CCDA','#E3E8F0','#D3DAE6'][(r+c)%3]}"/>`}return IGP.frame(g)},
 addr:()=>IGP.frame(`<rect x="0.5" y="0.5" width="85" height="9" rx="10" fill="#E3E8F0"/><circle cx="7" cy="5" r="1.6" fill="#E04848"/><circle cx="12" cy="5" r="1.6" fill="#F5B800"/><circle cx="17" cy="5" r="1.6" fill="#169C55"/><rect x="4" y="12" width="78" height="11" rx="5.5" fill="#F3F6FA" stroke="#C3CCDA"/><text x="10" y="19.6" font-size="6" fill="#14294A" font-family="Arial">github.io/asas</text>${IGP.hl(74,17.5,7.5)}<g transform="translate(69.5 13) scale(.38)">${igG('inst')}</g>${IGP.lines(32)}`),
 win:()=>IGP.frame(`<rect x="6" y="6" width="74" height="46" rx="5" fill="#EEF2F8" stroke="#C3CCDA"/><rect x="6" y="6" width="74" height="7" rx="3" fill="#14294A"/><text x="73" y="11.6" font-size="5.5" text-anchor="end" fill="#fff" font-family="Tajawal,Arial">أسس</text><rect x="62" y="15" width="16" height="35" fill="#fff"/><rect x="64" y="18" width="12" height="4" rx="2" fill="#F5B800"/><rect x="10" y="16" width="48" height="10" rx="2.5" fill="#fff"/><rect x="10" y="29" width="23" height="9" rx="2.5" fill="#1DB45F"/><rect x="35" y="29" width="23" height="9" rx="2.5" fill="#F06262"/><rect x="10" y="41" width="48" height="8" rx="2.5" fill="#fff"/><rect x="28" y="54" width="30" height="7" rx="2" fill="#D3DAE6"/><rect x="40" y="55" width="6" height="5" rx="1.2" fill="#14294A"/>`)};
const IGS={
 android:{n:'أندرويد',i:'🤖',st:[
  ['افتح رابط أسس بمتصفح <b>Chrome</b>','إذا فتحته من الواتساب: اضغط '+igK('dots')+' في الأعلى واختر «فتح في Chrome».',IGP.url()],
  ['اضغط زر النقاط الثلاث '+igK('dots')+' بأعلى الشاشة','',IGP.topDots()],
  ['اختار <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>','',IGP.menu('تثبيت التطبيق')],
  ['اضغط <b>«تثبيت»</b>','',IGP.dlg('تثبيت')],
  ['تم! أصبحت أيقونة أسس (الخوذة الصفراء) على شاشتك','افتحه منها مثل أي تطبيق، دون كتابة الرابط في كل مرة.',IGP.home()]]},
 ios:{n:'آيفون',i:'📱',st:[
  ['افتح رابط أسس بمتصفح <b>Safari</b> 🧭','يلزم متصفح Safari. إذا فُتح داخل الواتساب، اضغط أيقونة البوصلة 🧭 أو «فتح في Safari».',IGP.url()],
  ['اضغط زر المشاركة '+igK('share')+' بأسفل الشاشة','في أجهزة الآيفون الحديثة إذا لم يظهر لك: اضغط '+igK('hdots')+' أولاً، ثم «مشاركة».',IGP.botShare()],
  ['انزل إلى الأسفل واختر <b>«إضافة إلى الشاشة الرئيسية»</b> '+igK('plus'),'',IGP.menu('إضافة إلى الشاشة الرئيسية')],
  ['اضغط <b>«إضافة»</b> بأعلى الشاشة','',IGP.dlg('إضافة',1)],
  ['تم! أصبحت أيقونة أسس (الخوذة الصفراء) على شاشتك','افتحه منها مثل أي تطبيق، دون كتابة الرابط في كل مرة.',IGP.home()]]},
 pc:{n:'الحاسبة',i:'💻',st:[
  ['افتح رابط أسس على الحاسبة بمتصفح <b>Chrome</b> أو <b>Edge</b>','انسخ الرابط من تحت، أو أرسله لنفسك بالواتساب وافتحه من الحاسبة.',IGP.url()],
  ['اضغط أيقونة التثبيت '+igK('inst')+' بنهاية شريط العنوان','إذا ما ظهرت — Chrome: '+igK('dots')+' ← «البث والحفظ والمشاركة» ← «تثبيت الصفحة كتطبيق». Edge: '+igK('hdots')+' ← «التطبيقات» ← «تثبيت هذا الموقع كتطبيق».',IGP.addr()],
  ['اضغط <b>«تثبيت»</b>','',IGP.dlg('تثبيت')],
  ['تم! يُفتح أسس في نافذة خاصة به','تجده على سطح المكتب وفي قائمة «ابدأ» في ويندوز، أو في الـ Dock على الماك. على الماك مع Safari: قائمة «ملف» ← «إضافة إلى Dock».',IGP.win()]]}};
let IG={tab:'android',fresh:false};
function instSheet(fresh,tab){IG={tab:tab||devKind(),fresh:!!fresh};sheet(instHtml())}
function instRefresh(){if($('#ig'))sheet(instHtml())}
function instTab(t){IG.tab=t;instRefresh()}
function instHtml(){const d=IGS[IG.tab],me=devKind(),inst=isInstalled(),here=IG.tab===me;
  const hero=IG.fresh?`<div class="ig-hero">${helmet(44)}<div class="mid"><b>🎉 أهلاً بك! تجربتك المجانية بدأت</b><span>ثبّت أسس على موبايلك وحاسبتك لتفتحه بضغطة واحدة مثل أي تطبيق.</span></div></div>`
   :`<div class="ig-hero">${helmet(44)}<div class="mid"><b>📲 كيف أثبّت أسس كتطبيق؟</b><span>على الموبايل والحاسبة، بخطوات بسيطة. اختر جهازك:</span></div></div>`;
  return `<div id="ig" style="display:contents">${hero}
  <div class="ig-tabs" role="tablist">${['android','ios','pc'].map(k=>`<button role="tab" class="${IG.tab===k?'on':''}" onclick="instTab('${k}')"><i>${IGS[k].i}</i>${IGS[k].n}${k===me?' <small>(جهازك)</small>':''}</button>`).join('')}</div>
  ${here&&inst?'<div class="ig-ok">✓ أسس مثبّت على هذا الجهاز. الخطوات لباقي أجهزتك.</div>':''}
  ${here&&!inst&&window.__bip?`<button class="ig-now" onclick="instNow()">⬇️ ثبّت أسس على هذا الجهاز الآن</button><p class="ig-note" style="text-align:center">أو اتبع الخطوات:</p>`:''}
  <ol class="ig-steps">${d.st.map((s,i)=>`<li class="ig-step"><span class="ig-n num">${i+1}</span><div class="ig-t">${s[0]}${s[1]?`<small>${s[1]}</small>`:''}</div><div class="ig-pic" aria-hidden="true">${s[2]}</div></li>`).join('')}</ol>
  <div class="ig-same"><b>💡 نفس الحساب على كل أجهزتك</b>سجّل الدخول برقم موبايلك وكلمة السر نفسها على الموبايل والحاسبة. تظهر الديون والكشوف والزبائن نفسها على جميع الأجهزة، وأي مبلغ تسجّله بالموبايل يظهر على الحاسبة خلال دقيقة.</div>
  <div class="ig-link"><code>${APP_URL}</code><button onclick="instCopy()">نسخ الرابط</button><a class="igwa" href="https://wa.me/?text=${encodeURIComponent('رابط تطبيق أسس: '+APP_URL)}" target="_blank" rel="noopener">واتساب</a></div>
  <button class="btn y" onclick="closeSheet()">تمام، فهمت</button></div>`}
async function instNow(){const e=window.__bip;if(!e)return instRefresh();try{e.prompt();const r=await e.userChoice;window.__bip=null;if(r&&r.outcome==='accepted'){try{localStorage.setItem('asas_inst','1')}catch(x){}closeSheet();toast('جارٍ التثبيت… ✓')}else instRefresh()}catch(x){instRefresh()}}
function instCopy(){const ok=()=>toast('تم نسخ الرابط ✓');try{navigator.clipboard.writeText(APP_URL).then(ok,fb)}catch(e){fb()}
  function fb(){const t=document.createElement('textarea');t.value=APP_URL;document.body.appendChild(t);t.select();try{document.execCommand('copy');ok()}catch(e){toast(APP_URL)}t.remove()}}
/* يطلع الشرح تلقائياً أول ما يسوّي المهندس حساب (بداية التجربة)، وأول دخول على أي جهاز غير مثبّت عليه */
function instAuto(n){n=n||0;if(isInstalled()||MODE!=='cloud')return;let due='',shown='';try{due=localStorage.getItem('asas_inst_due')||'';shown=localStorage.getItem('asas_inst_shown')||''}catch(e){}
  if(!due&&shown)return;
  if(!idle()||document.querySelector('.biolock')){if(n<20)setTimeout(()=>instAuto(n+1),3000);return}
  try{localStorage.setItem('asas_inst_shown','1');localStorage.removeItem('asas_inst_due')}catch(e){}
  instSheet(!!due)}
const _enterCloudI=enterCloud;enterCloud=async function(o){const r=await _enterCloudI(o);setTimeout(()=>instAuto(),2500);return r};
/* زر دائم في «المزيد» */
const _moreI=VIEWS.more;VIEWS.more=()=>{const h=_moreI(),inst=isInstalled();
  const li=`<div class="list"><button class="li ${inst?'':'hl'}" onclick="instSheet()"><div class="ic">📲</div><div class="mid"><div class="t">كيف أثبّت التطبيق</div><div class="s">${inst?'✓ مثبّت على هذا الجهاز · الشرح لأجهزتك الثانية':'على الموبايل (أندرويد وآيفون) والحاسبة · خطوة بخطوة'}</div></div></button></div>`;
  return h.includes('<button class="btn logout"')?h.replace('<button class="btn logout"',li+'<button class="btn logout"'):h.replace('<div class="wrap menu" style="margin-top:14px">','<div class="wrap menu" style="margin-top:14px">'+li)};
/* على الحاسبة: زر «ثبّت» أسفل القائمة الجانبية */
const _tabbarI=tabbar;tabbar=function(){const h=_tabbarI();if(!h||isInstalled())return h;return h.replace(/<\/div><\/nav>$/,`<button class="tab inst" onclick="instSheet(false,'pc')"><span style="font-size:19px">⬇️</span><span>ثبّت التطبيق</span></button></div></nav>`)};
/* الحاسبة: كتابة المبلغ من الكيبورد بالإدخال السريع */
addEventListener('keydown',ev=>{if(V.v!=='quick'||!Q||$('#layer').innerHTML||ev.ctrlKey||ev.metaKey||ev.altKey)return;if(qSteps()[Q.step]!=='amt')return;
  const k=ev.key,ar='٠١٢٣٤٥٦٧٨٩'.indexOf(k),d=ar>=0?String(ar):k;
  if(/^[0-9]$/.test(d)){ev.preventDefault();qKey(d)}else if(k==='Backspace'){ev.preventDefault();qKey('⌫')}else if(k==='Enter'){ev.preventDefault();qNext()}});

/* ===== v1.8.6: تعديل وحذف لكل حركة وسجل ===== */
document.head.insertAdjacentHTML('beforeend',`<style>
.li-more{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:var(--mut);background:var(--soft);font-size:15px;font-weight:900;margin-inline-start:2px}
.emhint{margin:-4px 4px 8px;font-size:12.5px;color:var(--mut)}
.emh{display:flex;gap:12px;align-items:center;padding:4px 2px 14px;border-bottom:1px solid var(--line);margin-bottom:10px}
.emh .mid{display:flex;flex-direction:column;gap:3px;min-width:0}.emh .mid b{font-size:22px}.emh .mid b small{font-size:12px;color:var(--mut);font-weight:600}
.emh .mid>span{font-size:13px;color:var(--mut)}
.emenu{display:flex;flex-direction:column;gap:8px;margin-bottom:6px}
.emenu button{display:flex;gap:12px;align-items:center;text-align:right;width:100%;padding:13px 14px;border-radius:14px;border:1px solid var(--line);background:#fff;font:inherit;color:inherit;cursor:pointer}
.emenu button i{font-style:normal;font-size:20px;width:30px;text-align:center;flex:none}
.emenu button div{display:flex;flex-direction:column;gap:2px}.emenu button b{font-size:15.5px}.emenu button span{font-size:12.5px;color:var(--mut)}
.emenu button.dl{border-color:#F5C9C9}.emenu button.dl b{color:var(--red)}
.attdel{display:block;margin:-4px auto 6px;background:none;border:0;color:var(--red);font:inherit;font-size:13.5px;font-weight:700;padding:6px 10px;cursor:pointer}
.btn.redf{background:var(--red);color:#fff;border:0}
</style>`);
function askDel(msg,yes,cb){askCb=cb;sheet(`<h3>${esc(msg)}</h3><button class="btn redf" onclick="closeSheet();askCb&&askCb()">🗑️ ${esc(yes)}</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
entryRow=(function(o){return function(e){return o(e).replace(`onclick="go('entry',{id:'${e.id}'})"`,`onclick="entMenu('${e.id}')"`).replace(/<\/button>$/,'<span class="li-more" aria-hidden="true">⋮</span></button>')}})(entryRow);
function entMenu(id){const e=S.entries.find(x=>x.id===id);if(!e)return;const p=P(e.pid),c=p&&C(p.cid),isIn=e.kind==='in';
  const open=`closeSheet();go('entry',{id:'${id}',pid:'${e.pid}'})`;
  sheet(`<div class="emh"><div class="dot ${e.kind}">${isIn?'↓':'↑'}</div><div class="mid"><b class="amt ${isIn?'pos':'neg'}">${isIn?'+':'−'}${fmt(e.amt)} <small>${OS()}</small></b>
   <span>${esc(e.det||(isIn?'دفعة':'—'))} · <span class="num">${e.date}</span>${e.no?' · <span class="num">'+esc(e.no)+'</span>':''}</span>${c?'<span>'+esc(c.name)+' · '+esc(p.name)+'</span>':e.pid==='office'?'<span>🏢 المكتب</span>':''}${!canEditE(e)?'<span class="lockn">🔒 '+LOCK_MSG+'</span>':''}</div></div>
  <div class="emenu">
   ${CAN.edit&&!(p&&p.done)&&canEditE(e)?`<button onclick="${open}"><i>✏️</i><div><b>تعديل</b><span>المبلغ، التاريخ، البيان، البند، الصورة…</span></div></button>`:`<button onclick="${open}"><i>👁️</i><div><b>عرض التفاصيل</b>${p&&p.done?'<span>المشروع منتهٍ، أعد فتحه للتعديل</span>':''}</div></button>`}
   ${isIn&&c?`<button onclick="closeSheet();rcptSheet('${id}')"><i>🧾</i><div><b>الوصل</b><span>عرض، طباعة، إرسال بالواتساب</span></div></button>`:''}
   ${CAN.del&&!(p&&p.done)?`<button class="dl" onclick="entDelAsk('${id}')"><i>🗑️</i><div><b>حذف</b><span>ينتقل لسلة المحذوفات ويمكن استرجاعه خلال 30 يوماً</span></div></button>`:''}
  </div><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
function entDelAsk(id,back){const e=S.entries.find(x=>x.id===id);if(!e)return;const isIn=e.kind==='in';
  askDel(`حذف ${isIn?'الدفعة':'المصروف'} ${fmt(e.amt)} ${OS()}${e.no?' ('+e.no+')':''}؟ ينتقل لسلة المحذوفات ويمكنك استرجاعه خلال 30 يوماً.${isIn&&e.no?' رقم الوصل يبقى محجوزاً له ولا يُعطى لدفعة أخرى.':''}`,'نعم، احذف',()=>{
    e.del={at:today(),by:S.me};save();toast('تم الحذف ✓ يمكنك استرجاعه من سلة المحذوفات');if(back){F=null;e.pid==='office'?go(AS?'home':'net'):go('project',e.pid)}else render()})}
entryDel=function(){entDelAsk(F.id,true)};
projectDel=function(id){const p=P(id);if(!p)return;const n=live(S.entries).filter(e=>e.pid===id).length;
  askDel(`حذف مشروع «${p.name}»${n?' مع حركاته ('+n+')':''}؟ ينتقل لسلة المحذوفات ويمكنك استرجاعه خلال 30 يوماً.`,'نعم، احذف المشروع',()=>{p.del={at:today(),by:S.me};save();toast('تم حذف المشروع ✓');go('home')})};
clientDel=function(id){const c=C(id);if(!c)return;const ps=live(S.projects).filter(p=>p.cid===id);
  askDel(`حذف الزبون «${c.name}»${ps.length?' مع '+(ps.length===1?'مشروعه':'مشاريعه ('+ps.length+')'):''}؟ ينتقل لسلة المحذوفات ويمكنك استرجاعه خلال 30 يوماً.`,'نعم، احذف الزبون',()=>{
    const d={at:today(),by:S.me};c.del=d;for(const p of ps)p.del=Object.assign({w:id},d);save();toast('تم حذف الزبون ✓');if(V.v==='project')go('clients');else render()})};
restore=(function(o){return function(t,id){if(t!=='clients')return o(t,id);const c=C(id);if(!c)return;delete c.del;let left=0;
  for(const p of S.projects.filter(p=>p.cid===id&&p.del&&p.del.w===id)){if(!p.done&&projFull()){left++;continue}delete p.del}
  save();toast(left?'تمت استعادة الزبون ✓ وبقي '+left+' مشروع بالسلة لأن الباقة ممتلئة':'تم الاسترجاع ✓');render()}})(restore);
VIEWS.project=(function(o){return function(id){let h=o(id);if(CAN.edit&&/class="li"/.test(h))h=h.replace(/(<div class="pj-sec"><h2>الحركات<\/h2>[\s\S]*?<\/div>)/,'$1<p class="emhint">اضغط على أي حركة لتعديلها أو حذفها</p>');return h}})(VIEWS.project);
VIEWS.entry=(function(o){return function(a){let h=o(a);if(F&&F.att&&CAN.edit)h=h.replace(/(<input id="f-att"[^>]*>)/,'$1<button class="attdel" onclick="readF();F.att=\'\';render()">🗑️ حذف الصورة</button>');return h}})(VIEWS.entry);

/* ===== v1.8.8: الطباعة مثل مندوبي — التطبيق يصنع ملف PDF بحجم A4 كامل ويرسله للطابعة ===== */
document.head.insertAdjacentHTML('beforeend','<style>.pdfx .rch{height:549px!important;padding:24px 30px 10px!important}.pdfx .rccut{height:24px!important}.pdfx .rccut span{margin-top:-24px!important}.pdfx *{letter-spacing:0!important}</style>');
const H2C=['lib/html2canvas.min.js','https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'];
let PDFF=null,PDFBUSY=false;
function loadH2C(i=0){return new Promise((ok,no)=>{if(window.html2canvas)return ok();if(i>=H2C.length)return no(new Error('h2c'));const s=document.createElement('script');s.src=H2C[i];s.onload=ok;s.onerror=()=>{s.remove();loadH2C(i+1).then(ok,no)};document.head.appendChild(s)})}
function pdfName(){const m=(typeof DOCMETA!=='undefined'&&DOCMETA)||{};let t=m.title||($('#doc .docbar b')||{}).firstChild?.textContent||'مستند';t=String(t).trim();
  if(m.no&&!t.includes(m.no))t+=' '+m.no;return t.replace(/[\\/:*?"<>|]+/g,'-').replace(/\s+/g,' ').trim()+'.pdf'}
function cvJpeg(cv){const s=atob(cv.toDataURL('image/jpeg',.93).split(',')[1]);const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return{b,w:cv.width,h:cv.height}}
function buildPdf(imgs){const enc=new TextEncoder(),parts=[],off=[];let len=0;const W=595.28,H=841.89,n=imgs.length;
  const add=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length};
  const obj=(id,a)=>{off[id]=len;add(id+' 0 obj\n');(Array.isArray(a)?a:[a]).forEach(add);add('\nendobj\n')};
  add('%PDF-1.4\n');add(new Uint8Array([37,226,227,207,211,10]));
  obj(1,'<</Type/Catalog/Pages 2 0 R>>');
  obj(2,`<</Type/Pages/Kids[${imgs.map((_,i)=>(3+i*3)+' 0 R').join(' ')}]/Count ${n}>>`);
  imgs.forEach((im,i)=>{const p=3+i*3;const cs=`q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
    obj(p,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</XObject<</Im0 ${p+1} 0 R>>>>/Contents ${p+2} 0 R>>`);
    obj(p+1,[`<</Type/XObject/Subtype/Image/Width ${im.w}/Height ${im.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${im.b.length}>>\nstream\n`,im.b,'\nendstream']);
    obj(p+2,`<</Length ${cs.length}>>\nstream\n${cs}\nendstream`)});
  const tot=3+n*3,xr=len;let x=`xref\n0 ${tot}\n0000000000 65535 f \n`;for(let i=1;i<tot;i++)x+=String(off[i]).padStart(10,'0')+' 00000 n \n';
  add(x+`trailer\n<</Size ${tot}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF\n`);return new Blob(parts,{type:'application/pdf'})}
async function pagesToPdf(){await loadH2C();try{await document.fonts.ready}catch(e){}
  const src=[...document.querySelectorAll('#paper .apage')];if(!src.length)throw new Error('no pages');
  const box=document.createElement('div');box.className='book pdfx';box.style.cssText='position:absolute;left:-30000px;top:0;width:794px;background:#fff;transform:none';$('#doc').appendChild(box);
  const imgs=[];try{for(const pg of src){const c=pg.cloneNode(true);c.style.margin='0';c.style.boxShadow='none';c.style.width='794px';c.style.height='1122px';box.appendChild(c);
      const cv=await html2canvas(c,{scale:3.125,backgroundColor:'#ffffff',useCORS:true,logging:false,width:794,height:1122,windowWidth:794,scrollX:0,scrollY:0});
      imgs.push(cvJpeg(cv));box.removeChild(c)}}finally{box.remove()}
  return{blob:buildPdf(imgs),pages:imgs.length}}
doPrint=async function(){if(PDFBUSY)return;PDFBUSY=true;sheet(`<h3>⏳ جارٍ تجهيز الملف…</h3><p class="note">نصنع ملف PDF بحجم A4 كامل، لحظات.</p>`);
  try{const r=await pagesToPdf();const name=pdfName();let f=null;try{f=new File([r.blob],name,{type:'application/pdf'})}catch(e){}PDFF={blob:r.blob,f,name,pages:r.pages};pdfSheet()}
  catch(e){try{logErr&&logErr('pdf',e)}catch(_){}
    sheet(`<h3>تعذّر تجهيز الملف</h3><p class="note">تأكد من الإنترنت (أول مرة فقط) وحاول مرة أخرى.</p><button class="btn" onclick="closeSheet();doPrint()">🔄 حاول مرة أخرى</button><button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
  finally{PDFBUSY=false}};
function pdfSheet(){const n=PDFF.pages;sheet(`<h3>✓ الملف جاهز</h3><p class="note"><b>${esc(PDFF.name.replace(/\.pdf$/,''))}</b> <span class="num">(PDF)</span><br>${n===1?'ورقة A4 واحدة':'<span class="num">'+n+'</span> أوراق A4'} · كاملة دون قص</p>
  <button class="btn" onclick="pdfShare()">🖨️ إرسال للطابعة / مشاركة</button>
  <button class="btn ghost" onclick="pdfSave()">💾 حفظ الملف</button>
  <button class="btn ghost" onclick="closeSheet()">إلغاء</button>`)}
async function pdfShare(){if(!PDFF)return;const f=PDFF.f;
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:PDFF.name});closeSheet()}catch(e){if(!e||e.name!=='AbortError')pdfSave()}}
  else pdfSave()}
function pdfSave(){if(!PDFF)return;const u=URL.createObjectURL(PDFF.blob);const a=document.createElement('a');a.href=u;a.download=PDFF.name;a.target='_blank';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),120000);closeSheet();toast('تم حفظ الملف ✓')}

async function boot(){const h=location.hash.slice(1);
  if(HAS_CLOUD){SB=window.supabase.createClient(CLOUD.url,CLOUD.key,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'asas-auth'}});
    const vr=new URLSearchParams(location.search).get('r');if(vr)return verifyView(vr);const vs=new URLSearchParams(location.search).get('s');if(vs)return shareView(vs);const vj=new URLSearchParams(location.search).get('j');if(vj)return joinView(vj);
    await pwaKeyUse();
    const gs=await withTO(SB.auth.getSession(),8000);const session=gs.data&&gs.data.session,se=gs.error||(gs.data?null:{message:'timeout'});
    if(session){
      await enterCloud()}
    else if(offUid(se))await enterCloud(offUid(se))
    else{let m=null;try{m=localStorage.getItem('asas_mode')}catch(e){}if(m==='demo'){MODE='demo';load();setCan();render()}else{go('login')}}
    pwaKeyShow();
    SB.auth.onAuthStateChange((ev)=>{if(ev==='SIGNED_OUT'&&MODE==='cloud'){MODE='demo';ME=null;setCan();go('login')}})}
  else{load();save();setCan();render()}
  if(h.startsWith('st-'))showStatement(h.slice(3));else if(h==='cashbook')showCashbook('2026-06-01',today());
  else if(h.startsWith('v-')){const[v,a]=h.slice(2).split('-');V={v,a:a&&(v==='entry'?{id:S.entries.find(e=>e.pid===a)?.id}:a)};render()}}
/* إشعار المدير عند فتح النظام: مشتركون جدد، تسجيل دخول، تفعيل، طلبات تجديد (مثل مندوبي) */
var ADMN={busy:0,t:0,cur:null};
function admNLs(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null}
function admNAgo(t){const m=Math.round((Date.now()-Date.parse(t))/6e4);if(!(m>=0))return'';if(m<1)return'الآن';if(m<60)return'قبل '+m+' دقيقة';const h=Math.round(m/60);if(h<24)return'قبل '+h+' ساعة';const d=Math.round(h/24);return d==1?'أمس':'قبل '+d+' يوم'}
function admNCalc(){
  const ts=admNLs('asas_adm_seen_ts'),out={su:[],lg:[],ac:[],rq:[],first:!ts};if(!ts)return out;
  for(const o of (ADM.orgs||[])){
    if(o.created_at&&o.created_at>ts)out.su.push({o,t:o.created_at});
    else if(o.last_login&&o.last_login>ts)out.lg.push({o,t:o.last_login});
    for(const p of (o.payments||[]))if(p.created_at&&p.created_at>ts)out.ac.push({o,t:p.created_at,p});
    if(o.renew&&!o.suspended_at&&Date.parse(o.renew)>Date.parse(ts))out.rq.push({o,t:o.renew});
  }
  for(const k of ['su','lg','ac','rq'])out[k].sort((a,b)=>String(b.t).localeCompare(String(a.t)));
  return out}
function admNDone(){admNLs('asas_adm_seen_ts',new Date().toISOString());const w=document.getElementById('admNBox');if(w)w.remove()}
function admNGo(id,tab){admNDone();go('admin');if(id)setTimeout(()=>{if(ADM.orgs&&typeof admSheet==='function')admSheet(id,tab||'info')},120)}
function admNShow(force){
  if(!IS_ADMIN||!ADM.orgs||document.getElementById('admNBox'))return;
  if(!force&&$('#layer')&&$('#layer').innerHTML)return; // نافذة مفتوحة: نأجّل
  const o=admNCalc();if(o.first){admNDone();return}
  const L=(x,extra,id,tab)=>`<li onclick="admNGo('${x.o.id}'${tab?`,'${tab}'`:''})"><div><b>${esc(x.o.name||'—')}</b>${x.o.owner?` <small>· ${esc(x.o.owner)}</small>`:''}${extra?`<div class="ax">${extra}</div>`:''}</div><span class="t">${admNAgo(x.t)}</span></li>`;
  const sec=(ic,tt,arr,f)=>arr.length?`<h4>${ic} ${tt} <span class="n num">${arr.length}</span></h4><ul>${arr.slice(0,8).map(f).join('')}${arr.length>8?`<li class="more" onclick="admNGo()">و ${arr.length-8} غيرهم…</li>`:''}</ul>`:'';
  let h='';
  h+=sec('💳','طلب تجديد',o.rq,x=>{const r=typeof renewOf==='function'?renewOf(x.o):null;return L(x,r&&r.plan?`باقة ${esc(r.plan)}${r.months?' · '+moTxt(r.months):''}`:'',x.o.id,'sub')});
  h+=sec('🆕','مشترك جديد',o.su,x=>L(x,x.o.phone?`<span class="num" dir="ltr">${esc(x.o.phone)}</span>`:''));
  h+=sec('✅','تفعيل اشتراك',o.ac,x=>L(x,`${esc(x.p.plan||'')}${x.p.months?' · '+moTxt(x.p.months):''}${x.p.amount?' · <span class="num">'+Number(x.p.amount).toLocaleString('en-US')+'</span> د.ع':''}`,x.o.id,'pay'));
  h+=sec('🔑','سجّل دخول',o.lg,x=>L(x,''));
  if(!h)return;
  const w=document.createElement('div');w.id='admNBox';
  w.innerHTML=`<div class="wnc" role="dialog"><h3>🔔 جديد في النظام</h3><p class="sb">منذ آخر مرة فتحت فيها الإدارة. اضغط على أي مكتب لفتحه.</p>${h}<div class="admn-b"><button onclick="admNGo()">فتح الإدارة</button><button class="g" onclick="admNDone()">تم</button></div></div>`;
  w.onclick=e=>{if(e.target===w)admNDone()};
  document.body.appendChild(w)}
async function admNLoad(){if(ADMN.busy)return;ADMN.busy=1;ADMN.t=Date.now();try{await admLoad()}catch(e){}ADMN.busy=0;setTimeout(()=>admNShow(),600)}
(function(){const c0=checkAdmin;checkAdmin=async function(){await c0.apply(this,arguments);if(IS_ADMIN)admNLoad()};
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&IS_ADMIN&&Date.now()-ADMN.t>300000)admNLoad()});
  setInterval(()=>{if(!document.hidden&&IS_ADMIN&&ADM.orgs&&!document.getElementById('admNBox'))admNShow()},4000)})();

