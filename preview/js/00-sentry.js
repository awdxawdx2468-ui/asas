/* ===== رصد الأخطاء عبر Sentry (1.9.42) — أخطاء فقط وبخصوصية كاملة =====
   لا Session Replay ولا Tracing ولا Logs ولا Breadcrumbs ولا PII.
   يُبنى الحدث من جديد ولا يخرج منه إلا: نوع الخطأ، رسالته المنقّاة، المسار البرمجي (stack)، الإصدار، الشاشة، والدور.
   فشل تحميل Sentry (أوفلاين/حجب) لا يؤثر على التطبيق. */
(function(){
  var NOISE=/ResizeObserver loop|ResizeObserver|^Script error\.?$|Non-Error (promise rejection|exception)|Failed to fetch|Load failed|NetworkError|Network request failed|The network connection was lost|The operation was aborted|AbortError|cancelled|Importing a module script failed|Java object is gone|webkit-masked-url|__gCrWeb|chrome-extension|moz-extension|safari-extension/i;
  /* تنقية النص: أرقام (مبالغ/هواتف) وبريد وحروف عربية (أسماء/نصوص مدخلة) ورموز طويلة (توكن) */
  function clean(s){
    s=String(s==null?'':s);
    s=s.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g,'<email>')
       .replace(/[A-Za-z0-9_\-]{24,}/g,'<token>')
       .replace(/[؀-ۿݐ-ݿ][؀-ۿݐ-ݿ\sً-ٟ]*/g,'<ar>')
       .replace(/[0-9٠-٩۰-۹]+/g,'#');
    return s.slice(0,300);
  }
  function cleanFile(f){f=String(f||'');try{var u=new URL(f,location.href);return u.origin===location.origin?u.pathname.replace(/^.*\/(?=js\/|css\/|sw\.js)/,''):u.hostname}catch(e){return f.split(/[?#]/)[0].slice(0,120)}}
  function env(){var h=location.hostname,p=location.pathname;return h==='localhost'||h==='127.0.0.1'?'test':(p.indexOf('/preview/')>=0?'preview':'production')}
  function role(){try{if(typeof MODE!=='undefined'&&MODE==='cloud'&&typeof ME!=='undefined'&&ME&&ME.role&&ME.role!=='owner')return'assistant'}catch(e){}return'engineer'}
  function screen(){try{return(typeof V!=='undefined'&&V&&V.v)||'start'}catch(e){return'start'}}
  window.__sentryScrub=function(ev){
    try{
      var ex=ev&&ev.exception&&ev.exception.values&&ev.exception.values[0];
      var text=(ex&&(ex.type+': '+ex.value))||ev&&ev.message||'';
      if(NOISE.test(text))return null;
      var out={event_id:ev.event_id,timestamp:ev.timestamp,platform:'javascript',level:ev.level||'error',
        release:'asas@'+(window.APP_V||'unknown'),environment:env(),
        tags:{screen:screen(),role:role()},sdk:ev.sdk};
      if(ex){
        var fr=((ex.stacktrace&&ex.stacktrace.frames)||[]).map(function(f){return{filename:cleanFile(f.filename||f.abs_path),function:f['function'],lineno:f.lineno,colno:f.colno,in_app:f.in_app}});
        out.exception={values:[{type:clean(ex.type),value:clean(ex.value),mechanism:ex.mechanism&&{type:ex.mechanism.type,handled:ex.mechanism.handled},stacktrace:fr.length?{frames:fr}:undefined}]};
      }else out.message=clean(ev.message);
      return out;
    }catch(e){return null}
  };
  window.sentryOnLoad=function(){
    try{
      Sentry.init({
        sendDefaultPii:false,
        maxBreadcrumbs:0,
        sendClientReports:false,
        tracesSampleRate:0,
        replaysSessionSampleRate:0,replaysOnErrorSampleRate:0,
        allowUrls:[location.origin],
        ignoreErrors:[/ResizeObserver/,/^Script error\.?$/,/Non-Error (promise rejection|exception)/,/Failed to fetch/,/Load failed/,/NetworkError/],
        integrations:function(d){return d.filter(function(i){return!/Replay|Tracing|Feedback|Breadcrumbs|HttpContext|BrowserSession|ContextLines|Profiling|Spotlight|Logs|HttpClient|CaptureConsole/i.test(i.name)})},
        beforeBreadcrumb:function(){return null},
        beforeSend:function(ev){return window.__sentryScrub(ev)}
      });
    }catch(e){}
  };
})();
/* اختبار يدوي: 5 ضغطات خلال 4 ثوانٍ على رقم الإصدار في «المزيد» ترسل خطأ تجريبياً بلا بيانات */
(function(){var n=0,t=0;window.sentryTap=function(){var now=Date.now();if(now-t>4000)n=0;t=now;if(++n<5)return;n=0;
  var ok=false;try{if(window.Sentry&&Sentry.captureException){Sentry.captureException(new Error('Sentry live test'));ok=true}}catch(e){}
  try{toast(ok?'أُرسل اختبار إلى نظام الرصد':'نظام الرصد غير متاح حالياً')}catch(e){}}})();
