// أسس — عامل الخدمة: يحفظ واجهة التطبيق لتفتح بدون إنترنت. البيانات نفسها تُزامَن مع السيرفر من داخل التطبيق.
const V = 'asas-v72';
const SHELL = ['./', './index.html', './manifest.webmanifest',
  './css/01-base.css', './css/02-install-calc.css', './css/03-net-staff.css', './css/04-plans.css', './js/00-sentry.js', './js/01-core.js', './js/02-screens.js', './js/03-receipt-print.js', './js/04-cloud.js', './js/05-version-backup-health.js', './js/06a-monthly-report.js', './js/06b-admin-unified.js', './js/06c-audit-fixes-1121.js', './js/07-install-edit-print.js', './js/08-net-staff-invite.js', './js/09-plans-bell-requests.js', './js/10-more-ui.js', './js/11-audit-fixes-whatsapp.js', './js/12-install-status.js', './js/13-text-numbers.js', './js/14-category-edit.js', './js/15-statement-image.js', './js/16-prior-balance.js', './js/17-admin-invite.js', './js/18-contractors.js', './js/19-error-health.js', './js/20-edit-all-numbers.js', './js/21-support-button.js',  './js/22-admin-card-1945.js', './js/23-security-1946.js', './js/24-trial-card-1947.js', './js/25-view-as-1948.js', './js/26-play-store.js', './js/27-native-bridge.js',
  './icons/icon-192.png', './icons/icon-512.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && !k.startsWith('asas-preview-')).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname.endsWith('sentry-cdn.com') || u.hostname.endsWith('sentry.io')) return; // رصد الأخطاء يذهب للشبكة مباشرة ولا يُحفظ
  if (u.hostname.endsWith('supabase.co')) return; // طلبات البيانات تذهب للسيرفر مباشرة
  if (u.origin === location.origin && u.pathname.includes('/preview/')) return; // النسخة التجريبية لها عامل خدمة خاص
  if (u.origin === location.origin && u.pathname.includes('/welcome/')) return; // صفحة التعريف لا تُحفظ مكان التطبيق
  if (u.origin === location.origin && u.pathname.includes('/privacy/')) return; // سياسة الخصوصية صفحة مستقلة
  const isPage = r.mode === 'navigate';
  if (isPage || u.origin === location.origin) {
    // الشبكة أولاً حتى تصل التحديثات فوراً، والنسخة المحفوظة عند انقطاع الإنترنت
    e.respondWith(fetch(r, isPage ? undefined : { cache: 'no-cache' }).then((res) => { const cp = res.clone(); caches.open(V).then((c) => c.put(isPage ? './' : r, cp)); return res; })
      .catch(() => caches.match(isPage ? './' : r).then((m) => m || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; })));
});
