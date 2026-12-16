// Avisos de Chup Chup: los añade el service worker que genera vite-plugin-pwa (workbox.importScripts).

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { cuerpo: e.data && e.data.text() }; }
  const reloj = (d.tag || '').startsWith('reloj-');
  e.waitUntil((async () => {
    // Con la app a la vista, el temporizador ya suena en ella: no hace falta otro aviso.
    const ventanas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (reloj && ventanas.some((v) => v.visibilityState === 'visible')) return;
    await self.registration.showNotification(d.titulo || 'Chup Chup', {
      body: d.cuerpo || '',
      tag: d.tag || undefined,
      renotify: !!d.tag,
      requireInteraction: reloj,
      vibrate: reloj ? [300, 150, 300, 150, 300] : undefined,
      icon: '/icono-192.png',
      data: { url: d.url || '/' },
    });
  })());
});

// Al tocar un aviso (también los de los temporizadores que pone la propia app), se abre donde toca.
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil((async () => {
    const ventanas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const v = ventanas.find((x) => x.url.startsWith(self.location.origin));
    if (v) {
      await v.focus();
      // La app abierta cambia de pantalla sin recargar.
      const u = new URL(url);
      v.postMessage({ tipo: 'cc-ir', a: u.pathname + u.search });
    } else {
      await self.clients.openWindow(url);
    }
  })());
});
