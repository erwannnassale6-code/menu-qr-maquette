import type { Apparence, MenuComplet } from '../types';
import { MenuPublic } from './MenuPublic';

/** Le menu affiché dans un cadre de téléphone, à titre d'aperçu (non cliquable). */
export function ApercuTelephone({
  menu,
  apparence,
  libelle,
}: {
  menu: MenuComplet;
  apparence?: Apparence;
  libelle: string;
}) {
  return (
    <figure className="g-telephone" aria-label={libelle} style={{ marginBlock: 0 }}>
      <div
        className="g-telephone-ecran"
        ref={(el) => {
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
