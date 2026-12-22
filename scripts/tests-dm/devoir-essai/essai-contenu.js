/* ══════════════════════════════════════════════════════════════════════
   DEVOIR D'ESSAI — un tout petit devoir (4 questions) qui ne sert qu'aux tests.
   Il vérifie que le moteur accepte un autre devoir que le DM n°2, et il joue
   le rôle du « second devoir » pour tester le sélecteur et le suivi.
   C'est aussi le modèle le plus court pour créer un nouveau devoir :
   ce fichier (questions), essai-corrige.js (réponses), essai-eleve.html (énoncé).
   Il n'est pas publié sur le site (le dossier scripts/ ne l'est jamais).
   ══════════════════════════════════════════════════════════════════════ */
(function (root) {
'use strict';
var DM = root.MelDM;
if (!DM) return;

DM.definir({
  ID: 'dm_essai',
  NUMERO: 1,
  TITRE: 'Devoir d\'essai — Priorités et carrés',
  TITRE_COURT: 'DM d\'essai',
  NIVEAU: '4ème',
  NIVEAU_COURT: '4e',
  DEADLINE: '2030-06-28T20:00:00+02:00',
  PAGE_ELEVE: 'scripts/tests-dm/devoir-essai/essai-eleve.html',
  CORRIGE: 'essai-corrige.js',
  FICHIER: 'DM_essai',
  COMPETENCES: {
    calculer:    { eleve: "J'ai calculé en respectant les priorités", ou: 'exercice 1' },
    raisonner:   { eleve: "J'ai justifié ma réponse", ou: 'exercice 2' },
    communiquer: { eleve: "J'ai rédigé une explication claire", ou: 'exercice 2' }
  },
  EXERCICES: [
    { n: 1, titre: 'Calculer', partie: 'Calcul', comp: ['calculer'], theme: 'les priorités de calcul', sansCalculatrice: true },
    { n: 2, titre: 'Vrai ou faux ?', partie: 'Raisonnement', comp: ['raisonner', 'communiquer'], theme: 'les carrés' }
  ],
  QUESTIONS: [
    { id: 'e1', ex: 1, num: '1', type: 'trous', comp: ['calculer'], lab: 'Calcul mental', grille: true,
      tpl: 'a) ⟦3+4×2=⟧⟨0⟩;;b) ⟦(3+4)×2=⟧⟨1⟩',
      trous: [{ t: 'n' }, { t: 'n' }] },
    { id: 'e2', ex: 1, num: '2', type: 'calcul', comp: ['calculer'], nom: 'A', donne: '20−3×(2+4)' },
    { id: 'e3', ex: 2, num: '1', type: 'choix', comp: ['raisonner', 'communiquer'], opts: ['Vrai', 'Faux'], lab: '« Le carré d\'un nombre est toujours plus grand que ce nombre. »' },
    { id: 'e4', ex: 2, num: '2', type: 'texte', comp: ['communiquer'], amorce: 'Pour calculer le carré d\'un nombre, ', lab: 'Expliquer ce qu\'est un carré' }
  ]
});
})(typeof window !== 'undefined' ? window : globalThis);
