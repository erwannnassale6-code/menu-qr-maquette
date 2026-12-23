function versRvb(hex: string): [number, number, number] {
  const propre = hex.replace('#', '');
  const plein = propre.length === 3 ? propre.split('').map((c) => c + c).join('') : propre;
  const n = parseInt(plein, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function versHex([r, v, b]: [number, number, number]): string {
  return `#${[r, v, b].map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('')}`;
}

/** Mélange deux couleurs : part = proportion de la première (0 à 1). */
export function melanger(hex1: string, hex2: string, part: number): string {
  const a = versRvb(hex1);
  const b = versRvb(hex2);
  return versHex([0, 1, 2].map((i) => a[i] * part + b[i] * (1 - part)) as [number, number, number]);
}

/** Assombrit une couleur (part de noir ajoutée, 0 à 1). */
export function assombrir(hex: string, part: number): string {
  return melanger('#000000', hex, part);
}
