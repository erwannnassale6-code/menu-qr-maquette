import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { Categorie, Plat } from '../../types';
import { depot } from '../../donnees/depot';
import { useAction, useMonMenu } from '../../composants/EspaceGerant';
import { EnTete, Interrupteur } from '../../composants/Elements';
import { Icone } from '../../composants/Icone';
import { fcfa } from '../../outils/format';
import { erreurNomCategorie } from '../../outils/validation';

export function GerantMenu() {
  const { restaurant, categories, plats } = useMonMenu();
  const agir = useAction();
  const [parametres] = useSearchParams();
  const [reorganiser, setReorganiser] = useState(false);
  const [nouvelleCategorie, setNouvelleCategorie] = useState('');
  const [erreurCategorie, setErreurCategorie] = useState<string | null>(null);

  async function ajouterCategorie(e: FormEvent) {
    e.preventDefault();
    const erreur = erreurNomCategorie(nouvelleCategorie);
    setErreurCategorie(erreur);
    if (erreur) return;
    if (await agir(() => depot.ajouterCategorie(nouvelleCategorie), 'Catégorie ajoutée')) setNouvelleCategorie('');
  }

  return (
    <>
      <EnTete
        titre="Mon menu"
        surtitre={restaurant.nom}
        actions={
          <>
            <Link to="/gerant/infos" className="g-icone-bouton est-fond" aria-label="Informations du restaurant">
              <Icone nom="crayon" />
            </Link>
            <Link to={`/m/${restaurant.slug}`} className="g-bouton est-secondaire est-petit">
              <Icone nom="oeil" taille={18} />
              Voir
            </Link>
          </>
        }
      />
      <div className="g-contenu">
        {parametres.get('bienvenue') && (
          <p className="g-info">
            <Icone nom="coche" taille={18} />
            <span>
              Votre menu est créé. Ajoutez vos plats, puis choisissez votre style dans l’onglet <strong>Style</strong>.
            </span>
          </p>
        )}

        <section className="g-carte g-ligne-reglage" aria-label="Publication du menu">
          <div>
            <p className="g-carte-titre">{restaurant.estPublie ? 'Menu en ligne' : 'Menu hors ligne'}</p>
            <p className="g-texte-doux">
              {plats.length} plat{plats.length > 1 ? 's' : ''} · {categories.length} catégorie{categories.length > 1 ? 's' : ''}
            </p>
          </div>
          <Interrupteur
            actif={restaurant.estPublie}
            libelle="Menu visible par les clients"
            onBasculer={() =>
              agir(
                () => depot.modifierInfos({ estPublie: !restaurant.estPublie }),
                restaurant.estPublie ? 'Menu retiré de la ligne' : 'Menu en ligne',
              )
            }
          />
        </section>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <h2 className="g-section-titre" style={{ margin: 0 }}>
            Catégories et plats
          </h2>
          {categories.length > 0 && (
            <button type="button" className="g-bouton est-fantome est-petit" aria-pressed={reorganiser} onClick={() => setReorganiser((r) => !r)}>
              {reorganiser ? 'Terminé' : 'Réorganiser'}
            </button>
          )}
        </div>

        {categories.length === 0 && (
          <div className="g-carte g-vide">
            <p className="g-carte-titre">Aucune catégorie pour l’instant</p>
            <p className="g-texte-doux">Commencez par en créer une, par exemple « Plats » ou « Boissons ».</p>
          </div>
        )}

        {categories.map((c, i) => (
          <CarteCategorie
            key={c.id}
            categorie={c}
            plats={plats.filter((p) => p.categorieId === c.id)}
            reorganiser={reorganiser}
            premiere={i === 0}
            derniere={i === categories.length - 1}
          />
        ))}

        <form className="g-carte g-carte-int g-formulaire" onSubmit={ajouterCategorie} noValidate>
          <div className="g-champ">
            <label htmlFor="nouvelle-categorie">Nouvelle catégorie</label>
            <div className="g-groupe-input">
              <input
                id="nouvelle-categorie"
                className="g-input"
                value={nouvelleCategorie}
                onChange={(e) => setNouvelleCategorie(e.target.value)}
                placeholder="Ex. Grillades"
                maxLength={40}
                aria-invalid={Boolean(erreurCategorie)}
              />
              <button type="submit" className="g-bouton">
                Ajouter
              </button>
            </div>
            {erreurCategorie && <p className="g-erreur">{erreurCategorie}</p>}
          </div>
        </form>
      </div>
    </>
  );
}

function CarteCategorie({
  categorie,
  plats,
  reorganiser,
  premiere,
  derniere,
}: {
  categorie: Categorie;
  plats: Plat[];
  reorganiser: boolean;
  premiere: boolean;
  derniere: boolean;
}) {
  const agir = useAction();
  const [edition, setEdition] = useState(false);
  const [nom, setNom] = useState(categorie.nom);

  async function renommer(e: FormEvent) {
    e.preventDefault();
    if (await agir(() => depot.renommerCategorie(categorie.id, nom), 'Catégorie renommée')) setEdition(false);
  }

  return (
    <section className="g-carte" aria-labelledby={`cat-${categorie.id}`}>
      {edition ? (
        <form className="g-carte-int g-formulaire" onSubmit={renommer}>
          <div className="g-champ">
            <label htmlFor={`renommer-${categorie.id}`}>Nom de la catégorie</label>
            <input id={`renommer-${categorie.id}`} className="g-input" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={40} autoFocus />
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="submit" className="g-bouton est-petit">
              Enregistrer
            </button>
            <button type="button" className="g-bouton est-secondaire est-petit" onClick={() => setEdition(false)}>
              Annuler
            </button>
            {plats.length === 0 && (
              <button type="button" className="g-bouton est-danger est-petit" onClick={() => agir(() => depot.supprimerCategorie(categorie.id), 'Catégorie supprimée')}>
                <Icone nom="corbeille" taille={18} />
                Supprimer
              </button>
            )}
          </div>
        </form>
      ) : (
        <div className="g-categorie-entete">
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 id={`cat-${categorie.id}`}>{categorie.nom}</h2>
            <p className="g-texte-doux" style={{ fontSize: 13 }}>
              {plats.length} plat{plats.length > 1 ? 's' : ''}
            </p>
          </div>
          {reorganiser ? (
            <>
              <button type="button" className="g-icone-bouton est-fond" aria-label={`Monter ${categorie.nom}`} disabled={premiere} onClick={() => agir(() => depot.deplacerCategorie(categorie.id, -1))}>
                <Icone nom="haut" taille={18} />
              </button>
              <button type="button" className="g-icone-bouton est-fond" aria-label={`Descendre ${categorie.nom}`} disabled={derniere} onClick={() => agir(() => depot.deplacerCategorie(categorie.id, 1))}>
                <Icone nom="bas" taille={18} />
              </button>
            </>
          ) : (
            <button type="button" className="g-icone-bouton" aria-label={`Renommer ${categorie.nom}`} onClick={() => setEdition(true)}>
              <Icone nom="crayon" taille={18} />
            </button>
          )}
        </div>
      )}

      {plats.map((p, i) =>
        reorganiser ? (
          <div key={p.id} className="g-ligne-plat">
            <LigneTextes plat={p} />
            <button type="button" className="g-icone-bouton est-fond" aria-label={`Monter ${p.nom}`} disabled={i === 0} onClick={() => agir(() => depot.deplacerPlat(p.id, -1))}>
              <Icone nom="haut" taille={18} />
            </button>
            <button type="button" className="g-icone-bouton est-fond" aria-label={`Descendre ${p.nom}`} disabled={i === plats.length - 1} onClick={() => agir(() => depot.deplacerPlat(p.id, 1))}>
              <Icone nom="bas" taille={18} />
            </button>
          </div>
        ) : (
          <Link key={p.id} to={`/gerant/plat/${p.id}`} className="g-ligne-plat" aria-label={`Modifier ${p.nom}`}>
            <LigneTextes plat={p} />
            <Icone nom="chevron" taille={20} />
          </Link>
        ),
      )}

      {!reorganiser && (
        <Link to={`/gerant/plat/nouveau?categorie=${categorie.id}`} className="g-ajouter-ligne">
          <Icone nom="plus" taille={18} />
          Ajouter un plat
        </Link>
      )}
    </section>
  );
}

function LigneTextes({ plat }: { plat: Plat }) {
  return (
    <>
      <span className="g-vignette">{plat.photo ? <img src={plat.photo} alt="" /> : plat.nom.charAt(0)}</span>
      <span className="g-ligne-textes">
        <span className="g-ligne-titre" style={{ display: 'block' }}>
          {plat.nom}
        </span>
        <span className="g-ligne-sous" style={{ display: 'block' }}>
          {fcfa(plat.prix)}
          {!plat.disponible && <span className="g-etat-epuise"> · Épuisé</span>}
          {plat.platDuJour && <span className="g-etat-jour"> · Plat du jour</span>}
        </span>
      </span>
    </>
  );
}
