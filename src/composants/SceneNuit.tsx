import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Plat } from '../types';
import { sceneDuPlat } from '../donnees/scenesNuit';
import type { Note } from '../donnees/note';
import { connexionFaible } from '../outils/connexion';
import { fcfa } from '../outils/format';
import { ImageSure } from './ImageSure';
import { Quantite } from './MaNote';
import { animerCanvas, pastille } from './EnteteNuit';

const calme = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Un plat sous la lampe. On glisse pour passer au suivant : une lampe s'éteint, l'autre s'allume. */
export function SceneNuit({ plats, depart, note, onFermer }: { plats: Plat[]; depart: string; note: Note; onFermer: () => void }) {
  // Réseau très lent : on ne charge que le plat regardé, pas ses voisins.
  const [voisins] = useState(() => (connexionFaible() ? [0] : [-1, 0, 1]));
  const debut = Math.max(0, plats.findIndex((p) => p.id === depart));
  const [index, setIndex] = useState(debut);
  const [vus, setVus] = useState<ReadonlySet<number>>(() => new Set(voisins.map((v) => debut + v)));
  const fenetre = useRef<HTMLDialogElement>(null);
  const piste = useRef<HTMLDivElement>(null);
  const vapeur = useRef<HTMLCanvasElement>(null);
  const texte = useRef<HTMLDivElement>(null);
  const plat = plats[Math.min(index, plats.length - 1)];

  // La lumière suit le doigt : elle dépend de la distance entre le plat et le centre.
  const suivre = useCallback(() => {
    const p = piste.current;
    if (!p || p.clientWidth === 0) return;
    const position = p.scrollLeft / p.clientWidth;
    [...p.children].forEach((vue, i) => {
      const d = position - i;
      const lumiere = vue.querySelector<HTMLElement>('.sn-lumiere');
      const plan = vue.querySelector<HTMLElement>('.sn-plan');
      if (lumiere) lumiere.style.opacity = String(Math.max(0, 1 - Math.abs(d) * 1.9));
      if (plan) plan.style.transform = calme() || Math.abs(d) > 1 ? '' : `translateX(${d * 23}%)`;
    });
    setIndex(Math.max(0, Math.min(p.children.length - 1, Math.round(position))));
  }, []);

  useLayoutEffect(() => {
    const d = fenetre.current;
    if (d && !d.open) d.showModal();
    if (piste.current) piste.current.scrollLeft = debut * piste.current.clientWidth;
    suivre();
    document.documentElement.classList.add('lampe-ouverte');
    return () => document.documentElement.classList.remove('lampe-ouverte');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setVus((v) => (voisins.every((k) => v.has(index + k)) ? v : new Set([...v, ...voisins.map((k) => index + k)])));
    if (index !== debut && !calme())
      texte.current?.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(suivre, [vus, suivre]);

  // Le plat reste centré quand l'écran tourne ou change de taille.
  const courant = useRef(index);
  courant.current = index;
  useEffect(() => {
    const recaler = () => {
      const i = courant.current;
      if (piste.current) piste.current.scrollLeft = i * piste.current.clientWidth;
      suivre();
    };
    window.addEventListener('resize', recaler);
    return () => window.removeEventListener('resize', recaler);
  }, [suivre]);

  const chaud = sceneDuPlat(plat)?.chaud ?? false;
  useEffect(() => {
    if (!vapeur.current || !chaud) return;
    const blanc = pastille('236 220 200');
    const bouffees = Array.from({ length: 12 }, (_, i) => ({ t: i / 12, x: Math.random(), s: Math.random() }));
    return animerCanvas(vapeur.current, (g, l, h, dt, t) => {
      for (const b of bouffees) {
        b.t += dt / 5.5;
        if (b.t > 1) {
          b.t -= 1;
          b.x = Math.random();
        }
        const r = (0.07 + b.t * 0.16) * l;
        const x = (0.31 + b.x * 0.38 + Math.sin(t * 0.7 + b.s * 6 + b.t * 3) * 0.05 * b.t) * l;
        g.globalAlpha = 0.075 * Math.sin(Math.PI * b.t);
        g.drawImage(blanc, x - r, (0.6 - b.t * 0.36) * h - r * 1.3, r * 2, r * 2.6);
      }
    });
  }, [chaud]);

  const aller = (i: number) => {
    const p = piste.current;
    p?.scrollTo({ left: Math.max(0, Math.min(plats.length - 1, i)) * p.clientWidth, behavior: calme() ? 'auto' : 'smooth' });
  };

  return (
    <dialog
      ref={fenetre}
      className="sn"
      aria-label="Le plat sous la lampe"
      onCancel={(e) => {
        e.preventDefault();
        onFermer();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          aller(index + (e.key === 'ArrowRight' ? 1 : -1));
        }
      }}
    >
      <div className="sn-cadre">
        <div className="sn-image">
          <div ref={piste} className="sn-piste" tabIndex={-1} onScroll={suivre}>
            {plats.map((p, i) => {
              const s = sceneDuPlat(p);
              return (
                <div key={p.id} className="sn-vue" aria-hidden={i !== index}>
                  {s && vus.has(i) && (
                    <div className={`sn-plan${s.jour ? '' : ' est-photo'}`}>
                      {s.jour && <ImageSure className="sn-attente" src={s.vignette} alt="" draggable={false} />}
                      <ImageSure src={s.nuit} alt={p.nom} draggable={false} />
                      <div className="sn-lumiere">
                        <div className={i === debut ? 'sn-allume' : undefined}>
                          <ImageSure src={s.jour ?? s.nuit} alt="" draggable={false} />
                          {s.jour && <span className="sn-faisceau" />}
                          {s.jour && <span className="sn-ampoule" />}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <canvas ref={vapeur} className="sn-vapeur" aria-hidden="true" hidden={!chaud} />
        </div>
        <button type="button" className="sn-fermer" onClick={onFermer}>
          <Fleche sens="gauche" />
          Menu
        </button>
        <div className="sn-suite">
          <button type="button" onClick={() => aller(index - 1)} disabled={index === 0} aria-label="Plat précédent">
            <Fleche sens="gauche" />
          </button>
          <span className="sn-points" aria-hidden="true">
            {plats.map((p, i) => (
              <i key={p.id} className={i === index ? 'est-actif' : undefined} />
            ))}
          </span>
          <button type="button" onClick={() => aller(index + 1)} disabled={index === plats.length - 1} aria-label="Plat suivant">
            <Fleche sens="droite" />
          </button>
        </div>
        <div ref={texte} className="sn-texte" aria-live="polite">
          <h2>{plat.nom}</h2>
          <p className="sn-prix">
            {fcfa(plat.prix)}
            {!plat.disponible && <span>Épuisé</span>}
            {plat.platDuJour && plat.disponible && <span>Plat du jour</span>}
          </p>
          {plat.description && <p className="sn-desc">{plat.description}</p>}
          {plat.disponible && (
            <div className="sn-note">
              {note.nombre(plat.id) > 0 ? (
                <Quantite plat={plat} note={note} />
              ) : (
                <button type="button" onClick={() => note.changer(plat.id, 1)}>
                  Ajouter à ma note
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

function Fleche({ sens }: { sens: 'gauche' | 'droite' }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 20 20">
      <path
        d={sens === 'gauche' ? 'M12.5 4 6.5 10l6 6' : 'M7.5 4l6 6-6 6'}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
