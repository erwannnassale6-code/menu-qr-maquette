import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Apparence, MenuComplet } from '../types';
import { THEMES } from '../themes';
import { fcfa, horairesLisibles, initiales, statutOuverture } from '../outils/format';
import { assombrir, melanger } from '../outils/couleur';
import { NOM_APPLI } from '../constantes';
import { Icone } from './Icone';

interface Props {
  menu: MenuComplet;
  /** Remplace l'apparence enregistrée (aperçu d'un style). */
  apparence?: Apparence;
  /** Aperçu dans l'espace gérant : pas de suivi du défilement. */
  apercu?: boolean;
}

/** Le menu tel que le client le voit après avoir scanné le QR code. */
export function MenuPublic({ menu, apparence, apercu = false }: Props) {
  const { restaurant, categories, plats } = menu;
  const a = apparence ?? restaurant.apparence;
  const surface = THEMES[a.theme].vignette.surface;
  const [maintenant, setMaintenant] = useState(() => new Date());
  const statut = statutOuverture(restaurant.horaires, maintenant);
  const sections = useMemo(
    () =>
      categories
        .map((c) => ({ ...c, plats: plats.filter((p) => p.categorieId === c.id) }))
        .filter((c) => c.plats.length > 0),
    [categories, plats],
  );
  const [active, setActive] = useState<string | null>(sections[0]?.id ?? null);
  const racine = useRef<HTMLDivElement>(null);
  /** Minuteur actif pendant le défilement lancé par un toucher sur une catégorie. */
  const verrou = useRef(0);

  // Pendant ce défilement, les catégories traversées ne s'allument pas une à une.
  function choisirCategorie(id: string) {
    setActive(id);
    window.clearTimeout(verrou.current);
    const liberer = () => {
      window.clearTimeout(verrou.current);
      verrou.current = 0;
    };
    // Secours pour les navigateurs sans l'événement scrollend.
    verrou.current = window.setTimeout(liberer, 1000);
    window.addEventListener('scrollend', liberer, { once: true });
  }

  // L'heure avance : le statut Ouvert / Fermé se met à jour chaque minute.
  useEffect(() => {
    const minuteur = window.setInterval(() => setMaintenant(new Date()), 60_000);
    return () => window.clearInterval(minuteur);
  }, []);

  // La catégorie visible est mise en avant dans la barre du haut.
  useEffect(() => {
    if (apercu || !racine.current || !('IntersectionObserver' in window)) return;
    const observateur = new IntersectionObserver(
      (entrees) => {
        if (verrou.current) return;
        const visible = entrees.filter((e) => e.isIntersecting).sort((x, y) => x.boundingClientRect.top - y.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id.replace('cat-', ''));
      },
      { rootMargin: '-80px 0px -60% 0px' },
    );
    racine.current.querySelectorAll('.mq-section').forEach((s) => observateur.observe(s));
    return () => observateur.disconnect();
  }, [apercu, sections]);

  // La puce active reste visible dans la barre qui défile de côté.
  useEffect(() => {
    if (apercu || !active) return;
    const puce = racine.current?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    puce?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [active, apercu]);

  const style = {
    '--accent': a.accent,
    '--accent-doux': melanger(a.accent, surface, 0.14),
    '--accent-fonce': assombrir(a.accent, 0.28),
    '--police-titre': `'${a.policeTitre}'`,
  } as CSSProperties;

  const whatsapp = restaurant.whatsapp.replace(/\D/g, '');
  const misAJour = new Date(restaurant.misAJourLe).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Africa/Abidjan',
  });

  return (
    <div
      ref={racine}
      className={`mq theme-${a.theme} aff-${a.affichage} ${a.photos ? 'avec-photos' : 'sans-photos'}${
        a.couverture ? ' avec-couverture' : ''
      }`}
      style={style}
    >
      <header className="mq-entete">
        {a.couverture && <img className="mq-couverture" src={a.couverture} alt="" />}
        <div className="mq-motif" aria-hidden="true" />
        <div className="mq-entete-int">
          <div className="mq-logo">
            {a.logo ? <img src={a.logo} alt={`Logo de ${restaurant.nom}`} /> : <span aria-hidden="true">{initiales(restaurant.nom)}</span>}
          </div>
          <p className="mq-surtitre">
            {restaurant.type} · {restaurant.quartier}
          </p>
          <h1 className="mq-nom">{restaurant.nom}</h1>
          <div className="mq-ornement" aria-hidden="true">
            <span />
          </div>
          <p className={`mq-statut${statut.ouvert ? ' est-ouvert' : ''}`}>
            <span className="mq-point" aria-hidden="true" />
            <span>{statut.texte}</span>
            <span className="mq-horaires"> · {horairesLisibles(restaurant.horaires)}</span>
          </p>
        </div>
      </header>

      <div className="mq-actions">
        <a className="mq-bouton" href={`tel:${restaurant.telephone}`}>
          <Icone nom="telephone" taille={18} />
          <span>Appeler</span>
        </a>
        <a className="mq-bouton" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
          <Icone nom="message" taille={18} />
          <span>WhatsApp</span>
        </a>
      </div>

      {sections.length > 0 && (
        <nav className="mq-nav" aria-label="Catégories du menu">
          <div className="mq-nav-int">
            {sections.map((c) => (
              <a
                key={c.id}
                data-cat={c.id}
                href={`#cat-${c.id}`}
                className={active === c.id ? 'est-active' : undefined}
                aria-current={active === c.id ? 'true' : undefined}
                onClick={() => choisirCategorie(c.id)}
              >
                {c.nom}
              </a>
            ))}
          </div>
        </nav>
      )}

      <main className="mq-contenu">
        {sections.length === 0 && <p className="mq-vide">Le menu arrive bientôt.</p>}
        {sections.map((c) => (
          <section key={c.id} id={`cat-${c.id}`} className="mq-section" aria-labelledby={`titre-${c.id}`}>
            <h2 className="mq-section-titre" id={`titre-${c.id}`}>
              <span>{c.nom}</span>
            </h2>
            <div className="mq-plats">
              {c.plats.map((p) => (
                <article
                  key={p.id}
                  className={`mq-plat${p.disponible ? '' : ' est-epuise'}${p.platDuJour ? ' est-du-jour' : ''}`}
                >
                  {p.photo ? (
                    <img className="mq-photo" src={p.photo} alt={p.nom} loading="lazy" decoding="async" />
                  ) : (
                    <div className="mq-photo mq-photo-vide" aria-hidden="true">
                      <span>{p.nom.charAt(0)}</span>
                    </div>
                  )}
                  <div className="mq-plat-corps">
                    {(p.platDuJour || !p.disponible) && (
                      <div className="mq-badges">
                        {p.platDuJour && (
                          <span className="mq-badge mq-badge-jour">
                            <Icone nom="etoile" taille={12} plein />
                            Plat du jour
                          </span>
                        )}
                        {!p.disponible && <span className="mq-badge mq-badge-epuise">Épuisé</span>}
                      </div>
                    )}
                    <div className="mq-plat-ligne">
                      <h3 className="mq-plat-nom">{p.nom}</h3>
                      <span className="mq-pointilles" aria-hidden="true" />
                      <span className="mq-prix">{fcfa(p.prix)}</span>
                    </div>
                    {p.description && <p className="mq-plat-desc">{p.description}</p>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </main>

      <footer className="mq-pied">
        <p>Tous les prix sont en FCFA · mis à jour le {misAJour}</p>
        <p>
          Menu créé avec <strong>{NOM_APPLI}</strong>
        </p>
        <a className="mq-lien-creer" href="/inscription">
          Créer le menu de mon restaurant
        </a>
      </footer>
    </div>
  );
}
