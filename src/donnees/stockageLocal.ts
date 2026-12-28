// Implémentation du dépôt avec le stockage du navigateur (localStorage).
// Elle reproduit les règles de la V1 : lecture publique limitée aux menus publiés,
// et chaque gérant ne modifie que son propre restaurant (équivalent de la RLS Supabase).

import type {
  Apparence,
  Categorie,
  Compte,
  ConsultationJour,
  DonneesPlat,
  InfosRestaurant,
  MenuComplet,
  NouveauRestaurant,
  Plat,
  Restaurant,
} from '../types';
import type { Depot } from './depot';
import { CODE_DEMO, creerBaseDemo, TELEPHONE_DEMO, TELEPHONE_FICTIF, type BaseDonnees } from './demo';
import { apparenceDuTheme, THEMES } from '../themes';
import { jourAbidjan, nouveauCodeQr, nouvelId, slugifier } from '../outils/format';
import { erreurNomCategorie, erreursPlat, SLUGS_INTERDITS } from '../outils/validation';

const CLE = 'menuqr:v1';
const CLE_VUES = 'menuqr:vues';
const DELAI_VUE_MS = 6 * 60 * 60 * 1000;

let cache: BaseDonnees | null = null;
let versionCourante = 0;
const abonnes = new Set<() => void>();

/** Une démo déjà ouverte dans ce navigateur garde l'ancien numéro fictif et l'ancien style : on les remplace. */
function actualiserDemo(base: BaseDonnees): BaseDonnees {
  const demo = base.restaurants.find((r) => r.codeQr === CODE_DEMO);
  if (demo?.telephone === TELEPHONE_FICTIF) demo.telephone = TELEPHONE_DEMO;
  if (demo?.whatsapp === TELEPHONE_FICTIF) demo.whatsapp = TELEPHONE_DEMO;
  // Le style choisi par le gérant n'est jamais remplacé : seulement l'ancien style de départ, une fois.
  if (demo && !base.demoDeNuit) {
    if (JSON.stringify(demo.apparence) === JSON.stringify(apparenceDuTheme('maquis'))) demo.apparence = apparenceDuTheme('nuit');
    base.demoDeNuit = true;
  }
  return base;
}

function lire(): BaseDonnees {
  if (cache) return cache;
  try {
    const brut = localStorage.getItem(CLE);
    const base = brut ? (JSON.parse(brut) as BaseDonnees) : null;
    cache = base && base.version === 1 ? actualiserDemo(base) : creerBaseDemo();
  } catch {
    cache = creerBaseDemo();
  }
  return cache;
}

function prevenir() {
  versionCourante += 1;
  abonnes.forEach((rappel) => rappel());
}

function ecrire(base: BaseDonnees) {
  cache = base;
  try {
    localStorage.setItem(CLE, JSON.stringify(base));
  } catch {
    throw new Error('La mémoire du navigateur est pleine : retirez quelques photos.');
  }
  prevenir();
}

if (typeof window !== 'undefined') {
  // Un autre onglet a modifié les données : on recharge.
  window.addEventListener('storage', (e) => {
    if (e.key === CLE) {
      cache = null;
      prevenir();
    }
  });
}

function copie(): BaseDonnees {
  return structuredClone(lire());
}

function compteConnecte(base: BaseDonnees): Compte {
  const compte = base.comptes.find((c) => c.email === base.session);
  if (!compte) throw new Error('Votre session a expiré. Reconnectez-vous.');
  return compte;
}

function monRestaurant(base: BaseDonnees): Restaurant {
  const compte = compteConnecte(base);
  const restaurant = base.restaurants.find((r) => r.id === compte.restaurantId);
  if (!restaurant) throw new Error('Restaurant introuvable.');
  return restaurant;
}

function trier<T extends { ordre: number }>(liste: T[]): T[] {
  return [...liste].sort((a, b) => a.ordre - b.ordre);
}

function menuDe(base: BaseDonnees, restaurant: Restaurant): MenuComplet {
  return {
    restaurant,
    categories: trier(base.categories.filter((c) => c.restaurantId === restaurant.id)),
    plats: trier(base.plats.filter((p) => p.restaurantId === restaurant.id)),
  };
}

function toucher(restaurant: Restaurant) {
  restaurant.misAJourLe = new Date().toISOString();
}

function slugLibre(base: BaseDonnees, nom: string): string {
  const racine = slugifier(nom);
  let slug = SLUGS_INTERDITS.has(racine) ? `${racine}-menu` : racine;
  let n = 2;
  while (base.restaurants.some((r) => r.slug === slug)) {
    slug = `${racine}-${n}`;
    n += 1;
  }
  return slug;
}

/** Échange la place d'un élément avec son voisin, dans une liste déjà filtrée. */
function permuter<T extends { id: string; ordre: number }>(liste: T[], id: string, sens: -1 | 1) {
  const triee = trier(liste);
  const i = triee.findIndex((e) => e.id === id);
  const j = i + sens;
  if (i < 0 || j < 0 || j >= triee.length) return;
  triee.forEach((e, k) => (e.ordre = k));
  [triee[i].ordre, triee[j].ordre] = [triee[j].ordre, triee[i].ordre];
}

const attendre = () => Promise.resolve();

export const depotLocal: Depot = {
  abonner(rappel) {
    abonnes.add(rappel);
    return () => abonnes.delete(rappel);
  },
  version: () => versionCourante,

  async menuPublic(slug) {
    await attendre();
    const base = lire();
    const restaurant = base.restaurants.find((r) => r.slug === slug);
    if (!restaurant) return null;
    const proprietaire = base.comptes.find((c) => c.email === base.session)?.restaurantId === restaurant.id;
    if (!restaurant.estPublie && !proprietaire) return null;
    // Le mot de passe du Wi-Fi reste sur l'affichette, il ne part jamais avec le menu public.
    const menu = structuredClone(menuDe(base, restaurant));
    delete menu.restaurant.wifi;
    return menu;
  },

  async slugDepuisCodeQr(code) {
    await attendre();
    return lire().restaurants.find((r) => r.codeQr === code.toUpperCase())?.slug ?? null;
  },

  async compterConsultation(restaurantId) {
    // Un même visiteur n'est compté qu'une fois toutes les 6 heures par restaurant.
    let vues: Record<string, number> = {};
    try {
      vues = JSON.parse(localStorage.getItem(CLE_VUES) || '{}');
    } catch {
      vues = {};
    }
    if (Date.now() - (vues[restaurantId] ?? 0) < DELAI_VUE_MS) return;
    vues[restaurantId] = Date.now();
    try {
      localStorage.setItem(CLE_VUES, JSON.stringify(vues));
    } catch {
      return;
    }
    const base = copie();
    const jour = jourAbidjan();
    const parJour = (base.consultations[restaurantId] ??= {});
    parJour[jour] = (parJour[jour] ?? 0) + 1;
    ecrire(base);
  },

  async session() {
    await attendre();
    const base = lire();
    return base.comptes.find((c) => c.email === base.session) ?? null;
  },

  async inscrire(d: NouveauRestaurant) {
    const base = copie();
    const email = d.email.trim().toLowerCase();
    if (base.comptes.some((c) => c.email === email)) throw new Error('Un compte existe déjà avec cet e-mail.');
    const id = nouvelId();
    const maintenant = new Date().toISOString();
    let codeQr = nouveauCodeQr();
    while (base.restaurants.some((r) => r.codeQr === codeQr)) codeQr = nouveauCodeQr();
    const restaurant: Restaurant = {
      id,
      slug: slugLibre(base, d.nom),
      codeQr,
      nom: d.nom.trim(),
      type: d.type,
      quartier: d.quartier.trim(),
      telephone: d.whatsapp,
      whatsapp: d.whatsapp,
      horaires: [{ ouverture: '11:00', fermeture: '23:00' }],
      estPublie: true,
      apparence: apparenceDuTheme(d.theme),
      misAJourLe: maintenant,
      creeLe: maintenant,
    };
    base.restaurants.push(restaurant);
    ['Plats', 'Boissons'].forEach((nom, ordre) =>
      base.categories.push({ id: nouvelId(), restaurantId: id, nom, ordre }),
    );
    const compte = { email, restaurantId: id };
    base.comptes.push(compte);
    base.session = email;
    ecrire(base);
    return compte;
  },

  async connecter(email) {
    const base = copie();
    const compte = base.comptes.find((c) => c.email === email.trim().toLowerCase());
    if (!compte) throw new Error('Aucun compte avec cet e-mail.');
    base.session = compte.email;
    ecrire(base);
    return compte;
  },

  async deconnecter() {
    const base = copie();
    base.session = null;
    ecrire(base);
  },

  async monMenu() {
    await attendre();
    const base = lire();
    return structuredClone(menuDe(base, monRestaurant(base)));
  },

  async modifierInfos(infos: Partial<InfosRestaurant>) {
    const base = copie();
    const r = monRestaurant(base);
    Object.assign(r, infos);
    toucher(r);
    ecrire(base);
  },

  async modifierApparence(apparence: Partial<Apparence>) {
    const base = copie();
    const r = monRestaurant(base);
    let suivante: Apparence = { ...r.apparence, ...apparence };
    if (apparence.theme && apparence.theme !== r.apparence.theme) {
      // Nouveau thème : on reprend ses réglages, en gardant logo, couverture et photos.
      suivante = { ...apparenceDuTheme(apparence.theme, r.apparence), ...apparence };
    }
    if (!THEMES[suivante.theme].accents.some((a) => a.valeur === suivante.accent)) {
      suivante.accent = THEMES[suivante.theme].accents[0].valeur;
    }
    r.apparence = suivante;
    toucher(r);
    ecrire(base);
  },

  async ajouterCategorie(nom) {
    const erreur = erreurNomCategorie(nom);
    if (erreur) throw new Error(erreur);
    const base = copie();
    const r = monRestaurant(base);
    const ordre = base.categories.filter((c) => c.restaurantId === r.id).length;
    const categorie: Categorie = { id: nouvelId(), restaurantId: r.id, nom: nom.trim(), ordre };
    base.categories.push(categorie);
    toucher(r);
    ecrire(base);
    return categorie;
  },

  async renommerCategorie(id, nom) {
    const erreur = erreurNomCategorie(nom);
    if (erreur) throw new Error(erreur);
    const base = copie();
    const r = monRestaurant(base);
    const c = base.categories.find((x) => x.id === id && x.restaurantId === r.id);
    if (!c) throw new Error('Catégorie introuvable.');
    c.nom = nom.trim();
    toucher(r);
    ecrire(base);
  },

  async supprimerCategorie(id) {
    const base = copie();
    const r = monRestaurant(base);
    if (base.plats.some((p) => p.categorieId === id)) {
      throw new Error('Déplacez ou supprimez d\u2019abord les plats de cette catégorie.');
    }
    base.categories = base.categories.filter((c) => !(c.id === id && c.restaurantId === r.id));
    toucher(r);
    ecrire(base);
  },

  async deplacerCategorie(id, sens) {
    const base = copie();
    const r = monRestaurant(base);
    permuter(base.categories.filter((c) => c.restaurantId === r.id), id, sens);
    toucher(r);
    ecrire(base);
  },

  async enregistrerPlat(id, donnees: DonneesPlat) {
    const erreurs = erreursPlat(donnees);
    const premiere = Object.values(erreurs)[0];
    if (premiere) throw new Error(premiere);
    const base = copie();
    const r = monRestaurant(base);
    if (!base.categories.some((c) => c.id === donnees.categorieId && c.restaurantId === r.id)) {
      throw new Error('Catégorie introuvable.');
    }
    const propre = { ...donnees, nom: donnees.nom.trim(), description: donnees.description.trim() };
    let plat: Plat;
    if (id) {
      const existant = base.plats.find((p) => p.id === id && p.restaurantId === r.id);
      if (!existant) throw new Error('Plat introuvable.');
      if (existant.categorieId !== propre.categorieId) {
        existant.ordre = base.plats.filter((p) => p.categorieId === propre.categorieId).length;
      }
      Object.assign(existant, propre);
      plat = existant;
    } else {
      plat = {
        id: nouvelId(),
        restaurantId: r.id,
        ordre: base.plats.filter((p) => p.categorieId === propre.categorieId).length,
        ...propre,
      };
      base.plats.push(plat);
    }
    toucher(r);
    ecrire(base);
    return structuredClone(plat);
  },

  async supprimerPlat(id) {
    const base = copie();
    const r = monRestaurant(base);
    base.plats = base.plats.filter((p) => !(p.id === id && p.restaurantId === r.id));
    toucher(r);
    ecrire(base);
  },

  async deplacerPlat(id, sens) {
    const base = copie();
    const r = monRestaurant(base);
    const plat = base.plats.find((p) => p.id === id && p.restaurantId === r.id);
    if (!plat) return;
    permuter(base.plats.filter((p) => p.categorieId === plat.categorieId), id, sens);
    toucher(r);
    ecrire(base);
  },

  async basculerDisponible(id) {
    const base = copie();
    const r = monRestaurant(base);
    const plat = base.plats.find((p) => p.id === id && p.restaurantId === r.id);
    if (!plat) return;
    plat.disponible = !plat.disponible;
    toucher(r);
    ecrire(base);
  },

  async basculerPlatDuJour(id) {
    const base = copie();
    const r = monRestaurant(base);
    const plat = base.plats.find((p) => p.id === id && p.restaurantId === r.id);
    if (!plat) return;
    plat.platDuJour = !plat.platDuJour;
    toucher(r);
    ecrire(base);
  },

  async consultations(nbJours) {
    await attendre();
    const base = lire();
    const r = monRestaurant(base);
    const parJour = base.consultations[r.id] ?? {};
    const resultat: ConsultationJour[] = [];
    for (let i = nbJours - 1; i >= 0; i -= 1) {
      const jour = jourAbidjan(new Date(Date.now() - i * 86_400_000));
      resultat.push({ jour, nombre: parJour[jour] ?? 0 });
    }
    return resultat;
  },

  async reinitialiser() {
    try {
      localStorage.removeItem(CLE_VUES);
    } catch {
      /* stockage indisponible : rien à effacer */
    }
    ecrire(creerBaseDemo());
  },
};
