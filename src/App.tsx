import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MenuPage } from './pages/MenuPage';
import { RedirectionQr } from './pages/RedirectionQr';
import { Introuvable } from './pages/Introuvable';

// Le client qui scanne ne télécharge que le menu : les autres écrans arrivent à la demande.
const EspaceGerant = lazy(() => import('./composants/EspaceGerant').then((m) => ({ default: m.EspaceGerant })));
const Accueil = lazy(() => import('./pages/Accueil').then((m) => ({ default: m.Accueil })));
const Inscription = lazy(() => import('./pages/Inscription').then((m) => ({ default: m.Inscription })));
const Connexion = lazy(() => import('./pages/Connexion').then((m) => ({ default: m.Connexion })));
const MenuPapier = lazy(() => import('./pages/MenuPapier').then((m) => ({ default: m.MenuPapier })));
const Affichette = lazy(() => import('./pages/Affichette').then((m) => ({ default: m.Affichette })));
const GerantMenu = lazy(() => import('./pages/gerant/GerantMenu').then((m) => ({ default: m.GerantMenu })));
const GerantPlat = lazy(() => import('./pages/gerant/GerantPlat').then((m) => ({ default: m.GerantPlat })));
const GerantDisponibilite = lazy(() => import('./pages/gerant/GerantDisponibilite').then((m) => ({ default: m.GerantDisponibilite })));
const GerantApparence = lazy(() => import('./pages/gerant/GerantApparence').then((m) => ({ default: m.GerantApparence })));
const GerantQr = lazy(() => import('./pages/gerant/GerantQr').then((m) => ({ default: m.GerantQr })));
const GerantStatistiques = lazy(() => import('./pages/gerant/GerantStatistiques').then((m) => ({ default: m.GerantStatistiques })));
const GerantInfos = lazy(() => import('./pages/gerant/GerantInfos').then((m) => ({ default: m.GerantInfos })));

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
      <Suspense fallback={null}>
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
        <Route path="/menu-papier" element={<MenuPapier />} />
        <Route path="/affichette" element={<Affichette />} />
        <Route path="*" element={<Introuvable />} />
      </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
