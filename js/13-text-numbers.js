/* 1.9.25: في كل حقول النص والملاحظات: الأرقام تتحول تلقائياً إلى 0-9 الإنجليزية، والأرقام الكبيرة تأخذ فواصل الألوف أثناء الكتابة.
   لا يمس: أرقام الهواتف، كلمات السر، الأكواد والروابط، الحقول الرقمية (لها تنسيقها)، التواريخ، الأرقام التي تبدأ بصفر. */
(function(){
  const AR={'٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9','۰':'0','۱':'1','۲':'2','۳':'3','۴':'4','۵':'5','۶':'6','۷':'7','۸':'8','۹':'9','٬':',','٫':'.'};
  const SKIP_TYPE=/^(password|tel|email|url|search|number|file|hidden|checkbox|radio|date|time|range|color)$/i;
  const SKIP_ID=/^(bk|tp-|inv-t|drv-s|adm-q|adm-del|adm-rc|m-pw|j-pw|a-pw|a-ph)/;
  function eligible(el){
    if(!el||el.readOnly||el.disabled||el.dataset.raw)return false;
    const t=el.tagName;if(t!=='TEXTAREA'&&t!=='INPUT')return false;
    if(t==='INPUT'&&SKIP_TYPE.test(el.type||'text'))return false;
    const im=el.getAttribute('inputmode');if(im&&/^(numeric|tel|decimal|email|url|search)$/.test(im))return false;
    if(el.getAttribute('dir')==='ltr'||el.classList.contains('num')||SKIP_ID.test(el.id||''))return false;
    return true}
  function group(s){
    s=s.replace(/[٠-٩۰-۹٬٫]/g,c=>AR[c]);
    return s.replace(/(^|[^\w.,\/:\-])(\d[\d,]*\d|\d)(?![\w\/:\-]|[.,]\d)/g,(m,p,n)=>{
      const d=n.replace(/,/g,'');
      if(d.length<4||d[0]==='0'||(d.length===4&&/^(19|20)/.test(d)))return p+n;
      return p+d.replace(/\B(?=(\d{3})+(?!\d))/g,',')})}
  function fix(el){
    if(!eligible(el))return;const v=el.value,nv=group(v);if(nv===v)return;
    let c=null;try{c=el.selectionStart}catch(e){}
    let keep=c==null?null:v.slice(0,c).replace(/,/g,'').length;
    el.value=nv;
    if(keep!=null){let i=0,n=0;while(i<nv.length&&n<keep){if(nv[i]!==',')n++;i++}
      while(i<nv.length&&nv[i]===',')i++;
      try{el.setSelectionRange(i,i)}catch(e){}}}
  document.addEventListener('input',e=>{if(e.isComposing)return;fix(e.target)},true);
  window.asasTextNums=group;
})();
