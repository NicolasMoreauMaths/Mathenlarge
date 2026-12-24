/* ══════════════════════════════════════════════════════════════════════
   LISTE DES DEVOIRS MAISON gérés par l'espace de correction (dm-prof.html).
   Pour ajouter un devoir : une ligne de plus, c'est tout.
     id      — l'identifiant déclaré dans le fichier de contenu (DM.definir)
     contenu — le fichier des questions
   Le corrigé n'est ni sur le site ni dans le dépôt : le professeur le dépose dans son espace (Import · sauvegarde → Corrigés),
   et la base ne l'ouvre aux élèves qu'à la date limite (dm-corriges.js).
   Rangés par niveau ; dans un niveau, le plus récent en dernier.
   L'espace de correction rouvre le dernier devoir consulté ; à la toute première visite, c'est le dernier de la liste.
   ══════════════════════════════════════════════════════════════════════ */
window.MEL_DEVOIRS = [
  /* « archive » (facultatif) : une ancienne page de correction, gardée pour les copies d'une année passée. */
  { id: 'dm1_4eme_2027', nom: 'DM n°1', niveau: '4e', theme: 'Nombres relatifs, fractions, calcul littéral, probabilités',
    page: '4emedm1-eleve.html', contenu: '4emedm1-contenu.js' },
  { id: 'dm1_3eme_2027', nom: 'DM n°1', niveau: '3e', theme: 'Calcul littéral, symétrie, Scratch',
    page: '3emedm1-eleve.html', contenu: '3emedm1-contenu.js',
    archive: { page: '3emedm1-prof-2026.html', nom: 'Copies de 2026 (ancienne version du devoir)' } },
  { id: 'dm2_3eme_2027', nom: 'DM n°2', niveau: '3e', theme: 'Symétries, translations, relatifs, fractions',
    page: '3emedm2-eleve.html', contenu: '3emedm2-contenu.js' }
];
