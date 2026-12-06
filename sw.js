/* tamanina service worker: web push notifications */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { try { d = { body: e.data.text() }; } catch (e2) { d = {}; } }
  var title = d.title || 'طمأنينة';
  var body = d.body || '';
  var url = d.url || './';
  e.waitUntil(self.registration.showNotification(title, {
    body: body,
    tag: d.tag || 'tam',
    icon: 'apple-touch-icon.png',
    badge: 'apple-touch-icon.png',
    dir: 'rtl',
    lang: 'ar',
    data: { url: url }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url && c.url.indexOf('tamanina-quran') >= 0) {
        if (c.navigate) { c.navigate(url); }
        return c.focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});

/* self-heal: the browser rotated or dropped the subscription — make a new one and register it again */
self.addEventListener('pushsubscriptionchange', function (e) {
  var URL_ = 'https://uyynnamfpppxqyluenoa.supabase.co';
  var KEY = 'sb_publishable_VMQYYnZ4n4OOUHvDSWA40g_NXHlhHCV';
  var VAPID = 'BPtq3s1T5t8wdK2L3f3zs-dTxjO4YLoJ9hpPN9E13CVn3wyzpR0FHCjlm9KD6Hlew3mlRpzh0y45dfcXPhjP7Bs';
  function b64u(s) {
    var p = (s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/');
    var raw = atob(p), out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  var p = (e.oldSubscription && e.oldSubscription.options && e.oldSubscription.options.applicationServerKey)
    ? Promise.resolve(e.oldSubscription.options.applicationServerKey)
    : Promise.resolve(b64u(VAPID));
  e.waitUntil(p.then(function (key) {
    return self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  }).then(function (sub) {
    var j = (sub && typeof sub.toJSON === 'function') ? sub.toJSON() : (sub || {});
    var kk = (j && j.keys) || {};
    var tz = 'UTC';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (err) {}
    return fetch(URL_ + '/rest/v1/push_subs', {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify([{ endpoint: j.endpoint || '', p256dh: kk.p256dh || '', auth: kk.auth || '', tz: tz }])
    });
  }).catch(function () {}));
});
