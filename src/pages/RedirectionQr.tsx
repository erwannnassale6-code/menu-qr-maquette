import { Navigate, useParams } from 'react-router-dom';
import { depot } from '../donnees/depot';
import { useRequete } from '../donnees/hooks';
import { Introuvable } from './Introuvable';

/** Adresse fixe du QR code : /r/CODE redirige vers le menu, même après un changement de nom. */
export function RedirectionQr() {
  const { code = '' } = useParams();
  const requete = useRequete(() => depot.slugDepuisCodeQr(code), [code]);
  if (requete.chargement) return null;
  if (!requete.donnees) return <Introuvable message="Ce QR code ne correspond à aucun menu." />;
  return <Navigate to={`/m/${requete.donnees}`} replace />;
}
