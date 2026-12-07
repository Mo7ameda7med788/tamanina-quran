// إرسال إشعار بوش لكل المشتركين في موقع طمأنينة
// الاستخدام: node scripts/send-push.mjs --title "عنوان" --body "نص" [--url "https://..."] [--tag tam] [--dry]
// المفتاح الخاص: VAPID_PRIVATE أو VAPID_PRIVATE_FILE
// مفتاح الخدمة (لازم لقراءة الجدول): SUPABASE_SERVICE_ROLE أو SUPABASE_SERVICE_ROLE_FILE
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const webpush = require('web-push');
const fs = require('fs');

const SUPA = 'https://uyynnamfpppxqyluenoa.supabase.co';

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  if (i === -1) return def;
  const v = process.argv[i + 1];
  return (v === undefined || v.startsWith('--')) ? true : v;
}
function readEnvOrFile(valName, fileEnv) {
  if (process.env[valName]) return String(process.env[valName]).trim();
  const f = process.env[fileEnv];
  if (f) { try { return fs.readFileSync(f, 'utf8').trim(); } catch (e) {} }
  return '';
}

const title = arg('title', 'طمأنينة');
const body = arg('body', '');
const url = arg('url', './');
const tag = arg('tag', 'tam');
const dry = !!arg('dry', false);

const PUB = process.env.VAPID_PUBLIC || 'BBL10ZLjBb8b789b_LJzbEQBvoRHN1p0QuDG7kgpeqNJQab6PdxF37NjASND2ChThGQ7tsEt5YZm3tEpwRGaZug';
const PRIV = readEnvOrFile('VAPID_PRIVATE', 'VAPID_PRIVATE_FILE');
if (!PRIV) {
  console.error('مفيش مفتاح VAPID خاص. حطّه في VAPID_PRIVATE أو VAPID_PRIVATE_FILE.');
  process.exit(1);
}
// قراءة جدول الاشتراكات محتاجة مفتاح الخدمة، المفتاح العام مش بيكفي (RLS)
const SERVICE = readEnvOrFile('SUPABASE_SERVICE_ROLE', 'SUPABASE_SERVICE_ROLE_FILE');
if (!SERVICE) {
  console.error('مفيش مفتاح خدمة. حطّه في SUPABASE_SERVICE_ROLE أو SUPABASE_SERVICE_ROLE_FILE.');
  process.exit(1);
}
webpush.setVapidDetails('mailto:ma6697842@gmail.com', PUB, PRIV);

const res = await fetch(`${SUPA}/rest/v1/push_subs?select=endpoint,p256dh,auth`, {
  headers: { apikey: SERVICE, Authorization: 'Bearer ' + SERVICE }
});
if (!res.ok) {
  console.error('فشل قراءة الاشتراكات:', res.status, await res.text());
  process.exit(1);
}
const subs = await res.json();
console.log(`عدد الاشتراكات في الجدول: ${subs.length}`);
if (dry) {
  console.log('تجربة جافة: مفيش إشعارات اتبعتت. أول 3 endpoints:');
  subs.slice(0, 3).forEach(s => console.log(' -', s.endpoint.slice(0, 60) + '…'));
  process.exit(0);
}
if (!subs.length) { console.log('مفيش مشتركين، مفيش حاجة تتبعت.'); process.exit(0); }

const payload = JSON.stringify({ title, body, url, tag });
let ok = 0, gone = 0, bad = 0;
const dead = [];
for (const s of subs) {
  const sub = { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } };
  try {
    await webpush.sendNotification(sub, payload, { TTL: 86400 });
    ok++;
  } catch (e) {
    const code = e && e.statusCode;
    if (code === 404 || code === 410) { gone++; dead.push(s.endpoint); }
    else { bad++; console.log('فشل', code, (e && e.body || '').slice(0, 120)); }
  }
}
// تنظيف الاشتراكات الميتة
for (const ep of dead) {
  await fetch(`${SUPA}/rest/v1/push_subs?endpoint=eq.${encodeURIComponent(ep)}`, {
    method: 'DELETE', headers: { apikey: SERVICE, Authorization: 'Bearer ' + SERVICE, Prefer: 'return=minimal' }
  }).catch(() => {});
}
console.log(`تم الإرسال: نجح ${ok} · اشتراكات منتهية اتمسحت ${gone} · فشل ${bad}`);
if (bad) console.log('ملاحظة: فشل 403 معناه اشتراك قديم بمفتاح قديم — بيتصلح لوحده أول ما صاحبه يفتح الموقع.');
