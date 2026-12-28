import type { Affichage, Apparence, ThemeId } from './types';

export interface Teinte {
  valeur: string;
  nom: string;
}

export interface DefinitionTheme {
  id: ThemeId;
  nom: string;
  resume: string;
  /** Couleurs proposées : chacune garde un contraste suffisant sur le fond du thème. */
  accents: Teinte[];
  policeTitre: string;
  affichage: Affichage;
  /** Couleurs de la vignette d'aperçu dans l'écran Apparence. */
  vignette: { fond: string; surface: string; texte: string };
}

export const THEMES: Record<ThemeId, DefinitionTheme> = {
  maquis: {
    id: 'maquis',
    nom: 'Maquis',
    resume: 'Chaleureux et coloré, des cartes généreuses.',
    accents: [
      { valeur: '#C2410C', nom: 'Terre cuite' },
      { valeur: '#15803D', nom: 'Vert feuille' },
      { valeur: '#B91C1C', nom: 'Rouge piment' },
      { valeur: '#1D4ED8', nom: 'Bleu lagune' },
    ],
    policeTitre: 'Bricolage Grotesque',
    affichage: 'liste',
    vignette: { fond: '#FFF7ED', surface: '#FFFFFF', texte: '#1C1917' },
  },
  lounge: {
    id: 'lounge',
    nom: 'Lounge',
    resume: 'Sombre et chic, pour les bars et les soirées.',
    accents: [
      { valeur: '#D4A24C', nom: 'Or' },
      { valeur: '#E8C9A0', nom: 'Champagne' },
      { valeur: '#C4B5FD', nom: 'Lavande' },
      { valeur: '#86EFAC', nom: 'Menthe' },
    ],
    policeTitre: 'Cormorant Garamond',
    affichage: 'liste',
    vignette: { fond: '#0E0D0B', surface: '#1A1815', texte: '#F5F0E6' },
  },
  bistro: {
    id: 'bistro',
    nom: 'Bistro',
    resume: 'Classique et élégant, comme une carte imprimée.',
    accents: [
      { valeur: '#7F1D1D', nom: 'Bordeaux' },
      { valeur: '#14532D', nom: 'Vert sapin' },
      { valeur: '#1E3A8A', nom: 'Marine' },
      { valeur: '#92400E', nom: 'Caramel' },
    ],
    policeTitre: 'Playfair Display',
    affichage: 'liste',
    vignette: { fond: '#FBF8F1', surface: '#FFFFFF', texte: '#1F1A17' },
  },
  street: {
    id: 'street',
    nom: 'Street',
    resume: 'Moderne et percutant, pour garba, fast-food et grillades.',
    accents: [
      { valeur: '#FACC15', nom: 'Jaune' },
      { valeur: '#FB923C', nom: 'Orange' },
      { valeur: '#4ADE80', nom: 'Vert' },
      { valeur: '#F472B6', nom: 'Rose' },
    ],
    policeTitre: 'Space Grotesk',
    affichage: 'grille',
    vignette: { fond: '#FFFFFF', surface: '#FFFFFF', texte: '#111111' },
  },
  nuit: {
    id: 'nuit',
    nom: 'Maquis de nuit',
    resume: 'Néon, gril et braises. Le plat touché s’éclaire.',
    accents: [
      { valeur: '#FF6A4D', nom: 'Braise' },
      { valeur: '#FF6FA8', nom: 'Rose néon' },
      { valeur: '#4FD8C0', nom: 'Lagune' },
      { valeur: '#FFC043', nom: 'Ambre' },
    ],
    policeTitre: 'Tilt Neon',
    affichage: 'liste',
    vignette: { fond: '#0E0A08', surface: '#1B1310', texte: '#F4EDE0' },
  },
};

export const LISTE_THEMES: DefinitionTheme[] = [THEMES.maquis, THEMES.lounge, THEMES.bistro, THEMES.street, THEMES.nuit];

export const POLICES_TITRE: Teinte[] = [
  { valeur: 'Bricolage Grotesque', nom: 'Bricolage, moderne' },
  { valeur: 'Playfair Display', nom: 'Playfair, élégante' },
  { valeur: 'Cormorant Garamond', nom: 'Cormorant, raffinée' },
  { valeur: 'Space Grotesk', nom: 'Space Grotesk, urbaine' },
  { valeur: 'Fredoka', nom: 'Fredoka, ronde et gaie' },
  { valeur: 'Tilt Neon', nom: 'Tilt Neon, enseigne lumineuse' },
];

export const AFFICHAGES: { valeur: Affichage; nom: string }[] = [
  { valeur: 'liste', nom: 'Liste' },
  { valeur: 'cartes', nom: 'Cartes' },
  { valeur: 'grille', nom: 'Grille' },
];

export function estThemeId(valeur: string | null): valeur is ThemeId {
  return valeur !== null && Object.prototype.hasOwnProperty.call(THEMES, valeur);
}

/** Apparence complète d'un thème, avec ses réglages par défaut. */
export function apparenceDuTheme(theme: ThemeId, base?: Apparence): Apparence {
  const def = THEMES[theme];
  return {
    theme,
    accent: def.accents[0].valeur,
    policeTitre: def.policeTitre,
    affichage: def.affichage,
    photos: base?.photos ?? true,
    logo: base?.logo ?? null,
    couverture: base?.couverture ?? null,
  };
}
