'use strict';
/* ===== 1.9.29: لوحة الإدارة — «إرسال دعوة» لمهندس (مثل مندوبي) =====
   رسالة بالفصحى فيها رابط صفحة الترحيب (المشاكل التي يحلّها أسس) ومنها يسجّل المهندس. لا كلمة سر ولا رمز دخول في الرابط. */
const WELCOME_URL='https://awdxawdx2468-ui.github.io/asas/welcome/';
TPL_D.inv='السلام عليكم أستاذ {الاسم}\nهل تعلم أن هناك 15 مشكلة يواجهها كل مهندس مشرف في الموقع، وقد يكلّفه مبلغٌ واحد ينسى تسجيله الكثير؟\n«أسس» نظام لحسابات المشاريع للمهندسين: يوثّق دفعات الزبون ومصاريف الموقع مع صور الوصولات، ويحسب أتعابك وصافي أرباحك، ويُصدر كشوفاً باسم شركتك.\nشاهد المشاكل التي يحلّها «أسس»، ومن الصفحة نفسها اضغط «جرّب مجاناً» وسجّل برقم هاتفك 👇\n{الرابط}';
TPL_N.inv='دعوة مهندس جديد';
function invText(){const n=($('#iv-n')&&$('#iv-n').value.trim())||'';
  return tplGet('inv').replace(/ ?\{الاسم\}/g,n?' '+n:'').replace(/\{الرابط\}/g,WELCOME_URL).replace(/\{[^}]+\}/g,'')}
function invPaint(){const p=$('#iv-pv');if(p)p.textContent=invText()}
function inviteSheet(){sheet(shd('✉️ إرسال دعوة لمهندس','رسالة فيها رابط صفحة المشاكل التي يحلّها أسس، ومنها يسجّل حسابه بنفسه. تُرسَل بالواتساب أو تنسخها وترسلها يدوياً.')+`
   ${fin('iv-n','اسم المهندس (اختياري)','','oninput="invPaint()" placeholder="مثلاً: علي"')}
   <div class="fld" style="box-shadow:none;background:var(--soft);margin:0"><div class="bx"><label for="iv-ph">رقم واتساب المهندس (اختياري)</label><input id="iv-ph" class="num" inputmode="tel" placeholder="${ccPh('964')}" style="text-align:right"></div>${ccPick('iv-ph','964')}</div>
   <div class="stopt" style="background:var(--soft)"><b>نص الرسالة</b><div id="iv-pv" style="unicode-bidi:plaintext;text-align:start;white-space:pre-wrap;font-size:14px;line-height:1.8;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px"></div>
    <p class="note" style="margin:0">تعدّل النص من «الأدوات» ← «قوالب الرسائل» ← «دعوة مهندس جديد».</p></div>
   <button class="btn" style="background:#1FAF5A;color:#fff" onclick="invWa()">واتساب</button>
   <button class="btn ghost" onclick="copyTxt(invText(),'تم نسخ الرسالة ✓')">نسخ الرسالة</button>
   <button class="btn ghost" onclick="copyTxt(WELCOME_URL,'تم نسخ الرابط ✓')">نسخ الرابط فقط</button>
   <button class="btn ghost" onclick="closeSheet()">إغلاق</button>`);invPaint()}
function invWa(){const v=$('#iv-ph').value.trim();let n='';if(v){const p=normPhone(v,ccOf('iv-ph'));if(!p)return toast(phErr('iv-ph'));n=waNum(phoneDisp(p))}
  const u='https://wa.me/'+n+'?text='+encodeURIComponent(invText());const w=window.open(u,'_blank','noopener');if(!w)location.href=u}
/* زر واضح أعلى لوحة الإدارة + أداة في قائمة الأدوات */
TOOLS.unshift(['inv','✉️','إرسال دعوة لمهندس','رابط صفحة المشاكل التي يحلّها أسس، بالواتساب أو بالنسخ']);
{const _to=toolOpen;toolOpen=function(k){if(k==='inv')return inviteSheet();return _to(k)}}
{const _va=VIEWS.admin;VIEWS.admin=function(){const h=_va.apply(this,arguments);if(!ADM.orgs)return h;
  return h.replace('<div class="atabs">','<button class="btn y" style="margin:0 0 12px" onclick="inviteSheet()">✉️ إرسال دعوة لمهندس</button><div class="atabs">')}}

/* 1.9.29: أسعار «فرد» الجديدة (15/75/100 ألف). التفعيل من لوحة الإدارة يرسل المبلغ المحسوب هنا،
   حتى يُسجَّل بالسعر الجديد بدون تعديل دالة الخادم (التي تحمل الأسعار القديمة كافتراضي). */
{const _at=admTry;admTry=function(b){try{if(b&&b.action==='activate'&&!(+b.amount>0)){const o=(ADM.orgs||[]).find(x=>x.id===b.org_id);
  if(!orgUsd(o))b=Object.assign({},b,{amount:withOrg(o,()=>planPrice(b.plan,b.months,b.extra_eng||0,b.extra_asst||0))})}}catch(e){}return _at(b)}}
