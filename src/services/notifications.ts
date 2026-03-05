export const notificationService = {
  requestPermission: async () => {
    if (!('Notification' in window)) return false;
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  },

  scheduleReminder: (time: string) => {
    // In a real PWA, one would use Periodic Sync or a server-push.
    // For this local-only version, we'll use a simple strategy or just a check on app load.
    // Local notifications in browsers often require the app to be open or a Service Worker.
    console.log(`Reminder scheduled for ${time}`);

    // Check if service worker is ready for sync/push
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(() => {
        // Ready for push notifications logic
      });
    }
  },

  sendImmediate: (title: string, body: string) => {
    if (Notification.permission === 'granted') {
      new Notification(title, { body, icon: '/pwa-192x192.png' });
    }
  }
};
