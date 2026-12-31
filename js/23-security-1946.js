/* 1.9.46 — الأمان: سياسة كلمة السر + التحقق بخطوتين (TOTP، اختياري) + بوابة الدخول */

/* ---------- كلمة السر: 6 أحرف على الأقل (والأطول مسموح) ---------- */
const PW_MSG='كلمة السر 6 أحرف على الأقل';
function pwWeak(p){p=String(p||'');return p.length<6}

/* ---------- التحقق بخطوتين ---------- */
const MFA={fid:null,res:null,busy:false};
const mfaDig=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g,'').slice(0,6);
async function mfaFactors(){const{data,error}=await SB.auth.mfa.listFactors();if(error)throw error;return data}
const mfaBox=(h)=>`<div class="scrim"><div class="sheet" role="dialog">${h}</div></div>`;

/* صفحة «المزيد» ← التحقق بخطوتين */
async function mfaOpen(){
  if(MODE!=='cloud'||!SB)return toast('التحقق بخطوتين متاح بعد تسجيل الدخول بحسابك');
  sheet('<h3>🛡️ التحقق بخطوتين</h3><p class="note">لحظة…</p>');
  try{const f=await mfaFactors();const on=(f.totp||[]).find(x=>x.status==='verified');
    if(on)return sheet(`<h3>🛡️ التحقق بخطوتين</h3>
      <div class="card" style="padding:12px 14px;line-height:1.9">الحالة: <b style="color:#0E7A43">مفعّل ✓</b><br><span class="note">عند تسجيل الدخول يُطلب منك رمز من تطبيق المصادقة (Google Authenticator أو ما يماثله) بعد كلمة السر.</span></div>
      <button class="btn ghost" onclick="mfaOff('${on.id}')">إلغاء التحقق بخطوتين</button><button class="btn ghost" onclick="closeSheet()">إغلاق</button>`);
    sheet(`<h3>🛡️ التحقق بخطوتين</h3>
      <p class="note" style="line-height:1.9">حماية إضافية لحسابك: بعد كلمة السر يُطلب منك رمز مكوّن من 6 أرقام يتغيّر كل 30 ثانية من تطبيق المصادقة على هاتفك، فلا يستطيع أحد الدخول إلى حسابك بكلمة السر وحدها.</p>
      <button class="btn y" onclick="mfaStart()">تفعيل التحقق بخطوتين</button><button class="btn ghost" onclick="closeSheet()">إغلاق</button>`)
  }catch(e){sheet('<h3>🛡️ التحقق بخطوتين</h3><p class="note">تعذّر الاتصال، حاول مرة أخرى.</p><button class="btn ghost" onclick="closeSheet()">إغلاق</button>')}}

/* 1.9.65: نسخ آمن: إذا رفض الهاتف النسخ يُحدَّد النص ليُنسخ باليد، ولا يُسجَّل خطأ */
window.safeCopy=function(t,ok,el){const sel=()=>{try{if(el){const r=document.createRange();r.selectNodeContents(el);const g=getSelection();g.removeAllRanges();g.addRange(r)}}catch(e){}toast('حدّد النص وانسخه بيدك')};
  const done=()=>toast(ok||'تم النسخ ✓'),fb=()=>{try{const x=document.createElement('textarea');x.value=t;x.style.cssText='position:fixed;opacity:0';document.body.appendChild(x);x.select();const r=document.execCommand('copy');x.remove();r?done():sel()}catch(e){sel()}};
  try{navigator.clipboard?navigator.clipboard.writeText(t).then(done,fb):fb()}catch(e){fb()}};
async function mfaStart(){
  try{const f=await mfaFactors();for(const x of (f.all||[])){if(x.factor_type==='totp'&&x.status!=='verified')await SB.auth.mfa.unenroll({factorId:x.id})}
    const{data,error}=await SB.auth.mfa.enroll({factorType:'totp',friendlyName:'أسس '+Date.now().toString(36)});if(error)throw error;
    MFA.fid=data.id;const t=data.totp||{};
    sheet(`<h3>🛡️ تفعيل التحقق بخطوتين</h3>
      <p class="note" style="line-height:1.9"><b>1.</b> افتح تطبيق المصادقة على هاتفك (Google Authenticator أو Microsoft Authenticator).<br><b>2.</b> اختر «إضافة حساب» ثم «إدخال مفتاح الإعداد»، والصق المفتاح التالي (أو امسح الرمز المرئي من هاتف آخر).</p>
      <div style="text-align:center;margin:6px 0"><img alt="رمز الاستجابة السريعة" src="${esc(t.qr_code||'')}" width="168" height="168" style="background:#fff;border-radius:12px;padding:6px"></div>
      <div class="card" style="padding:10px 12px"><div class="note" style="margin:0 0 4px">مفتاح الإعداد</div><b class="num" dir="ltr" style="word-break:break-all;user-select:all;font-size:15px">${esc(t.secret||'')}</b></div>
      <button class="btn ghost" onclick="safeCopy(${esc(J(t.secret||''))},'تم نسخ المفتاح ✓',this.previousElementSibling.querySelector('b'))">نسخ المفتاح</button>
      <p class="note"><b>3.</b> اكتب الرمز المكوّن من 6 أرقام الظاهر في التطبيق:</p>
      <div class="fld"><div class="bx"><label for="mfa-c">رمز التحقق</label><input id="mfa-c" class="num" inputmode="numeric" autocomplete="one-time-code" maxlength="6" dir="ltr" style="text-align:center;letter-spacing:6px;font-size:20px" oninput="this.value=mfaDig(this.value)" onkeydown="if(event.key==='Enter')mfaConfirm()"></div></div>
      <div class="auth-err" id="mfa-e" style="display:none"></div>
      <button class="btn y" id="mfa-go" onclick="mfaConfirm()">تأكيد وتفعيل</button><button class="btn ghost" onclick="mfaCancelEnroll()">إلغاء</button>`)
  }catch(e){toast('تعذّر بدء التفعيل، حاول مرة أخرى')}}
async function mfaCancelEnroll(){try{if(MFA.fid)await SB.auth.mfa.unenroll({factorId:MFA.fid})}catch(e){}MFA.fid=null;closeSheet()}
async function mfaConfirm(){if(MFA.busy)return;const c=mfaDig($('#mfa-c').value),er=$('#mfa-e');
  if(c.length!==6){er.textContent='اكتب الرمز المكوّن من 6 أرقام';er.style.display='';return}
  MFA.busy=true;const b=$('#mfa-go');if(b){b.disabled=true;b.textContent='لحظة…'}
  try{const{error}=await SB.auth.mfa.challengeAndVerify({factorId:MFA.fid,code:c});if(error)throw error;MFA.fid=null;MFA.busy=false;
    sheet(`<h3>تم تفعيل التحقق بخطوتين ✓</h3><p class="note" style="line-height:1.9">من الآن، عند تسجيل الدخول يُطلب منك رمز من التطبيق بعد كلمة السر. احتفظ بمفتاح الإعداد في مكان آمن: إن فقدت هاتفك تواصل معنا لإعادة ضبط حسابك.</p><button class="btn y" onclick="closeSheet();render()">تم</button>`)
  }catch(e){MFA.busy=false;if(b){b.disabled=false;b.textContent='تأكيد وتفعيل'}er.textContent='الرمز غير صحيح أو انتهت صلاحيته، حاول مرة أخرى';er.style.display=''}}
function mfaOff(id){sheet(`<h3>إلغاء التحقق بخطوتين؟</h3><p class="note" style="line-height:1.9">سيصبح الدخول بكلمة السر وحدها، وهذا أقل أماناً. لتأكيد الإلغاء اكتب رمزاً حالياً من التطبيق:</p>
  <div class="fld"><div class="bx"><label for="mfa-c">رمز التحقق</label><input id="mfa-c" class="num" inputmode="numeric" autocomplete="one-time-code" maxlength="6" dir="ltr" style="text-align:center;letter-spacing:6px;font-size:20px" oninput="this.value=mfaDig(this.value)"></div></div>
  <div class="auth-err" id="mfa-e" style="display:none"></div>
  <button class="btn y" style="background:#B42318;color:#fff" onclick="mfaOffGo('${id}')">إلغاء التفعيل</button><button class="btn ghost" onclick="closeSheet()">رجوع</button>`)}
async function mfaOffGo(id){const c=mfaDig($('#mfa-c').value),er=$('#mfa-e');if(c.length!==6){er.textContent='اكتب الرمز المكوّن من 6 أرقام';er.style.display='';return}
  try{const v=await SB.auth.mfa.challengeAndVerify({factorId:id,code:c});if(v.error)throw v.error;const u=await SB.auth.mfa.unenroll({factorId:id});if(u.error)throw u.error;closeSheet();toast('أُلغي التحقق بخطوتين');render()}
  catch(e){er.textContent='الرمز غير صحيح أو انتهت صلاحيته';er.style.display=''}}

/* بوابة الدخول: أي جلسة مستوى 1 لحساب مفعّل عليه التحقق بخطوتين تحتاج الرمز قبل دخول التطبيق (تسجيل الدخول، فتح التطبيق من جديد، مفتاح الآيفون) */
async function mfaGate(){
  try{const a=await SB.auth.mfa.getAuthenticatorAssuranceLevel();if(a.error)return false;const d=a.data||{};
    if(d.nextLevel!=='aal2'||d.currentLevel==='aal2')return true;
    const f=await mfaFactors();const t=(f.totp||[]).find(x=>x.status==='verified');if(!t)return true;
    return await new Promise(res=>{MFA.res=res;MFA.fid=t.id;
      $('#layer').innerHTML=mfaBox(`<h3>🛡️ التحقق بخطوتين</h3><p class="note" style="line-height:1.9">اكتب الرمز المكوّن من 6 أرقام الظاهر في تطبيق المصادقة على هاتفك.</p>
        <div class="fld"><div class="bx"><label for="mfa-c">رمز التحقق</label><input id="mfa-c" class="num" inputmode="numeric" autocomplete="one-time-code" maxlength="6" dir="ltr" style="text-align:center;letter-spacing:6px;font-size:20px" oninput="this.value=mfaDig(this.value)" onkeydown="if(event.key==='Enter')mfaGateGo()"></div></div>
        <div class="auth-err" id="mfa-e" style="display:none"></div>
        <button class="btn y" id="mfa-go" onclick="mfaGateGo()">تأكيد</button><button class="btn ghost" onclick="mfaGateNo()">إلغاء وتسجيل الخروج</button>`);
      setTimeout(()=>{const i=$('#mfa-c');if(i)i.focus()},150)})
  }catch(e){return false}}
async function mfaGateGo(){if(MFA.busy)return;const c=mfaDig($('#mfa-c').value),er=$('#mfa-e');
  if(c.length!==6){er.textContent='اكتب الرمز المكوّن من 6 أرقام';er.style.display='';return}
  MFA.busy=true;const b=$('#mfa-go');if(b){b.disabled=true;b.textContent='لحظة…'}
  try{const{error}=await SB.auth.mfa.challengeAndVerify({factorId:MFA.fid,code:c});if(error)throw error;MFA.busy=false;$('#layer').innerHTML='';const r=MFA.res;MFA.res=null;r&&r(true)}
  catch(e){MFA.busy=false;if(b){b.disabled=false;b.textContent='تأكيد'}er.textContent='الرمز غير صحيح أو انتهت صلاحيته، حاول مرة أخرى';er.style.display=''}}
async function mfaGateNo(){$('#layer').innerHTML='';const r=MFA.res;MFA.res=null;r&&r(false)}

/* ربط البوابة بدخول التطبيق السحابي (الدخول دون إنترنت بجلسة محفوظة لا يتغيّر) */
(function(){if(typeof enterCloud!=='function')return;const _ec=enterCloud;
  enterCloud=async function(offUid){
    if(!offUid&&HAS_CLOUD&&SB){
      const ok=await mfaGate();
      if(!ok){try{await SB.auth.signOut()}catch(e){}AUTH.busy=false;AUTH.err='لم يكتمل التحقق بخطوتين.';return toLogin()}}
    return _ec.apply(this,arguments)}})();
