import { ExpirationPlugin } from "workbox-expiration";
import { createHandlerBoundToURL, getCacheKeyForURL, precacheAndRoute } from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";
import { CacheFirst } from "workbox-strategies";

precacheAndRoute(self.__WB_MANIFEST || []);

// A previously installed app can open a deep link offline using its precached shell.
if (getCacheKeyForURL("/index.html")) {
  const appShell = createHandlerBoundToURL("/index.html");
  registerRoute(new NavigationRoute(async (context) => {
    try {
      return await fetch(context.request);
    } catch {
      return appShell(context);
    }
  }, {
    denylist: [/^\/api(?:\/|\?|$)/, /^\/assets(?:\/|\?|$)/, /\.[a-z0-9]+(?:\?|$)/i],
  }));
}

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// The precache route wins for the app shell. Cache other hashed JS chunks
// only after the user actually opens that feature.
registerRoute(
  ({ sameOrigin, request, url }) =>
    sameOrigin && request.destination === "script" && /^\/assets\/.+-[\w-]+\.js$/.test(url.pathname),
  new CacheFirst({
    cacheName: "optional-pages-v1",
    plugins: [new ExpirationPlugin({ maxEntries: 40, maxAgeSeconds: 30 * 24 * 60 * 60 })],
  }),
);

// Listening for background push events from the browser Push API
self.addEventListener("push", function (event) {
  let title = "⚡ Boss Respawn Alert!";
  let options = {
    body: "An event is starting soon!",
    icon: "/pwa-192x192.png",
    badge: "/pwa-192x192.png",
    vibrate: [200, 100, 200],
    tag: "event-alert",
    renotify: true,
    data: {
      url: "/",
    },
  };

  if (event.data) {
    try {
      const data = event.data.json();

      title = data.title || title;
      if (data.eventId === "clan-pvp") {
        title = title.replace(/ \(\d{1,2}:\d{2}\)$/, "");
      }
      options.body = data.body || options.body;
      options.tag = data.eventId || options.tag;
      options.data.eventId = data.eventId;
    } catch {
      console.warn("⚠️ [SW DEBUG] Payload text fallback:", event.data.text());
      options.body = event.data.text();
    }
  }

  // Keep notification delivery independent of optional foreground synchronization.
  event.waitUntil(
    self.registration.showNotification(title, options).then(async () => {
      try {
        const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
        for (const client of clients) client.postMessage({ type: "PUSH_ALERTS_CHANGED" });
      } catch {
        // Clients still reconcile when the app resumes.
      }
    }),
  );
});

// Handling clicks on the notification banner
self.addEventListener("notificationclick", function (event) {
  event.notification.close();

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(function (clientList) {
        for (const client of clientList) {
          if (client.url && "focus" in client) {
            return client.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow("/");
        }
      }),
  );
});

