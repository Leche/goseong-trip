/* 캐시 먼저 보여주고 뒤에서 새 버전을 받아 둬요. 내용 바꿀 때 VERSION을 올려요. */
const VERSION = "goseong-v2";
const IMG = "goseong-img-v1";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "img/ocean-suite.jpg",
  "fonts/Pretendard-Regular.otf", "fonts/Pretendard-SemiBold.otf", "fonts/Pretendard-Bold.otf"];

self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== IMG).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);

  /* 장소 사진: 한 번 받은 건 저장해 두고 신호가 없어도 보여줘요 */
  if (url.hostname === "search.pstatic.net") {
    e.respondWith(caches.open(IMG).then(async c => {
      const hit = await c.match(e.request.url);
      if (hit) return hit;
      try { const r = await fetch(e.request.url, {mode: "no-cors", referrerPolicy: "no-referrer"}); c.put(e.request.url, r.clone()); return r; }
      catch (err) { return Response.error(); }
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: true});
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
