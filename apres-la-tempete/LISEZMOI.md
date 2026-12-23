# Après la tempête : la mission du phare

Jeu en 3D à la première personne, dans le navigateur. La tempête a arraché le câble d'un phare breton et un
chalutier est encore en mer. L'élève mesure sur le quai (mètre ruban, laser, mire), grimpe l'escalier du phare,
puis descend le câble au treuil et l'arrête à la longueur qu'il a trouvée. **Théorème de Thalès, 3e.**

Le calcul ne se tape pas dans une case : c'est la manivelle du treuil qui donne la réponse. La brume cache la
prise, donc il faut avoir calculé pour savoir où s'arrêter. Juste, le phare se rallume et le
chalutier rentre.

**Le technicien.** Il attend au pied du phare, donne un talkie-walkie, puis répond de là-haut : « c'est bon de mon
côté » ou « ce n'est pas bon ». Il ne dit jamais s'il manque du câble ou s'il y en a trop, et la brume cache la prise :
on ne peut pas s'approcher de la réponse à tâtons. Après un refus, le câble remonte et il pose une question sur la méthode.

**Les voix.** Le technicien, le haut-parleur du port et le chalutier parlent, avec le texte affiché en même temps. Après un
changement de texte dans `src/textes.ts`, relancer `atelier/voix.py` : un test échoue tant qu'une réplique n'a pas sa voix.

**Les touches.** Une petite boîte à droite montre celles qui servent là où l'on est ; au treuil, elles sont
écrites sur les boutons. Au doigt, elle donne les deux gestes et s'efface dès que l'élève a marché et regardé autour de lui.

**Sa place sur le site.** Le jeu est rangé dans les exerciseurs du chapitre « Théorème de Thalès » de 3e (`data.js`).

## Commandes

```bash
npm install       # une seule fois
npm run dev       # construit et sert le site : http://localhost:4176/apres-la-tempete/
npm run build     # reconstruit index.html : à lancer après toute modification de src/
npm run check     # typage et tests
node src/scripts/build.ts --autonome   # un seul fichier, .tmp/phare-a-tester.html, qui s'ouvre d'un double-clic
```

`index.html` est **fabriqué** : ne pas le modifier à la main. Il a besoin d'un serveur (les images ne se chargent
pas en l'ouvrant d'un double-clic) ; la version `--autonome`, non.

## Où est quoi

| Fichier | Contenu |
|---|---|
| `src/maths.ts` | tirage, mesures, Thalès, verdict, reconnaissance des erreurs classiques, calculatrice |
| `src/textes.ts` | tous les mots : objectifs, radio, indices, retours, correction, dessin de l'ardoise |
| `src/plan.ts` | cotes du lieu, zones où l'on marche, escalier, fenêtres, galerie |
| `src/jeu.ts` | déroulement, commandes clavier / souris / doigts, ardoise, treuil |
| `src/monde/` | ciel, mer, brume et chalutier (`large.ts`), phare, escalier (`tour.ts`), treuil, matériel, technicien et main du joueur (`personnages.ts`), rendu |
| `src/son.ts` | bruits fabriqués par le navigateur ; voix lues dans `sons/voix.mp3`, avec l'effet talkie ou haut-parleur |
| `atelier/textures.py` | fabrique les matières de `images/` à partir de photos CC0 (voir `licences.txt`) |
| `atelier/personnage.py` | assemble le technicien et la main du joueur à partir des données CC0 de MakeHuman, et referme les doigts sur le talkie |
| `atelier/voix.py` | enregistre les répliques (voix de synthèse) : `sons/voix.mp3` et `src/voix.json` |

## Règles du calcul

- A est le laser au sol, B la prise, C la poulie, M le pied de la mire, N la tache verte sur la mire.
  La mire et le câble sont verticaux, donc (MN) est parallèle à (BC) : AB/AM = AC/AN = BC/MN.
- BC est entre 22 et 30 m : nouveau tirage à chaque partie. L'élève choisit AB (20 à 60 m, tous les 50 cm) et AM
  (à partir de 2 m, tous les 10 cm) : il peut prendre des nombres commodes, comme 40 m et 4 m.
- Tolérance : 30 cm en moins, 50 cm en plus. Les tests vérifient qu'un calcul juste, même arrondi au dixième de
  mètre, passe toujours, et que prendre MB au lieu de AB donne toujours un câble trop court.
- Erreurs reconnues : MB au lieu de AB, addition au lieu de quotients, triangles inversés, arrondi.
- La correction suit la leçon `4eme_ch8_lecon1.html` : « On a / Or / Donc », grand triangle en haut.
