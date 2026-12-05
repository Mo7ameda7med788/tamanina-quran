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
