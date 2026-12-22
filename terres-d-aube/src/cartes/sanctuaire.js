// Le Sanctuaire de l'Aube : la Grande Balance et les socles des huit Pierres
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'sanctuaire', w: 15, h: 11, music: 'rite',
  wall: [5, 6], floorRow: 0, floorCol: 11,
  terrain: [
    '###############',
    '#ooooooooooooo#',
    '#ooooooooooooo#',
    '#ooooooooooooo#',
    '#ooooooooooooo#',
    '#ooooooooooooo#',
    '#ooooooooooooo#',
    '#ooooooooooooo#',
    '#ooooooooooooo#',
    '#ooooooooooooo#',
    '#######E#######',
  ],
  warps: {
    '7,10': { map: 'ile', x: 14, y: 5, dir: 'down' },
  },
  objs: [
    { x: 2, y: 2, img: null, t: 'Un socle de pierre, creusé pour accueillir une Pierre d\'Aube.' },
    { x: 4, y: 1, img: null, t: 'Un socle de pierre, creusé pour accueillir une Pierre d\'Aube.' },
    { x: 10, y: 1, img: null, t: 'Un socle de pierre, creusé pour accueillir une Pierre d\'Aube.' },
    { x: 12, y: 2, img: null, t: 'Un socle de pierre, creusé pour accueillir une Pierre d\'Aube.' },
    { x: 2, y: 6, img: null, t: 'Un socle de pierre, creusé pour accueillir une Pierre d\'Aube.' },
    { x: 12, y: 6, img: null, t: 'Un socle de pierre, creusé pour accueillir une Pierre d\'Aube.' },
    { x: 6, y: 3, w: 3, h: 2, img: null, t: '' },
  ],
});
