// Centre de soin de Port-Sablier
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'centre_ps', w: 10, h: 8, music: 'port',
  wall: [5, 0], floorRow: 8, floorCol: 20,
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
    '4,7': { map: 'portsablier', x: 25, y: 7, dir: 'down' },
  },
  objs: [
    { x: 3, y: 3, w: 3, img: 'el', sx: 2, sy: 10, t: 'Le comptoir du centre de soin.', counter: true },
    { x: 1, y: 1, h: 2, img: 'el', sx: 0, sy: 7, t: 'Une plante bien soignée, évidemment.' },
    { x: 8, y: 1, h: 2, img: 'el', sx: 0, sy: 7, t: 'Une plante bien soignée, évidemment.' },
    { x: 6, y: 1, w: 2, h: 2, img: 'el', sx: 8, sy: 7, t: 'Des livres de médecine pour Familiers.' },
  ],
});
