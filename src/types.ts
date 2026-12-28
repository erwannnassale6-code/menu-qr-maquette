// Modèle de données du prototype. Il suit le plan de la V1 :
// une table Supabase par interface (restaurants, categories, plats, consultations).

export type ThemeId = 'maquis' | 'lounge' | 'bistro' | 'street' | 'nuit';
export type Affichage = 'liste' | 'cartes' | 'grille';
export type TypeEtablissement = 'Maquis' | 'Restaurant' | 'Bar' | 'Lounge' | 'Pâtisserie' | 'Autre';

/** Style choisi par le restaurant pour son menu public. */
export interface Apparence {
  theme: ThemeId;
  /** Couleur d'accent, choisie parmi celles que propose le thème. */
  accent: string;
  /** Police des titres (nom Google Fonts). */
  policeTitre: string;
  affichage: Affichage;
  /** Afficher les photos des plats. */
  photos: boolean;
  /** Image en data URL dans le prototype ; une URL Supabase Storage en production. */
  logo: string | null;
  couverture: string | null;
}

/** Plage horaire "HH:MM" ; la fermeture peut être après minuit (18:00 → 02:00). */
export interface Plage {
  ouverture: string;
  fermeture: string;
}

export interface Restaurant {
  id: string;
  slug: string;
  /** Code fixe du QR code : ne change jamais, même si le slug change. */
  codeQr: string;
  nom: string;
  type: TypeEtablissement;
  quartier: string;
  /** Format +225XXXXXXXXXX */
  telephone: string;
  whatsapp: string;
  /** Prototype : mêmes plages tous les jours. La V1 prévoit des plages par jour. */
  horaires: Plage[];
  /** Wi-Fi offert aux clients, imprimé sur l'affichette. Jamais envoyé avec le menu public. */
  wifi?: { nom: string; motDePasse: string } | null;
  /** Livraison et vente à emporter par WhatsApp. Absent : proposé. */
  horsPlace?: boolean;
  estPublie: boolean;
  apparence: Apparence;
  misAJourLe: string;
  creeLe: string;
}

export interface Categorie {
  id: string;
  restaurantId: string;
  nom: string;
  ordre: number;
}

export interface Plat {
  id: string;
  restaurantId: string;
  categorieId: string;
  nom: string;
  description: string;
  /** Prix en FCFA, nombre entier. */
  prix: number;
  photo: string | null;
  disponible: boolean;
  platDuJour: boolean;
  ordre: number;
}

export interface MenuComplet {
  restaurant: Restaurant;
  categories: Categorie[];
  plats: Plat[];
}

export interface Compte {
  email: string;
  restaurantId: string;
}

export interface ConsultationJour {
  /** AAAA-MM-JJ */
  jour: string;
  nombre: number;
}

export interface NouveauRestaurant {
  email: string;
  nom: string;
  type: TypeEtablissement;
  quartier: string;
  whatsapp: string;
  theme: ThemeId;
}

export type DonneesPlat = Pick<
  Plat,
  'categorieId' | 'nom' | 'description' | 'prix' | 'photo' | 'disponible' | 'platDuJour'
>;

export type InfosRestaurant = Pick<
  Restaurant,
  'nom' | 'type' | 'quartier' | 'telephone' | 'whatsapp' | 'horaires' | 'wifi' | 'horsPlace' | 'estPublie'
>;
