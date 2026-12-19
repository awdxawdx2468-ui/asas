#!/usr/bin/env bash
# يجهّز مشروع Android (Capacitor) من ملفات الموقع. الاستعمال من مجلد android-app:  bash build-android.sh
# المتغير RELEASE_CODE: رقم الإصدار (versionCode) لبناء المتجر.
set -euo pipefail
npm init -y >/dev/null
# التطبيق كاملاً داخل الملف (يعمل بدون إنترنت): ملفات الموقع بدون عامل الخدمة والنسخة التجريبية والصفحات الجانبية
rm -rf www && mkdir www
cp -r ../index.html ../css ../js ../lib ../icons ../manifest.webmanifest www/
# مكتبة Supabase داخل التطبيق أيضاً (حتى يفتح بدون إنترنت)
SB=https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js
curl -fsSL "$SB" -o www/supabase.min.js && test -s www/supabase.min.js
python3 - <<'PY'
import re
s=open('www/index.html',encoding='utf8').read()
s,n=re.subn(r'<script src="https://cdn\.jsdelivr\.net/npm/@supabase/supabase-js@2\.45\.4/dist/umd/supabase\.min\.js"[^>]*></script>','<script src="supabase.min.js"></script>',s)
assert n==1,'supabase tag not found'
open('www/index.html','w',encoding='utf8').write(s)
PY
grep -c 'src="supabase.min.js"' www/index.html
# Capacitor مثبّت على النسخة 8 (9 لم تُجرَّب) حتى لا ينكسر البناء فجأة
npm i @capacitor/core@8 @capacitor/cli@8 @capacitor/android@8 @capacitor/app@8 @capacitor/share@8 @capacitor/filesystem@8
npx cap add android
sudo apt-get install -y imagemagick >/dev/null
for d in mdpi:48 hdpi:72 xhdpi:96 xxhdpi:144 xxxhdpi:192; do
  n=${d%%:*}; s=${d##*:}
  for f in ic_launcher ic_launcher_round ic_launcher_foreground; do
    convert icon-512.png -resize ${s}x${s} android/app/src/main/res/mipmap-$n/$f.png
  done
done
rm -f android/app/src/main/res/mipmap-anydpi-v26/*.xml
if [ -n "${RELEASE_CODE:-}" ]; then
  APP_V=$(grep -o "var APP_V='[0-9.]*'" ../js/05-version-backup-health.js | grep -o "[0-9][0-9.]*")
  sed -i "s/versionCode 1/versionCode ${RELEASE_CODE}/; s/versionName \"1.0\"/versionName \"${APP_V}\"/" android/app/build.gradle
  grep -n "versionCode\|versionName" android/app/build.gradle
fi
npx cap sync android
