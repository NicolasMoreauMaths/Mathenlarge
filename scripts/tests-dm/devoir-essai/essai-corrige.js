/* Devoir d'essai — corrigé (voir essai-contenu.js). */
(function (root) {
'use strict';
var DM = root.MelDM;
if (!DM) return;

DM.chargerCorrige({
  questions: {
    e1: { r: ['11', '14'], expl: 'La multiplication est prioritaire ; les parenthèses passent avant tout.' },
    e2: { rep: '2', corr: ['20−3×6', '20−18', '2'], expl: 'D\'abord la parenthèse, puis la multiplication, enfin la soustraction.' },
    e3: { rep: 'Faux', corr: 'Faux. Contre-exemple : le carré de 0,5 est 0,25, qui est plus petit que 0,5.' },
    e4: { corr: 'Pour calculer le carré d\'un nombre, on multiplie ce nombre par lui-même.' }
  }
});
})(typeof window !== 'undefined' ? window : globalThis);
