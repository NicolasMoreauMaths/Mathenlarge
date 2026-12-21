/* ═══════════════════════════════════════════════════════════════
   cordee-dessins.js — Mathenlarge
   Tous les dessins du jeu « Cordée », tracés en SVG (aucune image) :
     - portrait(id)   : le petit personnage de chaque compagnon
     - icone(nom)     : les pictogrammes de l'interface
     - carteParcours(), refuge(), grimpeur() : illustrations
   Style : aplats, formes rondes, visages simples — le même trait partout.
   ═══════════════════════════════════════════════════════════════ */
(function (racine) {
  'use strict';

  /* ── Couleurs ── */
  function melange(hex, vers, k) {
    var a = parseInt(hex.slice(1), 16), b = parseInt(vers.slice(1), 16);
    function c(d) { var x = (a >> d) & 255, y = (b >> d) & 255; return Math.round(x + (y - x) * k); }
    return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
  }
  function fonce(hex, k) { return melange(hex, '#1a1230', k == null ? 0.25 : k); }
  function clair(hex, k) { return melange(hex, '#ffffff', k == null ? 0.3 : k); }

  var PEAU = { clair: '#f7d6b8', rose: '#f4c9a8', olive: '#e5b88c', hale: '#d39f70', brun: '#b07a4a', fonce: '#8f5f3a' };
  var POIL = { blanc: '#f1ede6', gris: '#bdb7b0', noir: '#2b2333', brun: '#5b3a27', chatain: '#8b5c36', roux: '#b85d2c', poudre: '#e9e5ef', poudrechaud: '#e6d9cf', sel: '#8d8790' };
  var ENCRE = '#2b2233';

  /* ════════════ LES PERSONNAGES ════════════
     Chaque compagnon est décrit par quelques traits ; le dessin est assemblé
     à partir de pièces communes (coiffures, barbes, tenues, accessoires). */
  var PERSOS = {
    eratosthene: { peau: 'olive', poil: 'gris', coiffure: 'couronne', barbe: 'courte', tenue: 'toge', teinte: '#e9dcc0', objet: 'crible' },
    goldbach: { peau: 'rose', poil: 'poudre', coiffure: 'perruque', tenue: 'habit', teinte: '#2f7d78' },
    fibonacci: { peau: 'olive', poil: 'chatain', coiffure: 'milong', chapeau: 'chaperon', tenue: 'tunique', teinte: '#3f6b4a' },
    leibniz: { peau: 'rose', poil: 'brun', coiffure: 'grandeperruque', tenue: 'habit', teinte: '#7a4a2a' },
    pythagore: { peau: 'olive', poil: 'blanc', coiffure: 'long', barbe: 'longue', tenue: 'toge', teinte: '#f3ede2', accessoire: 'bandeau' },
    thales: { peau: 'hale', poil: 'sel', coiffure: 'boucles', barbe: 'courte', tenue: 'toge', teinte: '#5b86b8' },
    archimede: { peau: 'olive', poil: 'blanc', coiffure: 'couronne', barbe: 'longue', tenue: 'toge', teinte: '#d98a4e', accessoire: 'laurier' },
    pascal: { peau: 'clair', poil: 'chatain', coiffure: 'long', tenue: 'rabat', teinte: '#34304a' },
    hypatie: { peau: 'olive', poil: 'noir', coiffure: 'chignon', tenue: 'stola', teinte: '#efe6f5', accessoire: 'diademe', femme: true },
    descartes: { peau: 'clair', poil: 'noir', coiffure: 'long', barbe: 'bouc', tenue: 'rabat', teinte: '#26222e' },
    mirzakhani: { peau: 'olive', poil: 'noir', coiffure: 'garconne', tenue: 'pull', teinte: '#3d6fb0', femme: true },
    lagrange: { peau: 'clair', poil: 'poudre', coiffure: 'perruque', tenue: 'habit', teinte: '#2c3f7a', accessoire: 'medaille' },
    euclide: { peau: 'hale', poil: 'blanc', coiffure: 'couronne', barbe: 'longue', tenue: 'toge', teinte: '#b9483a', accessoire: 'bandeau' },
    gauss: { peau: 'rose', poil: 'blanc', coiffure: 'couronne', chapeau: 'calotte', tenue: 'fourrure', teinte: '#2d2a3a' },
    fermat: { peau: 'clair', poil: 'brun', coiffure: 'grandeperruque', barbe: 'moustache', tenue: 'rabat', teinte: '#2b2733' },
    brahmagupta: { peau: 'brun', poil: 'blanc', coiffure: 'aucune', chapeau: 'turban', barbe: 'longue', tenue: 'toge', teinte: '#e39a2c', accessoire: 'tilak', couleurChapeau: '#f6efe2' },
    mersenne: { peau: 'rose', poil: 'gris', coiffure: 'tonsure', barbe: 'courte', tenue: 'bure', teinte: '#7a5a3c' },
    germain: { peau: 'clair', poil: 'chatain', coiffure: 'chignon', tenue: 'empire', teinte: '#7fb8a6', accessoire: 'ruban', femme: true },
    noether: { peau: 'rose', poil: 'brun', coiffure: 'chignonbas', tenue: 'colclaudine', teinte: '#3a3550', accessoire: 'lunettes', femme: true },
    lovelace: { peau: 'clair', poil: 'noir', coiffure: 'macarons', tenue: 'robe', teinte: '#8d4fa8', accessoire: 'diademe', femme: true },
    galois: { peau: 'clair', poil: 'brun', coiffure: 'ebouriffe', tenue: 'redingote', teinte: '#3a4a5e', jeune: true },
    johnson: { peau: 'fonce', poil: 'noir', coiffure: 'boucleshautes', tenue: 'robe60', teinte: '#c9486a', accessoire: 'lunettespapillon', femme: true },
    khwarizmi: { peau: 'hale', poil: 'noir', coiffure: 'aucune', chapeau: 'turban', barbe: 'courte', tenue: 'tunique', teinte: '#2f7a5c', couleurChapeau: '#f3ecdc', joyau: false },
    ramanujan: { peau: 'brun', poil: 'noir', coiffure: 'raie', tenue: 'costume', teinte: '#4a4458' },
    euler: { peau: 'rose', poil: 'gris', coiffure: 'aucune', chapeau: 'foulard', tenue: 'habit', teinte: '#5d7f9e', yeux: 'clin' },
    turing: { peau: 'clair', poil: 'brun', coiffure: 'raie', tenue: 'costume', teinte: '#5a5a4a', cravate: '#a8482f' },
    chatelet: { peau: 'clair', poil: 'poudrechaud', coiffure: 'pouf', tenue: 'robe', teinte: '#3f6fb5', accessoire: 'collierruban', femme: true }
  };

  /* ── Pièces du visage ── */
  function tete(peau) {
    var o = fonce(peau, 0.16);
    return '<circle cx="28.4" cy="50.5" r="4.3" fill="' + peau + '"/><circle cx="71.6" cy="50.5" r="4.3" fill="' + peau + '"/>' +
      '<path d="M27.6 49.5q1.6 1 1 3.4M72.4 49.5q-1.6 1-1 3.4" fill="none" stroke="' + o + '" stroke-width="1.1" stroke-linecap="round"/>' +
      '<path d="M29 46C29 30.5 38.5 23.5 50 23.5S71 30.5 71 46c0 14.5-8.5 26.5-21 26.5S29 60.500 29 46Z" fill="' + peau + '"/>';
  }
  function cou(peau) {
    return '<path d="M42.500 62h15v15.500c-4.500 3.600-10.500 3.600-15 0Z" fill="' + fonce(peau, 0.14) + '"/>';
  }
  function visage(p, peau, poil) {
    var sourcil = fonce(poil === POIL.blanc || poil === POIL.poudre || poil === POIL.poudrechaud ? POIL.gris : poil, 0.15);
    var s = '';
    // joues
    s += '<ellipse cx="36.200" cy="58" rx="4" ry="2.700" fill="#ff7f6e" opacity=".32"/><ellipse cx="63.800" cy="58" rx="4" ry="2.700" fill="#ff7f6e" opacity=".32"/>';
    // yeux
    if (p.yeux === 'clin') {
      s += '<path d="M38.700 50.800q2.800-2.800 5.600 0" fill="none" stroke="' + ENCRE + '" stroke-width="1.700" stroke-linecap="round"/>';
    } else {
      s += '<ellipse cx="41.500" cy="50.300" rx="2.500" ry="3.100" fill="' + ENCRE + '"/><circle cx="42.400" cy="49" r=".95" fill="#fff"/>';
    }
    s += '<ellipse cx="58.500" cy="50.300" rx="2.500" ry="3.100" fill="' + ENCRE + '"/><circle cx="59.400" cy="49" r=".95" fill="#fff"/>';
    if (p.femme) {
      s += '<path d="M38.300 47.600l-1.500-1.300M61.700 47.600l1.500-1.300" stroke="' + ENCRE + '" stroke-width="1.100" stroke-linecap="round"/>';
    }
    // sourcils
    s += '<path d="M37.300 44.300q4.200-2.500 8.200-.5M54.500 43.800q4-2 8.200.5" fill="none" stroke="' + sourcil + '" stroke-width="' + (p.femme ? 1.2 : 1.7) + '" stroke-linecap="round"/>';
    // nez
    s += '<path d="M48.300 55.600q1.700 1.700 3.400 0" fill="none" stroke="' + fonce(peau, 0.3) + '" stroke-width="1.300" stroke-linecap="round"/>';
    return s;
  }
  function bouche(p) {
    if (p.femme) return '<path d="M45.600 61.200q4.400 3.800 8.800 0" fill="none" stroke="#b5475a" stroke-width="1.900" stroke-linecap="round"/>';
    return '<path d="M45.300 61.200q4.700 3.900 9.400 0" fill="none" stroke="#7d3b33" stroke-width="1.700" stroke-linecap="round"/>';
  }

  /* ── Barbes ── */
  function barbe(type, c) {
    var o = fonce(c, 0.14), s = '';
    if (type === 'longue') {
      s = '<path d="M29.500 52C28.500 70 36 90.500 50 92c14-1.500 21.500-22 20.500-40-2.500 7-8 11-13.500 9.300-2.300-.8-4.600-1.800-7-1.800s-4.700 1-7 1.800C37.500 63 32 59 29.500 52Z" fill="' + c + '"/>' +
        '<path d="M40 70q2 9 6 14M50 70v16M60 70q-2 9-6 14" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".7"/>';
    } else if (type === 'courte') {
      s = '<path d="M29.500 52c-.5 13 7.500 24.500 20.500 24.500S71 65 70.500 52c-2.500 7-8 11-13.500 9.300-2.300-.8-4.600-1.800-7-1.800s-4.700 1-7 1.800C37.500 63 32 59 29.500 52Z" fill="' + c + '"/>' +
        '<path d="M41 68.500q1.500 3 4 4.500M59 68.500q-1.500 3-4 4.500" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".7"/>';
    } else if (type === 'moustache' || type === 'bouc') {
      s = '<path d="M40.500 60.500c3-3.800 7-3.500 9.500-1.300 2.500-2.200 6.500-2.500 9.500 1.300-3.500 1.500-6.700 1.200-9.500-.4-2.800 1.600-6 1.900-9.500.4Z" fill="' + c + '"/>';
      if (type === 'bouc') s += '<path d="M45.800 66.500c2.600-1.300 5.800-1.300 8.400 0-.2 5-2.200 9-4.200 9s-4-4-4.200-9Z" fill="' + c + '"/>';
    }
    return s;
  }

  /* ── Coiffures : { dos, devant } ── */
  function boules(points, r, c) {
    return points.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (p[2] || r) + '" fill="' + c + '"/>'; }).join('');
  }
  function coiffure(type, c) {
    var o = fonce(c, 0.16), l = clair(c, 0.22), dos = '', dev = '';
    var raieMilieu = '<path d="M27.800 48.500C25.500 29 37 19 50 19s24.500 10 22.200 29.500C69.500 39 62 31 50 28.500 38 31 30.500 39 27.800 48.500Z" fill="' + c + '"/>';
    switch (type) {
      case 'raie':
        dev = '<path d="M27.600 48.500C25 28.500 37 18.500 51 18.500c13.500 0 24 10 21.400 30-1.200-7.500-4-12.500-8.400-15.500-8.500 5.500-21 5.500-31 1-2.800 3.500-4.400 8-5.400 14.500Z" fill="' + c + '"/>' +
          '<path d="M36 27q9 4.500 24 1.500" fill="none" stroke="' + l + '" stroke-width="1.300" stroke-linecap="round" opacity=".55"/>';
        break;
      case 'garconne':
        dos = '<path d="M26.500 50C23.500 28 37 17.500 50 17.500S76.500 28 73.500 50c-.5 5-1.500 8-3 10l-41 0c-1.500-2-2.500-5-3-10Z" fill="' + o + '"/>';
        dev = '<path d="M27.300 50C24.500 28.500 37 18 51 18c13.500 0 24.200 10.500 21.700 32-1.200-8-4-13.500-8.700-17-8.500 6-20 6.500-30 2-3.200 3.500-5.200 8.500-6.700 15Z" fill="' + c + '"/>' +
          '<path d="M27.300 50q-.6 5 1.200 9M72.700 50q.6 5-1.200 9" fill="none" stroke="' + c + '" stroke-width="3.200" stroke-linecap="round"/>' +
          '<path d="M37 27.500q9 4 23 1.500" fill="none" stroke="' + l + '" stroke-width="1.300" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'couronne':
        dev = '<path d="M30.200 47c-5.500-4.500-6-14.500 1.300-19.500-1.300 5.500-1.400 12-1.300 19.500ZM69.800 47c5.500-4.500 6-14.500-1.300-19.500 1.300 5.500 1.400 12 1.300 19.500Z" fill="' + c + '"/>' +
          boules([[26, 42], [25.500, 48.500], [74, 42], [74.500, 48.500]], 3.600, c);
        break;
      case 'tonsure':
        dev = '<path d="M28.200 47C29.500 36.500 38 31 50 31s20.500 5.500 21.800 16C66 41.500 58.500 39.500 50 39.500S34 41.500 28.200 47Z" fill="' + c + '"/>' +
          boules([[26.500, 44], [73.500, 44]], 3.500, c);
        break;
      case 'boucles':
        dev = boules([[30, 38], [33.500, 29.500], [41, 23.500], [50, 21.500], [59, 23.500], [66.500, 29.500], [70, 38], [45, 27.500], [55, 27.500], [37, 33], [63, 33]], 6.300, c) +
          boules([[34, 28], [50, 20.500], [62, 25]], 2, l);
        break;
      case 'boucleshautes':
        dos = boules([[26, 50], [74, 50], [27, 58], [73, 58]], 6.500, o);
        dev = boules([[28.500, 42], [30, 32.500], [36.500, 24.500], [45.500, 19.500], [55.500, 19.500], [64, 24.500], [70, 32.500], [71.500, 42], [41, 27], [50, 24.500], [59, 27], [35.500, 33], [64.500, 33], [50, 30]], 7, c) +
          boules([[36, 23], [52, 18], [65, 27]], 2.200, l);
        break;
      case 'ebouriffe':
        dev = '<path d="M27.500 48c-3.500-9-1-17 4-21.500l-2.500-5 6 2 2-5.500 5 4 4.500-5.500 4 5 6-4 2.500 5.500 6.500-2-1.500 6c5.500 4.500 8 12.500 4.500 21-1.500-7-4.500-12-9-14.500-7.500 5-17.500 5.500-26.500 1.500-2.500 3-4 7.500-5.500 13Z" fill="' + c + '"/>' +
          '<path d="M38 26.500q8 4 20 1" fill="none" stroke="' + l + '" stroke-width="1.300" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'milong':
        dos = '<path d="M25.500 46C23 26 36.500 17 50 17s27 9 24.500 29c1 9 1 16-1.500 22l-46 0c-2.500-6-2.500-13-1.500-22Z" fill="' + o + '"/>';
        dev = raieMilieu;
        break;
      case 'long':
        dos = '<path d="M24.500 46C22 25 36 16.500 50 16.500S78 25 75.500 46c2 13 4 27 0 38H24.500c-4-11-2-25 0-38Z" fill="' + o + '"/>' +
          '<path d="M27 60q-2 12 1 22M73 60q2 12-1 22" fill="none" stroke="' + fonce(c, 0.3) + '" stroke-width="1.200" stroke-linecap="round" opacity=".6"/>';
        dev = raieMilieu;
        break;
      case 'perruque':
        dev = '<path d="M26.500 47C23.500 26.500 37 16 50 16s26.500 10.500 23.500 31C70.500 37.500 63 29.500 50 28c-13 1.500-20.500 9.500-23.500 19Z" fill="' + c + '"/>' +
          '<ellipse cx="24.500" cy="50" rx="5.500" ry="4.200" fill="' + c + '"/><ellipse cx="24" cy="58" rx="6" ry="4.200" fill="' + c + '"/>' +
          '<ellipse cx="75.500" cy="50" rx="5.500" ry="4.200" fill="' + c + '"/><ellipse cx="76" cy="58" rx="6" ry="4.200" fill="' + c + '"/>' +
          '<path d="M20.500 50.500q4 1.500 8 0M19.500 58.500q4.500 1.500 9 0M71.500 50.500q4 1.500 8 0M71.500 58.500q4.500 1.500 9 0M40 21q10-4 20 0" fill="none" stroke="' + o + '" stroke-width="1.100" stroke-linecap="round" opacity=".75"/>';
        dos = '<path d="M44 76l6 5 6-5 2 12-8 5-8-5Z" fill="' + ENCRE + '" opacity="0"/>';
        break;
      case 'grandeperruque':
        dos = boules([[24, 44], [21.500, 54], [21, 64], [22.500, 74], [26, 83], [76, 44], [78.500, 54], [79, 64], [77.500, 74], [74, 83], [29, 36], [71, 36]], 8.500, o);
        dev = boules([[30, 36], [34, 27.500], [42, 21.500], [58, 21.500], [66, 27.500], [70, 36], [25, 46], [75, 46], [23.500, 56], [76.500, 56], [24, 66], [76, 66], [26.500, 75.500], [73.500, 75.500]], 7, c) +
          '<path d="M43 19.500c2.500-3.500 11.500-3.500 14 0 1 5-1.500 8.500-7 9.500-5.500-1-8-4.500-7-9.500Z" fill="' + c + '"/>' +
          '<path d="M50 19v9.500" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round"/>' +
          boules([[33, 26], [67, 26], [23, 53], [77, 53], [24, 70], [76, 70]], 2.200, l);
        break;
      case 'chignon':
        dos = '<circle cx="50" cy="15.500" r="9.500" fill="' + o + '"/><path d="M26.500 50C23.500 28 37 17.500 50 17.500S76.500 28 73.500 50l-2 6h-43Z" fill="' + o + '"/>';
        dev = raieMilieu + '<circle cx="50" cy="15" r="8" fill="' + c + '"/>' +
          '<path d="M45 12.500q5-3.500 10 0" fill="none" stroke="' + l + '" stroke-width="1.200" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M27.500 49q-2 6 1.500 10M72.500 49q2 6-1.500 10" fill="none" stroke="' + c + '" stroke-width="2.600" stroke-linecap="round"/>';
        break;
      case 'chignonbas':
        dos = '<ellipse cx="50" cy="64" rx="27" ry="10" fill="' + o + '"/>';
        dev = raieMilieu + '<path d="M40 23.500q10-3.500 20 0" fill="none" stroke="' + l + '" stroke-width="1.200" stroke-linecap="round" opacity=".5"/>';
        break;
      case 'macarons':
        dos = '<path d="M26.500 50C23.500 28 37 17.500 50 17.500S76.500 28 73.500 50v4h-47Z" fill="' + o + '"/>';
        dev = raieMilieu + '<circle cx="24" cy="51" r="8" fill="' + c + '"/><circle cx="76" cy="51" r="8" fill="' + c + '"/>' +
          '<path d="M20 49.500a4.200 4.200 0 1 1 5 5.300M80 49.500a4.200 4.200 0 1 0-5 5.300" fill="none" stroke="' + o + '" stroke-width="1.300" stroke-linecap="round"/>';
        break;
      case 'pouf':
        dos = boules([[30, 24], [40, 15.500], [50, 12.500], [60, 15.500], [70, 24], [26, 36], [74, 36]], 10, o);
        dev = '<path d="M26.800 48C24.500 28.500 37 18 50 18s25.500 10.500 23.200 30C70.500 39 62.500 31.500 50 30c-12.500 1.500-20.500 9-23.200 18Z" fill="' + c + '"/>' +
          boules([[33, 23], [42, 16], [50, 13.500], [58, 16], [67, 23], [29, 33], [71, 33]], 8, c) +
          '<path d="M36 20q4-3 8-1M52 14q4-1 7 2M64 25q3 2 4 6" fill="none" stroke="' + o + '" stroke-width="1.100" stroke-linecap="round" opacity=".7"/>' +
          boules([[24.500, 56], [75.500, 56]], 4.500, c) + boules([[25.500, 63.500], [74.500, 63.500]], 4, c);
        break;
    }
    return { dos: dos, devant: dev };
  }

  /* ── Couvre-chefs ── */
  function chapeau(type, c, joyau) {
    var o = fonce(c, 0.18), l = clair(c, 0.25);
    switch (type) {
      case 'turban':
        return '<path d="M25.500 42C22.500 22 37 10.500 50 10.500S77.500 22 74.500 42C67 36 59 34 50 34s-17 2-24.500 8Z" fill="' + c + '"/>' +
          '<path d="M28 33c9-9 22-11.500 40-4.500M33 22.500c9-6 22-6.500 33 0M26.500 40.500c8-5.500 16-7.500 23.500-7.500" fill="none" stroke="' + o + '" stroke-width="1.400" stroke-linecap="round" opacity=".75"/>' +
          (joyau === false
            ? '<path d="M72.500 33c5.500 3 7.500 12 5.500 21-1 2.500-3.500 2.500-4.500 0 1.500-7.500.500-13.500-3-18Z" fill="' + o + '"/><path d="M27 38.500c7.500-5 15-7 23-7s15.500 2 23 7" fill="none" stroke="#2f7a5c" stroke-width="2.400" stroke-linecap="round"/>'
            : '<circle cx="50" cy="26" r="3.200" fill="#e0483e"/><circle cx="49" cy="25" r="1" fill="#ffb3a8"/>');
      case 'calotte':
        return '<path d="M27 42.500C24.500 24 37.500 14.500 50 14.500S75.500 24 73 42.500c-7-4.500-15-6.500-23-6.500s-16 2-23 6.500Z" fill="' + c + '"/>' +
          '<path d="M33 25q9-7 22-5.500" fill="none" stroke="' + clair(c, 0.35) + '" stroke-width="1.500" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M27.200 41c7-4.500 15-6.500 22.800-6.500s15.800 2 22.800 6.500" fill="none" stroke="' + clair(c, 0.18) + '" stroke-width="2.200" stroke-linecap="round"/>';
      case 'foulard':
        return '<path d="M26 43C23 22.500 37 12 50 12s27 10.500 24 31c-7.500-5.500-15.500-8-24-8s-16.500 2.500-24 8Z" fill="' + c + '"/>' +
          '<path d="M30 30c10-8 25-9 39 0M36 19.500c8-4 19-4 27 .5" fill="none" stroke="' + o + '" stroke-width="1.300" stroke-linecap="round" opacity=".7"/>' +
          '<path d="M72 31c6 1 9.500 5.500 8.500 11-3.500.5-6.500-1.500-8-5Z" fill="' + c + '"/><path d="M73 34q4 1.500 5.500 5" fill="none" stroke="' + o + '" stroke-width="1.100" stroke-linecap="round" opacity=".7"/>';
      case 'chaperon':
        return '<path d="M71 31c9 2 12.500 12 8.500 25-1 3-4 3.500-5 .5 2-9 1-15-5.500-20Z" fill="' + o + '"/>' +
          '<path d="M28.500 38C27 21 39.500 12 52 13c12.500 1 20.500 10 19 25Z" fill="' + c + '"/>' +
          '<path d="M24.500 40.500c5.500-7 45.500-7 51 0 1 3-1 5-3.500 5.500-14.500-3.500-29.500-3.500-44 0-2.500-.5-4.500-2.500-3.500-5.500Z" fill="' + l + '"/>' +
          '<path d="M36 22q10-6 22-3" fill="none" stroke="' + l + '" stroke-width="1.400" stroke-linecap="round" opacity=".6"/>';
    }
    return '';
  }

  /* ── Tenues : { dos, devant } (dessinées sous la tête) ── */
  var BUSTE = 'M11 101C11 85.500 25.500 78 42.500 76.200c4.500 3.200 10.500 3.200 15 0C74.500 78 89 85.500 89 101Z';
  function tenue(p, peau) {
    var c = p.teinte, o = fonce(c, 0.2), l = clair(c, 0.22), blanc = '#f7f3ea', s = '', dos = '';
    var base = '<path d="' + BUSTE + '" fill="' + c + '"/>';
    switch (p.tenue) {
      case 'toge':
        s = base + '<path d="M42.500 76.200c4.500 3.200 10.500 3.200 15 0l3 1L38 101H11c0-15.500 14.500-23 31.500-24.800Z" fill="' + l + '"/>' +
          '<path d="M57 79 38 101M28 82.500q-5 8-6 18.500M70 81q8 6 10 20" fill="none" stroke="' + o + '" stroke-width="1.300" stroke-linecap="round" opacity=".55"/>' +
          '<circle cx="62.500" cy="80.500" r="3" fill="#e8b84a"/><circle cx="62.500" cy="80.500" r="1.200" fill="#a8781e"/>';
        break;
      case 'stola':
        s = base + '<path d="M38.500 77.500C42 86 58 86 61.500 77.500l-4-1.300c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M38.500 77.500C42 86 58 86 61.500 77.500" fill="none" stroke="#c9a23a" stroke-width="1.800" stroke-linecap="round"/>' +
          '<path d="M30 81q-4 9-4.500 20M70 81q4 9 4.500 20M44 88q-1 7 0 13M56 88q1 7 0 13" fill="none" stroke="' + o + '" stroke-width="1.200" stroke-linecap="round" opacity=".45"/>' +
          '<circle cx="33" cy="80.500" r="2.600" fill="#c9a23a"/><circle cx="67" cy="80.500" r="2.600" fill="#c9a23a"/>';
        break;
      case 'tunique':
        s = base + '<path d="M42.500 76.200 50 88.500l7.500-12.300c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M41.500 76.500 50 90l8.500-13.500" fill="none" stroke="#e8c15a" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M50 90v11" stroke="' + o + '" stroke-width="1.300" opacity=".5"/>';
        break;
      case 'habit':
        s = base + '<path d="M42 76.500 50 101 58 76.500c-5 3-11 3-16 0Z" fill="' + fonce(c, 0.32) + '"/>' +
          '<path d="M43.500 76.500c4 2.600 9 2.600 13 0l1.500 7-4 3.500 1 5-5 4.500-5-4.500 1-5-4-3.500Z" fill="' + blanc + '"/>' +
          '<path d="M45 84q5 3 10 0M46 90q4 2.500 8 0" fill="none" stroke="#cfc8b8" stroke-width="1.100" stroke-linecap="round"/>' +
          '<path d="M41 77.500 33.500 101M59 77.500 66.500 101" fill="none" stroke="' + o + '" stroke-width="1.400" stroke-linecap="round" opacity=".7"/>' +
          boules([[28, 92], [72, 92]], 1.500, '#e8c15a');
        break;
      case 'redingote':
        s = base + '<path d="M42.500 76.200 50 92l7.500-15.800c-4.500 3.200-10.500 3.200-15 0Z" fill="' + blanc + '"/>' +
          '<path d="M44 78.500c4 2 8 2 12 0l-1 5.500c-3.500 2-6.500 2-10 0Z" fill="#b84a3a"/>' +
          '<path d="M36 74.500 42.500 76.200 48 90 40 101H30Z" fill="' + o + '"/><path d="M64 74.500 57.500 76.200 52 90 60 101H70Z" fill="' + o + '"/>' +
          '<path d="M36 74.500 31 80 37 84M64 74.500 69 80 63 84" fill="none" stroke="' + fonce(c, 0.4) + '" stroke-width="1.200" stroke-linecap="round" stroke-linejoin="round"/>';
        break;
      case 'rabat':
        s = base + '<path d="M33 78.500c5-4 29-4 34 0l-3.500 10.500L50 82.500 36.500 89Z" fill="' + blanc + '"/>' +
          '<path d="M50 82.500V78M36.500 89 33 78.500M63.500 89 67 78.500" fill="none" stroke="#cfc8b8" stroke-width="1.100" stroke-linecap="round"/>' +
          '<path d="M50 84v17" stroke="' + clair(c, 0.2) + '" stroke-width="1.200" opacity=".6"/>' + boules([[50, 91.500], [50, 97]], 1.300, clair(c, 0.35));
        break;
      case 'fourrure':
        s = base + '<path d="M42.500 76.200 50 89l7.500-12.800c-4.500 3.200-10.500 3.200-15 0Z" fill="' + blanc + '"/>' +
          '<path d="M35 76c3-1.500 6-1 8 .5L49 92l-6 9H31c-2-9-1-18 4-25ZM65 76c-3-1.500-6-1-8 .5L51 92l6 9h12c2-9 1-18-4-25Z" fill="#8a6a4a"/>' +
          '<path d="M36 80l3 1M34.500 86l3 .5M35 93l3-.5M64 80l-3 1M65.500 86l-3 .5M65 93l-3-.5" stroke="#5e452e" stroke-width="1.200" stroke-linecap="round"/>';
        break;
      case 'bure':
        dos = '<ellipse cx="50" cy="76" rx="27" ry="11" fill="' + o + '"/>';
        s = base + '<path d="M33 80c5-7.500 29-7.500 34 0-5 6.500-29 6.500-34 0Z" fill="' + o + '"/>' +
          '<path d="M42.500 76.200 50 84l7.500-7.800c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M50 86.500v14.500" stroke="' + fonce(c, 0.35) + '" stroke-width="1.300" opacity=".6"/>' +
          '<path d="M47 92h6M50 89v8" stroke="#e8d6b0" stroke-width="1.600" stroke-linecap="round"/>';
        break;
      case 'costume':
        s = base + '<path d="M42.500 76.200 50 91l7.500-14.800c-4.500 3.200-10.500 3.200-15 0Z" fill="' + blanc + '"/>' +
          '<path d="M48.300 80.500h3.400l1.300 3-1.300 2.500 1.800 9-3.500 3.500-3.500-3.500 1.800-9-1.300-2.500Z" fill="' + (p.cravate || '#3b5f8f') + '"/>' +
          '<path d="M42.500 76.200 37 79l6 6-3 2.500 10 13.500M57.500 76.200 63 79l-6 6 3 2.500-10 13.500" fill="none" stroke="' + o + '" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/>';
        break;
      case 'pull':
        s = base + '<path d="M40 77c3 6.500 17 6.500 20 0l-2.500-.8c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M39.500 77.200c3.500 7.500 17.500 7.500 21 0" fill="none" stroke="' + l + '" stroke-width="2.200" stroke-linecap="round"/>';
        break;
      case 'colclaudine':
        s = base + '<path d="M50 80c-3-3.500-8-4.500-13-2.500 0 5.500 4 9 9.500 9 2-1.500 3.200-3.800 3.500-6.500ZM50 80c3-3.500 8-4.500 13-2.500 0 5.500-4 9-9.500 9-2-1.500-3.200-3.800-3.500-6.500Z" fill="' + blanc + '"/>' +
          '<circle cx="50" cy="84" r="2.400" fill="#d9a441"/>' + boules([[50, 91], [50, 96.500]], 1.200, l);
        break;
      case 'robe':
        s = base + '<path d="M33 79.500C39 90 61 90 67 79.500l-9.500-3.300c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M33 79.500C39 90 61 90 67 79.500" fill="none" stroke="' + blanc + '" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="0.100 3.400"/>' +
          '<path d="M33 79.500C39 90 61 90 67 79.500" fill="none" stroke="' + l + '" stroke-width="1.200" stroke-linecap="round" opacity=".8"/>' +
          '<path d="M50 88.500v12.500" stroke="' + o + '" stroke-width="1.200" opacity=".5"/>';
        break;
      case 'empire':
        s = base + '<path d="M35 78.500C40 87.500 60 87.500 65 78.500l-7.500-2.300c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M35 78.500C40 87.500 60 87.500 65 78.500" fill="none" stroke="' + blanc + '" stroke-width="2.200" stroke-linecap="round"/>' +
          '<path d="M24 95.500q26 5 52 0" fill="none" stroke="' + blanc + '" stroke-width="2.400" stroke-linecap="round" opacity=".9"/>' +
          '<path d="M14 92c3-7 8-10.500 14-12 2 3 2 7 0 10.500-4 2.500-9 3-14 1.500ZM86 92c-3-7-8-10.500-14-12-2 3-2 7 0 10.500 4 2.500 9 3 14 1.500Z" fill="' + l + '"/>';
        break;
      case 'robe60':
        s = base + '<path d="M39 77.200c3.500 8 18.500 8 22 0l-3.500-1c-4.500 3.200-10.500 3.200-15 0Z" fill="' + peau + '"/>' +
          '<path d="M38.500 77.500c4 9 19 9 23 0" fill="none" stroke="' + blanc + '" stroke-width="1.100" stroke-linecap="round" opacity="0"/>' +
          boules([[40.500, 80.500], [43.500, 83], [47, 84.300], [50, 84.700], [53, 84.300], [56.500, 83], [59.500, 80.500]], 1.500, '#fbf6ea');
        break;
    }
    return { dos: dos, devant: s };
  }

  /* ── Accessoires (par-dessus tout) ── */
  function accessoire(type, p) {
    switch (type) {
      case 'laurier': {
        var f = '', feuilles = [[27, 40, -60], [28.500, 33, -45], [32, 27, -30], [37, 22.500, -15], [73, 40, 60], [71.500, 33, 45], [68, 27, 30], [63, 22.500, 15]];
        feuilles.forEach(function (q) {
          f += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="2.300" ry="4.600" fill="#6fa858" transform="rotate(' + q[2] + ' ' + q[0] + ' ' + q[1] + ')"/>';
        });
        return f;
      }
      case 'bandeau':
        return '<path d="M29.800 38.500C36 33.500 43 31.500 50 31.500s14 2 20.200 7" fill="none" stroke="#d9a441" stroke-width="2.600" stroke-linecap="round"/>';
      case 'diademe':
        return '<path d="M32 33C38 27.500 44 25.500 50 25.500s12 2 18 7.500" fill="none" stroke="#e8c15a" stroke-width="2.200" stroke-linecap="round"/>' +
          '<circle cx="50" cy="25" r="2.600" fill="#e8c15a"/><circle cx="50" cy="25" r="1.100" fill="#fff6d6"/>';
      case 'lunettes':
        return '<circle cx="41.500" cy="50.300" r="6.200" fill="#fff" fill-opacity=".16" stroke="' + ENCRE + '" stroke-width="1.500"/><circle cx="58.500" cy="50.300" r="6.200" fill="#fff" fill-opacity=".16" stroke="' + ENCRE + '" stroke-width="1.500"/>' +
          '<path d="M47.700 49.800q2.300-1.500 4.600 0M35.300 49.500 30 48M64.700 49.500 70 48" fill="none" stroke="' + ENCRE + '" stroke-width="1.500" stroke-linecap="round"/>';
      case 'lunettespapillon':
        return '<path d="M34.500 47.500c0-3 12.500-3 13.200 1.500.5 3.500-2 6.500-6.200 6.500s-7-3.500-7-8ZM65.500 47.500c0-3-12.500-3-13.200 1.500-.5 3.500 2 6.500 6.200 6.500s7-3.500 7-8Z" fill="#fff" fill-opacity=".16" stroke="#3a2a4a" stroke-width="1.600" stroke-linejoin="round"/>' +
          '<path d="M47.700 49.500q2.300-1.200 4.600 0M34.500 47.500 30 46.500M65.500 47.500 70 46.500" fill="none" stroke="#3a2a4a" stroke-width="1.600" stroke-linecap="round"/>';
      case 'tilak':
        return '<ellipse cx="50" cy="40" rx="1.300" ry="2.600" fill="#d8402f"/>';
      case 'ruban':
        return '<path d="M30.500 36C37 30.500 43.500 28.500 50 28.500s13 2 19.500 7.500" fill="none" stroke="#f3e9d2" stroke-width="2.400" stroke-linecap="round"/>';
      case 'collierruban':
        return '<path d="M50 15.500c-3-4.500-9-5.500-10.500-2.500s2 7 10.500 2.500c8.500 4.500 12 .500 10.500-2.500S53 11 50 15.500Z" fill="#3f6fb5"/><circle cx="50" cy="15.500" r="2.300" fill="#2c4f86"/>' +
          '<path d="M42.800 70.500c4.500 3 10 3 14.400 0" fill="none" stroke="#2b2233" stroke-width="2.400" stroke-linecap="round"/><circle cx="50" cy="73.300" r="1.800" fill="#e8c15a"/>';
      case 'medaille':
        return '<path d="M62 84l3 7M68 84l-3 7" stroke="#b8322e" stroke-width="2" stroke-linecap="round"/><circle cx="65" cy="93" r="3" fill="#e8c15a"/><circle cx="65" cy="93" r="1.200" fill="#a8781e"/>';
    }
    return '';
  }

  /* ── Petit objet tenu près de l'épaule ── */
  function objet(type) {
    if (type === 'crible') {
      return '<g transform="translate(77 84)"><circle r="9.500" fill="#c9a26a"/><circle r="7" fill="#f3e6c8"/>' +
        '<path d="M-6 -2.500h12M-6 2.500h12M-2.500 -6v12M2.500 -6v12" stroke="#a8824a" stroke-width="1"/></g>';
    }
    return '';
  }

  function portrait(id) {
    var p = PERSOS[id];
    if (!p) return '';
    var peau = PEAU[p.peau], poil = POIL[p.poil];
    var h = coiffure(p.coiffure, poil), t = tenue(p, peau);
    var s = '<svg class="portrait" viewBox="0 3 100 98" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    s += h.dos + t.dos + cou(peau) + t.devant;
    s += tete(peau) + visage(p, peau, poil);
    if (p.barbe) s += barbe(p.barbe, poil);
    s += bouche(p);
    s += h.devant;
    if (p.chapeau) s += chapeau(p.chapeau, p.couleurChapeau || (p.chapeau === 'calotte' ? '#26222e' : (p.chapeau === 'chaperon' ? '#b8402f' : '#f4efe6')), p.joyau);
    if (p.accessoire) s += accessoire(p.accessoire, p);
    if (p.objet) s += objet(p.objet);
    return s + '</svg>';
  }

  /* ════════════ PICTOGRAMMES ════════════ */
  var TRAITS = {
    piece: '<circle cx="12" cy="12" r="9" fill="#ffd77a" stroke="#b5821a" stroke-width="1.800"/><circle cx="12" cy="12" r="5.500" fill="none" stroke="#b5821a" stroke-width="1.300" opacity=".7"/><path d="M12 9v6M10 10.500h3.200a1.500 1.500 0 0 1 0 3H10" fill="none" stroke="#8a5f0e" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"/>',
    carnet: '<path d="M5 4.500A1.500 1.500 0 0 1 6.500 3H18a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6.500A1.500 1.500 0 0 1 5 18.500Z"/><path d="M5 17.500A1.500 1.500 0 0 1 6.500 16H19M9 7.500h6M9 11h4"/>',
    son: '<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500Z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>',
    muet: '<path d="M4 9.500v5h3.500L12 18V6L7.500 9.500Z"/><path d="m16 9.500 5 5M21 9.500l-5 5"/>',
    menu: '<path d="M4.500 7h15M4.500 12h15M4.500 17h15"/>',
    paquet: '<rect x="4" y="7" width="11" height="14" rx="2"/><path d="M8 4h9a2 2 0 0 1 2 2v11.500"/>',
    loupe: '<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5.500 5.500"/>',
    corde: '<path d="M5 6c4-3 10-3 14 0M5 6c0 5 14 1 14 6s-14 1-14 6c4 3 10 3 14 0"/>',
    echange: '<path d="M4 8.500h13l-3.500-3.500M20 15.500H7l3.500 3.500"/>',
    fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    retour: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    de: '<rect x="4" y="4" width="16" height="16" rx="3.500"/><circle cx="9" cy="9" r="1.100" fill="currentColor"/><circle cx="15" cy="15" r="1.100" fill="currentColor"/><circle cx="15" cy="9" r="1.100" fill="currentColor"/><circle cx="9" cy="15" r="1.100" fill="currentColor"/>',
    fiche: '<path d="M7 3h7.500L19 7.500V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v5h5M9 13l2 2 4-4.500"/>',
    sommet: '<path d="M3 20 10 7l3.500 6 2.500-3.500L21 20Z"/><path d="m8.200 10.500 1.800 1.500 1.600-1.800"/>',
    drapeau: '<path d="M6 21V4M6 5c4-2 6 2 11 0v8c-5 2-7-2-11 0"/>',
    // outils
    gomme: '<path d="m4 15 8.500-8.500a2 2 0 0 1 2.800 0l3.200 3.200a2 2 0 0 1 0 2.800L12 19H7.500Z"/><path d="m9 10.500 5.500 5.500M12 19h8"/>',
    photocopie: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>',
    renfort: '<path d="M12 3 5 6v5.500c0 4.500 3 8 7 9.500 4-1.500 7-5 7-9.500V6Z"/><path d="M12 8.500v6M9 11.500h6"/>',
    polissage: '<path d="M12 3.500 13.800 9.200 19.500 11l-5.700 1.800L12 18.500l-1.800-5.700L4.500 11l5.700-1.800Z"/><path d="M18.500 3.500v3M17 5h3M5.500 17.500v3M4 19h3"/>',
    cristal: '<path d="M7 4h10l4 5.500L12 21 3 9.500Z"/><path d="M3 9.500h18M9.500 4 8 9.500 12 21l4-11.500L14.500 4"/>',
    dorure: '<circle cx="12" cy="12" r="8.500"/><path d="M12 8v8M9.800 9.800h3.400a1.600 1.600 0 0 1 0 3.200H9.800"/>',
    // aléas
    vent: '<path d="M3 9h10.500a2.500 2.500 0 1 0-2.500-2.500M3 13h15a2.500 2.500 0 1 1-2.500 2.500M3 17h7"/>',
    corniche: '<path d="M3 8h9l2 3h7M12 8v2M3 8v12M14 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM14 11v4"/>',
    eboulis: '<path d="m4 20 3-6 4 1 2 5ZM13 20l1.500-5.500 4.500-.500 1.500 6ZM9 11l1-3.500 3.500-.500 1 3-2.500 2Z"/>',
    nuit: '<path d="M19.500 14.500A8 8 0 1 1 9.500 4.500a6.500 6.500 0 0 0 10 10Z"/>',
    brouillard: '<path d="M7.500 14a4 4 0 1 1 .8-7.900A5 5 0 0 1 18 7.500a3.300 3.300 0 0 1-.5 6.500ZM4 17.500h12M8 20.500h12"/>',
    givre: '<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M12 6l-2-2M12 6l2-2M12 18l-2 2M12 18l2 2"/>',
    crevasse: '<path d="M3 6h6l2.500 5-1.500 4 2 5M21 6h-6l-1 4 2 3.500-2 6.500"/>',
    blizzard: '<path d="M7.500 11a4 4 0 1 1 .8-7.900A5 5 0 0 1 18 4.500a3.300 3.300 0 0 1-.5 6.500Z"/><path d="M7 15v.01M12 15v.01M17 15v.01M9.500 18.500v.01M14.500 18.500v.01M12 21.500v.01" stroke-width="2.600"/>',
    orage: '<path d="M7.500 12a4 4 0 1 1 .8-7.900A5 5 0 0 1 18 5.500a3.300 3.300 0 0 1-.5 6.500"/><path d="m13 11-3.500 5.500H13l-2 5"/>',
    mur: '<path d="M3 5h18v15H3ZM3 10h18M3 15h18M9 5v5M15 5v5M6 10v5M12 10v5M18 10v5M9 15v5M15 15v5"/>',
    geant: '<path d="M2.500 20 10 5l4 7.500 2.500-3.500 5 11Z"/><path d="m7.800 9.500 2.200 1.800 1.900-2.300M10 5V2.500l3 1-3 1"/>'
  };
  function icone(nom, classe) {
    var t = TRAITS[nom];
    if (!t) return '';
    if (nom === 'piece') return '<svg class="ico ico-piece' + (classe ? ' ' + classe : '') + '" viewBox="0 0 24 24" aria-hidden="true">' + t + '</svg>';
    return '<svg class="ico' + (classe ? ' ' + classe : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + t + '</svg>';
  }

  /* ════════════ PETIT GRIMPEUR ════════════
     Un personnage en pied, minuscule, pour le parcours et le décor. */
  function grimpeur(couleur, x, y, echelle) {
    var c = couleur || '#e2894f';
    return '<g transform="translate(' + (x || 0) + ' ' + (y || 0) + ') scale(' + (echelle || 1) + ')">' +
      '<path d="M-3.500 0v-5.500M3.500 0v-5.500" stroke="#2b2233" stroke-width="2.600" stroke-linecap="round"/>' +
      '<rect x="-5.500" y="-15" width="11" height="10.500" rx="4" fill="' + c + '"/>' +
      '<rect x="4" y="-14" width="4.500" height="8" rx="2" fill="' + fonce(c, 0.3) + '"/>' +
      '<circle cx="0" cy="-19.500" r="5" fill="#f4c9a8"/>' +
      '<path d="M-5.200 -20.500a5.200 5.200 0 0 1 10.400 0Z" fill="' + fonce(c, 0.1) + '"/><circle cx="0" cy="-25.800" r="1.400" fill="#fff"/>' +
      '<circle cx="-1.800" cy="-19" r=".8" fill="#2b2233"/><circle cx="1.800" cy="-19" r=".8" fill="#2b2233"/>' +
      '<path d="M-6 -11.500 -9.500 -4" stroke="#8a6a4a" stroke-width="1.300" stroke-linecap="round"/>' +
      '</g>';
  }

  /* ════════════ CARTE DU PARCOURS ════════════
     Les 12 étapes sur 4 montagnes de plus en plus hautes. */
  function carteParcours(etape, nb) {
    var W = 520, H = 190, s = '';
    var pics = [[70, 118], [195, 92], [325, 62], [455, 26]], base = 168;
    var teintes = ['#7a5a86', '#3f7f78', '#6a55b5', '#5b8fc9'];
    var pts = [];
    s += '<svg class="carte-parcours" viewBox="0 -16 ' + W + ' ' + (H + 16) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Carte du parcours">';
    [[30, 22], [96, 40], [150, 16], [232, 30], [262, 58], [380, 20], [410, 44], [500, 62], [60, 62]].forEach(function (e) {
      s += '<circle cx="' + e[0] + '" cy="' + e[1] + '" r="1" fill="#fff" opacity=".6"/>';
    });
    pics.forEach(function (p, m) {
      var l = 78 + m * 8;
      s += '<path d="M' + (p[0] - l) + ' ' + base + ' L' + p[0] + ' ' + p[1] + ' L' + (p[0] + l) + ' ' + base + 'Z" fill="' + teintes[m] + '" opacity="' + (0.55 + m * 0.1) + '"/>';
      s += '<path d="M' + p[0] + ' ' + p[1] + 'l-' + (10 + m * 2) + ' ' + (14 + m * 3) + ' ' + (6 + m) + '-3 ' + (4 + m) + ' 6 ' + (5 + m) + '-5 ' + (5 + m) + ' ' + (2 + m) + 'Z" fill="#fff" opacity=".85"/>';
      // 3 étapes par massif : sentier, paroi, sommet
      var h = base - p[1];
      pts.push([p[0] - l * 0.62, base - h * 0.3], [p[0] - l * 0.3, base - h * 0.66], [p[0], p[1]]);
    });
    s += '<path d="M0 ' + base + 'H' + W + 'V' + H + 'H0Z" fill="#141127"/>';
    // sentier
    var d = 'M8 ' + (base - 4);
    pts.forEach(function (p, i) {
      d += ' L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
      if (i % 3 === 2 && i < pts.length - 1) d += ' L' + ((p[0] + pts[i + 1][0]) / 2).toFixed(1) + ' ' + (base - 6);
    });
    s += '<path d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.200" stroke-dasharray="1 6" stroke-linecap="round"/>';
    pts.forEach(function (p, i) {
      var fait = i < etape, ici = i === etape, som = i % 3 === 2;
      if (som) {
        s += '<path d="M' + p[0] + ' ' + (p[1] - 1) + 'v-13" stroke="' + (fait ? '#6fd08c' : '#f6efe4') + '" stroke-width="1.800" stroke-linecap="round"/>' +
          '<path d="M' + p[0] + ' ' + (p[1] - 14) + 'l9 3-9 3.500Z" fill="' + (fait ? '#6fd08c' : (ici ? '#ffd77a' : '#ff7d6e')) + '"/>';
      }
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (ici ? 6.500 : 4.500) + '" fill="' + (fait ? '#6fd08c' : (ici ? '#ffd77a' : '#3a3458')) + '" stroke="#141127" stroke-width="2"/>';
    });
    var ie = Math.min(etape, pts.length - 1), q = pts[ie];
    if (ie % 3 === 2) {
      // au sommet : le grimpeur se tient sur l'arête, juste à gauche du drapeau
      var mq = pics[(ie - 2) / 3], pente = (base - mq[1]) / (78 + (ie - 2) / 3 * 8);
      s += grimpeur('#e2894f', q[0] - 12, q[1] - 8 + 12 * pente, 1.25);
    } else {
      s += grimpeur('#e2894f', q[0], q[1] - 8, 1.25);
    }
    return s + '</svg>';
  }

  /* ════════════ LE REFUGE (vignette) ════════════ */
  function refuge() {
    return '<svg class="vignette-refuge" viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M0 66 22 40l14 14 20-30 22 28 14-12 28 26v14H0Z" fill="#2a2450"/>' +
      '<path d="m56 24-7 10.500 4.500-2 3 4 3.500-4.500 3.500 2Z" fill="#fff" opacity=".8"/>' +
      '<path d="M0 70h120v10H0Z" fill="#17142e"/>' +
      '<path d="M96 70l5-17 5 17ZM104 70l4.500-14 4.500 14ZM10 70l4.500-15 4.500 15Z" fill="#1f3a3a"/>' +
      '<path d="M72 34c-1-4 3-5 2-9" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.200" stroke-linecap="round"/>' +
      '<rect x="68" y="36" width="7" height="10" fill="#5a3a2a"/>' +
      '<path d="M36 50 60 33l24 17Z" fill="#b8563a"/><path d="M36 50 60 33l24 17" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="41" y="50" width="38" height="20" fill="#7a5238"/>' +
      '<path d="M41 55h38M41 60h38M41 65h38" stroke="#5e3d28" stroke-width="1"/>' +
      '<rect x="46" y="54" width="9" height="9" rx="1" fill="#ffd77a"/><path d="M50.500 54v9M46 58.500h9" stroke="#7a5238" stroke-width="1.200"/>' +
      '<rect x="64" y="56" width="9" height="14" rx="1" fill="#4a2f20"/><circle cx="71" cy="63.500" r=".9" fill="#ffd77a"/>' +
      '<ellipse cx="50.500" cy="70" rx="12" ry="2.500" fill="#ffd77a" opacity=".18"/>' +
      grimpeur('#58d6bd', 28, 70, 0.62) + grimpeur('#e2894f', 90, 70, 0.62) +
      '</svg>';
  }

  racine.CordeeDessins = {
    portrait: portrait, icone: icone, grimpeur: grimpeur, carteParcours: carteParcours, refuge: refuge,
    PERSOS: PERSOS
  };
})(typeof window !== 'undefined' ? window : globalThis);
