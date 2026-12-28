import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Plage, TypeEtablissement } from '../../types';
import { depot } from '../../donnees/depot';
import { useAction, useMonMenu } from '../../composants/EspaceGerant';
import { EnTete, Interrupteur } from '../../composants/Elements';
import { Icone } from '../../composants/Icone';
import { telephoneIvoirien, telephoneLisible } from '../../outils/format';

const TYPES: TypeEtablissement[] = ['Maquis', 'Restaurant', 'Bar', 'Lounge', 'Pâtisserie', 'Autre'];

export function GerantInfos() {
  const { restaurant } = useMonMenu();
  const agir = useAction();
  const naviguer = useNavigate();
  const [nom, setNom] = useState(restaurant.nom);
  const [type, setType] = useState<TypeEtablissement>(restaurant.type);
  const [quartier, setQuartier] = useState(restaurant.quartier);
  const [telephone, setTelephone] = useState(telephoneLisible(restaurant.telephone));
  const [whatsapp, setWhatsapp] = useState(telephoneLisible(restaurant.whatsapp));
  const [plages, setPlages] = useState<Plage[]>(restaurant.horaires);
  const [wifiNom, setWifiNom] = useState(restaurant.wifi?.nom ?? '');
  const [wifiMdp, setWifiMdp] = useState(restaurant.wifi?.motDePasse ?? '');
  const [horsPlace, setHorsPlace] = useState(restaurant.horsPlace !== false);
  const [erreur, setErreur] = useState<string | null>(null);

  function modifierPlage(i: number, cle: keyof Plage, valeur: string) {
    setPlages((liste) => liste.map((p, k) => (k === i ? { ...p, [cle]: valeur } : p)));
  }

  async function enregistrer(e: FormEvent) {
    e.preventDefault();
    const tel = telephoneIvoirien(telephone);
    const wa = telephoneIvoirien(whatsapp);
    if (!nom.trim()) return setErreur('Le nom est obligatoire.');
    if (!tel || !wa) return setErreur('Les numéros doivent avoir 10 chiffres, par exemple 07 00 00 00 00.');
    if (plages.some((p) => !p.ouverture || !p.fermeture)) return setErreur('Complétez chaque plage horaire.');
    if (wifiMdp && !wifiNom.trim()) return setErreur('Indiquez aussi le nom du Wi-Fi.');
    if (wifiMdp && wifiMdp.length < 8) return setErreur('Un mot de passe Wi-Fi a au moins 8 caractères.');
    setErreur(null);
    const wifi = wifiNom.trim() ? { nom: wifiNom.trim(), motDePasse: wifiMdp } : null;
    await agir(() => depot.modifierInfos({ nom: nom.trim(), type, quartier: quartier.trim(), telephone: tel, whatsapp: wa, horaires: plages, wifi, horsPlace }), 'Informations enregistrées');
  }

  async function deconnecter() {
    await depot.deconnecter();
    naviguer('/connexion');
  }

  return (
    <>
      <EnTete titre="Mon restaurant" retour="/gerant" />
      <form className="g-contenu" onSubmit={enregistrer} noValidate>
        <section className="g-carte g-carte-int g-formulaire">
          <div className="g-champ">
            <label htmlFor="nom">Nom</label>
            <input id="nom" className="g-input" value={nom} onChange={(e) => setNom(e.target.value)} maxLength={60} />
            <p className="g-aide">L’adresse du menu et le QR code ne changent pas si vous renommez le restaurant.</p>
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
            <input id="quartier" className="g-input" value={quartier} onChange={(e) => setQuartier(e.target.value)} maxLength={60} />
          </div>
          <div className="g-champ">
            <label htmlFor="telephone">Téléphone</label>
            <input id="telephone" className="g-input" type="tel" value={telephone} onChange={(e) => setTelephone(e.target.value)} />
          </div>
          <div className="g-champ">
            <label htmlFor="whatsapp">WhatsApp</label>
            <input id="whatsapp" className="g-input" type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
          </div>
        </section>

        <section className="g-carte g-carte-int g-formulaire" aria-labelledby="titre-horaires">
          <div>
            <h2 id="titre-horaires" className="g-carte-titre">
              Horaires
            </h2>
            <p className="g-texte-doux">Une plage peut finir après minuit, par exemple 18 h – 2 h.</p>
          </div>
          {plages.map((p, i) => (
            <div key={i} className="g-groupe-input" style={{ alignItems: 'flex-end' }}>
              <div className="g-champ" style={{ flex: 1 }}>
                <label htmlFor={`ouverture-${i}`}>Ouverture</label>
                <input id={`ouverture-${i}`} className="g-input" type="time" value={p.ouverture} onChange={(e) => modifierPlage(i, 'ouverture', e.target.value)} />
              </div>
              <div className="g-champ" style={{ flex: 1 }}>
                <label htmlFor={`fermeture-${i}`}>Fermeture</label>
                <input id={`fermeture-${i}`} className="g-input" type="time" value={p.fermeture} onChange={(e) => modifierPlage(i, 'fermeture', e.target.value)} />
              </div>
              {plages.length > 1 && (
                <button type="button" className="g-icone-bouton est-fond" style={{ marginBottom: 2 }} aria-label={`Retirer la plage ${i + 1}`} onClick={() => setPlages((l) => l.filter((_, k) => k !== i))}>
                  <Icone nom="fermer" taille={18} />
                </button>
              )}
            </div>
          ))}
          {plages.length < 3 && (
            <button type="button" className="g-bouton est-secondaire est-petit" onClick={() => setPlages((l) => [...l, { ouverture: '18:00', fermeture: '23:00' }])}>
              <Icone nom="plus" taille={18} />
              Ajouter une plage
            </button>
          )}
        </section>

        <section className="g-carte">
          <div className="g-ligne-reglage">
            <div>
              <p className="g-carte-titre">Livraison et à emporter</p>
              <p className="g-texte-doux">Le client envoie sa note sur votre WhatsApp. Vous confirmez le prix et le délai.</p>
            </div>
            <Interrupteur actif={horsPlace} libelle="Proposer la livraison et la vente à emporter par WhatsApp" onBasculer={() => setHorsPlace((v) => !v)} />
          </div>
        </section>

        <section className="g-carte g-carte-int g-formulaire" aria-labelledby="titre-wifi">
          <div>
            <h2 id="titre-wifi" className="g-carte-titre">
              Wi-Fi des clients (facultatif)
            </h2>
            <p className="g-texte-doux">
              L’affichette aura un deuxième QR code, pour connecter les clients sans données mobiles. Donnez un Wi-Fi invité,
              jamais celui de votre caisse.
            </p>
          </div>
          <div className="g-champ">
            <label htmlFor="wifi-nom">Nom du Wi-Fi</label>
            <input id="wifi-nom" className="g-input" value={wifiNom} onChange={(e) => setWifiNom(e.target.value)} maxLength={32} autoComplete="off" autoCapitalize="none" spellCheck={false} />
          </div>
          <div className="g-champ">
            <label htmlFor="wifi-mdp">Mot de passe</label>
            <input id="wifi-mdp" className="g-input" value={wifiMdp} onChange={(e) => setWifiMdp(e.target.value)} maxLength={63} autoComplete="off" autoCapitalize="none" spellCheck={false} />
            <p className="g-aide">Il sera écrit sur l’affichette. Laissez vide si le Wi-Fi est ouvert.</p>
          </div>
        </section>

        {erreur && (
          <p className="g-erreur" role="alert">
            {erreur}
          </p>
        )}
        <button type="submit" className="g-bouton est-plein">
          Enregistrer
        </button>
        <button type="button" className="g-bouton est-fantome est-plein" onClick={deconnecter}>
          <Icone nom="sortie" taille={18} />
          Se déconnecter
        </button>
      </form>
    </>
  );
}
