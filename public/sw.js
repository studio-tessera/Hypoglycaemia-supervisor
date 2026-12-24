// MANAK INSPIRE — Web Push Service Worker
// Handles incoming encrypted push payloads and click routing.

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  if (!event.data) return;

  let payload = {
    title: "MANAK INSPIRE",
    body: "You have a new notification.",
    url: "/notifications",
    tag: "manak-inspire-alert",
    category: "system",
  };

  try {
    const parsed = event.data.json();
    payload = {
      title: parsed.title || payload.title,
      body: parsed.body || parsed.message || payload.body,
      url: parsed.url || parsed.action_url || payload.url,
      tag: parsed.tag || `manak-${parsed.id || Date.now()}`,
      category: parsed.category || payload.category,
    };
  } catch {
    payload.body = event.data.text() || payload.body;
  }

  const options = {
    body: payload.body,
    tag: payload.tag,
    data: { url: payload.url, category: payload.category },
    badge: "/favicon.ico",
    icon: "/favicon.ico",
    requireInteraction: payload.category === "security",
    renotify: true,
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "/notifications";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client && client.url.includes(self.location.origin)) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
