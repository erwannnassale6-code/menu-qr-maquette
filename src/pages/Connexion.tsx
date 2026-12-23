import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { depot } from '../donnees/depot';
import { EMAIL_DEMO } from '../donnees/demo';
import { Marque } from '../composants/Elements';
import { emailValide } from '../outils/validation';

export function Connexion() {
  const naviguer = useNavigate();
  const [parametres] = useSearchParams();
  const suite = parametres.get('suite')?.startsWith('/gerant') ? parametres.get('suite')! : '/gerant';
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState<string | null>(null);

  async function connecter(adresse: string) {
    try {
      await depot.connecter(adresse);
      naviguer(suite);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : 'Connexion impossible.');
    }
  }

  // Lien à partager : /connexion?demo=1 ouvre directement l'espace gérant de démonstration.
  useEffect(() => {
    if (parametres.get('demo') === '1') void connecter(EMAIL_DEMO);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function envoyer(e: FormEvent) {
    e.preventDefault();
    if (!emailValide(email)) return setErreur('Adresse e-mail invalide.');
    if (!motDePasse) return setErreur('Saisissez votre mot de passe.');
    void connecter(email);
  }

  return (
    <main className="g-acces">
      <Marque />
      <h1 className="g-grand-titre">Espace gérant</h1>

      <button type="button" className="g-bouton est-accent est-plein" onClick={() => connecter(EMAIL_DEMO)}>
        Entrer avec le compte de démonstration
      </button>

      <p className="g-separateur">ou avec votre compte</p>

      <form className="g-formulaire" onSubmit={envoyer} noValidate>
        <div className="g-champ">
          <label htmlFor="email">Adresse e-mail</label>
          <input id="email" className="g-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        <div className="g-champ">
          <label htmlFor="motDePasse">Mot de passe</label>
          <input id="motDePasse" className="g-input" type="password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} autoComplete="current-password" />
          <p className="g-aide">Prototype : n’importe quel mot de passe est accepté.</p>
        </div>
        {erreur && <p className="g-erreur" role="alert">{erreur}</p>}
        <button type="submit" className="g-bouton est-plein">
          Se connecter
        </button>
      </form>

      <p className="g-texte-doux" style={{ textAlign: 'center' }}>
        Pas encore de compte ? <Link to="/inscription" className="g-lien">Créer mon menu</Link>
      </p>
    </main>
  );
}
