// Maison de la doyenne de Sakuraï
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'maison_cerisiers', w: 9, h: 9, music: 'mirelac',
  wall: [5, 0], floorRow: 8, floorCol: 20,
  terrain: [
    '#########',
    '#ooooooo#',
    '#ooooooo#',
    '#ooooooo#',
    '#ooooooo#',
    '#ooooooo#',
    '#ooooooo#',
    '#ooooooo#',
    '####E####',
  ],
  warps: {
    '4,8': { map: 'cerisiers', x: 11, y: 9, dir: 'down' },
  },
  objs: [
    { x: 1, y: 1, w: 2, img: 'house', sx: 26, sy: 19, t: 'Un service à thé, soigneusement rangé.' },
  ],
});
