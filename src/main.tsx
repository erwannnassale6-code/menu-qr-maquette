import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/polices';
import './styles/app.css';
import './styles/menu.css';
import './styles/nuit.css';
import './styles/note.css';
import { garderHorsConnexion } from './outils/connexion';

// Après une nouvelle mise en ligne, une page restée ouverte peut demander un ancien fichier : on recharge.
window.addEventListener('vite:preloadError', () => {
  if (navigator.onLine) window.location.reload();
});

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

garderHorsConnexion();
