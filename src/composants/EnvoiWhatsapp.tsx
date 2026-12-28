import { useState, type MouseEvent } from 'react';
import type { Restaurant } from '../types';
import type { Note } from '../donnees/note';
import { fcfa, statutOuverture } from '../outils/format';
import { useEnLigne } from '../outils/connexion';

type Mode = 'livraison' | 'emporter';

/** Texte de la commande, tel que le restaurant le reçoit dans WhatsApp. */
export function texteCommande(note: Note, mode: Mode, nom: string, lieu: string): string {
  return [
    `Bonjour, je voudrais commander ${mode === 'livraison' ? 'en livraison' : 'à emporter'} :`,
    '',
    ...note.lignes.map(({ plat, nombre }) => `• ${nombre} × ${plat.nom} : ${fcfa(plat.prix * nombre)}`),
    '',
    `Total des plats : ${fcfa(note.total)}`,
    ...(mode === 'livraison' ? [`Quartier : ${lieu.trim()}`] : []),
    `Nom : ${nom.trim()}`,
    '',
    mode === 'livraison' ? 'Merci de me confirmer la commande, le délai et le prix de la livraison.' : 'Merci de me confirmer la commande et l’heure de retrait.',
  ]
    .join('\n')
    .replace(/\u00a0/g, ' ');
}

/** Commande hors du restaurant : WhatsApp s'ouvre avec le message prêt, c'est le client qui l'envoie. */
export function EnvoiWhatsapp({ note, restaurant }: { note: Note; restaurant: Restaurant }) {
  const [mode, setMode] = useState<Mode>('livraison');
  const [nom, setNom] = useState('');
  const [lieu, setLieu] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);
  const [copie, setCopie] = useState(false);
  const enLigne = useEnLigne();
  const statut = statutOuverture(restaurant.horaires, new Date());
  const texte = texteCommande(note, mode, nom, lieu);

  function valide(): boolean {
    const manque = !nom.trim() ? 'Écrivez votre nom.' : mode === 'livraison' && !lieu.trim() ? 'Écrivez votre quartier et un repère.' : null;
    setErreur(manque);
    if (manque) document.getElementById(!nom.trim() ? 'mn-nom' : 'mn-quartier')?.focus();
    return !manque;
  }

  function ouvrir(e: MouseEvent) {
    if (!valide()) e.preventDefault();
  }

  async function copier() {
    if (!valide()) return;
    try {
      await navigator.clipboard.writeText(texte);
      setCopie(true);
    } catch {
      setErreur('Copie impossible sur ce téléphone.');
    }
  }

  return (
    <details className="mn-envoi">
      <summary>Livraison ou à emporter</summary>
      <div className="mn-envoi-int">
        {!statut.ouvert && <p className="mn-ferme">{statut.texte}. Le restaurant répondra à son ouverture.</p>}
        <div className="mn-modes" role="group" aria-label="Mode de commande">
          <button type="button" aria-pressed={mode === 'livraison'} onClick={() => (setMode('livraison'), setErreur(null), setCopie(false))}>
            Livraison
          </button>
          <button type="button" aria-pressed={mode === 'emporter'} onClick={() => (setMode('emporter'), setErreur(null), setCopie(false))}>
            À emporter
          </button>
        </div>
        <label htmlFor="mn-nom">Votre nom</label>
        <input id="mn-nom" value={nom} onChange={(e) => (setNom(e.target.value), setErreur(null), setCopie(false))} maxLength={60} autoComplete="given-name" />
        {mode === 'livraison' && (
          <>
            <label htmlFor="mn-quartier">Quartier et repère</label>
            <input id="mn-quartier" value={lieu} onChange={(e) => (setLieu(e.target.value), setErreur(null), setCopie(false))} maxLength={140} placeholder="Angré, près de la pharmacie" />
          </>
        )}
        {erreur && (
          <p className="mn-erreur" role="alert">
            {erreur}
          </p>
        )}
        {enLigne ? (
          <a
            className="mn-whatsapp"
            href={`https://wa.me/${restaurant.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(texte)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={ouvrir}
          >
            Continuer sur WhatsApp
          </a>
        ) : (
          <p className="mn-ferme">Pas de connexion : l’envoi reviendra avec le réseau. Votre note est gardée.</p>
        )}
        <button type="button" className="mn-copier" onClick={copier}>
          {copie ? 'Commande copiée' : 'Copier ma commande'}
        </button>
        <p className="mn-aide">
          Appuyez ensuite sur Envoyer dans WhatsApp. Le restaurant confirme la commande
          {mode === 'livraison' ? ' et le prix de la livraison, en plus du total' : ''}.
        </p>
      </div>
    </details>
  );
}
