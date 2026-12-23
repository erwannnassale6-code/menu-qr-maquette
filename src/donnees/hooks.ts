import { useEffect, useState, useSyncExternalStore } from 'react';
import { depot } from './depot';

/** Numéro qui change à chaque modification des données. */
export function useVersionDonnees(): number {
  return useSyncExternalStore(depot.abonner, depot.version, depot.version);
}

export interface Requete<T> {
  donnees: T | undefined;
  erreur: string | null;
  chargement: boolean;
}

/** Lance une lecture du dépôt, et la relance quand les données changent. */
export function useRequete<T>(lecture: () => Promise<T>, cles: unknown[] = []): Requete<T> {
  const version = useVersionDonnees();
  const [etat, setEtat] = useState<Requete<T>>({ donnees: undefined, erreur: null, chargement: true });

  useEffect(() => {
    let actif = true;
    lecture()
      .then((donnees) => actif && setEtat({ donnees, erreur: null, chargement: false }))
      .catch((e: unknown) =>
        actif && setEtat({ donnees: undefined, erreur: e instanceof Error ? e.message : 'Erreur inconnue', chargement: false }),
      );
    return () => {
      actif = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version, ...cles]);

  return etat;
}
