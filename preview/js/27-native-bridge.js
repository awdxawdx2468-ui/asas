'use strict';
/* ===== 1.9.51: جسر تطبيق أندرويد (Capacitor): زر الرجوع، حفظ ومشاركة الملفات، فتح الروابط الخارجية ===== */
(function(){const C=window.Capacitor;if(!C||!C.isNativePlatform||!C.isNativePlatform())return;const P=C.Plugins||{};
 document.documentElement.classList.add('native');
 const b64=u8=>{let s='';const k=0x8000;for(let i=0;i<u8.length;i+=k)s+=String.fromCharCode.apply(null,u8.subarray(i,i+k));return btoa(s)};
 async function shareFiles(files,title,text){const uris=[];
  for(const f of files){const nm=String(f.name||'file').replace(/[\\\/:*?"<>|]/g,'-');
   const w=await P.Filesystem.writeFile({path:nm,data:b64(new Uint8Array(await f.arrayBuffer())),directory:'CACHE'});uris.push(w.uri)}
  await P.Share.share({title:title||'',text:text||undefined,files:uris,dialogTitle:'حفظ أو مشاركة'})}
 if(P.Filesystem&&P.Share){
  navigator.canShare=function(d){return!!(d&&d.files&&d.files.length)};
  navigator.share=async function(d){d=d||{};try{if(d.files&&d.files.length)await shareFiles(d.files,d.title,d.text);else await P.Share.share({title:d.title,text:d.text,url:d.url,dialogTitle:'مشاركة'})}
   catch(e){const m=String(e&&e.message||e);if(/cancel|dismiss/i.test(m)){const x=new Error('cancel');x.name='AbortError';throw x}throw e}};
  /* روابط التحميل (blob) تُحفظ/تُشارك بدل أن يتجاهلها WebView */
  document.addEventListener('click',async function(e){const a=e.target&&e.target.closest&&e.target.closest('a[download]');if(!a)return;const h=a.getAttribute('href')||'';
   if(!/^(blob:|data:)/.test(h))return;e.preventDefault();e.stopPropagation();
   try{const r=await fetch(h);const bl=await r.blob();await shareFiles([new File([bl],a.getAttribute('download')||'file',{type:bl.type})],a.getAttribute('download'))}
   catch(x){if(!/cancel|dismiss/i.test(String(x&&x.message||x)))try{toast('تعذّر حفظ الملف')}catch(_){}}},true)}
 /* الروابط الخارجية (واتساب، اتصال، متصفح) */
 const HOST=location.host;const ext=u=>{try{const x=new URL(u,location.href);return/^(https?|tel|mailto|whatsapp):$/.test(x.protocol)&&x.host!==HOST}catch(e){return false}};
 const wo=window.open;window.open=function(u){if(u&&ext(u)){location.href=new URL(u,location.href).href;return null}return wo.apply(window,arguments)};
 document.addEventListener('click',function(e){const a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a||a.hasAttribute('download'))return;const h=a.getAttribute('href');if(h&&ext(h)){e.preventDefault();location.href=new URL(h,location.href).href}},true);
 /* زر الرجوع */
 if(P.App)P.App.addListener('backButton',function(){
  try{if(document.querySelector('#layer .scrim')){closeSheet();return}
   if(typeof V!=='undefined'&&V.v&&V.v!=='home'&&V.v!=='login'){const b=document.querySelector('#app .back');if(b){b.click();return}go('home');return}}catch(e){}
  P.App.minimizeApp?P.App.minimizeApp():P.App.exitApp()});
})();
