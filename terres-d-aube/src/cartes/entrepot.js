// Entrepôt du port (Port-Sablier)
// Fichier de données : on peut le modifier à la main. Voir src/cartes.js pour la légende.
defineMap({
  id: 'entrepot', w: 11, h: 10, music: 'cave',
  wall: [5, 6], floorRow: 12, floorCol: 0,
  terrain: [
    '###########',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#ooooooooo#',
    '#####E#####',
  ],
  warps: {
    '5,9': { map: 'portsablier', x: 22, y: 18, dir: 'down' },
  },
  objs: [
    { x: 1, y: 1, img: 'house', sx: 25, sy: 19, t: 'Une caisse vide. De la paille dorée dépasse encore entre les planches.' },
    { x: 2, y: 1, img: 'house', sx: 25, sy: 19, t: 'Une caisse vide. De la paille dorée dépasse encore entre les planches.' },
    { x: 1, y: 2, img: 'house', sx: 25, sy: 19, t: 'Une caisse vide. De la paille dorée dépasse encore entre les planches.' },
    { x: 8, y: 1, img: 'house', sx: 25, sy: 19, t: 'Une caisse vide. De la paille dorée dépasse encore entre les planches.' },
    { x: 9, y: 1, img: 'house', sx: 25, sy: 19, t: 'Une caisse vide. De la paille dorée dépasse encore entre les planches.' },
    { x: 9, y: 2, img: 'house', sx: 25, sy: 19, t: 'Une caisse vide. De la paille dorée dépasse encore entre les planches.' },
    { x: 1, y: 6, img: 'house', sx: 25, sy: 19, t: 'Une caisse vide. De la paille dorée dépasse encore entre les planches.' },
    { x: 1, y: 7, img: 'house', sx: 25, sy: 19, t: 'Une caisse vide. De la paille dorée dépasse encore entre les planches.' },
    { x: 9, y: 6, img: 'house', sx: 25, sy: 19, t: 'Une caisse vide. De la paille dorée dépasse encore entre les planches.' },
    { x: 9, y: 7, img: 'house', sx: 25, sy: 19, t: 'Une caisse vide. De la paille dorée dépasse encore entre les planches.' },
    { x: 5, y: 2, img: 'house', sx: 26, sy: 19, t: '' },
  ],
});
