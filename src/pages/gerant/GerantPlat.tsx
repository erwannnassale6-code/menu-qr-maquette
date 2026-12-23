import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { DonneesPlat } from '../../types';
import { depot } from '../../donnees/depot';
import { useAction, useAnnonce, useMonMenu } from '../../composants/EspaceGerant';
import { EnTete, Interrupteur } from '../../composants/Elements';
import { Icone } from '../../composants/Icone';
import { compresserImage } from '../../outils/image';
import { erreursPlat } from '../../outils/validation';

export function GerantPlat() {
  const { id } = useParams();
  const [parametres] = useSearchParams();
  const naviguer = useNavigate();
  const annoncer = useAnnonce();
  const agir = useAction();
  const { categories, plats } = useMonMenu();
  const existant = id ? plats.find((p) => p.id === id) : undefined;

  const [donnees, setDonnees] = useState<DonneesPlat>(() => ({
    categorieId: existant?.categorieId ?? parametres.get('categorie') ?? categories[0]?.id ?? '',
    nom: existant?.nom ?? '',
    description: existant?.description ?? '',
    prix: existant?.prix ?? 0,
    photo: existant?.photo ?? null,
    disponible: existant?.disponible ?? true,
    platDuJour: existant?.platDuJour ?? false,
  }));
  const [prixSaisi, setPrixSaisi] = useState(existant ? String(existant.prix) : '');
  const [erreurs, setErreurs] = useState<Partial<Record<keyof DonneesPlat, string>>>({});
  const [confirmerSuppression, setConfirmerSuppression] = useState(false);
  const [traitementPhoto, setTraitementPhoto] = useState(false);

  if (id && !existant) {
    return (
      <>
        <EnTete titre="Plat introuvable" retour="/gerant" />
        <div className="g-contenu">
          <p className="g-texte-doux">Ce plat a peut-être été supprimé.</p>
        </div>
      </>
    );
  }

  if (categories.length === 0) {
    return (
      <>
        <EnTete titre="Nouveau plat" retour="/gerant" />
        <div className="g-contenu">
          <p className="g-info est-attention">Créez d’abord une catégorie dans « Mon menu ».</p>
        </div>
      </>
    );
  }

  const modifier = <K extends keyof DonneesPlat>(cle: K, valeur: DonneesPlat[K]) => setDonnees((d) => ({ ...d, [cle]: valeur }));

  async function choisirPhoto(e: ChangeEvent<HTMLInputElement>) {
    const fichier = e.target.files?.[0];
    e.target.value = '';
    if (!fichier) return;
    setTraitementPhoto(true);
    try {
      modifier('photo', await compresserImage(fichier));
    } catch (err) {
      annoncer(err instanceof Error ? err.message : 'Photo impossible à lire.', true);
    } finally {
      setTraitementPhoto(false);
    }
  }

  async function enregistrer(e: FormEvent) {
    e.preventDefault();
    const prix = prixSaisi.trim() === '' ? Number.NaN : Number(prixSaisi.replace(/\s/g, ''));
    const complet = { ...donnees, prix };
    const trouvees = erreursPlat(complet);
    setErreurs(trouvees);
    if (Object.keys(trouvees).length) return;
    if (await agir(() => depot.enregistrerPlat(existant?.id ?? null, complet), existant ? 'Plat enregistré' : 'Plat ajouté')) {
      naviguer('/gerant');
    }
  }

  async function supprimer() {
    if (!existant) return;
    if (await agir(() => depot.supprimerPlat(existant.id), 'Plat supprimé')) naviguer('/gerant');
  }

  return (
    <>
      <EnTete titre={existant ? 'Modifier le plat' : 'Nouveau plat'} retour="/gerant" />
      <form className="g-contenu" onSubmit={enregistrer} noValidate>
        <section className="g-carte g-carte-int g-formulaire" aria-label="Photo du plat">
          <div className="g-photo-plat">
            {donnees.photo ? (
              <img src={donnees.photo} alt={`Photo de ${donnees.nom || 'ce plat'}`} />
            ) : (
              <span style={{ display: 'grid', justifyItems: 'center', gap: 6 }}>
                <Icone nom="appareil" taille={30} />
                <span style={{ fontSize: 14 }}>Pas encore de photo</span>
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <label className="g-bouton est-secondaire est-petit g-fichier">
              <Icone nom="appareil" taille={18} />
              {traitementPhoto ? 'Traitement…' : donnees.photo ? 'Changer la photo' : 'Ajouter une photo'}
              <input type="file" accept="image/*" onChange={choisirPhoto} />
            </label>
            {donnees.photo && (
              <button type="button" className="g-bouton est-danger est-petit" onClick={() => modifier('photo', null)}>
                Retirer
              </button>
            )}
          </div>
          <p className="g-aide">La photo est allégée automatiquement pour s’afficher vite.</p>
        </section>

        <section className="g-carte g-carte-int g-formulaire" aria-label="Informations du plat">
          <div className="g-champ">
            <label htmlFor="nom">Nom du plat</label>
            <input id="nom" className="g-input" value={donnees.nom} onChange={(e) => modifier('nom', e.target.value)} maxLength={60} aria-invalid={Boolean(erreurs.nom)} placeholder="Ex. Attiéké poisson braisé" />
            {erreurs.nom && <p className="g-erreur">{erreurs.nom}</p>}
          </div>
          <div className="g-champ">
            <label htmlFor="description">Description</label>
            <textarea id="description" className="g-textarea" value={donnees.description} onChange={(e) => modifier('description', e.target.value)} maxLength={160} rows={3} aria-invalid={Boolean(erreurs.description)} placeholder="Ingrédients, accompagnement, taille de la portion…" />
            <p className="g-aide">{donnees.description.length} / 160</p>
            {erreurs.description && <p className="g-erreur">{erreurs.description}</p>}
          </div>
          <div className="g-champ">
            <label htmlFor="prix">Prix</label>
            <div className="g-groupe-input">
              <input id="prix" className="g-input" inputMode="numeric" value={prixSaisi} onChange={(e) => setPrixSaisi(e.target.value.replace(/[^\d\s]/g, ''))} aria-invalid={Boolean(erreurs.prix)} placeholder="Ex. 3500" />
              <span className="g-suffixe">FCFA</span>
            </div>
            {erreurs.prix && <p className="g-erreur">{erreurs.prix}</p>}
          </div>
          <div className="g-champ">
            <label htmlFor="categorie">Catégorie</label>
            <select id="categorie" className="g-select" value={donnees.categorieId} onChange={(e) => modifier('categorieId', e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nom}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="g-carte" aria-label="Affichage sur le menu">
          <div className="g-ligne-reglage">
            <div>
              <p className="g-carte-titre">Disponible</p>
              <p className="g-texte-doux">Désactivez quand le plat est épuisé.</p>
            </div>
            <Interrupteur actif={donnees.disponible} libelle="Disponible" onBasculer={() => modifier('disponible', !donnees.disponible)} />
          </div>
          <div className="g-ligne-reglage">
            <div>
              <p className="g-carte-titre">Plat du jour</p>
              <p className="g-texte-doux">Mis en avant avec un badge sur le menu.</p>
            </div>
            <Interrupteur actif={donnees.platDuJour} libelle="Plat du jour" couleur="var(--g-accent)" onBasculer={() => modifier('platDuJour', !donnees.platDuJour)} />
          </div>
        </section>

        <button type="submit" className="g-bouton est-plein" disabled={traitementPhoto}>
          {existant ? 'Enregistrer' : 'Ajouter le plat'}
        </button>

        {existant &&
          (confirmerSuppression ? (
            <div className="g-carte g-carte-int" role="alertdialog" aria-labelledby="titre-suppression">
              <p className="g-carte-titre" id="titre-suppression">
                Supprimer « {existant.nom} » ? Cette action est définitive.
              </p>
              <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                <button type="button" className="g-bouton est-danger-plein est-petit" onClick={supprimer}>
                  Oui, supprimer
                </button>
                <button type="button" className="g-bouton est-secondaire est-petit" onClick={() => setConfirmerSuppression(false)} autoFocus>
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="g-bouton est-danger est-plein" onClick={() => setConfirmerSuppression(true)}>
              <Icone nom="corbeille" taille={18} />
              Supprimer le plat
            </button>
          ))}

        <Link to="/gerant" className="g-bouton est-fantome est-plein">
          Annuler
        </Link>
      </form>
    </>
  );
}
