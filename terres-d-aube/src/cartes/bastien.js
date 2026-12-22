// Maison de Bastien
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'bastien', w: 10, h: 8, music: 'village',
  wall: [0, 6], floorRow: 2, floorCol: 20,
  terrain: [
    '##########',
    '#oooooooo#',
    '#oooooooo#',
    '#oooooooo#',
    '#oooooooo#',
    '#oooooooo#',
    '#oooooooo#',
    '####E#####',
  ],
  warps: {
    '4,7': { map: 'village', x: 7, y: 18, dir: 'down' },
  },
  objs: [
    { x: 6, y: 1, w: 2, h: 2, img: 'el', sx: 8, sy: 7, t: 'Des livres sur l\'histoire des Terres d\'Aube.' },
    { x: 1, y: 1, img: 'el', sx: 0, sy: 10, t: 'Un vieux vase bleu. Bastien y range ses hameçons.' },
    { x: 3, y: 3, img: 'el', sx: 3, sy: 9, t: 'Une tasse de tisane, encore tiède.' },
    { x: 8, y: 5, h: 2, img: 'el', sx: 0, sy: 7, t: 'Une plante bien entretenue.' },
  ],
});
