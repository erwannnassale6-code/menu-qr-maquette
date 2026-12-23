import { useState, type ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Apparence } from '../../types';
import { depot } from '../../donnees/depot';
import { useAction, useAnnonce, useMonMenu } from '../../composants/EspaceGerant';
import { EnTete, Interrupteur, VignetteTheme } from '../../composants/Elements';
import { ApercuTelephone } from '../../composants/ApercuTelephone';
import { Icone } from '../../composants/Icone';
import { AFFICHAGES, LISTE_THEMES, POLICES_TITRE, THEMES } from '../../themes';
import { compresserImage } from '../../outils/image';

export function GerantApparence() {
  const menu = useMonMenu();
  const { restaurant } = menu;
  const a = restaurant.apparence;
  const theme = THEMES[a.theme];
  const agir = useAction();
  const annoncer = useAnnonce();
  const [chargementImage, setChargementImage] = useState<'logo' | 'couverture' | null>(null);

  const changer = (modif: Partial<Apparence>) => agir(() => depot.modifierApparence(modif), 'Style enregistré');

  async function choisirImage(e: ChangeEvent<HTMLInputElement>, cible: 'logo' | 'couverture') {
    const fichier = e.target.files?.[0];
    e.target.value = '';
    if (!fichier) return;
    setChargementImage(cible);
    try {
      const image = await compresserImage(fichier, cible === 'logo' ? 320 : 1200);
      await changer({ [cible]: image });
    } catch (err) {
      annoncer(err instanceof Error ? err.message : 'Image impossible à lire.', true);
    } finally {
      setChargementImage(null);
    }
  }

  return (
    <>
      <EnTete
        titre="Style du menu"
        surtitre={restaurant.nom}
        actions={
          <Link to={`/m/${restaurant.slug}`} className="g-bouton est-secondaire est-petit">
            <Icone nom="oeil" taille={18} />
            Voir
          </Link>
        }
      />
      <div className="g-contenu">
        <fieldset className="g-champ">
          <legend className="g-legende" style={{ marginBottom: 8 }}>
            Style
          </legend>
          <div className="g-themes">
            {LISTE_THEMES.map((t) => (
              <button key={t.id} type="button" className="g-theme" aria-pressed={a.theme === t.id} onClick={() => a.theme !== t.id && changer({ theme: t.id })}>
                <VignetteTheme theme={t} accent={a.theme === t.id ? a.accent : undefined} />
                <strong>{t.nom}</strong>
                <small>{t.resume}</small>
              </button>
            ))}
          </div>
        </fieldset>

        <section aria-label="Aperçu en direct">
          <h2 className="g-section-titre" style={{ marginBottom: 10 }}>
            Aperçu en direct
          </h2>
          <ApercuTelephone menu={menu} libelle="Aperçu de votre menu avec ce style" />
        </section>

        <fieldset className="g-champ">
          <legend className="g-legende" style={{ marginBottom: 8 }}>
            Couleur
          </legend>
          <div className="g-pastilles">
            {theme.accents.map((c) => (
              <button
                key={c.valeur}
                type="button"
                className="g-pastille"
                style={{ background: c.valeur }}
                aria-label={c.nom}
                aria-pressed={a.accent === c.valeur}
                onClick={() => changer({ accent: c.valeur })}
              />
            ))}
          </div>
          <p className="g-aide">Couleurs choisies pour rester lisibles avec le style {theme.nom}.</p>
        </fieldset>

        <div className="g-champ">
          <label htmlFor="police">Police des titres</label>
          <select id="police" className="g-select" value={a.policeTitre} onChange={(e) => changer({ policeTitre: e.target.value })} style={{ fontFamily: `'${a.policeTitre}', sans-serif` }}>
            {POLICES_TITRE.map((p) => (
              <option key={p.valeur} value={p.valeur}>
                {p.nom}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="g-champ">
          <legend className="g-legende" style={{ marginBottom: 8 }}>
            Affichage des plats
          </legend>
          <div className="g-segments">
            {AFFICHAGES.map((x) => (
              <button key={x.valeur} type="button" aria-pressed={a.affichage === x.valeur} onClick={() => changer({ affichage: x.valeur })}>
                {x.nom}
              </button>
            ))}
          </div>
        </fieldset>

        <section className="g-carte">
          <div className="g-ligne-reglage">
            <div>
              <p className="g-carte-titre">Photos des plats</p>
              <p className="g-texte-doux">Sans photo, un plat affiche sa première lettre.</p>
            </div>
            <Interrupteur actif={a.photos} libelle="Afficher les photos des plats" onBasculer={() => changer({ photos: !a.photos })} />
          </div>
        </section>

        <section className="g-carte g-carte-int g-formulaire" aria-label="Logo et photo de couverture">
          <ChoixImage
            titre="Logo"
            aide="Carré de préférence. Sans logo, vos initiales s’affichent."
            image={a.logo}
            chargement={chargementImage === 'logo'}
            onChoisir={(e) => choisirImage(e, 'logo')}
            onRetirer={() => changer({ logo: null })}
          />
          <ChoixImage
            titre="Photo de couverture"
            aide="La salle, la façade ou votre plat vedette, en haut du menu."
            image={a.couverture}
            chargement={chargementImage === 'couverture'}
            onChoisir={(e) => choisirImage(e, 'couverture')}
            onRetirer={() => changer({ couverture: null })}
          />
        </section>
      </div>
    </>
  );
}

function ChoixImage({
  titre,
  aide,
  image,
  chargement,
  onChoisir,
  onRetirer,
}: {
  titre: string;
  aide: string;
  image: string | null;
  chargement: boolean;
  onChoisir: (e: ChangeEvent<HTMLInputElement>) => void;
  onRetirer: () => void;
}) {
  return (
    <div className="g-champ">
      <p className="g-legende" style={{ margin: 0 }}>
        {titre}
      </p>
      <div className="g-image-choix">
        <span className="g-image-apercu">{image ? <img src={image} alt={`${titre} actuel`} /> : <Icone nom="appareil" taille={22} />}</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <label className="g-bouton est-secondaire est-petit g-fichier">
            {chargement ? 'Traitement…' : image ? 'Changer' : 'Ajouter'}
            <input type="file" accept="image/*" onChange={onChoisir} aria-label={`${image ? 'Changer' : 'Ajouter'} : ${titre}`} />
          </label>
          {image && (
            <button type="button" className="g-bouton est-danger est-petit" onClick={onRetirer}>
              Retirer
            </button>
          )}
        </div>
      </div>
      <p className="g-aide">{aide}</p>
    </div>
  );
}
