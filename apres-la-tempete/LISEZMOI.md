# Après la tempête : la mission du phare

Jeu en 3D à la première personne, dans le navigateur. La tempête a arraché le câble d'un phare breton ;
l'élève mesure (mètre ruban, théodolite), calcule la longueur du câble et la commande. C'est le monde qui
répond : trop court, la fiche pend à côté d'une mire graduée ; trop long, le câble s'entasse par terre ;
juste, le phare se rallume et la correction rédigée s'affiche. Trigonométrie, 3e.

**État : prototype d'une seule mission**, pour juger l'image et la fluidité. La page porte `noindex`, n'est
reliée à aucune autre page du site et n'est pas dans le plan du site.

## Commandes

```bash
npm install       # une seule fois
npm run dev       # construit et sert le site : http://localhost:4176/apres-la-tempete/
npm run build     # reconstruit index.html : à lancer après toute modification de src/
npm run check     # typage et tests
```

`index.html` est **fabriqué** : ne pas le modifier à la main. Le jeu a besoin d'un serveur (les images ne se
chargent pas en ouvrant le fichier d'un double-clic).

## Où est quoi

| Fichier | Contenu |
|---|---|
| `src/maths.ts` | tirage des hauteurs, verdict, reconnaissance des erreurs classiques, calculatrice en degrés |
| `src/textes.ts` | tous les mots : objectifs, radio, indices, retours, correction, croquis |
| `src/plan.ts` | cotes du lieu et zones où l'on marche |
| `src/jeu.ts` | déroulement, commandes clavier / souris / doigts, carnet, livraison |
| `src/monde/` | ciel, mer, phare, jetée, côte, matériel, rendu et qualités d'image |
| `src/son.ts` | sons fabriqués par le navigateur, sans fichier |
| `atelier/textures.py` | fabrique `images/` à partir de photos CC0 (voir `licences.txt`) |

## Règles du calcul

- La poulie est entre 22 et 30 m, l'appareil entre 1,45 et 1,70 m : nouveau tirage à chaque partie.
- Instruments : distance au centimètre, angle au dixième de degré. Tolérance : 15 cm en moins, 40 cm en plus.
  Les tests vérifient qu'un calcul juste passe toujours, même arrondi au dixième de mètre, et qu'oublier la
  hauteur de l'appareil donne toujours un câble trop court.
- Erreurs reconnues : hauteur de l'appareil oubliée, autre point visé, autre rapport (sinus, cosinus…), arrondi.
- La correction suit la leçon 3eme_ch10 : « On a / Or », puis le quotient sur 1.
