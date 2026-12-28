// Règles de validation. En production, les mêmes règles sont vérifiées côté serveur (Zod).

import type { DonneesPlat } from '../types';

export const PRIX_MAX = 1_000_000;

export function erreursPlat(d: DonneesPlat): Partial<Record<keyof DonneesPlat, string>> {
  const erreurs: Partial<Record<keyof DonneesPlat, string>> = {};
  const nom = d.nom.trim();
  if (!nom) erreurs.nom = 'Donnez un nom au plat.';
  else if (nom.length > 60) erreurs.nom = '60 caractères maximum.';
  if (d.description.trim().length > 160) erreurs.description = '160 caractères maximum.';
  if (!Number.isInteger(d.prix) || d.prix < 0) erreurs.prix = 'Indiquez un prix en FCFA, sans virgule.';
  else if (d.prix > PRIX_MAX) erreurs.prix = 'Prix trop élevé.';
  if (!d.categorieId) erreurs.categorieId = 'Choisissez une catégorie.';
  return erreurs;
}

export function erreurNomCategorie(nom: string): string | null {
  const propre = nom.trim();
  if (!propre) return 'Donnez un nom à la catégorie.';
  if (propre.length > 40) return '40 caractères maximum.';
  return null;
}

export const SLUGS_INTERDITS = new Set([
  'admin', 'r', 'm', 'api', 'connexion', 'inscription', 'gerant', 'affichette', 'menu-papier', 'aide',
]);

export function emailValide(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}
