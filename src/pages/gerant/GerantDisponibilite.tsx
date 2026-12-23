import { depot } from '../../donnees/depot';
import { useAction, useMonMenu } from '../../composants/EspaceGerant';
import { EnTete, Interrupteur } from '../../composants/Elements';
import { Icone } from '../../composants/Icone';
import { fcfa } from '../../outils/format';

export function GerantDisponibilite() {
  const { restaurant, categories, plats } = useMonMenu();
  const agir = useAction();
  const epuises = plats.filter((p) => !p.disponible).length;
  const duJour = plats.filter((p) => p.platDuJour).length;

  return (
    <>
      <EnTete titre="Disponibilité" surtitre={restaurant.nom} />
      <div className="g-contenu">
        <p className="g-texte-doux" style={{ fontSize: 15 }}>
          Un plat est fini ? Touchez son interrupteur. L’étoile le met en avant comme plat du jour. Vos clients voient le
          changement aussitôt.
        </p>
        <p className="g-carte" style={{ alignSelf: 'flex-start', margin: 0, padding: '6px 12px', fontSize: 14, fontWeight: 700 }} role="status">
          {epuises} épuisé{epuises > 1 ? 's' : ''} · {duJour} plat{duJour > 1 ? 's' : ''} du jour
        </p>

        {plats.length === 0 && <p className="g-texte-doux">Ajoutez d’abord des plats dans l’onglet Menu.</p>}

        {categories.map((c) => {
          const liste = plats.filter((p) => p.categorieId === c.id);
          if (!liste.length) return null;
          return (
            <section key={c.id} className="g-carte" aria-labelledby={`dispo-${c.id}`}>
              <h2 id={`dispo-${c.id}`} className="g-section-titre" style={{ margin: 0, padding: '14px 16px 6px' }}>
                {c.nom}
              </h2>
              {liste.map((p) => (
                <div key={p.id} className="g-ligne-plat" style={{ minHeight: 64 }}>
                  <span className="g-ligne-textes">
                    <span className="g-ligne-titre" style={{ display: 'block', color: p.disponible ? undefined : 'var(--g-doux)' }}>
                      {p.nom}
                    </span>
                    <span className="g-ligne-sous" style={{ display: 'block' }}>
                      {fcfa(p.prix)} ·{' '}
                      <span style={{ fontWeight: 700, color: p.disponible ? 'var(--g-succes)' : 'var(--g-danger)' }}>
                        {p.disponible ? 'Disponible' : 'Épuisé'}
                      </span>
                    </span>
                  </span>
                  <button
                    type="button"
                    className="g-icone-bouton"
                    aria-pressed={p.platDuJour}
                    aria-label={`Plat du jour : ${p.nom}`}
                    style={{ color: p.platDuJour ? 'var(--g-accent-fonce)' : 'var(--g-doux)', background: p.platDuJour ? 'var(--g-accent-doux)' : undefined }}
                    onClick={() => agir(() => depot.basculerPlatDuJour(p.id), p.platDuJour ? `${p.nom} n’est plus le plat du jour` : `${p.nom} est le plat du jour`)}
                  >
                    <Icone nom="etoile" plein={p.platDuJour} />
                  </button>
                  <Interrupteur
                    actif={p.disponible}
                    libelle={`Disponible : ${p.nom}`}
                    onBasculer={() => agir(() => depot.basculerDisponible(p.id), p.disponible ? `${p.nom} : épuisé` : `${p.nom} : disponible`)}
                  />
                </div>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
