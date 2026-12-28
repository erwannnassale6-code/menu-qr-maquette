import { Link } from 'react-router-dom';
import { useMonMenu, useAnnonce } from '../../composants/EspaceGerant';
import { EnTete } from '../../composants/Elements';
import { Icone } from '../../composants/Icone';
import { useRequete } from '../../donnees/hooks';
import { CODE_DEMO } from '../../donnees/demo';
import { adresseQr, qrPng, qrSvg, telechargerFichier } from '../../outils/qr';

export function GerantQr() {
  const { restaurant } = useMonMenu();
  const annoncer = useAnnonce();
  const adresse = adresseQr(restaurant.codeQr);
  const svg = useRequete(() => qrSvg(adresse), [adresse]);
  const estDemo = restaurant.codeQr === CODE_DEMO;

  async function copier() {
    try {
      await navigator.clipboard.writeText(adresse);
      annoncer('Lien copié');
    } catch {
      annoncer('Copie impossible : sélectionnez le lien à la main.', true);
    }
  }

  async function telechargerPng() {
    telechargerFichier(`qr-${restaurant.slug}.png`, await qrPng(adresse));
  }

  function telechargerSvg() {
    if (svg.donnees) telechargerFichier(`qr-${restaurant.slug}.svg`, new Blob([svg.donnees], { type: 'image/svg+xml' }));
  }

  return (
    <>
      <EnTete titre="Mon QR code" surtitre={restaurant.nom} />
      <div className="g-contenu">
        <section className="g-carte g-qr" aria-label="QR code du menu">
          {/* Le SVG est produit par la librairie qrcode à partir de notre propre adresse. */}
          <div className="g-qr-image" role="img" aria-label={`QR code qui ouvre le menu de ${restaurant.nom}`} dangerouslySetInnerHTML={{ __html: svg.donnees ?? '' }} />
          <p className="g-carte-titre" style={{ margin: 0 }}>
            {restaurant.nom}
          </p>
          <p className="g-lien-menu">{adresse.replace(/^https?:\/\//, '')}</p>
          <button type="button" className="g-bouton est-secondaire est-petit" onClick={copier}>
            <Icone nom="lien" taille={18} />
            Copier le lien
          </button>
        </section>

        <p className="g-info">
          <Icone nom="coche" taille={18} />
          <span>Ce QR code ne change jamais, même si vous renommez votre restaurant ou modifiez votre menu.</span>
        </p>

        {!estDemo && (
          <p className="g-info est-attention">
            <Icone nom="info" taille={18} />
            <span>
              Prototype : votre menu n’existe que dans ce navigateur, un autre téléphone ne le trouvera pas. Le QR code du
              compte de démonstration, lui, fonctionne partout.
            </span>
          </p>
        )}

        <Link to="/affichette" className="g-bouton est-plein">
          <Icone nom="imprimer" taille={18} />
          Imprimer l’affichette de table
        </Link>
        <Link to="/menu-papier" className="g-bouton est-secondaire est-plein">
          <Icone nom="imprimer" taille={18} />
          Imprimer le menu papier
        </Link>
        {!restaurant.wifi && (
          <p className="g-info">
            <Icone nom="info" taille={18} />
            <span>
              Des clients sans données mobiles ? <Link to="/gerant/infos">Ajoutez votre Wi-Fi</Link>, il sera imprimé sur
              l’affichette.
            </span>
          </p>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
          <button type="button" className="g-bouton est-secondaire est-petit" onClick={telechargerPng}>
            <Icone nom="telecharger" taille={18} />
            Image PNG
          </button>
          <button type="button" className="g-bouton est-secondaire est-petit" onClick={telechargerSvg} disabled={!svg.donnees}>
            <Icone nom="telecharger" taille={18} />
            Fichier SVG
          </button>
        </div>
        <p className="g-texte-doux">Conseil : plastifiez l’affichette et posez-en une sur chaque table.</p>
      </div>
    </>
  );
}
