// Contrat de la couche de données. Toute l'interface passe par lui.
// Le prototype l'implémente avec le stockage du navigateur (stockageLocal.ts).
// Pour la vraie V1, écrire depotSupabase.ts qui respecte ce même contrat,
// puis changer l'export en bas de ce fichier : aucun écran n'a besoin de changer.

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
} from '../types';
import { depotLocal } from './stockageLocal';

export interface Depot {
  /** Prévient l'interface qu'une donnée a changé (équivalent de Supabase Realtime). */
  abonner(rappel: () => void): () => void;
  version(): number;

  // Lecture publique (RLS : seulement les restaurants publiés)
  menuPublic(slug: string): Promise<MenuComplet | null>;
  slugDepuisCodeQr(code: string): Promise<string | null>;
  compterConsultation(restaurantId: string): Promise<void>;

  // Session (Supabase Auth en production)
  session(): Promise<Compte | null>;
  inscrire(donnees: NouveauRestaurant): Promise<Compte>;
  connecter(email: string): Promise<Compte>;
  deconnecter(): Promise<void>;

  // Espace gérant (RLS : seulement ses propres données)
  monMenu(): Promise<MenuComplet>;
  modifierInfos(infos: Partial<InfosRestaurant>): Promise<void>;
  modifierApparence(apparence: Partial<Apparence>): Promise<void>;
  ajouterCategorie(nom: string): Promise<Categorie>;
  renommerCategorie(id: string, nom: string): Promise<void>;
  supprimerCategorie(id: string): Promise<void>;
  deplacerCategorie(id: string, sens: -1 | 1): Promise<void>;
  enregistrerPlat(id: string | null, donnees: DonneesPlat): Promise<Plat>;
  supprimerPlat(id: string): Promise<void>;
  deplacerPlat(id: string, sens: -1 | 1): Promise<void>;
  basculerDisponible(id: string): Promise<void>;
  basculerPlatDuJour(id: string): Promise<void>;
  consultations(nbJours: number): Promise<ConsultationJour[]>;

  /** Prototype uniquement : remet la démo à zéro. */
  reinitialiser(): Promise<void>;
}

export const depot: Depot = depotLocal;
