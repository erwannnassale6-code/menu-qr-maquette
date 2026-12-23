import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { depot } from '../donnees/depot';
import { useRequete } from '../donnees/hooks';
import { EMAIL_DEMO, SLUG_DEMO } from '../donnees/demo';
import { LISTE_THEMES } from '../themes';
import { Marque, VignetteTheme } from '../composants/Elements';
import { ApercuTelephone } from '../composants/ApercuTelephone';
import { Icone } from '../composants/Icone';
import { NOM_APPLI } from '../constantes';

export function Accueil() {
  const naviguer = useNavigate();
  const demo = useRequete(() => depot.menuPublic(SLUG_DEMO));

  useEffect(() => {
    document.title = `${NOM_APPLI} · le menu de votre restaurant par QR code`;
  }, []);

  async function essayerEspaceGerant() {
    await depot.connecter(EMAIL_DEMO);
    naviguer('/gerant');
  }

  async function reinitialiser() {
    await depot.reinitialiser();
  }

  return (
    <div className="acc">
      <header className="acc-haut">
        <Marque />
        <Link to="/connexion" className="g-bouton est-secondaire est-petit">
          Espace gérant
        </Link>
      </header>

      <main>
        <section className="acc-hero">
          <div>
            <h1>Le menu de votre restaurant, à jour sur le téléphone de vos clients.</h1>
            <p className="acc-intro">
              Vos clients scannent le QR code posé sur la table. Vous changez un prix, ajoutez une photo ou marquez un plat
              épuisé en quelques secondes, depuis votre téléphone.
            </p>
            <div className="acc-boutons">
              <Link to={`/m/${SLUG_DEMO}`} className="g-bouton est-accent">
                <Icone nom="oeil" taille={18} />
                Voir un menu exemple
              </Link>
              <button type="button" className="g-bouton" onClick={essayerEspaceGerant}>
                Essayer l’espace gérant
              </button>
              <Link to="/inscription" className="g-bouton est-secondaire">
                Créer mon menu
              </Link>
            </div>
          </div>
          {demo.donnees && (
            <div className="acc-telephone">
              <ApercuTelephone menu={demo.donnees} libelle="Aperçu du menu de Chez Tantie Awa" />
            </div>
          )}
        </section>

        <h2 className="acc-section-titre">4 styles au choix, à vos couleurs</h2>
        <p className="g-texte-doux" style={{ marginTop: 8, fontSize: 16 }}>
          Chaque restaurant choisit son style, sa couleur, sa police et la façon d’afficher ses plats.
        </p>
        <div className="acc-styles">
          {LISTE_THEMES.map((t) => (
            <Link key={t.id} to={`/m/${SLUG_DEMO}?style=${t.id}`} className="acc-style">
              <VignetteTheme theme={t} />
              <strong>{t.nom}</strong>
              <small>{t.resume}</small>
            </Link>
          ))}
        </div>

        <h2 className="acc-section-titre">Comment ça marche</h2>
        <ol className="acc-etapes">
          <li>
            <strong>Créez votre menu</strong>
            <span>Plats, prix, photos et catégories, depuis votre téléphone.</span>
          </li>
          <li>
            <strong>Choisissez votre style</strong>
            <span>Maquis, Lounge, Bistro ou Street, avec votre couleur et votre logo.</span>
          </li>
          <li>
            <strong>Posez le QR code</strong>
            <span>Imprimez l’affichette et placez-la sur chaque table.</span>
          </li>
          <li>
            <strong>Mettez à jour en un geste</strong>
            <span>Un plat est fini ? Un interrupteur, et vos clients le voient aussitôt.</span>
          </li>
        </ol>
      </main>

      <footer className="acc-pied">
        <p>
          Prototype : les données sont enregistrées dans ce navigateur uniquement.{' '}
          <button type="button" onClick={reinitialiser}>
            Réinitialiser la démo
          </button>
        </p>
      </footer>
    </div>
  );
}
