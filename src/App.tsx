import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { EspaceGerant } from './composants/EspaceGerant';
import { Accueil } from './pages/Accueil';
import { MenuPage } from './pages/MenuPage';
import { RedirectionQr } from './pages/RedirectionQr';
import { Inscription } from './pages/Inscription';
import { Connexion } from './pages/Connexion';
import { Introuvable } from './pages/Introuvable';
import { Affichette } from './pages/Affichette';
import { GerantMenu } from './pages/gerant/GerantMenu';
import { GerantPlat } from './pages/gerant/GerantPlat';
import { GerantDisponibilite } from './pages/gerant/GerantDisponibilite';
import { GerantApparence } from './pages/gerant/GerantApparence';
import { GerantQr } from './pages/gerant/GerantQr';
import { GerantStatistiques } from './pages/gerant/GerantStatistiques';
import { GerantInfos } from './pages/gerant/GerantInfos';

/** Revient en haut de la page à chaque changement d'écran. */
function RetourEnHaut() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <RetourEnHaut />
      <Routes>
        <Route path="/" element={<Accueil />} />
        <Route path="/m/:slug" element={<MenuPage />} />
        <Route path="/r/:code" element={<RedirectionQr />} />
        <Route path="/inscription" element={<Inscription />} />
        <Route path="/connexion" element={<Connexion />} />
        <Route path="/gerant" element={<EspaceGerant />}>
          <Route index element={<GerantMenu />} />
          <Route path="plat/nouveau" element={<GerantPlat />} />
          <Route path="plat/:id" element={<GerantPlat />} />
          <Route path="disponibilite" element={<GerantDisponibilite />} />
          <Route path="apparence" element={<GerantApparence />} />
          <Route path="qr" element={<GerantQr />} />
          <Route path="statistiques" element={<GerantStatistiques />} />
          <Route path="infos" element={<GerantInfos />} />
        </Route>
        <Route path="/affichette" element={<Affichette />} />
        <Route path="*" element={<Introuvable />} />
      </Routes>
    </BrowserRouter>
  );
}
