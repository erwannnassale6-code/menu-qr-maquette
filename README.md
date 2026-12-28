# Menu QR · prototype fonctionnel

Menu digital par QR code pour les restaurants, maquis, bars et lounges d'Abidjan.
Ce dépôt contient un **prototype qui fonctionne de bout en bout** : il sert à montrer le produit
aux gérants et de point de départ aux développeurs de la V1.

**En ligne :** https://menu-qr-maquette.vercel.app

| Adresse | Ce qu'on y voit |
| --- | --- |
| `/` | Présentation du produit, les 5 styles, accès à la démo |
| `/m/chez-tantie-awa` | Menu public du restaurant de démonstration |
| `/m/chez-tantie-awa?style=lounge` | Essai d'un autre style sans rien modifier (`maquis`, `lounge`, `bistro`, `street`, `nuit`) |
| `/r/TA7K2Q` | Adresse fixe du QR code, qui redirige vers le menu |
| `/connexion?demo=1` | Ouvre directement l'espace gérant de démonstration |
| `/gerant` | Espace gérant : menu, disponibilité, style, QR code, statistiques |
| `/affichette` | Affichettes A6 à imprimer, une par table si besoin |
| `/menu-papier` | Menu A4 à imprimer, pour les clients sans connexion |

## Ce que fait le prototype

- **Menu public** : catégories, plats, prix en FCFA, photos, plat du jour, plat épuisé grisé,
  statut Ouvert / Fermé calculé dans le navigateur (heure d'Abidjan, plages après minuit gérées),
  boutons Appeler et WhatsApp.
- **Personnalisation du style par chaque restaurant** : 5 thèmes (Maquis, Lounge, Bistro, Street, Maquis de nuit),
  4 couleurs par thème (choisies pour garder un contraste lisible), 5 polices de titres,
  3 affichages (liste, cartes, grille), photos activables, logo et photo de couverture,
  avec aperçu en direct.
- **Espace gérant** : inscription, connexion, ajout / modification / suppression / tri des plats et
  catégories, interrupteurs Disponible et Plat du jour, publication du menu, QR code (PNG et SVG),
  affichette imprimable, statistiques de consultation, informations et horaires.

## Style « Maquis de nuit »

Le nom du restaurant devient une enseigne au néon, à la couleur choisie. Un plat illustré s'ouvre sous une lampe
(`SceneNuit.tsx`) et on passe au suivant en glissant. Une photo ajoutée par le gérant remplace toujours l'image 3D.
Les images 3D (`public/nuit/`) ne servent qu'aux plats de démonstration, reliés par leur identifiant dans
`src/donnees/scenesNuit.ts`. Le nom peut être de n'importe quelle longueur : c'est du texte, pas une image.

## Mauvaise connexion

- **Première ouverture** : le client ne télécharge que le menu (les écrans du gérant sont séparés). Le texte et les prix
  s'affichent avant les images.
- **Ensuite** : `public/sw.js` garde le menu sur le téléphone. Il se rouvre et la note marche sans réseau.
  Un bandeau prévient alors que les prix sont à confirmer.
- **Réseau 2G ou économie de données** : pas de décor lourd ni de chargement d'avance (`src/outils/connexion.ts`).
- **Client sans aucune connexion** : QR code du Wi-Fi sur l'affichette (réglé dans Mon restaurant) et menu papier A4
  (`/menu-papier`), fait avec les mêmes prix.
- **En V1** : ne jamais renvoyer le Wi-Fi avec le menu public, et garder aussi la dernière réponse de Supabase sur le téléphone, avec sa date, et l'afficher dans le bandeau.

## Ma note

Le client ajoute des plats, voit le total et montre l'écran au serveur. Hors du restaurant (pas de numéro de table),
il peut préparer un message WhatsApp pour une livraison ou une vente à emporter : le site n'envoie rien lui-même.
Le gérant peut retirer cette option dans Mon restaurant. La note reste sur son
téléphone, 6 heures au plus (`src/donnees/note.ts`).

## Numéros de table

Sur la page Affichette, le gérant indique son nombre de tables : chaque affichette a son QR code (`/r/CODE?t=7`).
Le numéro s'affiche en haut du menu et sur la note montrée au serveur. Il vient de l'adresse, donc il ne prouve rien :
si les commandes sont un jour envoyées en ligne, il faudra un code secret par table.

## Limites du prototype

- **Pas de serveur** : les données sont gardées dans le navigateur (`localStorage`).
  Un menu créé sur un téléphone n'est visible que sur ce téléphone. Le restaurant de démonstration,
  lui, est recréé dans chaque navigateur, donc son QR code fonctionne partout.
- **Pas de vraie authentification** : le mot de passe n'est ni vérifié ni enregistré.
- **Photos** stockées en data URL (quelques Mo maximum au total).
- **Horaires** identiques tous les jours (la V1 prévoit des plages par jour).
- **Pas d'administration** ni d'abonnements (prévus dans la V1).

## Architecture

- Vite, React 18, TypeScript strict, React Router. Aucune dépendance d'interface :
  le CSS est écrit à la main (`src/styles`).
- Polices hébergées avec le site (`@fontsource`, sous-ensemble latin) : pas d'appel à Google Fonts.
- **Toute lecture et écriture passe par `src/donnees/depot.ts`**, une interface (`Depot`).
  Les écrans ne connaissent que cette interface.

```
src/
  donnees/
    depot.ts          contrat de la couche de données (à garder)
    stockageLocal.ts  implémentation du prototype (localStorage)
    demo.ts           restaurant de démonstration
    hooks.ts          useRequete : lit le dépôt et relit à chaque changement
  composants/
    MenuPublic.tsx    le menu client, partagé par la page publique et l'aperçu
    EspaceGerant.tsx  mise en page, navigation, messages, protection des pages
  pages/              écrans publics et écrans du gérant
  themes.ts           définition des 5 thèmes, couleurs et polices proposées
  styles/menu.css     thèmes du menu (variables CSS)
  styles/app.css      espace gérant et pages d'accueil
```

## Passer à la V1 avec Supabase

1. Créer les tables du plan de la V1 : `restaurants`, `categories`, `plats`, `abonnements`,
   `consultations`, `profiles`. Les types de `src/types.ts` en sont le reflet ; l'apparence d'un
   restaurant peut être une colonne `apparence jsonb` (thème, accent, police, affichage, photos,
   logo_url, couverture_url).
2. Écrire `src/donnees/depotSupabase.ts` qui implémente l'interface `Depot`, puis changer l'export
   en bas de `depot.ts`. Aucun écran n'a besoin de changer.
3. Reproduire en RLS les contrôles faits dans `stockageLocal.ts` : lecture publique des seuls menus
   publiés, écriture réservée au propriétaire, ordre et rattachement des plats à une catégorie du
   même restaurant.
4. Remplacer les data URL par Supabase Storage (`compresserImage` produit déjà une image réduite).
5. Le compteur de consultations devient une route serveur avec limite par adresse IP ; le cookie de
   6 heures fait le dédoublonnage.

## Lancer en local

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # vérification TypeScript + build de production
```

Vercel lit `vercel.json` : build Vite, dossier `dist`, et toutes les adresses renvoyées vers
`index.html` (navigation côté navigateur).

## Numéro de la démo

« Appeler » et « WhatsApp » utilisent la variable `VITE_TELEPHONE_DEMO` (10 chiffres), à régler dans Vercel, Settings > Environment Variables.
Sans elle, la démo garde un numéro fictif. Elle est lue à la construction : après un changement, il faut redéployer. Ne jamais écrire le numéro dans le code, le dépôt est public.
