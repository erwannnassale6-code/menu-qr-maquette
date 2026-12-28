import { useEffect, useRef } from 'react';
import type { Plat, Restaurant } from '../types';
import type { Note } from '../donnees/note';
import { fcfa } from '../outils/format';
import { EnvoiWhatsapp } from './EnvoiWhatsapp';

/** Bouton + d'un plat, puis − 2 + dès qu'il est choisi. */
export function Quantite({ plat, note }: { plat: Plat; note: Note }) {
  const n = note.nombre(plat.id);
  return (
    <div className={`mn-quantite${n ? ' est-choisi' : ''}`} role="group" aria-label={`Quantité : ${plat.nom}`}>
      {n > 0 && (
        <>
          <button type="button" onClick={() => note.changer(plat.id, -1)} aria-label={`Retirer : ${plat.nom}`}>
            −
          </button>
          <span aria-live="polite">{n}</span>
        </>
      )}
      <button type="button" className="mn-plus" onClick={() => note.changer(plat.id, 1)} aria-label={`Ajouter à ma note : ${plat.nom}`}>
        +
      </button>
    </div>
  );
}

export function BarreNote({ note, onOuvrir }: { note: Note; onOuvrir: () => void }) {
  if (note.articles === 0) return null;
  return (
    <div className="mn-barre">
      <p>
        <span>Ma note</span>
        <strong aria-live="polite">{fcfa(note.total)}</strong>
      </p>
      <button type="button" onClick={onOuvrir}>
        Voir ma note
      </button>
    </div>
  );
}

/** La note à montrer au serveur. Rien n'est envoyé : elle marche donc sans connexion. */
export function FeuilleNote({ note, restaurant, table, onFermer }: { note: Note; restaurant: Restaurant; table: number | null; onFermer: () => void }) {
  const fenetre = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (fenetre.current && !fenetre.current.open) fenetre.current.showModal();
  }, []);

  return (
    <dialog
      ref={fenetre}
      className="mn-feuille"
      aria-labelledby="mn-titre"
      onCancel={(e) => {
        e.preventDefault();
        onFermer();
      }}
      onClick={(e) => e.target === e.currentTarget && onFermer()}
    >
      <div className="mn-feuille-int">
        <div className="mn-tete">
          <h2 id="mn-titre">Ma note</h2>
          {table && <strong className="mq-table">Table {table}</strong>}
        </div>
        <p className="mn-lieu">{restaurant.nom}</p>
        {note.lignes.length === 0 && <p className="mn-vide">Votre note est vide.</p>}
        <ul>
          {note.lignes.map(({ plat, nombre }) => (
            <li key={plat.id}>
              <div>
                <strong>{plat.nom}</strong>
                <span>
                  {nombre} × {fcfa(plat.prix)}
                </span>
              </div>
              <Quantite plat={plat} note={note} />
            </li>
          ))}
        </ul>
        {note.lignes.length > 0 && (
          <>
            <p className="mn-total">
              <span>Total</span>
              <strong>{fcfa(note.total)}</strong>
            </p>
            <p className="mn-consigne">
              {table ? 'Montrez' : 'Sur place, montrez'} cet écran au serveur. Rien n’est commandé tant qu’il n’a pas noté.
            </p>
            {/* Le QR code d'une table prouve que le client est sur place : pas de livraison à proposer. */}
            {!table && restaurant.horsPlace !== false && <EnvoiWhatsapp note={note} restaurant={restaurant} />}
          </>
        )}
        <div className="mn-boutons">
          {note.lignes.length > 0 && (
            <button type="button" className="mn-effacer" onClick={note.vider}>
              Effacer
            </button>
          )}
          <button type="button" className="mn-revenir" onClick={onFermer}>
            Revenir au menu
          </button>
        </div>
      </div>
    </dialog>
  );
}
