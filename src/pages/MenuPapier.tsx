import { useEffect, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { depot } from '../donnees/depot';
import { useRequete } from '../donnees/hooks';
import { Chargement } from '../composants/Elements';
import { Icone } from '../composants/Icone';
import { fcfa, horairesLisibles, telephoneLisible } from '../outils/format';
import { assombrir } from '../outils/couleur';
import { THEMES } from '../themes';

/** Le menu sur une feuille A4, pour le client sans connexion ou sans smartphone. */
export function MenuPapier() {
  const menu = useRequete(() => depot.monMenu());

  useEffect(() => {
    document.title = 'Menu à imprimer';
  }, []);

  if (menu.erreur) {
    return (
      <main className="g-acces">
        <p className="g-erreur">{menu.erreur}</p>
        <Link to="/connexion" className="g-bouton">
          Se connecter
        </Link>
      </main>
    );
  }
  if (!menu.donnees) return <Chargement />;

  const { restaurant, categories, plats } = menu.donnees;
  const a = restaurant.apparence;
  const clair = THEMES[a.theme].vignette.fond !== '#FFFFFF' && THEMES[a.theme].vignette.surface !== '#FFFFFF';
  const style = { '--accent-fonce': assombrir(a.accent, clair || a.theme === 'street' ? 0.55 : 0.1) } as CSSProperties;
  const date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Abidjan' });

  return (
    <div className="affichette-page">
      <div className="ne-pas-imprimer" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/gerant/qr" className="g-bouton est-secondaire est-petit">
          <Icone nom="retour" taille={18} />
          Retour
        </Link>
        <button type="button" className="g-bouton est-petit" onClick={() => window.print()}>
          <Icone nom="imprimer" taille={18} />
          Imprimer (format A4)
        </button>
      </div>
      <article className="papier" style={style}>
        <header>
          <h1 style={{ fontFamily: `'${a.policeTitre}', serif` }}>{restaurant.nom}</h1>
          <p>
            {restaurant.type} à {restaurant.quartier} · {horairesLisibles(restaurant.horaires)} · {telephoneLisible(restaurant.telephone)}
          </p>
        </header>
        <div className="papier-colonnes">
          {categories.map((c) => {
            const liste = plats.filter((p) => p.categorieId === c.id);
            if (liste.length === 0) return null;
            return (
              <section key={c.id}>
                <h2 style={{ fontFamily: `'${a.policeTitre}', serif` }}>{c.nom}</h2>
                {liste.map((p) => (
                  <div key={p.id} className="papier-plat">
                    <p>
                      <strong>{p.nom}</strong>
                      <i />
                      <strong>{fcfa(p.prix)}</strong>
                    </p>
                    {p.description && <small>{p.description}</small>}
                  </div>
                ))}
              </section>
            );
          })}
        </div>
        <footer>Prix au {date}. Demandez au serveur le plat du jour et les plats disponibles.</footer>
      </article>
      <p className="g-texte-doux ne-pas-imprimer" style={{ maxWidth: 420, textAlign: 'center' }}>
        Gardez-en deux ou trois au comptoir. Après un changement de prix, réimprimez la feuille.
      </p>
    </div>
  );
}
