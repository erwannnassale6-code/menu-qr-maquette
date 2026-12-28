// Garde le menu sur le téléphone : après une première visite, il s'ouvre même sans réseau.
const PAGES = 'menuqr-pages-v1';
const FICHIERS = 'menuqr-fichiers-v1';
const MAX_FICHIERS = 90;
const ATTENTE_RESEAU_MS = 3500;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      for (const nom of await caches.keys()) if (nom.startsWith('menuqr-') && nom !== PAGES && nom !== FICHIERS) await caches.delete(nom);
      await self.clients.claim();
    })(),
  );
});

const estFichier = (url) => url.origin === self.location.origin && /^\/(assets|nuit)\/|^\/favicon/.test(url.pathname);
// Une adresse inconnue renvoie la page d'accueil du site : ne jamais la garder à la place d'un fichier.
const gardable = (r) => r.ok && r.type === 'basic' && !(r.headers.get('content-type') || '').includes('text/html');

async function garder(requete, reponse) {
  const cache = await caches.open(FICHIERS);
  await cache.put(requete, reponse);
  const cles = await cache.keys();
  for (const vieille of cles.slice(0, Math.max(0, cles.length - MAX_FICHIERS))) await cache.delete(vieille);
}

// La toute première visite s'est faite sans ce fichier : la page envoie la liste de ce qu'elle a déjà chargé.
self.addEventListener('message', (e) => {
  if (e.data?.type !== 'garder' || !Array.isArray(e.data.adresses)) return;
  e.waitUntil(
    (async () => {
      const pages = await caches.open(PAGES);
      if (!(await pages.match('/'))) {
        const page = await fetch('/', { cache: 'force-cache' }).catch(() => null);
        if (page?.ok) await pages.put('/', page);
      }
      for (const a of e.data.adresses) {
        const url = new URL(a, self.location.origin);
        if (!estFichier(url) || (await caches.match(url.href))) continue;
        const r = await fetch(url.href, { cache: 'force-cache' }).catch(() => null);
        if (r && gardable(r)) await garder(url.href, r);
      }
    })(),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;

  // Pages : le réseau d'abord, mais jamais plus de 3,5 s si une copie existe.
  if (e.request.mode === 'navigate') {
    e.respondWith(
      (async () => {
        const pages = await caches.open(PAGES);
        const copie = await pages.match('/');
        const reseau = fetch(e.request).then(async (r) => {
          if (r.ok) await pages.put('/', r.clone());
          return r;
        });
        e.waitUntil(reseau.catch(() => undefined));
        if (!copie) return reseau;
        const delai = new Promise((resoudre) => setTimeout(() => resoudre(copie), ATTENTE_RESEAU_MS));
        return Promise.race([reseau.catch(() => copie), delai]);
      })(),
    );
    return;
  }

  // Fichiers : la copie d'abord. Leur nom change à chaque version, la copie est donc toujours juste.
  if (estFichier(url)) {
    e.respondWith(
      (async () => {
        const copie = await caches.match(e.request);
        if (copie) return copie;
        const r = await fetch(e.request);
        if (gardable(r)) e.waitUntil(garder(e.request, r.clone()));
        return r;
      })(),
    );
  }
});
