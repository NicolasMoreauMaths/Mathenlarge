// Maison d'Iselde, la sœur de Sorel (Mirelac)
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'maison_ml', w: 10, h: 8, music: 'mirelac',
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
    '4,7': { map: 'mirelac', x: 14, y: 24, dir: 'down' },
  },
  objs: [
    { x: 1, y: 1, w: 2, h: 2, img: 'el', sx: 8, sy: 7, t: 'Des cartes du ciel et des livres sur les étoiles, prêtés par Céleste.' },
    { x: 4, y: 1, img: 'el', sx: 0, sy: 10, t: 'Un vase de verre bleu, signé d\'un petit « S ». Un cadeau de Sorel.' },
    { x: 8, y: 1, h: 2, img: 'bed', sx: 5, sy: 3, t: 'Un lit couvert d\'un édredon tricoté, plein de pelotes de laine.' },
    { x: 3, y: 4, img: 'el', sx: 3, sy: 9, t: 'Une tasse de tisane au miel, encore tiède.' },
    { x: 1, y: 5, h: 2, img: 'el', sx: 0, sy: 7, t: 'Une plante grimpante qui court jusqu\'au plafond.' },
  ],
});
