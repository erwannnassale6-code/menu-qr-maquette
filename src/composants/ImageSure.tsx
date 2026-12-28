import { useEffect, useState, type ImgHTMLAttributes } from 'react';

/** Une image qui disparaît si le réseau coupe, et qui revient avec lui. Le texte du plat reste toujours lisible. */
export function ImageSure(props: ImgHTMLAttributes<HTMLImageElement>) {
  const [ratee, setRatee] = useState(false);
  useEffect(() => setRatee(false), [props.src]);
  useEffect(() => {
    if (!ratee) return;
    const reessayer = () => setRatee(false);
    window.addEventListener('online', reessayer);
    return () => window.removeEventListener('online', reessayer);
  }, [ratee]);
  if (ratee) return null;
  return <img {...props} onError={() => setRatee(true)} />;
}
