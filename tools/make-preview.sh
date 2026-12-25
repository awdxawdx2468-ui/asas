#!/usr/bin/env bash
# يبني مجلد preview/ (النسخة التجريبية) من الملفات الحالية: index.html + css/ + js/
# الاستعمال من جذر الريبو:  bash tools/make-preview.sh
set -euo pipefail
cd "$(dirname "$0")/.."
TS=$(date -u +%Y%m%d%H%M%S)
rm -rf preview/css preview/js
mkdir -p preview/css preview/js
cp css/*.css preview/css/
cp js/*.js preview/js/
python3 - "$TS" <<'PY'
import re,sys
ts=sys.argv[1]
s=open('index.html',encoding='utf8').read()
s=s.replace('<meta name="viewport"','<meta name="robots" content="noindex">\n<meta name="viewport"',1)
s=s.replace('href="icons/','href="../icons/')
s=s.replace('<meta name="apple-mobile-web-app-title" content="أسس">','<meta name="apple-mobile-web-app-title" content="أسس تجريبي">')
s=s.replace('<title>أسس</title>','<title>أسس · نسخة تجريبية</title>')
ban='<div id="pvban" style="position:fixed;z-index:99999;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 78px);background:#B42318;color:#fff;font:700 12px/1.6 Tajawal,system-ui,sans-serif;padding:3px 12px;border-radius:999px;box-shadow:0 2px 8px rgba(0,0,0,.25);pointer-events:none;white-space:nowrap">🧪 نسخة تجريبية · نفس بياناتك الحقيقية</div>'
s=s.replace('<script>if(\'serviceWorker\'',ban+'\n<script>if(\'serviceWorker\'',1)
s=s.replace("register('sw.js')","register('sw.js',{scope:'./'})")
open('preview/index.html','w',encoding='utf8').write(s)
w=open('sw.js',encoding='utf8').read()
w=re.sub(r"const V = '[^']*';","const V = 'asas-preview-%s';"%ts,w)
w=w.replace("'./icons/","'../icons/")
w=w.replace("ks.filter((k) => k !== V && !k.startsWith('asas-preview-'))","ks.filter((k) => k.startsWith('asas-preview-') && k !== V)")
w=re.sub(r"\n  if \(u\.origin === location\.origin && u\.pathname\.includes\('/preview/'\)\) return;[^\n]*","",w)
w=re.sub(r"\n  if \(u\.origin === location\.origin && u\.pathname\.includes\('/welcome/'\)\) return;[^\n]*","",w)
open('preview/sw.js','w',encoding='utf8').write(w)
PY
echo "preview/ جاهز ($TS)"
