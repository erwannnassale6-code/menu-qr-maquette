import QRCode from 'qrcode';

/** Adresse fixe imprimée dans le QR code. */
export function adresseQr(codeQr: string, table?: number): string {
  return `${window.location.origin}/r/${codeQr}${table ? `?t=${table}` : ''}`;
}

/** Contenu standard d'un QR code Wi-Fi : l'appareil photo propose de se connecter. */
export function contenuWifi(wifi: { nom: string; motDePasse: string }): string {
  const propre = (t: string) => t.replace(/([\\;,:"])/g, '\\$1');
  return `WIFI:T:${wifi.motDePasse ? 'WPA' : 'nopass'};S:${propre(wifi.nom)};${wifi.motDePasse ? `P:${propre(wifi.motDePasse)};` : ''};`;
}

export function qrSvg(adresse: string): Promise<string> {
  return QRCode.toString(adresse, {
    type: 'svg',
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#16181D', light: '#FFFFFF' },
  });
}

export function qrPng(adresse: string): Promise<string> {
  return QRCode.toDataURL(adresse, { width: 1200, margin: 2, errorCorrectionLevel: 'M' });
}

export function telechargerFichier(nom: string, contenu: string | Blob) {
  const url = typeof contenu === 'string' ? contenu : URL.createObjectURL(contenu);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nom;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  if (typeof contenu !== 'string') window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
