import { useSyncExternalStore } from 'react';

interface Reseau {
  saveData?: boolean;
  effectiveType?: string;
}

/** Vrai si le client économise ses données ou si son réseau est très lent. */
export function connexionFaible(): boolean {
  const r = (navigator as Navigator & { connection?: Reseau }).connection;
  return Boolean(r?.saveData) || r?.effectiveType === 'slow-2g' || r?.effectiveType === '2g';
}

function suivre(rappel: () => void) {
  window.addEventListener('online', rappel);
  window.addEventListener('offline', rappel);
  return () => {
    window.removeEventListener('online', rappel);
    window.removeEventListener('offline', rappel);
  };
}

export function useEnLigne(): boolean {
  return useSyncExternalStore(suivre, () => navigator.onLine, () => true);
}

/** Garde le menu sur le téléphone après la première visite (voir public/sw.js). */
export function garderHorsConnexion() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const lancer = async () => {
    try {
      await navigator.serviceWorker.register('/sw.js');
      const pret = await navigator.serviceWorker.ready;
      const envoyer = () =>
        pret.active?.postMessage({ type: 'garder', adresses: performance.getEntriesByType('resource').map((e) => e.name) });
      envoyer();
      // Les images et les polices arrivées un peu plus tard.
      window.setTimeout(envoyer, 6000);
    } catch {
      // Navigation privée ou navigateur ancien : le menu marche quand même avec le réseau.
    }
  };
  if (document.readyState === 'complete') void lancer();
  else window.addEventListener('load', () => void lancer(), { once: true });
}
