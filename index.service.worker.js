// Godot PWA Service Worker — hardened for iOS Safari / Home Screen PWA
// Large binaries (.pck, .wasm) bypass the Service Worker completely so iOS WebKit
// never deadlocks on response.clone() + Cache Storage quota or mid-load SW takeovers.
const CACHE_VERSION = '1798179685|3819488-v15-4';
const CACHE_PREFIX = '큐브 마을 하늘 점프-sw-cache-';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;
const OFFLINE_URL = 'index.offline.html';
const CACHED_FILES = [
	'index.offline.html',
	'index.icon.png',
	'index.apple-touch-icon.png',
	'icon-192.png',
	'icon-512.png',
];

self.addEventListener('install', (event) => {
	self.skipWaiting();
	event.waitUntil(
		caches.open(CACHE_NAME)
			.then((cache) => cache.addAll(CACHED_FILES))
			.catch(() => {})
	);
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches.keys().then((keys) => Promise.all(
			keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k))
		)).catch(() => {})
	);
});

self.addEventListener('fetch', (event) => {
	const req = event.request;
	if (req.method !== 'GET') return;
	const url = req.url || '';
	// Bypass SW completely for large Godot binaries and scripts — let native HTTP cache stream them cleanly
	if (/\.(pck|wasm|js|ttf|png|ico|webmanifest)(\?|$)/i.test(url)) {
		return;
	}
	if (req.mode === 'navigate') {
		event.respondWith(
			fetch(req).catch(() => caches.match(OFFLINE_URL))
		);
	}
});
