// service worker for push notifications

self.addEventListener("push", (event) => {
  // show notification when push received
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    self.registration.showNotification(data.title || "QueueLess", {
      body: data.body || "Your queue status has changed.",
      tag: data.tag || "queueless-ticket",
      data: { url: data.url || "/" }
    })
  );
});

// open the app when user clicks the notification
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data.url));
});
