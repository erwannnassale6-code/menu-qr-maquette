import { useCallback, useState } from 'react';
import type { Plat } from '../types';

/** Quantités choisies par le client : identifiant du plat → nombre. Reste sur son téléphone. */
type Quantites = Record<string, number>;

const DUREE_MS = 6 * 60 * 60 * 1000;
const cle = (restaurantId: string) => `menuqr:note:${restaurantId}`;

function lire(restaurantId: string): Quantites {
  try {
    const brut = JSON.parse(localStorage.getItem(cle(restaurantId)) ?? 'null') as { le: number; q: Quantites } | null;
    if (!brut || Date.now() - brut.le > DUREE_MS || typeof brut.q !== 'object') return {};
    return Object.fromEntries(Object.entries(brut.q).filter(([, n]) => Number.isInteger(n) && n > 0 && n < 100));
  } catch {
    return {};
  }
}

export interface Note {
  lignes: { plat: Plat; nombre: number }[];
  total: number;
  articles: number;
  nombre(platId: string): number;
  changer(platId: string, ecart: 1 | -1): void;
  vider(): void;
}

/** La note du client, gardée 6 heures. Un plat épuisé ou supprimé entre-temps n'est plus compté. */
export function useNote(restaurantId: string, plats: Plat[], essai: boolean): Note {
  const [q, setQ] = useState<Quantites>(() => (essai ? {} : lire(restaurantId)));

  const enregistrer = useCallback(
    (suite: (avant: Quantites) => Quantites) =>
      setQ((avant) => {
        const apres = suite(avant);
        try {
          localStorage.setItem(cle(restaurantId), JSON.stringify({ le: Date.now(), q: apres }));
        } catch {
          // Mémoire pleine ou navigation privée : la note tient jusqu'à la fermeture de la page.
        }
        return apres;
      }),
    [restaurantId],
  );

  const lignes = plats.filter((p) => p.disponible && q[p.id] > 0).map((plat) => ({ plat, nombre: q[plat.id] }));
  return {
    lignes,
    total: lignes.reduce((s, l) => s + l.plat.prix * l.nombre, 0),
    articles: lignes.reduce((s, l) => s + l.nombre, 0),
    nombre: (id) => q[id] ?? 0,
    changer: (id, ecart) =>
      enregistrer((avant) => {
        const { [id]: ancien = 0, ...reste } = avant;
        const n = Math.min(99, ancien + ecart);
        return n > 0 ? { ...reste, [id]: n } : reste;
      }),
    vider: () => enregistrer(() => ({})),
  };
}
