import { useEffect, useRef } from 'react';
import type { Apparence, MenuComplet } from '../types';
import { MenuPublic } from './MenuPublic';

/** Le menu affiché dans un cadre de téléphone, à titre d'aperçu (non cliquable). */
export function ApercuTelephone({
  menu,
  apparence,
  libelle,
  compact = false,
}: {
  menu: MenuComplet;
  apparence?: Apparence;
  libelle: string;
  /** Petit format, pour rester visible pendant les réglages. */
  compact?: boolean;
}) {
  const ecran = useRef<HTMLDivElement | null>(null);
  const premierAffichage = useRef(true);
  const { theme, accent, policeTitre, affichage, photos, logo, couverture } = apparence ?? menu.restaurant.apparence;

  // Un fondu court montre que l'aperçu vient de changer.
  useEffect(() => {
    if (premierAffichage.current) {
      premierAffichage.current = false;
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ecran.current?.querySelector('.mq')?.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
  }, [theme, accent, policeTitre, affichage, photos, logo, couverture]);

  return (
    <figure className={`g-telephone${compact ? ' est-compact' : ''}`} aria-label={libelle} style={{ marginBlock: 0 }}>
      <div
        className="g-telephone-ecran"
        ref={(el) => {
          ecran.current = el;
          // inert : l'aperçu se fait défiler, mais ses liens ne se cliquent pas au clavier.
          el?.querySelector('.mq')?.setAttribute('inert', '');
        }}
        tabIndex={0}
        role="region"
        aria-label={`${libelle}, faites défiler pour voir tout le menu`}
      >
        <MenuPublic menu={menu} apparence={apparence} apercu />
      </div>
    </figure>
  );
}
