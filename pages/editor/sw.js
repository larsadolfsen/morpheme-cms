self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data?.json() ?? {};
  } catch {}
  event.waitUntil(
    self.registration.showNotification(data.title || 'Editor', {
      body: data.body ?? '',
      icon: '/editor/icon-192.png',
      tag: data.tag || 'site',
      data: { to: data.to },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const to = event.notification.data?.to;
  const url = `/editor/${to ? `#${to}` : ''}`;
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((open) => {
      if (!open.length) return self.clients.openWindow(url);
      if (to) open[0].postMessage({ to });
      return open[0].focus();
    }),
  );
});
