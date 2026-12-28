// Images du style « Maquis de nuit ».
// Les plats de démonstration ont une image 3D ; un plat ajouté par un gérant utilise sa propre photo.

import type { Plat } from '../types';

export interface SceneNuitPlat {
  vignette: string;
  /** Le plat dans l'ambiance du soir, lampe éteinte. */
  nuit: string;
  /** La lumière de la lampe seule, ajoutée par-dessus. Absente pour une photo. */
  jour: string | null;
  chaud: boolean;
}

const IMAGES_DEMO: Record<string, string> = {
  'demo-plat-1-1': 'garba',
  'demo-plat-1-2': 'carpe',
  'demo-plat-1-3': 'poulet',
  'demo-plat-2-1': 'kedj',
  'demo-plat-2-2': 'graine',
  'demo-plat-3-2': 'chouk',
  'demo-plat-3-3': 'alloco',
  'demo-plat-4-1': 'bissap',
  'demo-plat-4-2': 'gnama',
};

/** Le nom d'origine doit être resté : un plat renommé par le gérant ne garde pas l'image d'un autre plat. */
const NOMS_DEMO: Record<string, string> = {
  garba: 'Garba',
  carpe: 'Attiéké poisson braisé',
  poulet: 'Attiéké poulet braisé',
  kedj: 'Kedjenou de poulet',
  graine: 'Foutou banane sauce graine',
  chouk: 'Choukouya de mouton',
  alloco: 'Alloco',
  bissap: 'Bissap maison',
  gnama: 'Gnamakoudji',
};

export function sceneDuPlat(plat: Plat): SceneNuitPlat | null {
  if (plat.photo) return { vignette: plat.photo, nuit: plat.photo, jour: null, chaud: false };
  const image = IMAGES_DEMO[plat.id];
  if (!image || NOMS_DEMO[image] !== plat.nom) return null;
  return {
    vignette: `/nuit/${image}-v.webp`,
    nuit: `/nuit/${image}-n.webp`,
    jour: `/nuit/${image}-j.webp`,
    chaud: image !== 'bissap' && image !== 'gnama',
  };
}
