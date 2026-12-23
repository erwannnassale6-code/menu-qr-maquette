import { depot } from '../../donnees/depot';
import { useRequete } from '../../donnees/hooks';
import { useMonMenu } from '../../composants/EspaceGerant';
import { Chargement, EnTete } from '../../composants/Elements';
import { CODE_DEMO } from '../../donnees/demo';

const JOURS = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'];
const JOURS_LONGS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

export function GerantStatistiques() {
  const { restaurant } = useMonMenu();
  const requete = useRequete(() => depot.consultations(30));
  const estDemo = restaurant.codeQr === CODE_DEMO;

  if (!requete.donnees) return <Chargement />;
  const jours = requete.donnees;
  const somme = (n: number) => jours.slice(-n).reduce((t, j) => t + j.nombre, 0);
  const semaine = jours.slice(-7);
  const max = Math.max(1, ...semaine.map((j) => j.nombre));
  const meilleur = semaine.reduce((m, j) => (j.nombre > m.nombre ? j : m), semaine[0]);
  const jourMeilleur = JOURS_LONGS[new Date(`${meilleur.jour}T12:00:00Z`).getUTCDay()];

  return (
    <>
      <EnTete titre="Statistiques" surtitre={restaurant.nom} />
      <div className="g-contenu">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <p className="g-texte-doux">Clients qui ont ouvert votre menu</p>
          {estDemo && (
            <span className="g-carte" style={{ padding: '4px 10px', fontSize: 12.5, fontWeight: 700 }}>
              Données d’exemple
            </span>
          )}
        </div>

        <div className="g-tuiles">
          <div className="g-tuile">
            <p>Aujourd’hui</p>
            <strong>{somme(1)}</strong>
          </div>
          <div className="g-tuile">
            <p>7 jours</p>
            <strong>{somme(7)}</strong>
          </div>
          <div className="g-tuile">
            <p>30 jours</p>
            <strong>{somme(30).toLocaleString('fr-FR')}</strong>
          </div>
        </div>

        <section className="g-carte g-carte-int" aria-labelledby="titre-semaine">
          <h2 id="titre-semaine" className="g-carte-titre">
            {meilleur.nombre > 0 ? `Le ${jourMeilleur} a été le jour le plus consulté` : 'Pas encore de visite cette semaine'}
          </h2>
          <p className="g-texte-doux">Consultations par jour, sur les 7 derniers jours</p>
          <div className="g-barres" role="list">
            {semaine.map((j, i) => {
              const jour = JOURS[new Date(`${j.jour}T12:00:00Z`).getUTCDay()];
              const aujourdHui = i === semaine.length - 1;
              return (
                <div
                  key={j.jour}
                  role="listitem"
                  className={`g-barre${j === meilleur && j.nombre > 0 ? ' est-max' : ''}${aujourdHui ? ' est-aujourdhui' : ''}`}
                  aria-label={`${aujourdHui ? 'Aujourd’hui' : jour} : ${j.nombre} consultation${j.nombre > 1 ? 's' : ''}`}
                >
                  <span className="g-barre-valeur" aria-hidden="true">
                    {j.nombre}
                  </span>
                  <span className="g-barre-colonne" style={{ height: `${Math.round((j.nombre / max) * 130)}px` }} aria-hidden="true" />
                  <span className="g-barre-jour" aria-hidden="true">
                    {aujourdHui ? 'auj.' : jour}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <p className="g-texte-doux">
          Une consultation correspond à un client qui ouvre votre menu. Un même client n’est compté qu’une fois toutes les 6
          heures.
        </p>
      </div>
    </>
  );
}
