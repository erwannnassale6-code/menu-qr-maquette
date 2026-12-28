import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useOutletContext } from 'react-router-dom';
import type { MenuComplet } from '../types';
import { depot } from '../donnees/depot';
import { useRequete } from '../donnees/hooks';
import { Icone, type NomIcone } from './Icone';
import { Chargement } from './Elements';

interface Annonce {
  /** Change à chaque message, pour rejouer l'animation. */
  id: number;
  texte: string;
  erreur?: boolean;
}

const ContexteAnnonce = createContext<(texte: string, erreur?: boolean) => void>(() => undefined);

/** Affiche un court message de confirmation ("Enregistré"). */
export function useAnnonce() {
  return useContext(ContexteAnnonce);
}

/** Le menu du gérant connecté, chargé une fois par l'espace gérant. */
export function useMonMenu(): MenuComplet {
  return useOutletContext<MenuComplet>();
}

/** Lance une action du dépôt et affiche le résultat. */
export function useAction() {
  const annoncer = useAnnonce();
  return useCallback(
    async (action: () => Promise<unknown>, succes?: string) => {
      try {
        await action();
        if (succes) annoncer(succes);
        return true;
      } catch (e) {
        annoncer(e instanceof Error ? e.message : 'Une erreur est survenue.', true);
        return false;
      }
    },
    [annoncer],
  );
}

const ONGLETS: { vers: string; libelle: string; icone: NomIcone; fin?: boolean }[] = [
  { vers: '/gerant', libelle: 'Menu', icone: 'liste', fin: true },
  { vers: '/gerant/disponibilite', libelle: 'Dispo', icone: 'interrupteur' },
  { vers: '/gerant/apparence', libelle: 'Style', icone: 'pinceau' },
  { vers: '/gerant/qr', libelle: 'QR code', icone: 'qr' },
  { vers: '/gerant/statistiques', libelle: 'Stats', icone: 'stats' },
];

export function EspaceGerant() {
  const session = useRequete(() => depot.session());
  const menu = useRequete(() => depot.monMenu(), [session.donnees?.email]);
  const lieu = useLocation();
  const [annonce, setAnnonce] = useState<Annonce | null>(null);

  useEffect(() => {
    if (!annonce) return;
    const minuteur = window.setTimeout(() => setAnnonce(null), annonce.erreur ? 4500 : 2200);
    return () => window.clearTimeout(minuteur);
  }, [annonce]);

  const annoncer = useCallback((texte: string, erreur?: boolean) => setAnnonce({ id: Date.now(), texte, erreur }), []);

  if (session.chargement) return <Chargement />;
  if (!session.donnees) return <Navigate to={`/connexion?suite=${encodeURIComponent(lieu.pathname)}`} replace />;
  if (menu.erreur) return <p className="g-erreur" style={{ padding: 24 }}>{menu.erreur}</p>;
  if (!menu.donnees) return <Chargement />;

  return (
    <ContexteAnnonce.Provider value={annoncer}>
      <div className="g-app">
        <p className="g-bandeau">
          <Icone nom="info" taille={15} />
          <span>Prototype : les données restent dans ce navigateur.</span>
        </p>
        <Outlet context={menu.donnees} />
        <nav className="g-nav" aria-label="Espace gérant">
          {ONGLETS.map((o) => (
            <NavLink key={o.vers} to={o.vers} end={o.fin}>
              <Icone nom={o.icone} taille={22} />
              <span>{o.libelle}</span>
            </NavLink>
          ))}
        </nav>
        <div aria-live="polite" role="status">
          {annonce && (
            <p key={annonce.id} className={`g-annonce${annonce.erreur ? ' est-erreur' : ''}`}>
              <Icone nom={annonce.erreur ? 'info' : 'coche'} taille={18} />
              {annonce.texte}
            </p>
          )}
        </div>
      </div>
    </ContexteAnnonce.Provider>
  );
}
