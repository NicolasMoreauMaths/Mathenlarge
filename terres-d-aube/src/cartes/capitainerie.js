// Capitainerie de Port-Sablier
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'capitainerie', w: 9, h: 9, music: 'port',
  wall: [5, 6], floorRow: 12, floorCol: 0,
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
    '4,8': { map: 'portsablier', x: 11, y: 6, dir: 'down' },
  },
  objs: [
    { x: 1, y: 1, w: 3, img: 'house', sx: 25, sy: 19, t: 'Des registres de bord, rangés par date. Le dernier : « Sirène Grise, partie à l\'aube... enfin, à l\'heure de l\'aube. »' },
    { x: 6, y: 1, w: 2, img: 'house', sx: 26, sy: 19, t: 'Une carte marine, punaisée au mur. L\'île du Sanctuaire est tout à l\'ouest.' },
  ],
});
