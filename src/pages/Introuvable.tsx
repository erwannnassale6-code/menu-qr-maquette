import { Link } from 'react-router-dom';
import { Marque } from '../composants/Elements';

export function Introuvable({ message = 'Cette page n\u2019existe pas.' }: { message?: string }) {
  return (
    <main className="g-acces">
      <Marque />
      <h1 className="g-grand-titre">Page introuvable</h1>
      <p className="g-texte-doux">{message}</p>
      <Link to="/" className="g-bouton est-plein">
        Retour à l’accueil
      </Link>
    </main>
  );
}
