import { useEffect, useRef, useState } from 'react';
import { connexionFaible } from '../outils/connexion';
import { ImageSure } from './ImageSure';

/** Mur de tôle et gril. La lumière du néon prend la couleur d'accent du restaurant. */
export function MurNuit() {
  // Réseau très lent : une simple lueur dessinée par le navigateur, sans image à télécharger.
  const [simple] = useState(connexionFaible);
  if (simple) return <div className="mq-mur est-simple" aria-hidden="true" />;
  return (
    <div className="mq-mur" aria-hidden="true">
      <ImageSure src="/nuit/mur.webp" alt="" width={860} height={960} />
      <div className="mq-mur-neon">
        <ImageSure src="/nuit/halo.webp" alt="" width={860} height={960} />
      </div>
    </div>
  );
}

/** Une pastille lumineuse préparée d'avance : moins de calcul à chaque image. */
export function pastille(couleur: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  if (g) {
    const d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    d.addColorStop(0, `rgb(${couleur} / 1)`);
    d.addColorStop(0.35, `rgb(${couleur} / 0.35)`);
    d.addColorStop(1, `rgb(${couleur} / 0)`);
    g.fillStyle = d;
    g.fillRect(0, 0, 64, 64);
  }
  return c;
}

/** Lance un dessin animé, arrêté quand la page est cachée, hors de l'écran, ou en mouvement réduit. */
export function animerCanvas(
  toile: HTMLCanvasElement,
  dessiner: (g: CanvasRenderingContext2D, largeur: number, hauteur: number, dt: number, t: number) => void,
): () => void {
  const g = toile.getContext('2d');
  if (!g || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => undefined;
  const densite = Math.min(2, window.devicePixelRatio || 1);
  let l = 0;
  let h = 0;
  let image = 0;
  let avant = 0;
  let visible = true;
  const mesurer = () => {
    l = toile.clientWidth;
    h = toile.clientHeight;
    toile.width = l * densite;
    toile.height = h * densite;
    g.setTransform(densite, 0, 0, densite, 0, 0);
  };
  const pas = (ms: number) => {
    image = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (ms - avant) / 1000);
    avant = ms;
    g.clearRect(0, 0, l, h);
    if (l > 0) dessiner(g, l, h, dt, ms / 1000);
    g.globalAlpha = 1;
    image = requestAnimationFrame(pas);
  };
  const relancer = () => {
    if (!image && visible && !document.hidden) {
      avant = performance.now();
      image = requestAnimationFrame(pas);
    }
  };
  const taille = new ResizeObserver(mesurer);
  const vue = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    relancer();
  });
  mesurer();
  taille.observe(toile);
  vue.observe(toile);
  document.addEventListener('visibilitychange', relancer);
  relancer();
  return () => {
    cancelAnimationFrame(image);
    taille.disconnect();
    vue.disconnect();
    document.removeEventListener('visibilitychange', relancer);
  };
}

/** Braises qui montent du gril. */
export function Braises() {
  const toile = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!toile.current) return;
    const feu = pastille('255 128 36');
    const r = Math.random;
    const braises = Array.from({ length: 32 }, () => ({ x: r(), y: 0.98 - r() * 0.7, v: 28 + r() * 46, t: 1.3 + r() * 2.6, a: r() * 6, vie: r(), d: 3 + r() * 3.5 }));
    return animerCanvas(toile.current, (g, l, h, dt, t) => {
      for (const b of braises) {
        b.vie += dt / b.d;
        b.y -= (b.v * dt) / h;
        b.x += (Math.sin(t * 1.6 + b.a) * 16 * dt) / l;
        if (b.vie >= 1) {
          b.vie = 0;
          b.x = r();
          b.y = 0.98;
        }
        const rayon = b.t * 3.2;
        g.globalAlpha = Math.min(1, b.vie * 8) * (1 - b.vie) * (0.75 + 0.25 * Math.sin(t * 9 + b.a));
        g.drawImage(feu, b.x * l - rayon, b.y * h - rayon, rayon * 2, rayon * 2);
      }
    });
  }, []);
  return <canvas ref={toile} className="mq-braises" aria-hidden="true" />;
}
