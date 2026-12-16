'use strict';
/* ===== 1.9.37: زر «الدعم الفني» ثابت أعلى الشاشات الرئيسية + بند في «المزيد» ===== */
const SUPPORT_IC='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.3A8.4 8.4 0 1 1 21 11.5z"/></svg>';
function supportMsg(){let co='';try{co=(S.co.short||S.co.name||'')}catch(e){}let ph='';try{ph=(typeof ME!=='undefined'&&ME&&ME.phone)||''}catch(e){}
  return 'السلام عليكم، أحتاج إلى الدعم الفني في نظام أسس.'+(co?'\nالمكتب: '+co:'')+(ph?'\nرقمي: '+ph:'')+'\nالمشكلة أو الاستفسار: '}
function supportUrl(){return 'https://wa.me/'+waNum(PLATFORM.contact)+'?text='+encodeURIComponent(supportMsg())}
function supportPill(){return `<a class="spt" href="${supportUrl()}" target="_blank" rel="noopener" aria-label="الدعم الفني عبر واتساب"><b>${SUPPORT_IC}<span>الدعم الفني</span></b><small>اضغط للمراسلة</small></a>`}
MAINTABS.forEach(k=>{const f=VIEWS[k];if(!f)return;VIEWS[k]=function(a){let h=f.apply(this,arguments);
  if(typeof h!=='string'||isPlay())return h;const m=h.match(/<header class="top[^"]*">/);if(!m)return h;
  const hs=h.indexOf(m[0]),he=h.indexOf('</header>',hs);if(he<0)return h;
  const bi=h.indexOf('<button class="ib',hs);
  if(bi>=0&&bi<he){const be=h.indexOf('</button>',bi)+9;h=h.slice(0,bi)+'<div class="spcol">'+h.slice(bi,be)+supportPill()+'</div>'+h.slice(be)}
  else{const i=h.lastIndexOf('</div></header>',he+9);if(i<0)return h;h=h.slice(0,i)+supportPill()+h.slice(i)}
  if(k==='more'){const j=h.lastIndexOf('<p class="note"');const row=`<div class="list"><a class="li" href="${supportUrl()}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><div class="ic">💬</div><div class="mid"><div class="t">الدعم الفني</div><div class="s">مراسلة فريق أسس عبر واتساب</div></div></a></div>`;
    if(j>=0)h=h.slice(0,j)+row+h.slice(j)}
  return h}});
