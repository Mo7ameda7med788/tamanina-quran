// إرسال إشعار بوش لكل المشتركين في موقع طمأنينة
// الاستخدام: node scripts/send-push.mjs --title "عنوان" --body "نص" [--url "https://..."] [--tag tam] [--dry]
import webpush from 'web-push';

const SUPA = 'https://uyynnamfpppxqyluenoa.supabase.co';
const ANON = 'sb_publishable_VMQYYnZ4n4OOUHvDSWA40g_NXHlhHCV';

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  if (i === -1) return def;
  const v = process.argv[i + 1];
  return (v === undefined || v.startsWith('--')) ? true : v;
}

const title = arg('title', 'طمأنينة');
const body = arg('body', '');
const url = arg('url', './');
const tag = arg('tag', 'tam');
const dry = !!arg('dry', false);

// المفتاح العام محفوظ هنا ومطابق للموجود في index.html و sw.js
const PUB = process.env.VAPID_PUBLIC || 'BBL10ZLjBb8b789b_LJzbEQBvoRHN1p0QuDG7kgpeqNJQab6PdxF37NjASND2ChThGQ7tsEt5YZm3tEpwRGaZug';
// المفتاح الخاص: من متغير بيئة، أو من ملف الخزنة المحلي (شوف README-push.md)
const VAULT_FILE = process.env.VAPID_PRIVATE_FILE || '/home/sandbox/.vault/vapid-private-tamanina/password';
function readPriv() {
  if (process.env.VAPID_PRIVATE) return String(process.env.VAPID_PRIVATE).trim();
  try { return require('fs').readFileSync(VAULT_FILE, 'utf8').trim(); } catch (e) { return ''; }
}
const PRIV = readPriv();
if (!PRIV) {
  console.error('مفيش مفتاح خاص. حطّه في الخزنة باسم «VAPID private - tamanina» أو في VAPID_PRIVATE.');
  process.exit(1);
}
webpush.setVapidDetails('mailto:ma6697842@gmail.com', PUB, PRIV);

const res = await fetch(`${SUPA}/rest/v1/push_subs?select=endpoint,p256dh,auth`, {
  headers: { apikey: ANON, Authorization: 'Bearer ' + ANON }
});
if (!res.ok) {
  console.error('فشل قراءة الاشتراكات:', res.status, await res.text());
  process.exit(1);
}
const subs = await res.json();
console.log(`عدد الاشتراكات في الجدول: ${subs.length}`);
if (dry) {
  console.log('تجربة جافة: مفيش إشعاراتبعتت. أول 3 endpoints:');
  subs.slice(0, 3).forEach(s => console.log(' -', s.endpoint.slice(0, 60) + '…'));
  process.exit(0);
}
if (!subs.length) { console.log('مفيش مشتركين، مفيش حاجة تتبعت.'); process.exit(0); }

const payload = JSON.stringify({ title, body, url, tag });
let ok = 0, gone = 0, bad = 0;
for (const s of subs) {
  const sub = { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } };
  try {
    await webpush.sendNotification(sub, payload, { TTL: 86400 });
    ok++;
  } catch (e) {
    const code = e && e.statusCode;
    if (code === 404 || code === 410) gone++;
    else { bad++; console.log('فشل', code, (e && e.body || '').slice(0, 120)); }
  }
}
console.log(`تم الإرسال: نجح ${ok} · اشتراكات منتهية ${gone} · فشل ${bad}`);
