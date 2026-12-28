import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { DefinitionTheme } from '../themes';
import { NOM_APPLI } from '../constantes';
import { Icone } from './Icone';

export function Interrupteur({
  actif,
  libelle,
  onBasculer,
  couleur,
}: {
  actif: boolean;
  libelle: string;
  onBasculer: () => void;
  couleur?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={actif}
      aria-label={libelle}
      className="g-interrupteur"
      onClick={onBasculer}
      style={couleur ? ({ '--piste': couleur } as CSSProperties) : undefined}
    >
      <span className="g-interrupteur-piste">
        <span className="g-interrupteur-bouton" />
      </span>
    </button>
  );
}

/** Petite vignette qui donne l'ambiance d'un thème (fond, police, couleur). */
export function VignetteTheme({ theme, accent }: { theme: DefinitionTheme; accent?: string }) {
  const couleur = accent ?? theme.accents[0].valeur;
  const surAccent = theme.id === 'street' || theme.id === 'lounge' ? '#111111' : '#ffffff';
  const entete = theme.id === 'maquis' || theme.id === 'street';
  return (
    <div
      className="g-theme-vignette"
      aria-hidden="true"
      style={{
        background: entete ? couleur : theme.vignette.fond,
        color: entete ? surAccent : theme.vignette.texte,
        border: theme.id === 'street' ? '2px solid #111' : theme.id === 'bistro' ? `1px solid #CBBBA5` : undefined,
        fontFamily: `'${theme.policeTitre}', serif`,
      }}
    >
      <b style={{ textTransform: theme.id === 'street' ? 'uppercase' : undefined, fontStyle: theme.id === 'lounge' ? 'italic' : undefined, textShadow: theme.id === 'nuit' ? `0 0 5px ${couleur}, 0 0 14px ${couleur}` : undefined }}>
        Chez Tantie Awa
      </b>
      <span style={{ fontFamily: 'DM Sans, sans-serif' }}>
        <span>Garba</span>
        <i
          style={{
            background: entete ? theme.vignette.surface : theme.id === 'lounge' ? 'transparent' : couleur,
            color: entete || theme.id === 'nuit' ? '#111' : theme.id === 'lounge' ? couleur : '#fff',
            border: theme.id === 'lounge' ? `1px solid ${couleur}` : undefined,
          }}
        >
          1 000 F
        </i>
      </span>
    </div>
  );
}

export function Marque() {
  return (
    <Link to="/" className="g-marque">
      <span className="g-marque-logo">
        <Icone nom="qr" taille={18} />
      </span>
      {NOM_APPLI}
    </Link>
  );
}

export function EnTete({
  titre,
  surtitre,
  retour,
  actions,
}: {
  titre: string;
  surtitre?: string;
  retour?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="g-entete">
      {retour && (
        <Link to={retour} className="g-icone-bouton" aria-label="Retour">
          <Icone nom="retour" taille={22} />
        </Link>
      )}
      <div className="g-entete-textes">
        {surtitre && <p className="g-surtitre">{surtitre}</p>}
        <h1 className="g-titre">{titre}</h1>
      </div>
      {actions}
    </header>
  );
}

export function Chargement() {
  return (
    <p className="g-texte-doux" role="status" style={{ padding: 24 }}>
      Chargement…
    </p>
  );
}
