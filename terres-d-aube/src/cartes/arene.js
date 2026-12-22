// Arène de Halle-Grain
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'arene', w: 14, h: 18, music: 'arena',
  wall: [0, 6], floorRow: 13, floorCol: 16,
  terrain: [
    '##############',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#wwwwwwgwwwww#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#wwwwwwgwwwww#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#oooooooooooo#',
    '#######E######',
  ],
  warps: {
    '7,17': { map: 'halle', x: 16, y: 6, dir: 'down' },
  },
  objs: [
    { x: 10, y: 14, w: 3, h: 2, img: 'house', sx: 16, sy: 12, src: [256, 176, 48, 48], off: [0, -16], t: 'Étal du marché. Les prix sont écrits d\'une main fine et régulière : « Farine : 1,25 écu le sac. Miel : 2,40 écus le pot. Œufs : 0,35 écu l\'œuf. »' },
    { x: 2, y: 8, w: 3, h: 2, img: 'house', sx: 16, sy: 16, t: 'Étal du marché, même écriture fine et régulière : « Panier de pommes : 1,60 écu. Fromage : 3,15 écus. Miche de pain : 0,95 écu. »' },
    { x: 2, y: 2, w: 2, h: 2, img: 'house', sx: 3, sy: 15, t: 'Une statue tenant une balance parfaitement équilibrée.' },
    { x: 10, y: 2, w: 2, h: 2, img: 'house', sx: 5, sy: 15, t: 'Une statue tenant une balance parfaitement équilibrée.' },
    // Icônes posées sur les étals : farine et miel (porte 1), pain et fromage (porte 2)
    { x: 10, y: 13.75, img: 'items', sx: 0, sy: 7, deco: true },
    { x: 11, y: 13.75, img: 'items', sx: 1, sy: 8, deco: true },
    { x: 2.5, y: 7.75, img: 'items', sx: 1, sy: 7, deco: true },
    { x: 3.5, y: 7.75, img: 'items', sx: 7, sy: 7, deco: true },
  ],
});
