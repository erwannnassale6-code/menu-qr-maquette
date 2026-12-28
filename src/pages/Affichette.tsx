import { useEffect, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { depot } from '../donnees/depot';
import { useRequete } from '../donnees/hooks';
import { Chargement } from '../composants/Elements';
import { Icone } from '../composants/Icone';
import { adresseQr, qrSvg } from '../outils/qr';
import { initiales } from '../outils/format';
import { assombrir } from '../outils/couleur';
import { NOM_APPLI } from '../constantes';

/** Affichette A6 à imprimer et poser sur les tables. */
export function Affichette() {
  const menu = useRequete(() => depot.monMenu());
  const restaurant = menu.donnees?.restaurant;
  const svg = useRequete(() => (restaurant ? qrSvg(adresseQr(restaurant.codeQr)) : Promise.resolve('')), [restaurant?.codeQr]);

  useEffect(() => {
    document.title = 'Affichette de table';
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
  if (!restaurant) return <Chargement />;

  const a = restaurant.apparence;
  // Sur papier blanc, les couleurs claires (or, jaune) sont assombries pour rester lisibles.
  const style = { '--accent': a.accent, '--accent-fonce': assombrir(a.accent, a.theme === 'lounge' || a.theme === 'street' || a.theme === 'nuit' ? 0.55 : 0.1) } as CSSProperties;

  return (
    <div className="affichette-page">
      <div className="ne-pas-imprimer" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/gerant/qr" className="g-bouton est-secondaire est-petit">
          <Icone nom="retour" taille={18} />
          Retour
        </Link>
        <button type="button" className="g-bouton est-petit" onClick={() => window.print()}>
          <Icone nom="imprimer" taille={18} />
          Imprimer (format A6)
        </button>
      </div>

      <article className="affichette" style={style}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="affichette-logo" style={{ fontFamily: `'${a.policeTitre}', sans-serif` }}>
            {a.logo ? <img src={a.logo} alt="" /> : initiales(restaurant.nom)}
          </div>
          <h1 style={{ fontFamily: `'${a.policeTitre}', serif` }}>{restaurant.nom}</h1>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3mm' }}>
          <p className="affichette-appel">Scannez pour voir le menu</p>
          <div className="affichette-qr" role="img" aria-label="QR code du menu" dangerouslySetInnerHTML={{ __html: svg.donnees ?? '' }} />
          <small>Prix à jour · sans application</small>
        </div>
        <small>Menu créé avec {NOM_APPLI}</small>
      </article>

      <p className="g-texte-doux ne-pas-imprimer" style={{ maxWidth: 420, textAlign: 'center' }}>
        À l’impression, choisissez le format A6 (ou « Ajuster à la page ») et activez l’impression des couleurs d’arrière-plan.
      </p>
    </div>
  );
}
