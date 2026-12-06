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

/* self-heal: the browser rotated or dropped the subscription.
   The new subscription takes over the old row's wird + kahf settings, so reminders keep working
   with the same times. The service worker cannot read localStorage, so the copy happens on the
   server: push_subs_renew(old endpoint, new endpoint, keys, tz) copies the settings across.
   If that call fails for any reason we still register the plain row, and any open page is told
   to re-save with its stored settings. */
self.addEventListener('pushsubscriptionchange', function (e) {
  var URL_ = 'https://uyynnamfpppxqyluenoa.supabase.co';
  var KEY = 'sb_publishable_VMQYYnZ4n4OOUHvDSWA40g_NXHlhHCV';
  var VAPID = 'BG2I83z51j18RU5WXER4s4mIds2Z2YhL0lgvVMfofIlv9dKau1LbNE7F6SCCAwnKoOPCCVDUkffEJdc73km6YrY';
  var oldEnd = (e.oldSubscription && e.oldSubscription.endpoint) || '';
  function b64u(s) {
    var p = (s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/');
    var raw = atob(p), out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function tzName() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (err) { return 'UTC'; }
  }
  function plainRow(j, kk, tz) {
    return fetch(URL_ + '/rest/v1/push_subs', {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify([{ endpoint: j.endpoint || '', p256dh: kk.p256dh || '', auth: kk.auth || '', tz: tz }])
    });
  }
  var p = (e.oldSubscription && e.oldSubscription.options && e.oldSubscription.options.applicationServerKey)
    ? Promise.resolve(e.oldSubscription.options.applicationServerKey)
    : Promise.resolve(b64u(VAPID));
  e.waitUntil(p.then(function (key) {
    return self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  }).then(function (sub) {
    var j = (sub && typeof sub.toJSON === 'function') ? sub.toJSON() : (sub || {});
    var kk = (j && j.keys) || {};
    var tz = tzName();
    return fetch(URL_ + '/rest/v1/rpc/push_subs_renew', {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_old: oldEnd, p_new: j.endpoint || '', p_p256dh: kk.p256dh || '', p_auth: kk.auth || '', p_tz: tz })
    }).then(function (r) {
      if (!r.ok) throw new Error('renew ' + r.status);
      return r.json();
    }).catch(function () {
      return plainRow(j, kk, tz);
    }).then(function () {
      return self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        try { list[i].postMessage({ type: 'tam-subscription-renewed' }); } catch (err) {}
      }
    });
  }).catch(function () {}));
});

/* PWA: pass-through fetch handler (Chrome needs a fetch listener for installability).
   Does not cache or alter any request. */
self.addEventListener("fetch", function () {});
