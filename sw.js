/* Service worker: fa funzionare il calendario anche offline.
   Strategia: prima prova la rete (così le modifiche di Luca arrivano subito),
   se non c'è connessione usa la copia salvata. */

importScripts('contenuti.js'); // per sapere quali foto/file scaricare in anticipo

const CACHE = 'avvento-v46'; // cambia il numero se vuoi forzare la pulizia della cache

const BASE = [
  './', 'index.html', 'style.css', 'app.js', 'giochi.js', 'contenuti.js', 'cancello.js', 'nuvola.js',
  'manifest.webmanifest', 'media/suoni/pioggia.mp3', 'media/suoni/pioggia-b.mp3', 'media/suoni/pioggia-c.mp3', 'media/suoni/fuoco.mp3', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'
];

// Tutti i file multimediali citati in contenuti.js (video esclusi: sono pesanti)
function fileMedia() {
  const trovati = new Set();
  for (const g of GIORNI) {
    for (const b of (g.blocchi || [g])) {
      if (b.tipo === 'video') continue;
      if (b.src) trovati.add(b.src);
      if (b.faccia) trovati.add(b.faccia);
      if (b.foto) trovati.add(b.foto);
      if (Array.isArray(b.immagini)) b.immagini.forEach(i => trovati.add(i));
    }
  }
  // foto fisse del gioco a orde (se un file non esiste viene semplicemente saltato)
  ['giocatore', 'fantasma', 'pipistrello', 'troll', 'mago', 'sciame', 'bomba', 'blob', 'orco', 'drago', 'krampus', 'pupazzo', 'robot']
    .forEach(n => trovati.add(`media/orda/${n}.jpg`));
  for (let i = 1; i <= 10; i++) trovati.add(`media/fratelli/ospite-${i}.jpg`);                            // foto dei fratelli (gioco della tavolata)
  for (const g of GIORNI) for (const b of (g.blocchi || [g])) if (Array.isArray(b.fratelli)) b.fratelli.forEach(f => { if (f && f.foto) trovati.add(f.foto); else if (typeof f === 'string') trovati.add(f); });
  trovati.add('media/albero3d.bin'); trovati.add('media/albero.jpg');                              // foto dell'albero in ASCII (se c'è)
  return [...trovati].filter(s => !/^https?:/i.test(s));
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(BASE);
    await Promise.allSettled(fileMedia().map(f => cache.add(f))); // un file mancante non blocca tutto
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.origin !== location.origin) return;                        // YouTube, link esterni: non toccare
  if (r.headers.has('range') || r.destination === 'video' || r.destination === 'audio') return; // Safari + video: meglio lasciare fare alla rete

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const risposta = await fetch(r, { cache: 'no-cache' });
      if (risposta.ok) cache.put(r, risposta.clone());
      return risposta;
    } catch (err) {
      const copia = await cache.match(r, { ignoreSearch: true });
      if (copia) return copia;
      if (r.mode === 'navigate') return (await cache.match('index.html')) || Response.error();
      return Response.error();
    }
  })());
});
