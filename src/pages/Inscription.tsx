import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { depot } from '../donnees/depot';
import type { ThemeId, TypeEtablissement } from '../types';
import { LISTE_THEMES } from '../themes';
import { Marque, VignetteTheme } from '../composants/Elements';
import { emailValide } from '../outils/validation';
import { telephoneIvoirien } from '../outils/format';

const TYPES: TypeEtablissement[] = ['Maquis', 'Restaurant', 'Bar', 'Lounge', 'Pâtisserie', 'Autre'];

type Champ = 'nom' | 'quartier' | 'whatsapp' | 'email' | 'motDePasse';

export function Inscription() {
  const naviguer = useNavigate();
  const [nom, setNom] = useState('');
  const [type, setType] = useState<TypeEtablissement>('Maquis');
  const [quartier, setQuartier] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [theme, setTheme] = useState<ThemeId>('maquis');
  const [erreurs, setErreurs] = useState<Partial<Record<Champ, string>>>({});
  const [erreurGenerale, setErreurGenerale] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  async function envoyer(e: FormEvent) {
    e.preventDefault();
    const telephone = telephoneIvoirien(whatsapp);
    const nouvelles: Partial<Record<Champ, string>> = {};
    if (!nom.trim()) nouvelles.nom = 'Indiquez le nom de votre établissement.';
    if (!quartier.trim()) nouvelles.quartier = 'Indiquez votre quartier.';
    if (!telephone) nouvelles.whatsapp = 'Numéro ivoirien à 10 chiffres, par exemple 07 00 00 00 00.';
    if (!emailValide(email)) nouvelles.email = 'Adresse e-mail invalide.';
    if (motDePasse.length < 8) nouvelles.motDePasse = '8 caractères minimum.';
    setErreurs(nouvelles);
    if (Object.keys(nouvelles).length || !telephone) return;
    setEnvoi(true);
    try {
      await depot.inscrire({ email, nom, type, quartier, whatsapp: telephone, theme });
      naviguer('/gerant?bienvenue=1');
    } catch (err) {
      setErreurGenerale(err instanceof Error ? err.message : 'Inscription impossible.');
      setEnvoi(false);
    }
  }

  const champ = (id: Champ) => ({
    id,
    'aria-invalid': Boolean(erreurs[id]),
    'aria-describedby': erreurs[id] ? `${id}-erreur` : undefined,
  });

  const erreur = (id: Champ) =>
    erreurs[id] ? (
      <p className="g-erreur" id={`${id}-erreur`}>
        {erreurs[id]}
      </p>
    ) : null;

  return (
    <main className="g-acces">
      <Marque />
      <div>
        <h1 className="g-grand-titre">Créez le menu de votre restaurant</h1>
        <p className="g-texte-doux" style={{ marginTop: 8, fontSize: 15.5 }}>
          Votre menu en ligne en quelques minutes, avec son QR code à poser sur vos tables.
        </p>
      </div>

      <form className="g-formulaire" onSubmit={envoyer} noValidate>
        <div className="g-champ">
          <label htmlFor="nom">Nom de l’établissement</label>
          <input className="g-input" {...champ('nom')} value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Ex. Chez Tantie Awa" autoComplete="organization" maxLength={60} />
          {erreur('nom')}
        </div>

        <div className="g-champ">
          <label htmlFor="type">Type d’établissement</label>
          <select id="type" className="g-select" value={type} onChange={(e) => setType(e.target.value as TypeEtablissement)}>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className="g-champ">
          <label htmlFor="quartier">Quartier</label>
          <input className="g-input" {...champ('quartier')} value={quartier} onChange={(e) => setQuartier(e.target.value)} placeholder="Ex. Cocody, Angré" maxLength={60} />
          {erreur('quartier')}
        </div>

        <div className="g-champ">
          <label htmlFor="whatsapp">Numéro WhatsApp</label>
          <div className="g-groupe-input">
            <span className="g-suffixe" aria-hidden="true">
              +225
            </span>
            <input className="g-input" {...champ('whatsapp')} type="tel" inputMode="numeric" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="07 00 00 00 00" autoComplete="tel-national" />
          </div>
          <p className="g-aide">Vos clients pourront vous écrire depuis le menu.</p>
          {erreur('whatsapp')}
        </div>

        <fieldset className="g-champ">
          <legend className="g-legende" style={{ marginBottom: 6 }}>
            Style de votre menu
          </legend>
          <div className="g-themes">
            {LISTE_THEMES.map((t) => (
              <button key={t.id} type="button" className="g-theme" aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}>
                <VignetteTheme theme={t} />
                <strong>{t.nom}</strong>
              </button>
            ))}
          </div>
          <p className="g-aide">Vous pourrez le changer à tout moment.</p>
        </fieldset>

        <div className="g-champ">
          <label htmlFor="email">Adresse e-mail</label>
          <input className="g-input" {...champ('email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@exemple.com" autoComplete="email" />
          {erreur('email')}
        </div>

        <div className="g-champ">
          <label htmlFor="motDePasse">Mot de passe</label>
          <input className="g-input" {...champ('motDePasse')} type="password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} placeholder="8 caractères minimum" autoComplete="new-password" />
          <p className="g-aide">Prototype : le mot de passe n’est pas enregistré.</p>
          {erreur('motDePasse')}
        </div>

        {erreurGenerale && <p className="g-erreur" role="alert">{erreurGenerale}</p>}

        <button type="submit" className="g-bouton est-plein" disabled={envoi}>
          {envoi ? 'Création…' : 'Créer mon menu'}
        </button>
      </form>

      <p className="g-texte-doux" style={{ textAlign: 'center' }}>
        Déjà inscrit ? <Link to="/connexion" className="g-lien">Se connecter</Link>
      </p>
    </main>
  );
}
