// MyOCBook PWA Service Worker（最新データを優先する軽量構成）
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // デフォルトのネットワーク取得をそのまま利用します
});
