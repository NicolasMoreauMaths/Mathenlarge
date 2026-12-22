// Atelier d'Ysée
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'atelier', w: 14, h: 9, music: 'village',
  wall: [5, 6], floorRow: 8, floorCol: 20,
  terrain: [
    '##############',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '######E#######',
  ],
  warps: {
    '6,8': { map: 'village', x: 22, y: 18, dir: 'down' },
  },
  objs: [
    { x: 1, y: 1, h: 2, img: 'el', sx: 3, sy: 7, t: '« Les types et leurs secrets », « Le guide du Gardien »... Des livres très sérieux.' },
    { x: 2, y: 1, h: 2, img: 'el', sx: 3, sy: 7, t: '« Les types et leurs secrets », « Le guide du Gardien »... Des livres très sérieux.' },
    { x: 3, y: 1, h: 2, img: 'el', sx: 4, sy: 7, t: 'Des fioles et des pierres étranges.' },
    { x: 7, y: 1, img: 'el', sx: 12, sy: 0, t: 'Une drôle de machine qui ronronne. Mieux vaut ne toucher à rien.' },
    { x: 10, y: 1, w: 2, h: 2, img: 'el', sx: 8, sy: 7, t: '« Les types et leurs secrets », « Le guide du Gardien »... Des livres très sérieux.' },
    { x: 4, y: 3, w: 3, img: 'el', sx: 2, sy: 10, orbs: true },
    { x: 1, y: 6, h: 2, img: 'el', sx: 0, sy: 7, t: 'Une plante qui pousse étonnamment vite.' },
    { x: 12, y: 6, h: 2, img: 'el', sx: 0, sy: 7, t: 'Une plante qui pousse étonnamment vite.' },
  ],
});
