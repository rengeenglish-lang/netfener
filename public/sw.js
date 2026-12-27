/* Netfener service worker: shows push notifications and opens the right page when tapped. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  if (!event.data) return;
  let data = {};
  try {
    data = event.data.json();
  } catch {
    data = { title: "Netfener", body: event.data.text() };
  }
  event.waitUntil(
    self.registration.showNotification(data.title || "Netfener", {
      body: data.body || "",
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: data.tag || undefined,
      data: { url: data.url || "/dashboard/notifications" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/dashboard/notifications", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (list) => {
      // The page is already open: just bring it forward.
      for (const client of list) {
        if (client.url === url && "focus" in client) return client.focus();
      }
      // Netfener (the app or a tab) is open on another page: open the notification's page there.
      for (const client of list) {
        if (new URL(client.url).origin === self.location.origin && "navigate" in client) {
          try {
            const moved = await client.navigate(url);
            if (moved) return moved.focus();
          } catch {
            /* fall through to a new window */
          }
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});

/* The browser renewed this phone's subscription: tell the server, so notifications keep arriving. */
self.addEventListener("pushsubscriptionchange", (event) => {
  const old = event.oldSubscription;
  const options = old?.options ?? { userVisibleOnly: true };
  event.waitUntil(
    (event.newSubscription ? Promise.resolve(event.newSubscription) : self.registration.pushManager.subscribe(options)).then((sub) => {
      if (!old || !sub) return undefined;
      return fetch("/api/push/resubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldEndpoint: old.endpoint, subscription: sub.toJSON() }),
      });
    }).catch(() => undefined),
  );
});
