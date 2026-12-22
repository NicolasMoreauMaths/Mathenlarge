/* ══════════════════════════════════════════════════════════════════════
   LISTE DES DEVOIRS MAISON gérés par l'espace de correction (dm-prof.html).
   Pour ajouter un devoir : une ligne de plus, c'est tout.
     id      — l'identifiant déclaré dans le fichier de contenu (DM.definir)
     contenu — le fichier des questions ;  corrige — le fichier des réponses
   Le plus récent en dernier : c'est lui qui s'ouvre par défaut.
   ══════════════════════════════════════════════════════════════════════ */
window.MEL_DEVOIRS = [
  /* « archive » (facultatif) : une ancienne page de correction, gardée pour les copies d'une année passée. */
  { id: 'dm1_3eme_2027', nom: 'DM n°1', niveau: '3e', theme: 'Calcul littéral, symétrie, Scratch',
    page: '3emedm1-eleve.html', contenu: '3emedm1-contenu.js', corrige: '3emedm1-corrige.js',
    archive: { page: '3emedm1-prof-2026.html', nom: 'Copies de 2026 (ancienne version du devoir)' } },
  { id: 'dm2_3eme_2027', nom: 'DM n°2', niveau: '3e', theme: 'Symétries, translations, relatifs, fractions',
    page: '3emedm2-eleve.html', contenu: '3emedm2-contenu.js', corrige: '3emedm2-corrige.js' }
];
