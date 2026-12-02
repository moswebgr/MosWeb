self.addEventListener('push', (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch { payload = { body: event.data?.text() || '' }; }
  const title = payload.title || 'Νέο άρθρο στο MOSWEB';
  const options = {
    body: payload.body || 'Δημοσιεύτηκε νέο άρθρο. Δες το στο MOSWEB.gr.',
    icon: '/mosweb-logo.png',
    badge: '/favicon.svg',
    data: { url: payload.url || '/' },
    tag: payload.tag || 'mosweb-new-article',
    renotify: false,
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/', self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) {
      if (client.url.startsWith(self.location.origin) && 'focus' in client) {
        await client.navigate(target);
        return client.focus();
      }
    }
    return clients.openWindow(target);
  })());
});
