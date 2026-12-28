import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { depot } from '../donnees/depot';
import { useRequete } from '../donnees/hooks';
import { MenuPublic } from '../composants/MenuPublic';
import { numeroTable } from '../outils/format';
import { Introuvable } from './Introuvable';
import { apparenceDuTheme, estThemeId, LISTE_THEMES } from '../themes';

/** Page publique ouverte par le QR code : /m/nom-du-restaurant */
export function MenuPage() {
  const { slug = '' } = useParams();
  const [parametres] = useSearchParams();
  const styleTeste = parametres.get('style');
  const requete = useRequete(() => depot.menuPublic(slug), [slug]);
  const menu = requete.donnees;

  useEffect(() => {
    if (menu) document.title = `${menu.restaurant.nom} · Menu`;
  }, [menu]);

  // Une visite est comptée après l'affichage (jamais pendant un simple essai de style).
  useEffect(() => {
    if (menu && !styleTeste) void depot.compterConsultation(menu.restaurant.id);
  }, [menu?.restaurant.id, styleTeste]); // eslint-disable-line react-hooks/exhaustive-deps

  // Le style essayé reste visible dans la barre qui défile de côté.
  useEffect(() => {
    document.querySelector('.apercu-style [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [styleTeste, menu?.restaurant.id]);

  if (requete.chargement && !menu) return null;
  if (!menu) return <Introuvable message="Ce menu n'existe pas ou n'est pas encore publié." />;

  const apparence = estThemeId(styleTeste) ? apparenceDuTheme(styleTeste, menu.restaurant.apparence) : undefined;

  return (
    <div className={apparence ? 'avec-apercu-style' : undefined}>
      <MenuPublic menu={menu} apparence={apparence} table={numeroTable(parametres.get('t'))} />
      {apparence && (
        <nav className="apercu-style" aria-label="Essayer un autre style">
          <span>Essai de style :</span>
          {LISTE_THEMES.map((t) => (
            <Link key={t.id} to={`?style=${t.id}`} aria-current={t.id === styleTeste ? 'true' : undefined} replace>
              {t.nom}
            </Link>
          ))}
          <Link to="/">Fermer</Link>
        </nav>
      )}
    </div>
  );
}
