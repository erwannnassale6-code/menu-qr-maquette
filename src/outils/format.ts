import type { Plage } from '../types';

/** 4500 → "4 500 FCFA" (espace insécable entre les milliers). */
export function fcfa(montant: number): string {
  return `${String(montant).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}\u00a0FCFA`;
}

export const TABLES_MAX = 60;

/** Numéro de table lu dans l'adresse du QR code (?t=7). Toute autre valeur est ignorée. */
export function numeroTable(valeur: string | null): number | null {
  if (!valeur || !/^\d{1,2}$/.test(valeur)) return null;
  const n = Number(valeur);
  return n >= 1 && n <= TABLES_MAX ? n : null;
}

export function slugifier(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'restaurant';
}

export function initiales(nom: string): string {
  const mots = nom
    .replace(/\b(chez|le|la|les|du|de|des|l')\b/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const lettres = (mots.length ? mots : [nom]).slice(0, 2).map((m) => m[0]);
  return lettres.join('').toUpperCase();
}

export function nouvelId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Code court sans caractères ambigus (pas de 0/O, 1/I). */
export function nouveauCodeQr(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return code;
}

/** Date du jour AAAA-MM-JJ dans le fuseau d'Abidjan (UTC+0). */
export function jourAbidjan(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function minutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
}

function heureLisible(hhmm: string): string {
  const [h, m] = hhmm.split(':');
  return m === '00' ? `${Number(h)}\u00a0h` : `${Number(h)}\u00a0h\u00a0${m}`;
}

export function horairesLisibles(plages: Plage[]): string {
  return plages.map((p) => `${heureLisible(p.ouverture)} – ${heureLisible(p.fermeture)}`).join(', ');
}

/**
 * Ouvert ou fermé, calculé dans le navigateur à l'heure d'Abidjan.
 * Gère les plages qui finissent après minuit.
 */
export function statutOuverture(plages: Plage[], maintenant = new Date()): { ouvert: boolean; texte: string } {
  if (!plages.length) return { ouvert: false, texte: 'Horaires non renseignés' };
  const parties = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Africa/Abidjan',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(maintenant);
  const h = Number(parties.find((p) => p.type === 'hour')?.value ?? 0);
  const m = Number(parties.find((p) => p.type === 'minute')?.value ?? 0);
  const actuel = h * 60 + m;
  for (const plage of plages) {
    const o = minutes(plage.ouverture);
    const f = minutes(plage.fermeture);
    const ouvert = f > o ? actuel >= o && actuel < f : actuel >= o || actuel < f;
    if (ouvert) return { ouvert: true, texte: `Ouvert jusqu'à ${heureLisible(plage.fermeture)}` };
  }
  const prochaine = [...plages].sort((a, b) => {
    const da = (minutes(a.ouverture) - actuel + 1440) % 1440;
    const db = (minutes(b.ouverture) - actuel + 1440) % 1440;
    return da - db;
  })[0];
  return { ouvert: false, texte: `Fermé, ouvre à ${heureLisible(prochaine.ouverture)}` };
}

/** "0700000000" ou "07 00 00 00 00" → "+2250700000000" ; null si invalide. */
export function telephoneIvoirien(saisie: string): string | null {
  const chiffres = saisie.replace(/\D/g, '').replace(/^225(?=\d{10}$)/, '');
  return /^\d{10}$/.test(chiffres) ? `+225${chiffres}` : null;
}

export function telephoneLisible(international: string): string {
  const local = international.replace(/^\+225/, '');
  return local.replace(/(\d{2})(?=\d)/g, '$1 ');
}
