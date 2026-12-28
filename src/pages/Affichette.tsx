import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import type { Restaurant } from '../types';
import { depot } from '../donnees/depot';
import { useRequete } from '../donnees/hooks';
import { Chargement } from '../composants/Elements';
import { Icone } from '../composants/Icone';
import { adresseQr, contenuWifi, qrSvg } from '../outils/qr';
import { initiales, TABLES_MAX } from '../outils/format';
import { assombrir } from '../outils/couleur';
import { NOM_APPLI } from '../constantes';

/** Affichette A6 à imprimer et poser sur les tables. */
export function Affichette() {
  const menu = useRequete(() => depot.monMenu());
  const restaurant = menu.donnees?.restaurant;
  const [nombre, setNombre] = useState(0);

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

  // 0 : une seule affichette, sans numéro.
  const tables = nombre > 0 ? Array.from({ length: nombre }, (_, i) => i + 1) : [0];

  return (
    <div className="affichette-page">
      <div className="ne-pas-imprimer" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/gerant/qr" className="g-bouton est-secondaire est-petit">
          <Icone nom="retour" taille={18} />
          Retour
        </Link>
        <button type="button" className="g-bouton est-petit" onClick={() => window.print()}>
          <Icone nom="imprimer" taille={18} />
          {nombre > 1 ? `Imprimer les ${nombre} affichettes` : 'Imprimer (format A6)'}
        </button>
      </div>
      <div className="ne-pas-imprimer g-champ" style={{ width: '100%', maxWidth: 360 }}>
        <label htmlFor="tables">Nombre de tables</label>
        <input
          id="tables"
          className="g-input"
          type="number"
          inputMode="numeric"
          min={0}
          max={TABLES_MAX}
          value={nombre || ''}
          placeholder="Sans numéro de table"
          onChange={(e) => setNombre(Math.max(0, Math.min(TABLES_MAX, Math.floor(Number(e.target.value)) || 0)))}
        />
        <p className="g-aide">Une affichette par table : le numéro apparaît sur le menu et sur la note du client.</p>
      </div>

      {tables.map((t) => (
        <Feuille key={t} restaurant={restaurant} table={t || undefined} />
      ))}

      <p className="g-texte-doux ne-pas-imprimer" style={{ maxWidth: 420, textAlign: 'center' }}>
        À l’impression, choisissez le format A6 (ou « Ajuster à la page ») et activez l’impression des couleurs d’arrière-plan.
      </p>
    </div>
  );
}

/** Une affichette. Avec un numéro, son QR code est propre à la table. */
function Feuille({ restaurant, table }: { restaurant: Restaurant; table?: number }) {
  const svg = useRequete(() => qrSvg(adresseQr(restaurant.codeQr, table)), [restaurant.codeQr, table]);
  const wifi = restaurant.wifi ?? null;
  const svgWifi = useRequete(() => (wifi ? qrSvg(contenuWifi(wifi)) : Promise.resolve('')), [wifi?.nom, wifi?.motDePasse]);
  const a = restaurant.apparence;
  // Sur papier blanc, les couleurs claires (or, jaune) sont assombries pour rester lisibles.
  const style = { '--accent': a.accent, '--accent-fonce': assombrir(a.accent, a.theme === 'lounge' || a.theme === 'street' || a.theme === 'nuit' ? 0.55 : 0.1) } as CSSProperties;

  return (
    <article className="affichette" style={style}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div className="affichette-logo" style={{ fontFamily: `'${a.policeTitre}', sans-serif` }}>
          {a.logo ? <img src={a.logo} alt="" /> : initiales(restaurant.nom)}
        </div>
        <h1 style={{ fontFamily: `'${a.policeTitre}', serif` }}>{restaurant.nom}</h1>
        {table && <p className="affichette-table">Table {table}</p>}
      </div>
      {wifi ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4mm' }}>
          <div className="affichette-codes">
            <div>
              <p>1. Le Wi-Fi gratuit</p>
              <div className="affichette-qr" role="img" aria-label="QR code du Wi-Fi" dangerouslySetInnerHTML={{ __html: svgWifi.donnees ?? '' }} />
            </div>
            <div>
              <p>2. Le menu</p>
              <div className="affichette-qr" role="img" aria-label="QR code du menu" dangerouslySetInnerHTML={{ __html: svg.donnees ?? '' }} />
            </div>
          </div>
          <p className="affichette-wifi">
            Wi-Fi : <strong>{wifi.nom}</strong>
            {wifi.motDePasse && (
              <>
                <br />
                Mot de passe : <strong>{wifi.motDePasse}</strong>
              </>
            )}
          </p>
          <small>Menu papier sur demande</small>
        </div>
      ) : (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3mm' }}>
        <p className="affichette-appel">Scannez pour voir le menu</p>
        <div className="affichette-qr" role="img" aria-label="QR code du menu" dangerouslySetInnerHTML={{ __html: svg.donnees ?? '' }} />
        <small>Sans application · menu papier sur demande</small>
      </div>
      )}
      <small>Menu créé avec {NOM_APPLI}</small>
    </article>
  );
}
