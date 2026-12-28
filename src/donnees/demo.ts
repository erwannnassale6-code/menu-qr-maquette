// Données de démonstration : un maquis fictif d'Abidjan.

import type { Categorie, Compte, Plat, Restaurant } from '../types';
import { apparenceDuTheme } from '../themes';
import { jourAbidjan, telephoneIvoirien } from '../outils/format';

export const EMAIL_DEMO = 'demo@exemple.com';
export const SLUG_DEMO = 'chez-tantie-awa';
export const CODE_DEMO = 'TA7K2Q';
export const TELEPHONE_FICTIF = '+2250700000000';
/** Numéro joint par « Appeler » et « WhatsApp » : réglé par VITE_TELEPHONE_DEMO, jamais écrit dans le code public. */
export const TELEPHONE_DEMO = telephoneIvoirien(import.meta.env.VITE_TELEPHONE_DEMO ?? '') ?? TELEPHONE_FICTIF;

export interface BaseDonnees {
  version: 1;
  restaurants: Restaurant[];
  categories: Categorie[];
  plats: Plat[];
  comptes: Compte[];
  /** restaurantId → jour → nombre de consultations */
  consultations: Record<string, Record<string, number>>;
  session: string | null;
  /** La démo est déjà passée au style « Maquis de nuit » dans ce navigateur. */
  demoDeNuit?: boolean;
}

const MENU_DEMO: { nom: string; plats: [string, string, number, Partial<Plat>?][] }[] = [
  {
    nom: 'Garba & attiéké',
    plats: [
      ['Garba', 'Attiéké, thon frit, piment frais et oignon', 1000],
      ['Attiéké poisson braisé', 'Carpe braisée, attiéké, tomate et oignon, piment à part', 4500],
      ['Attiéké poulet braisé', 'Demi-poulet mariné et braisé au charbon, attiéké', 3500],
    ],
  },
  {
    nom: 'Sauces & foutou',
    plats: [
      ['Kedjenou de poulet', 'Poulet mijoté à l\u2019étouffée avec tomate, oignon et piment, servi avec attiéké ou riz', 4000, { platDuJour: true }],
      ['Foutou banane sauce graine', 'Sauce à la noix de palme, viande de bœuf et poisson fumé', 3500, { disponible: false }],
      ['Placali sauce gombo', 'Gombo frais, viande de bœuf et poisson fumé', 3000],
    ],
  },
  {
    nom: 'Grillades',
    plats: [
      ['Poulet braisé entier', 'Mariné aux épices, braisé au charbon, servi avec alloco ou attiéké', 7000],
      ['Choukouya de mouton', 'Mouton grillé, oignon, tomate et piment en poudre, la portion', 3000],
      ['Alloco', 'Banane plantain frite, piment à part, la portion', 1000],
    ],
  },
  {
    nom: 'Boissons',
    plats: [
      ['Bissap maison', '50 cl, servi bien frais', 500],
      ['Gnamakoudji', 'Jus de gingembre maison, 50 cl', 500],
      ['Bière locale', 'Bouteille de 65 cl', 1000],
      ['Eau minérale', 'Bouteille de 1,5 L', 700],
    ],
  },
  {
    nom: 'Desserts',
    plats: [['Dégué', 'Mil et lait caillé sucré, servi frais', 700]],
  },
];

/** Consultations d'exemple sur 30 jours, plus fortes le week-end (valeurs fixes, pas aléatoires). */
function consultationsExemple(): Record<string, number> {
  const parJour: Record<string, number> = {};
  const base = [31, 38, 44, 61, 55, 35, 29];
  const aujourdHui = new Date();
  for (let i = 29; i >= 1; i -= 1) {
    const d = new Date(aujourdHui.getTime() - i * 86_400_000);
    const jourSemaine = d.getUTCDay(); // 0 = dimanche
    const valeur = base[(jourSemaine + 2) % 7] + ((i * 7) % 9) - 4;
    parJour[jourAbidjan(d)] = Math.max(12, valeur);
  }
  return parJour;
}

export function creerBaseDemo(): BaseDonnees {
  const restaurantId = 'demo-restaurant';
  const maintenant = new Date().toISOString();
  const restaurant: Restaurant = {
    id: restaurantId,
    slug: SLUG_DEMO,
    codeQr: CODE_DEMO,
    nom: 'Chez Tantie Awa',
    type: 'Maquis',
    quartier: 'Cocody, Angré',
    telephone: TELEPHONE_DEMO,
    whatsapp: TELEPHONE_DEMO,
    horaires: [{ ouverture: '11:00', fermeture: '23:00' }],
    estPublie: true,
    apparence: apparenceDuTheme('nuit'),
    misAJourLe: maintenant,
    creeLe: maintenant,
  };
  const categories: Categorie[] = [];
  const plats: Plat[] = [];
  MENU_DEMO.forEach((cat, ci) => {
    const categorieId = `demo-cat-${ci + 1}`;
    categories.push({ id: categorieId, restaurantId, nom: cat.nom, ordre: ci });
    cat.plats.forEach(([nom, description, prix, extra], pi) => {
      plats.push({
        id: `demo-plat-${ci + 1}-${pi + 1}`,
        restaurantId,
        categorieId,
        nom,
        description,
        prix,
        photo: null,
        disponible: true,
        platDuJour: false,
        ordre: pi,
        ...extra,
      });
    });
  });
  return {
    version: 1,
    restaurants: [restaurant],
    categories,
    plats,
    comptes: [{ email: EMAIL_DEMO, restaurantId }],
    consultations: { [restaurantId]: consultationsExemple() },
    session: null,
    demoDeNuit: true,
  };
}
