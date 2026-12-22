// Boutique de Samir (Port-Sablier)
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'boutique_ps', w: 10, h: 8, music: 'port',
  wall: [0, 0], floorRow: 2, floorCol: 20,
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
    '4,7': { map: 'portsablier', x: 32, y: 7, dir: 'down' },
  },
  objs: [
    { x: 3, y: 3, w: 3, img: 'el', sx: 2, sy: 10, t: 'Le comptoir de la boutique.', counter: true },
    { x: 1, y: 1, w: 2, h: 2, img: 'el', sx: 8, sy: 7, t: 'Des étagères pleines de Liens et de Potions.' },
    { x: 7, y: 1, w: 2, h: 2, img: 'el', sx: 8, sy: 7, t: 'Des étagères pleines de Liens et de Potions.' },
    { x: 8, y: 5, h: 2, img: 'el', sx: 0, sy: 7, t: 'Une plante en pot. Pas à vendre.' },
  ],
});
