/**
 * Réduit une photo prise au téléphone avant de l'enregistrer.
 * Prototype : renvoie une data URL. Production : envoyer le Blob dans Supabase Storage.
 */
export async function compresserImage(fichier: File, largeurMax = 900, qualite = 0.72): Promise<string> {
  if (!fichier.type.startsWith('image/')) throw new Error('Ce fichier n\u2019est pas une image.');
  if (fichier.size > 15 * 1024 * 1024) throw new Error('Image trop lourde (15 Mo maximum).');
  const url = URL.createObjectURL(fichier);
  try {
    const image = await new Promise<HTMLImageElement>((resoudre, rejeter) => {
      const img = new Image();
      img.onload = () => resoudre(img);
      img.onerror = () => rejeter(new Error('Impossible de lire cette image.'));
      img.src = url;
    });
    const echelle = Math.min(1, largeurMax / image.naturalWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * echelle);
    canvas.height = Math.round(image.naturalHeight * echelle);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Votre navigateur ne peut pas traiter cette image.');
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', qualite);
  } finally {
    URL.revokeObjectURL(url);
  }
}
