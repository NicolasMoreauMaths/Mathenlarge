/* L'île aux cercles (6e, distance, cercle et disque) : le jeu.
   Les tirages et les vérifications sont dans defis.js, l'habillage dans style.css. */
(function () {
  'use strict';
  const D = window.DEFIS, T = D.T, dist = D.dist, m = D.m, pick = D.pick, ri = D.ri;
  const $ = s => document.querySelector(s), DOS = 'ile-aux-cercles/', IMG = DOS + 'images/';
  const ATLAS = {"objets":{"phare":[0,0,285,448,117.0,344.0,80],"cratere":[287,0,371,367,185.6,186.4,66],"couvercle":[660,0,360,366,179.5,184.8,84],"jambe-pointe":[0,450,40,355,20.0,355,93.0],"jambe-craie":[42,450,40,355,20.0,355,93.0],"tentacule0":[84,450,188,325,41.1,287.0,70],"tentacule1":[274,450,178,325,30.6,287.0,70],"tentacule2":[454,450,178,325,30.6,287.0,70],"tentacule3":[634,450,188,325,41.1,287.0,70],"tentacule4":[0,807,200,323,52.5,287.0,70],"tentacule5":[202,807,200,323,52.5,287.0,70],"palmier":[404,807,351,281,82.1,260.4,84],"rocher":[757,807,212,240,101.7,147.5,84],"navire":[0,1132,207,216,92.4,170.8,84],"oeuf0":[209,1132,201,190,69.0,176.9,110],"requin":[412,1132,241,175,106.4,142.8,84],"bouee":[655,1132,141,171,57.9,118.5,84],"feu0":[798,1132,121,143,67.6,74.3,76],"feu2":[0,1350,116,143,54.9,74.3,76],"feu1":[118,1350,114,140,52.4,75.2,76],"oeuf1":[234,1350,201,134,69.0,120.9,110],"tonneau":[437,1350,114,131,42.0,88.7,84],"tete":[553,1350,77,128,38.5,128,90.0],"coffre":[632,1350,123,126,41.1,85.9,84],"barque":[757,1350,115,118,55.1,66.3,84],"piquet":[874,1350,88,115,20.6,96.6,84]},"crabe":[207,118,97.0,95.7,92.0,8],"bulle":[185,105,81.0,84.3,79.3,4],"garde":[146,103,60.0,85.2,82.6,3]};
  const O = ATLAS.objets, CR = ATLAS.crabe, BU = ATLAS.bulle, GA = ATLAS.garde;
  // suites d'images de Pinceau : [première, nombre, images par seconde]
  const POSES = { repos: [0, 8, 8], marche: [8, 8, 14], danse: [16, 8, 13], non: [24, 6, 10], creuse: [30, 6, 13], oui: [36, 6, 11] };
  const CALME = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2, borne = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t;
  const doux = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) * (2 - 2 * t) / 2, sortie = t => 1 - Math.pow(1 - t, 3);
  const rebond = t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; };

  /* ================= Partie enregistrée (sur l'appareil seulement) ================= */
  const CLE = 'ile_cercles';
  let P = { etape: 0, trouv: [], son: true, intro: 0, exp: 0, record: 0 };
  try { P = Object.assign(P, JSON.parse(localStorage.getItem(CLE)) || {}); } catch (e) {}
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(P)); } catch (e) {} };

  /* ================= Les lieux de l'île ================= */
  const LIEUX = [
    { id: 'plage', nom: 'La plage', x: -3.4, y: 8.9, manches: [['tresor', 0], ['tresor', 1], ['tresor', 3], ['egal', 0]], intro: 'Barbe-Cercle a enterré des coffres. À nous de creuser !',
      savoir: ['Le cercle', 'Tous les points à la <b>même distance</b> du centre. Cette distance, c\'est le <b>rayon</b>.'] },
    { id: 'geysers', nom: 'Les geysers', x: 3.4, y: 6.5, manches: [['geyser', 0], ['geyser', 1], ['geyser', 2], ['geyser', 3]], intro: 'Ces geysers me brûlent les pattes. Fabrique des couvercles !',
      savoir: ['Rayon et diamètre', 'Le diamètre traverse tout le cercle. C\'est <b>2 rayons</b> bout à bout.'] },
    { id: 'lagon', nom: 'Le lagon', x: -2.7, y: 2.7, manches: [['corde', 0], ['corde', 1], ['corde', 2], ['corde', 3], ['corde', 4]], intro: 'Je ne sais pas nager… et lui, là, il a faim. Tends-moi des cordes !',
      savoir: ['La corde', 'Elle relie <b>deux points du cercle</b>. La plus longue passe par le centre : c\'est le <b>diamètre</b>.'] },
    { id: 'phare', nom: 'Le phare', nuit: true, x: 5.2, y: -.4, manches: [['phare', 0], ['phare', 1], ['phare', 2]], intro: 'Des barques sont perdues dans la brume. Allume le phare !',
      savoir: ['Le disque', 'Le cercle <b>et tout l\'intérieur</b>. Le bord compte aussi !'] },
    { id: 'recif', nom: 'Le récif', x: -5.1, y: -3.2, manches: [['recif', 0], ['recif', 1], ['recif', 2]], intro: 'Un tentacule ! On dirait qu\'il cherche quelque chose…',
      savoir: ['Deux distances', 'Je trace <b>deux cercles</b>. Aux croisements, les deux distances sont bonnes.'] },
    { id: 'camp', nom: 'Le camp', nuit: true, x: 1.2, y: -4.4, manches: [['camp', 0], ['camp', 1], ['camp', 2]], intro: 'Le camp des pirates. La dernière gemme est là. Pas un bruit !',
      savoir: ['Moins de, plus de', '<b>Moins</b> loin que le rayon : je suis dedans. <b>Plus</b> loin : je suis dehors.'] },
    { id: 'porte', nom: 'La porte ronde', x: -.5, y: -9.6, manches: [['porte', 0]], intro: 'La porte de Barbe-Cercle ! Elle s\'ouvre avec une rosace.' }
  ];
  const LARGE = { id: 'large', nom: 'Le grand large', x: 3.4, y: 11.4 };
  const FONDS = { tresor: 'plage', egal: 'plage', geyser: 'geysers', corde: 'lagon', phare: 'phare', recif: 'recif', camp: 'camp', porte: 'porte' };
  const TROUV = [['Une arête', 'Quelqu\'un a mangé sans moi.'], ['Une bouteille', 'Le message dit : « Au secours, je m\'ennuie. »'], ['Un boulet', 'Très lourd. Très rond.'], ['Une demi-noix de coco', 'Mon futur chapeau.'], ['Un donut', 'Un cercle qui se mange !'], ['Une moule', 'Elle fait la tête.'], ['Une pelle', 'Maintenant tu me la donnes ?'], ['Une sucette', 'Un disque sur un bâton.'], ['Une pastèque', 'Pas une boule de bowling.'], ['Un canon', 'Non, on ne l\'allume pas.'], ['Un gâteau', 'C\'est ton anniversaire ?'], ['Un petit navire', 'Le vrai est plus grand, j\'espère.']];

  /* ================= Images et sons ================= */
  const images = {};
  function image(nom) {
    if (!images[nom]) { const i = new Image(); images[nom] = i; i.decoding = 'async'; i.pret = new Promise(r => { i.onload = () => { i.ok = true; r(); }; i.onerror = r; }); i.src = IMG + nom + '.webp'; }
    return images[nom];
  }
  const ATT = ['objets', 'pinceau', 'trouvailles', 'carte', 'rond', 'main'].map(image);

  const son = (function () {
    let ac, sortieG, musG, filtre, tampons = {}, encours = null, voulue = null, nuit = false;
    const NOMS = ['cran', 'juste', 'faux', 'corde', 'planter', 'clic', 'pieces', 'verrou', 'porte', 'plouf', 'bulles', 'crabe1', 'crabe2', 'crabe3', 'oups', 'ronfle', 'monstre', 'bulle', 'pelle', 'craie'];
    const charger = n => tampons[n] || (tampons[n] = fetch(DOS + 'sons/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, non) => ac.decodeAudioData(b, ok, non))).then(b => (tampons[n].t = b, b)).catch(() => null));
    function ouvrir() {
      if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); sortieG = ac.createGain(); sortieG.gain.value = P.son ? 1 : 0; sortieG.connect(ac.destination); filtre = ac.createBiquadFilter(); filtre.type = 'lowpass'; filtre.frequency.value = nuit ? 700 : 18000; musG = ac.createGain(); musG.gain.value = .42; filtre.connect(musG); musG.connect(sortieG); NOMS.forEach(charger); if (voulue) musique(voulue); }
      if (ac.state === 'suspended' && P.son && !document.hidden) ac.resume();
    }
    function musique(n) {
      voulue = n; if (!ac || (encours && encours.n === n)) return;
      if (encours) { const v = encours; v.g.gain.linearRampToValueAtTime(.0001, ac.currentTime + .5); setTimeout(() => { try { v.s.stop(); } catch (e) {} }, 600); }
      const c = encours = { n: n, g: ac.createGain() }; c.g.connect(filtre); c.s = { stop() {} };
      charger(n).then(b => { if (!b || encours !== c) return; const s = c.s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.connect(c.g); s.start(); });
    }
    function jouer(n, v, ton) {
      if (!ac || !P.son || !tampons[n] || !tampons[n].t) return null;
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = tampons[n].t; s.playbackRate.value = ton || 1; g.gain.value = v == null ? .7 : v; s.connect(g); g.connect(sortieG); s.start(); return { s: s, g: g };
    }
    let boucle = {};
    return {
      ouvrir: ouvrir, musique: musique, jouer: jouer,
      nuit(b) { nuit = b; if (filtre) filtre.frequency.linearRampToValueAtTime(b ? 700 : 18000, ac.currentTime + .8); },
      boucle(n, v) { if (v > 0) { if (!boucle[n]) { boucle[n] = jouer(n, v); if (boucle[n]) boucle[n].s.loop = true; } else boucle[n].g.gain.value = v; } else if (boucle[n]) { try { boucle[n].s.stop(); } catch (e) {} boucle[n] = null; } },
      regler() { if (sortieG) sortieG.gain.value = P.son ? 1 : 0; if (ac && P.son) ac.resume(); },
      veille(b) { if (ac) b ? ac.suspend() : P.son && ac.resume(); }, etat: () => ac ? ac.state : 'aucun'
    };
  })();
  const cri = () => son.jouer(pick(['crabe1', 'crabe2', 'crabe3']), .55, .9 + Math.random() * .3);

  /* ================= Écran ================= */
  const cF = $('#fond'), cS = $('#scene'), gF = cF.getContext('2d', { alpha: false }), g = cS.getContext('2d');
  const V = { W: 0, H: 0, s: 30, cx: 0, cy: 0, dpr: 1 };
  const X = x => V.cx + x * V.s, Y = y => V.cy + y * V.s, inv = p => ({ x: (p.x - V.cx) / V.s, y: (p.y - V.cy) / V.s });
  let ecran = 'carte', fondVoulu = 'carte';
  function mesurer() {
    V.W = innerWidth; V.H = innerHeight; V.dpr = Math.min(2, devicePixelRatio || 1);
    const b = $('#panneau').getBoundingClientRect(), couche = V.W > V.H, haut = couche ? 0 : $('#barre').getBoundingClientRect().bottom;
    const z = couche ? { x: b.right, y: 0, w: V.W - b.right, h: V.H } : { x: 0, y: haut, w: V.W, h: b.top - haut };
    V.zone = z; V.couche = couche;
    const bl = ecran === 'carte' ? 13.4 : 12.3, bh = ecran === 'carte' ? 26.2 : 12.3;
    V.s = Math.min(z.w / bl, z.h / bh); V.cx = z.x + z.w / 2; V.cy = z.y + z.h / 2;
    [cF, cS].forEach(c => { c.width = Math.round(V.W * V.dpr); c.height = Math.round(V.H * V.dpr); });
    peindreFond(); placerNoeuds();
  }
  function peindreFond() {
    const i = image(fondVoulu), carte = fondVoulu === 'carte', L = carte ? 50 : 36, h = carte ? 31 : 32;
    gF.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); gF.fillStyle = { plage: '#4fb9c9', geysers: '#a9786c', lagon: '#5fae48', phare: '#10397a', recif: '#3aa9bd', camp: '#2f5a45', porte: '#5fae48', carte: '#4db2c4' }[fondVoulu]; gF.fillRect(0, 0, V.W, V.H);
    if (!i.ok) { const n = fondVoulu; i.pret.then(() => { if (n === fondVoulu && i.ok) peindreFond(); }); return; }
    gF.imageSmoothingQuality = 'high'; gF.drawImage(i, X(-L / 2), Y(-h / 2), L * V.s, h * V.s);
  }

  /* ================= Temps : animations liées à la scène en cours ================= */
  let jeton = 0, anims = [], temps = 0;
  function anim(ms, f, courbe) { const j = jeton; return new Promise(r => anims.push({ j: j, t: 0, ms: ms, f: f, c: courbe || (t => t), r: r })); }
  const attends = ms => anim(ms, () => {});
  function avancer(dt) {
    temps += dt; const A = anims; anims = [];
    A.forEach(a => { if (a.j !== jeton) return; a.t += dt; const t = Math.min(1, a.t / a.ms); a.f(a.c(t), t); if (t < 1) anims.push(a); else a.r(); });
  }

  /* ================= Petites particules ================= */
  let grains = [];
  function jet(x, y, n, o) { if (CALME) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = o.a == null ? Math.random() * TAU : o.a + (Math.random() - .5) * (o.ouv || 1), v = (o.v || 2) * (.4 + Math.random() * .8); grains.push({ x: x, y: y, z: o.z || 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6, vz: (o.vz || 0) * (.5 + Math.random() * .7), g: o.g || 0, t: 0, d: (o.d || .7) * (.6 + Math.random() * .7), r: (o.r || .1) * (.5 + Math.random()), c: Array.isArray(o.c) ? pick(o.c) : o.c, doux: o.doux, gros: o.gros || 0, al: o.al || 1 }); } }
  const FETE = ['#ffcf3f', '#ff6a4a', '#36cdbb', '#ff8dc2', '#4a86ff', '#ffffff'];
  function dessinerGrains(dt) {
    grains = grains.filter(p => (p.t += dt / 1000) < p.d);
    grains.forEach(p => { const e = dt / 1000, k = p.t / p.d; p.x += p.vx * e; p.y += p.vy * e; p.z += p.vz * e; p.vz -= p.g * e; if (p.z < 0) { p.z = 0; p.vx *= .8; p.vy *= .8; }
      const r = (p.r + p.gros * k) * V.s; g.globalAlpha = p.al * (1 - k); g.fillStyle = p.c;
      if (p.doux) { const q = X(p.x), w = Y(p.y - p.z), d = g.createRadialGradient(q, w, 0, q, w, r); d.addColorStop(0, p.c); d.addColorStop(1, p.c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = d; }
      g.beginPath(); g.arc(X(p.x), Y(p.y - p.z), r, 0, TAU); g.fill(); });
    g.globalAlpha = 1;
  }

  /* ================= Dessin ================= */
  function sprite(n, x, y, e, al, rot) { // pied de l'objet en (x, y), en mètres
    const a = O[n], i = images.objets; if (!i.ok) return; const k = V.s / a[6] * (e == null ? 1 : e);
    g.save(); g.globalAlpha *= al == null ? 1 : al; g.translate(X(x), Y(y)); if (rot) g.rotate(rot); g.drawImage(i, a[0], a[1], a[2], a[3], -a[4] * k, -a[5] * k, a[2] * k, a[3] * k); g.restore();
  }
  function bete(nom, C, f, x, y, taille, haut, miroir, al) { // personnage de « taille » mètres de haut
    const i = image(nom); if (!i.ok) return; const k = V.s * taille / C[4], sx = f % C[5] * C[0], sy = Math.floor(f / C[5]) * C[1];
    g.save(); g.globalAlpha *= al == null ? 1 : al; g.translate(X(x), Y(y - (haut || 0))); if (miroir) g.scale(-1, 1); g.drawImage(i, sx, sy, C[0], C[1], -C[2] * k, -C[3] * k, C[0] * k, C[1] * k); g.restore();
  }
  function dessinerCrabe(c) {
    if (!c || c.cache) return; const p = POSES[c.pose] || POSES.repos, f = p[0] + Math.floor(temps / 1000 * p[2]) % p[1]; // jamais plus petit que 34 px de haut
    if (c.haut > .1) { g.fillStyle = 'rgba(20,20,60,.2)'; g.beginPath(); g.ellipse(X(c.x), Y(c.y), .55 * V.s, .28 * V.s, 0, 0, TAU); g.fill(); }
    bete('pinceau', CR, f, c.x, c.y, Math.max(1.3, 34 / V.s) * (c.e || 1), c.haut, c.miroir);
  }
  function dessinerBulle(x, y, e, al) { bete('bulle', BU, Math.floor(temps / 110) % 8, x, y, Math.max(1.15, 30 / V.s) * (e || 1), .5 + .15 * Math.sin(temps / 400), false, al); }
  const police = px => px + 'px Lilita, "Lilita One", sans-serif';
  function etiquette(txt, x, y, coul, px) { // x, y en pixels
    px = px || borne(V.s * .56, 17, 30); g.font = police(px); const w = g.measureText(txt).width + px * 1.1, h = px * 1.6; x = borne(x, V.zone.x + w / 2 + 4, V.W - w / 2 - 4); y = borne(y, V.zone.y + h / 2 + 4, V.zone.y + V.zone.h - h / 2 - 4);
    g.fillStyle = 'rgba(20,20,60,.25)'; pave(x - w / 2, y - h / 2 + 3, w, h, h / 2); g.fillStyle = '#8b5a2b'; pave(x - w / 2, y - h / 2, w, h, h / 2); g.fillStyle = coul || '#fff3d6'; pave(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, h / 2 - 3);
    g.fillStyle = '#4a2c14'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y + px * .06);
  }
  function pave(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); }
  /* trait de craie : une ombre, le trait, puis des grains */
  function craie(chemin, c, al, l) {
    l = (l || .15) * V.s; g.save(); g.globalAlpha *= al == null ? 1 : al; g.lineCap = 'round';
    g.strokeStyle = 'rgba(40,24,40,.38)'; g.lineWidth = l * 1.75; g.beginPath(); chemin(); g.stroke();
    g.strokeStyle = c || '#fff'; g.lineWidth = l; g.beginPath(); chemin(); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = l * .42; g.setLineDash([l * .5, l * 1.1, l * 1.3, l * .7]); g.beginPath(); chemin(); g.stroke(); g.restore();
  }
  function dessinerTrace(t) { if (t.a1 === t.a0) return; craie(() => g.arc(X(t.x), Y(t.y), t.r * V.s, t.a0, t.a1, t.a1 < t.a0), t.c, t.al); }
  function corde(a, b, creux, c) {
    const x1 = X(a.x), y1 = Y(a.y), x2 = X(b.x), y2 = Y(b.y), mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + (creux || 0) * V.s, l = borne(V.s * .15, 4, 9);
    g.save(); g.lineCap = 'round'; [[l * 1.7, '#5b3517'], [l, '#e2b574']].forEach(k => { g.lineWidth = k[0]; g.strokeStyle = k[1]; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(mx, my, x2, y2); g.stroke(); });
    g.lineWidth = l * .9; g.strokeStyle = 'rgba(120,70,30,.55)'; g.setLineDash([l * .35, l * .75]); g.lineCap = 'butt'; g.stroke(); g.restore();
  }
  /* longueur montrée entre deux points, avec son étiquette */
  function mesure(q) {
    const a = q.a, b = q.b; g.save(); g.globalAlpha *= q.al == null ? 1 : q.al; craie(() => { g.moveTo(X(a.x), Y(a.y)); g.lineTo(X(b.x), Y(b.y)); }, q.c || '#ffd34d', 1, .11);
    [a, b].forEach(p => { g.fillStyle = q.c || '#ffd34d'; g.strokeStyle = '#4a2c14'; g.lineWidth = 2; g.beginPath(); g.arc(X(p.x), Y(p.y), 5, 0, TAU); g.fill(); g.stroke(); });
    if (q.txt) etiquette(q.txt, mix(X(a.x), X(b.x), q.k || .5), mix(Y(a.y), Y(b.y), q.k || .5) - 2, q.fond); g.restore();
  }

  /* ================= Le compas ================= */
  const C = { visible: false, x: 0, y: 0, r: 2, th: .3, aimants: [], cercleAimant: null, fixe: false, libre: true, trace: null, leve: 0, muet: false, vise: null, couleur: '#fff' };
  const LJ = 4.3, RMIN = 1, RMAX = 5.5;
  function geo() { // points utiles, en mètres
    const u = { x: Math.cos(C.th), y: Math.sin(C.th) }, N = { x: C.x, y: C.y }, B = { x: C.x + C.r * u.x, y: C.y + C.r * u.y }, M = { x: (N.x + B.x) / 2, y: (N.y + B.y) / 2 };
    let h = .72 * Math.sqrt(LJ * LJ - C.r * C.r / 4); const mini = 58 / V.s;
    const plafond = M.y - (V.zone.y + borne(1.35 * V.s, 44, 92) * 1.24 + 4 - V.cy) / V.s; h = Math.min(h, Math.max(plafond, .5)); // la boule reste sous le haut de l'écran
    let H = { x: M.x, y: M.y - h }; for (let i = 0; i < 30 && dist(H, B) < mini; i++) H = u.y < -.5 && H.x === M.x || i ? { x: H.x + (u.x >= 0 ? -.12 : .12), y: H.y } : H;
    const off = 30 / V.s; // les poignées sont décalées, pour voir la pointe sous le doigt
    return { N: N, B: B, M: M, H: H, h: h, u: u, pN: { x: N.x - u.x * off, y: N.y - u.y * off }, pB: { x: B.x + u.x * off, y: B.y + u.y * off } };
  }
  /* la mine reste toujours à l'écran : au bord, le compas pivote un peu tout seul */
  function pivoter() { const z = V.zone, k = 24, ok = a => { const r = C.r * V.s + 30, x = X(C.x) + r * Math.cos(a), y = Y(C.y) + r * Math.sin(a); return x > z.x + k && x < z.x + z.w - k && y > z.y + k && y < z.y + z.h - k; }; for (let i = 0; i <= 32; i++) for (const s of [1, -1]) if (ok(C.th + s * i * Math.PI / 32)) { C.th += s * i * Math.PI / 32; return; } }
  const centreDe = () => { const a = C.aimants.find(p => dist(p, C) < .05); return a ? a.id : null; };
  function jambe(n, de, a) { // de la charnière au pied
    const s = O[n], x1 = X(de.x), y1 = Y(de.y), x2 = X(a.x), y2 = Y(a.y), L = Math.hypot(x2 - x1, y2 - y1), w = Math.max(.46 * V.s, 13);
    g.save(); g.translate(x2, y2); g.rotate(Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2); g.drawImage(images.objets, s[0], s[1], s[2], s[3], -w / 2, -L, w, L); g.restore();
  }
  function dessinerCompas() {
    if (!C.visible || !images.objets.ok) return; const G = geo(), lv = C.leve, N = { x: G.N.x, y: G.N.y - lv }, B = { x: G.B.x, y: G.B.y - lv }, H = { x: G.H.x, y: G.H.y - lv };
    // ombre
    g.save(); g.strokeStyle = 'rgba(20,20,60,.17)'; g.lineWidth = .3 * V.s; g.lineCap = 'round'; g.lineJoin = 'round'; const hx = G.M.x + G.h * .55 + lv * .5, hy = G.M.y - G.h * .22; g.beginPath(); g.moveTo(X(G.N.x), Y(G.N.y)); g.lineTo(X(hx), Y(hy)); g.lineTo(X(G.B.x), Y(G.B.y)); g.stroke(); g.restore();
    if (C.libre && !C.trace && !L.mesures.length) regle(G);
    if (C.libre && !C.trace) { if (!C.fixe) poignee(G.pN, 'bouge', prise && prise.type === 'pointe'); if (!C.fixe && !C.verrou) poignee(G.pB, 'ecarte', prise && prise.type === 'craie', G.u); }
    if (C.vise && C.libre && !C.trace && Math.abs(dist(C, C.vise) - C.r) < .02) { const p = .5 + .5 * Math.sin(temps / 200), x = X(C.vise.x), y = Y(C.vise.y); g.save(); g.strokeStyle = '#ffd34d'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 15 + 3 * p, 0, TAU); g.stroke(); g.restore(); }      // la craie tient le repère
    if (N.y < B.y) { jambe('jambe-pointe', H, N); jambe('jambe-craie', H, B); } else { jambe('jambe-craie', H, B); jambe('jambe-pointe', H, N); }
    const t = O.tete, w = borne(1.35 * V.s, 44, 92), k = w / t[2], prisT = prise && prise.type === 'tete';
    if (C.libre) { const p = .5 + .5 * Math.sin(temps / 260); g.save(); g.strokeStyle = 'rgba(255,255,255,' + (.35 + .45 * p) + ')'; g.lineWidth = 4; g.beginPath(); g.arc(X(H.x), Y(H.y) - w * .22, w * .68 + 3 * p, 0, TAU); g.stroke();
      if (!C.trace && !C.fixe) { g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 3.5; g.lineCap = 'round'; const r = w * .92, a0 = -2.5, a1 = -.65, cx = X(H.x), cy = Y(H.y) - w * .22; g.shadowColor = 'rgba(30,20,60,.6)'; g.shadowBlur = 5; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke(); fleche(cx + r * Math.cos(a1), cy + r * Math.sin(a1), a1 + Math.PI / 2 + .15, 8); } g.restore(); }
    g.save(); g.translate(X(H.x), Y(H.y)); const z = prisT ? 1.1 : 1; g.drawImage(images.objets, t[0], t[1], t[2], t[3], -t[2] * k * z / 2, -t[3] * k * z * .72, t[2] * k * z, t[3] * k * z); g.restore();
    if (C.libre && !C.trace && !C.muet && !L.mesures.length) { const n = G.u.x, o = 27, sg = G.u.y > .75 ? 0 : 1; etiquette(m(C.r), mix(X(G.N.x), X(G.B.x), .5) - (sg ? 0 : (n >= 0 ? 1 : -1) * 46), mix(Y(G.N.y), Y(G.B.y), .5) + (sg ? o : 0), '#fff', borne(V.s * .62, 19, 34)); }
  }
  function fleche(x, y, a, t) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(t, 0); g.lineTo(-t * .6, -t * .8); g.lineTo(-t * .6, t * .8); g.closePath(); g.fill(); g.restore(); }
  function poignee(p, genre, active, u) {
    const r = borne(V.s * .43, 20, 29) + (active ? 3 : 0), x = X(p.x), y = Y(p.y), i = images.rond; if (!i.ok) return; g.save(); g.globalAlpha *= active ? 1 : .94; g.drawImage(i, x - r, y - r, 2 * r, 2 * r); g.fillStyle = g.strokeStyle = genre === 'ecarte' ? '#e8651c' : '#2f6fc4'; g.lineWidth = 3; g.lineCap = 'round';
    if (genre === 'ecarte') { const a = Math.atan2(u.y, u.x); [0, Math.PI].forEach(d => fleche(x + 8 * Math.cos(a + d), y + 8 * Math.sin(a + d), a + d, 5.5)); g.beginPath(); g.moveTo(x - 5 * u.x, y - 5 * u.y); g.lineTo(x + 5 * u.x, y + 5 * u.y); g.stroke(); }
    else [0, 1, 2, 3].forEach(k => fleche(x + 9 * Math.cos(k * Math.PI / 2), y + 9 * Math.sin(k * Math.PI / 2), k * Math.PI / 2, 4.2));
    g.restore();
  }
  function regle(G) { // la règle posée au sol, graduée tous les demi-mètres
    if (C.muet) return; const L = C.r * V.s, h = Math.max(.4 * V.s, 12), a = Math.atan2(G.u.y, G.u.x); g.save(); g.translate(X(G.N.x), Y(G.N.y)); g.rotate(a); g.fillStyle = 'rgba(20,20,60,.2)'; g.fillRect(0, -h / 2 + 3, L, h); g.fillStyle = '#f6dfa8'; g.fillRect(0, -h / 2, L, h); g.strokeStyle = '#8b5a2b'; g.lineWidth = 2; g.strokeRect(0, -h / 2, L, h);
    for (let i = 1; i * .5 < C.r - .01; i++) { g.lineWidth = i % 2 ? 1.5 : 2.5; g.beginPath(); g.moveTo(i * V.s / 2, -h / 2); g.lineTo(i * V.s / 2, -h / 2 + h * (i % 2 ? .38 : .78)); g.stroke(); } g.restore();
  }
  function aller(x, y, ms) { const a = C.x, b = C.y; return anim(ms || 450, t => { C.x = mix(a, x, t); C.y = mix(b, y, t); C.leve = Math.sin(t * Math.PI) * 1.4; }, doux).then(() => { C.leve = 0; }); }
  /* fin du tour : le compas file tout seul jusqu'à fermer le cercle */
  function finirTour() {
    const t = C.trace, s = t.somme >= 0 ? 1 : -1, de = t.somme, reste = TAU - Math.abs(de); C.libre = false; son.boucle('craie', .6);
    return anim(140 + reste * 130, k => { t.somme = de + s * reste * k; C.th = t.th0 + t.somme; t.a1 = t.a0 + t.somme; poussiere(); }, doux).then(() => fermer());
  }
  function poussiere() { if (Math.random() < .5) { const G = geo(); jet(G.B.x, G.B.y, 1, { c: 'rgba(255,255,255,.8)', v: .6, r: .06, d: .5 }); } }
  function fermer() {
    const t = C.trace; son.boucle('craie', 0); t.a1 = t.a0 + (t.somme >= 0 ? TAU : -TAU); C.th = ((t.th0 + Math.PI) % TAU + TAU) % TAU - Math.PI; C.trace = null; C.libre = false; prise = null; pivoter(); son.jouer('verrou', .5);
    const f = { x: C.x, y: C.y, r: C.r, centre: centreDe(), t: t }; if (L.surTrace) L.surTrace(f);
  }

  /* ================= Gestes ================= */
  let prise = null, dernierGeste = 0, tuto = null;
  /* La poignée est à côté du pied, pour voir dessous. Mais on peut croire que c'est elle qu'il faut poser sur le repère : ça marche aussi. */
  function sousPoignee(q, p, A) { const o = A.map(a => ({ a: a, d: dist(a, q) })).sort((x, y) => x.d - y.d)[0]; return o && o.d < Math.max(.5, 24 / V.s) && Math.hypot(p.x - prise.de.x, p.y - prise.de.y) > 12 ? { d: o.d, x: o.a.x, y: o.a.y } : null; }
  const pts = e => ({ x: e.clientX, y: e.clientY }), ecart = (p, q) => Math.hypot(p.x - X(q.x), p.y - Y(q.y));
  function sousLeDoigt(p, souris) {
    const G = geo(), L0 = [], R = souris ? 30 : 46;
    if (C.visible && C.libre) {
      const hy = { x: G.H.x, y: G.H.y - .3 }; L0.push({ type: 'tete', d: ecart(p, hy) * .9 });
      if (!C.trace && !C.fixe) { L0.push({ type: 'pointe', d: Math.min(ecart(p, G.pN), ecart(p, G.N) + 6) }); if (!C.verrou) L0.push({ type: 'craie', d: Math.min(ecart(p, G.pB), ecart(p, G.B) + 6) }); }
    }
    if (L.prises) L.prises(p, L0);
    L0.sort((a, b) => a.d - b.d); if (L0[0] && L0[0].d < R) return L0[0];
    // attraper le compas par une jambe : on le déplace
    if (C.visible && C.libre && !C.trace && !C.fixe) { const q = inv(p); for (const e of [G.N, G.B]) for (let k = .15; k < .9; k += .15) if (Math.hypot(q.x - mix(e.x, G.H.x, k), q.y - mix(e.y, G.H.y, k)) < Math.max(.5, 16 / V.s)) return { type: 'pointe', d: 0 }; }
    return null;
  }
  cS.addEventListener('pointerdown', e => {
    son.ouvrir(); if (ecran === 'carte' || prise) return; if (e.button) return; e.preventDefault(); dernierGeste = temps; const p = pts(e), s = sousLeDoigt(p, e.pointerType === 'mouse');
    if (!s) { if (L.surTouche) L.surTouche(inv(p)); return; }
    try { cS.setPointerCapture(e.pointerId); } catch (x) {}
    L.mesures = []; prise = { type: s.type, id: e.pointerId, p: p, de: p, s: s, cx: C.x, cy: C.y, bouge: false }; const G = geo(), q = inv(p);
    if (s.type === 'pointe') { prise.dx = C.x - q.x; prise.dy = C.y - q.y; } else if (s.type === 'craie') prise.off = Math.hypot(q.x - C.x, q.y - C.y) - C.r;
    else if (s.type === 'tete') { if (!C.trace) { C.trace = { x: C.x, y: C.y, r: C.r, a0: C.th, a1: C.th, th0: C.th, somme: 0, c: C.couleur, al: 1 }; } }
    else if (L.surPrise) L.surPrise(prise, q);
  });
  cS.addEventListener('pointermove', e => {
    const p = pts(e); if (!prise) { if (e.pointerType === 'mouse') cS.style.cursor = ecran !== 'carte' && sousLeDoigt(p, true) ? 'grab' : ''; return; }
    if (e.pointerId !== prise.id) return; e.preventDefault(); cS.style.cursor = 'grabbing'; dernierGeste = temps; const q = inv(p); prise.p = p; if (Math.hypot(p.x - prise.de.x, p.y - prise.de.y) > 7) prise.bouge = true;
    if (prise.type === 'pointe') {
      let x = borne(q.x + prise.dx, -5.8, 5.8), y = borne(q.y + prise.dy, -5.6, 5.8), pris = null;
      C.aimants.forEach(a => { const d = Math.hypot(a.x - x, a.y - y); if (d < Math.max(.75, 24 / V.s) && (!pris || d < pris.d)) pris = { d: d, x: a.x, y: a.y }; });
      if (!pris) pris = sousPoignee(q, p, C.aimants);
      if (!pris && C.cercleAimant) { const c = C.cercleAimant, d = Math.hypot(x - c.x, y - c.y); if (Math.abs(d - c.r) < Math.max(.7, 24 / V.s)) pris = { x: c.x + (x - c.x) / d * c.r, y: c.y + (y - c.y) / d * c.r, d: 0 }; }
      if (pris) { x = pris.x; y = pris.y; } const avant = prise.colle; prise.colle = !!pris && !!C.aimants.find(a => a.x === x && a.y === y); if (prise.colle && !avant) { son.jouer('planter', .6); if (navigator.vibrate) navigator.vibrate(12); } C.x = x; C.y = y; C.leve = prise.colle ? 0 : .25; pivoter();
    } else if (prise.type === 'craie') {
      const d0 = Math.hypot(q.x - C.x, q.y - C.y), r = Math.max(0, d0 - prise.off), an = Math.atan2(q.y - C.y, q.x - C.x), bx = r * Math.cos(an), by = r * Math.sin(an); if (d0 > .3) C.th = an;
      let v = borne(Math.round(r * 2) / 2, RMIN, RMAX); C.vise = null;
      if (L.bornes) { // la craie s'accroche à un repère : par sa mine, ou par la poignée posée dessus
        const mine = { x: C.x + bx, y: C.y + by }, L1 = L.bornes.filter(o => { const d = dist(o, C); return d > RMIN - .1 && d < RMAX + .1; });
        const o = L1.filter(o => dist(o, mine) < Math.max(.75, 24 / V.s)).sort((a, b) => dist(a, mine) - dist(b, mine))[0] || sousPoignee(q, p, L1);
        if (o) { v = dist(o, C); C.vise = { x: o.x, y: o.y }; C.th = Math.atan2(o.y - C.y, o.x - C.x); if (!prise.colle) { son.jouer('planter', .6); if (navigator.vibrate) navigator.vibrate(12); } } prise.colle = !!o;
      }
      if (Math.abs(v - C.r) > .01) { C.r = v; son.jouer('cran', .5, .8 + v * .12); if (navigator.vibrate) navigator.vibrate(5); }
    } else if (prise.type === 'tete') {
      /* Deux façons de tourner, au choix de l'élève : suivre la flèche autour de la boule (angle autour d'un point placé juste sous le départ),
         ou dessiner un grand rond n'importe où (virages du doigt). Le sens est décidé une fois pour toutes dès que le geste est net :
         le tracé ne revient plus en arrière. Un vrai demi-tour au début change le sens. */
      const t = C.trace, w = prise, tourne = (a, b) => { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
      if (!w.piv) { w.piv = { x: w.de.x, y: w.de.y + 70 }; w.a = -Math.PI / 2; w.axe = w.rond = w.base = w.fait = 0; w.der = w.de; }
      const dpx = Math.hypot(p.x - w.piv.x, p.y - w.piv.y); if (dpx > 14) { const a = Math.atan2(p.y - w.piv.y, p.x - w.piv.x), d = w.a == null ? 0 : tourne(a, w.a); if (Math.abs(d) < 1.6) w.axe += d; w.a = a; } else w.a = null;
      if (Math.hypot(p.x - w.der.x, p.y - w.der.y) > 9) { const a = Math.atan2(p.y - w.der.y, p.x - w.der.x); if (w.dir != null) { const d = tourne(a, w.dir); if (Math.abs(d) < 1.3) w.rond += d; } w.dir = a; w.der = p; }
      const net = Math.abs(w.axe) > Math.abs(w.rond) ? w.axe : w.rond;
      if (!w.sens && Math.abs(net) > .4) w.sens = Math.sign(net);
      if (w.sens) {
        const v = Math.max(w.sens * w.axe, w.sens * w.rond); w.fait = Math.max(w.fait, v); w.haut = Math.max(w.haut || 0, w.sens * w.rond);
        if (w.fait < 1.6 && v < w.fait - .8 && w.sens * w.rond < w.haut - .6) { w.sens = -w.sens; w.fait = w.haut = 0; w.axe = w.rond = .4 * w.sens; }          // demi-tour franc, au tout début
        const S = w.sens * Math.min(TAU, w.fait), d = (S - t.somme) * .5; t.somme += d; C.th = t.th0 + t.somme; t.a1 = t.a0 + t.somme; if (Math.abs(d) > .01) { son.boucle('craie', .55); poussiere(); }
        if (w.fait >= TAU) { prise = null; t.somme = Math.abs(t.somme) > .1 ? t.somme : w.sens * .1; finirTour(); return; }
      }
    } else if (L.surBouge) L.surBouge(prise, q);
  });
  function lacher(e) {
    if (!prise || e.pointerId !== prise.id) return; const p = prise; prise = null; cS.style.cursor = ''; dernierGeste = temps;
    if (p.type === 'pointe') { C.leve = 0; if (!p.colle) son.jouer('planter', .35, .8); if (L.surPlante) L.surPlante(centreDe()); }
    else if (p.type === 'craie') { if (L.surEcart) L.surEcart(C.r); }
    else if (p.type === 'tete') {
      son.boucle('craie', 0); const t = C.trace; if (!t) return;
      if (p.sens && p.fait > .6) { if (!t.somme) t.somme = p.sens * .01; finirTour(); }
      else { const s = t.somme; C.libre = false; anim(200, k => { t.somme = s * (1 - k); t.a1 = t.a0 + t.somme; C.th = t.th0 + t.somme; }).then(() => { C.trace = null; C.libre = true; }); if (!p.bouge) dire('Garde le doigt dessus et tourne tout autour.', 'oui', true); }
    } else if (L.surLache) L.surLache(p, inv(p.p));
  }
  cS.addEventListener('pointerup', lacher); cS.addEventListener('pointercancel', lacher);
  cS.addEventListener('contextmenu', e => e.preventDefault()); cS.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
  // au clavier : Tab change de centre, gauche et droite écartent, Entrée trace
  addEventListener('keydown', e => {
    son.ouvrir(); if (ecran === 'carte' || !C.visible || !C.libre || C.trace || prise || document.activeElement !== cS) return; const k = e.key;
    if (k === 'ArrowLeft' || k === 'ArrowRight') { if (C.verrou) return; C.r = borne((Math.round(C.r * 2) + (k === 'ArrowRight' ? 1 : -1)) / 2, RMIN, RMAX); son.jouer('cran', .5); if (L.surEcart) L.surEcart(C.r); }
    else if (k === 'ArrowUp' || k === 'ArrowDown') { if (!C.aimants.length) return; const i = C.aimants.findIndex(a => dist(a, C) < .05), a = C.aimants[(i + (k === 'ArrowDown' ? 1 : C.aimants.length - 1) + C.aimants.length) % C.aimants.length] || C.aimants[0]; C.x = a.x; C.y = a.y; son.jouer('planter', .5); if (L.surPlante) L.surPlante(a.id); }
    else if (k === 'Enter' || k === ' ') { C.trace = { x: C.x, y: C.y, r: C.r, a0: C.th, a1: C.th, th0: C.th, somme: .001, c: C.couleur, al: 1 }; finirTour(); } else return; e.preventDefault(); dernierGeste = temps;
  });

  /* ---------- La main qui montre le geste ---------- */
  function dessinerTuto() {
    let t = tuto; if (!t && L.aide && temps - dernierGeste > 9000 && C.libre !== false && !L.occupe) t = L.aide(); if (!t || prise || L.occupe) return; const i = images.main; if (!i.ok) return;
    const k = temps % 2000 / 2000, G = geo(); let x, y, bas = k > .12 && k < .85;
    if (t.type === 'tourner') { const a = -Math.PI / 2 + doux(borne((k - .15) / .65, 0, 1)) * TAU, r = Math.max(C.r / 2 * V.s, 34); x = X(C.x) + r * Math.cos(a); y = Y(C.y - G.h) + r * Math.sin(a); g.save(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.setLineDash([3, 9]); g.lineCap = 'round'; g.beginPath(); g.arc(X(C.x), Y(C.y - G.h), r, 0, TAU); g.stroke(); g.restore(); }
    else if (t.type === 'toucher') { const p = t.vers(); x = X(p.x); y = Y(p.y); bas = k > .35 && k < .6; }
    else { const a = t.de(G), b = t.vers(G), q = doux(borne((k - .15) / .6, 0, 1)); x = mix(X(a.x), X(b.x), q); y = mix(Y(a.y), Y(b.y), q); g.save(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; g.setLineDash([3, 9]); g.lineCap = 'round'; g.beginPath(); g.moveTo(X(a.x), Y(a.y)); g.lineTo(X(b.x), Y(b.y)); g.stroke(); g.restore(); }
    const w = 52 * (bas ? .92 : 1.05); g.save(); g.globalAlpha = k > .9 ? (1 - k) * 10 : k < .08 ? k * 12 : 1; if (bas) { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x, y, 22, 0, TAU); g.fill(); } g.drawImage(i, x - w * .46, y - w * .16, w, w); g.restore();
  }

  /* ================= Le panneau : mission, paroles, boutons ================= */
  let poseTete = 'repos', poseFin = 0;
  function dire(txt, pose, muet) { $('#dit').innerHTML = txt; if (pose) { poseTete = pose; poseFin = temps + 1600; } if (!muet) cri(); }
  function mission(txt) { const e = $('#mission'); e.innerHTML = txt || ''; e.hidden = !txt; e.classList.remove('neuf'); void e.offsetWidth; e.classList.add('neuf'); }
  function bouton(id, txt, f) { const b = $(id); b.hidden = !txt; if (!txt) return; b.textContent = txt; b.onclick = () => { son.ouvrir(); son.jouer('clic', .6); f(); }; }
  const suite = (txt) => new Promise(r => { const j = jeton; bouton('#suite', txt || 'Suite', () => { bouton('#suite'); if (j === jeton) r(); }); });
  function indice(h) { bouton('#indice', h ? 'Indice' : '', () => { dire(h, 'oui'); }); }
  function pasManches(n, i) { $('#manches').innerHTML = n > 1 ? Array.from({ length: n }, (_, k) => '<i class="' + (k < i ? 'fait' : k === i ? 'ici' : '') + '"></i>').join('') : ''; }
  function tetePinceau() { const p = POSES[poseTete] || POSES.repos, f = p[0] + Math.floor(temps / 1000 * p[2]) % p[1]; if (temps > poseFin) poseTete = 'repos'; const e = $('#tete'), col = f % 8, li = Math.floor(f / 8), q = col / 7 * 100 + '% ' + li / 5 * 100 + '%'; if (e.dataset.q !== q) { e.dataset.q = q; e.style.backgroundPosition = q; } }
  const styleTrouv = i => 'background-position:' + (i % 6) * 20 + '% ' + Math.floor(i / 6) * 50 + '%';
  function peindreGemmes(neuve) { $('#gemmes').innerHTML = [0, 1, 2, 3, 4, 5].map(i => '<i class="gemme' + (i < P.etape ? ' prise' : '') + (i === neuve ? ' neuve' : '') + '" style="' + styleTrouv(i) + '"></i>').join(''); $('#gemmes').setAttribute('aria-label', Math.min(6, P.etape) + ' gemmes sur 6'); }

  /* ================= La carte de l'île ================= */
  let L = {}; // la scène en cours : ses objets, ses réactions
  function noeuds() { return LIEUX.concat(P.etape >= 7 ? [LARGE] : []); }
  function placerNoeuds() {
    const b = $('#noeuds'); if (ecran !== 'carte') { b.innerHTML = ''; return; }
    const t = borne(V.s * 2.15, 38, 70);
    b.innerHTML = noeuds().map((l, i) => { const fait = i < P.etape, ici = i === Math.min(P.etape, 7), clos = i > P.etape; return '<button type="button" class="noeud' + (fait ? ' fait' : '') + (ici ? ' ici' : '') + (clos ? ' clos' : '') + '" data-i="' + i + '"' + (clos ? ' disabled' : '') + ' aria-label="' + l.nom + (clos ? ' (fermé)' : '') + '" style="left:' + X(l.x) + 'px;top:' + Y(l.y) + 'px;width:' + t + 'px;height:' + t + 'px">' + (clos ? '<i class="ic ic7"></i>' : fait && i < 6 ? '<i class="gemme prise" style="' + styleTrouv(i) + '"></i>' : i === 7 ? '<i class="gemme prise" style="' + styleTrouv(17) + '"></i>' : '<b>' + (i + 1) + '</b>') + '</button>'; }).join('');
    b.querySelectorAll('.noeud').forEach(n => n.onclick = () => { son.ouvrir(); son.jouer('clic', .6); const i = +n.dataset.i; i === 7 ? expedition() : entrer(i); });
  }
  function changer(e, fond) { ecran = e; jeton++; anims = []; grains = []; prise = null; tuto = null; C.visible = false; C.trace = null; C.libre = true; C.fixe = false; C.verrou = false; C.muet = false; C.cercleAimant = null; C.aimants = []; C.leve = 0; C.couleur = '#fff'; son.boucle('craie', 0); son.boucle('bulles', 0); L = {}; fondVoulu = fond; document.body.dataset.ecran = e; bouton('#suite'); bouton('#indice'); bouton('#action'); pasManches(0); cS.style.cursor = ''; mesurer(); }
  async function carte(retour) {
    changer('carte', 'carte'); son.musique('musique'); son.nuit(false); peindreGemmes(); $('#lieu').textContent = 'L\'île aux cercles'; mission('');
    const i = Math.min(P.etape, 7), but = noeuds()[i], dep = retour != null && noeuds()[retour] ? noeuds()[retour] : but; $('#btnRetour').hidden = true; $('#btnMaison').hidden = false;
    L = { crabe: { x: dep.x + .1, y: dep.y - .75, pose: 'repos', haut: 0 }, carte: true };
    const c = L.crabe;
    if (dep !== but) { c.pose = 'marche'; const x = c.x, y = c.y; await attends(350); await anim(1100, t => { c.x = mix(x, but.x + .1, t); c.y = mix(y, but.y - .75, t); c.haut = Math.abs(Math.sin(t * 12)) * .3; }, doux); c.haut = 0; c.pose = 'repos'; }
    if (!P.intro) {
      dire('Salut ! Moi, c\'est <b>Pinceau</b>. Barbe-Cercle a caché son trésor derrière la porte ronde.', 'danse'); await suite('Et alors ?');
      dire('Il me faut <b>6 gemmes</b> pour l\'ouvrir. Tu m\'aides ?', 'oui'); await suite('C\'est parti !'); P.intro = 1; garder();
    }
    if (P.etape < 6) dire(P.etape ? 'Encore <b>' + (6 - P.etape) + ' gemme' + (P.etape < 5 ? 's' : '') + '</b>. En route !' : 'Première étape : la plage !', null, true);
    else if (P.etape === 6) dire('Les 6 gemmes ! Vite, à la porte ronde !', 'danse');
    else dire('On repart en mer avec Bulle ? Les défis changent à chaque fois.' + (P.record ? ' Record : <b>' + P.record + ' sur 5</b>.' : ''), 'danse', true);
    bouton('#action', P.etape >= 7 ? 'Partir en expédition' : 'Jouer : ' + but.nom.charAt(0).toLowerCase() + but.nom.slice(1), () => P.etape >= 7 ? expedition() : entrer(P.etape));
  }

  /* ================= Une étape : plusieurs manches, puis une gemme ================= */
  async function entrer(i) {
    const l = LIEUX[i]; image(l.id); if (LIEUX[i + 1]) image(LIEUX[i + 1].id); if (l.id === 'camp') image('garde'); if (i === 6) image('bulle');
    changer('lieu', l.id); son.musique('musique'); son.nuit(!!l.nuit); $('#btnRetour').hidden = false; $('#btnMaison').hidden = true; $('#lieu').textContent = l.nom; peindreGemmes(); mission('');
    L = { crabe: { x: 0, y: 4.6, pose: 'danse', haut: 0 }, objets: [] }; if (l.id === 'recif') L.tentacule = { x: 3.6, y: -2, k: 0 }; if (l.id === 'lagon') { L.crabe.y = 5.7; L.requin = 1; }
    dire(l.intro, 'danse'); if (L.tentacule) { son.jouer('monstre', .5, .7); anim(900, t => { L.tentacule.k = t; }, sortie); L.crabe.pose = 'non'; } pasManches(l.manches.length, 0);
    await suite('J\'y vais !');
    for (let k = 0; k < l.manches.length; k++) { pasManches(l.manches.length, k); await jouerDefi(l.manches[k][0], l.manches[k][1], { lieu: l, premiere: k === 0 }); if (k < l.manches.length - 1) await suite('Suite'); else if (l.id !== 'porte') await suite('La gemme !'); }
    pasManches(l.manches.length, 9); if (l.id === 'porte') return tresorFinal();
    const neuve = P.etape === i; if (neuve) P.etape = i + 1; const tr = donnerTrouvaille(); garder(); peindreGemmes(neuve ? i : -1); son.jouer('pieces', .7);
    fiche({ image: i, titre: l.savoir[0], texte: l.savoir[1], sous: neuve ? 'Une gemme de plus !' : 'Tu connais ce coin par cœur.', trouv: tr, bouton: 'Retour à la carte' }, () => carte(i));
  }
  function donnerTrouvaille() { const R = TROUV.map((_, i) => i).filter(i => P.trouv.indexOf(i) < 0); if (!R.length) return -1; const i = R.length === TROUV.length ? pick([3, 4, 7]) : pick(R); P.trouv.push(i); garder(); return i; }
  function fiche(f, apres) {
    const e = $('#fiche'); e.innerHTML = '<div class="feuille"><div class="rayons"></div><i class="gros' + (f.image === 'bulle' ? ' oeuf' : '') + '" style="' + (f.image === 'bulle' ? '' : styleTrouv(f.image)) + '"></i><p class="sous">' + f.sous + '</p><h2>' + f.titre + '</h2><p>' + f.texte + '</p>' + (f.trouv >= 0 ? '<div class="trouve"><i class="gemme prise" style="' + styleTrouv(6 + f.trouv) + '"></i><span><b>' + TROUV[f.trouv][0] + '</b> « ' + TROUV[f.trouv][1] + ' »</span></div>' : '') + '<button type="button" class="btn">' + f.bouton + '</button></div>';
    e.hidden = false; const b = e.querySelector('.btn'); b.onclick = () => { son.jouer('clic', .6); e.hidden = true; apres(); }; b.focus({ preventScroll: true }); jet(0, 0, 40, { c: FETE, v: 6, vz: 5, g: 6, d: 1.4, r: .16 });
  }
  /* ---------- Le grand large : cinq défis tirés au sort, sans fin ---------- */
  async function expedition() {
    const tous = ['tresor', 'egal', 'geyser', 'corde', 'phare', 'recif', 'camp']; let sac = D.melange(tous).slice(0, 5), nets = 0; ['garde', 'bulle'].forEach(image); sac.forEach(t => image(FONDS[t]));
    for (let k = 0; k < 5; k++) {
      changer('lieu', FONDS[sac[k]]); son.musique('musique-large'); son.nuit(false); $('#btnRetour').hidden = false; $('#btnMaison').hidden = true; $('#lieu').textContent = 'Expédition'; pasManches(5, k); L.crabe = { x: 0, y: 4.6, pose: 'repos', haut: 0 }; L.ami = true;
      const f = await jouerDefi(sac[k], ri(2, 5), { large: true }); if (!f) nets++; await suite(k < 4 ? 'Cap suivant' : 'Rentrer au port');
    }
    P.exp++; const rec = nets > P.record; P.record = Math.max(P.record, nets); const tr = donnerTrouvaille(); garder(); son.jouer('pieces', .7);
    fiche({ image: 17, titre: nets + ' sur 5 du premier coup', texte: nets === 5 ? 'Aucune erreur. Même Barbe-Cercle n\'a jamais fait ça !' : nets > 2 ? 'Belle expédition, matelot !' : 'La mer était agitée. On repart ?', sous: rec && P.exp > 1 ? 'Nouveau record !' : 'Expédition terminée', trouv: tr, bouton: 'Au port' }, () => carte(7));
  }

  /* ================= Jouer un défi ================= */
  function depart(q) { // le compas attend dans un coin libre, sans rien cacher
    let best; [[-3.9, 4.6], [2.2, 4.6], [-3.9, 1], [2.2, 1], [-3.9, -1.5], [2.2, -1.5]].forEach(a => { const p = { x: a[0], y: a[1] }, d = Math.min.apply(0, q.objets.map(o => Math.min(dist(o, p), dist(o, { x: p.x + 1.6, y: p.y }), dist(o, { x: p.x + .8, y: p.y - 2.6 })))) + (a[1] > 4 ? .8 : 0); if (!best || d > best.d) best = { x: p.x, y: p.y, d: d }; }); return best;
  }
  async function poserCompas(q) { const d = depart(q); C.x = d.x; C.y = d.y; C.r = 1.5; C.th = .12; C.trace = null; C.vise = null; C.visible = true; C.libre = false; C.verrou = false; C.fixe = false; C.muet = !!q.muet; C.couleur = '#fff'; C.aimants = q.objets.slice(); await anim(380, t => { C.leve = (1 - t) * 4; }, rebond); C.leve = 0; C.libre = true; son.jouer('planter', .5); }
  const maj = t => t[0].toUpperCase() + t.slice(1);
  const objetDe = (q, id) => q.objets.find(o => o.id === id);
  let fautes = 0;
  async function jouerDefi(type, k, o) {
    const q = T[type].gen(k), garde = { ami: L.ami, tentacule: L.tentacule, requin: L.requin }; fautes = 0; L = Object.assign({ q: q, o: o, objets: q.objets, traces: [], mesures: [], crabe: L.crabe, occupe: false }, garde); tuto = null; C.visible = false; C.trace = null; dernierGeste = temps; mission(q.texte); $('#mission').dataset.type = type;
    await SCENES[type](q, k, o); L.fini = true; tuto = null; indice(''); return fautes;
  }
  async function marcher(c, x, y, v) { const a = c.x, b = c.y, d = Math.hypot(x - a, y - b); if (d < .1) return; c.pose = 'marche'; c.miroir = x < a; await anim(d / (v || 5.5) * 1000, t => { c.x = mix(a, x, t); c.y = mix(b, y, t); }); c.pose = 'repos'; }
  async function sauter(c, h, ms) { await anim(ms || 420, t => { c.haut = Math.sin(t * Math.PI) * h; }); c.haut = 0; }
  function bravo(txt) { son.jouer('juste', .7); setTimeout(cri, 200); dire(txt, 'danse', true); if (L.crabe) L.crabe.pose = 'danse'; C.visible = false; const c = L.crabe && !L.crabe.cache ? L.crabe : L.q.objets[0]; jet(c.x, c.y, 34, { c: FETE, v: 4.5, vz: 6, g: 9, d: 1.3, r: .13 }); }
  function rate(txt) { fautes++; son.jouer('faux', .6); setTimeout(() => son.jouer('oups', .5, 1.2), 160); dire(txt, 'non', true); if (L.crabe) { L.crabe.pose = 'non'; const c = L.crabe; attends(1500).then(() => { if (c.pose === 'non') c.pose = 'repos'; }); } }
  async function effacer(t, ms) { await anim(ms || 500, k => { t.al = 1 - k; }); L.traces = L.traces.filter(x => x !== t); }
  /* au bout de trois essais, le bon tracé apparaît en pointillés : on repasse dessus */
  function guide(q) { if (fautes >= 3) { L.guides = (q.cercles || [{ c: q.c, r: q.r }]).map(c => Object.assign({ r: c.r }, { x: objetDe(q, c.c).x, y: objetDe(q, c.c).y })); dire($('#dit').innerHTML + ' Je t\'aide : suis les pointillés.', null, true); } }
  /* attend un tour de compas */
  const unTour = () => new Promise(r => { const j = jeton; L.surTrace = f => { if (j !== jeton) return; L.surTrace = null; L.occupe = true; L.traces.push(f.t); r(f); }; });
  function reprendre() { L.occupe = false; C.libre = true; dernierGeste = temps; }
  /* tutoriel du compas, pas à pas */
  function apprendre(q, textes) {
    const c = objetDe(q, q.c); const e1 = () => { tuto = { type: 'glisser', de: G => G.pN, vers: () => c }; dire(textes[0], 'oui', true); }, e2 = () => { tuto = { type: 'glisser', de: G => G.pB, vers: G => ({ x: C.x + (q.r + 1) * G.u.x, y: C.y + (q.r + 1) * G.u.y }) }; dire(textes[1], 'oui'); }, e3 = () => { tuto = { type: 'tourner' }; dire(textes[2], 'oui'); };
    e1(); L.surPlante = id => { if (id === q.c) D.proche(C.r, q.r) ? e3() : e2(); else e1(); }; L.surEcart = () => { if (centreDe() !== q.c) e1(); else if (D.proche(C.r, q.r)) e3(); else e2(); };
  }
  const aideCompas = q => () => { const c = q.c && objetDe(q, q.c); if (!centreDe()) return { type: 'glisser', de: G => G.pN, vers: () => c || q.objets[0] }; return C.r === 1.5 ? { type: 'glisser', de: G => G.pB, vers: G => ({ x: G.pB.x + 2 * G.u.x, y: G.pB.y + 2 * G.u.y }) } : { type: 'tourner' }; };

  const SCENES = {};
  /* ---------- 1. La plage : creuser quelque part sur le cercle ---------- */
  SCENES.tresor = SCENES.egal = async function (q, k, o) {
    const c = objetDe(q, q.c), cr = L.crabe; if (cr.y > 5 || q.objets.some(b => dist(b, cr) < 1.3)) { cr.x = -5; cr.y = c.y > 0 ? -4.6 : 4.8; } cr.pose = 'repos'; if (q.muet) L.bornes = q.objets.slice();
    const premier = o.premiere && P.etape === 0; if (!premier) dire(q.muet ? 'Pas de nombre, cette fois ! Trace le <b>cercle</b> de tous les endroits possibles.' : pick(['Où creuser ? Montre-moi !', 'Je suis prêt à creuser !', 'Trace, je creuse !']), null, true);
    await poserCompas(q); if (premier) apprendre(q, ['Glisse la <b>pointe</b> au pied du palmier.', 'Écarte la <b>craie</b> jusqu\'à ' + m(q.r) + '.', 'Tourne la <b>boule bleue</b> : un tour complet !']);
    indice(q.muet ? 'Ton compas peut prendre la distance entre deux repères, sans la mesurer.' : 'La pointe se plante au centre. L\'écart du compas, c\'est la distance.'); L.aide = aideCompas(q);
    for (;;) {
      const f = await unTour(); tuto = null; const v = T[q.type].juger(q, f); L.mesures = [];
      // un endroit dégagé pour creuser
      let a = 0; for (let i = 0; i < 80; i++) { a = Math.random() * TAU; const p = { x: f.x + f.r * Math.cos(a), y: f.y + f.r * Math.sin(a) }; if (Math.abs(p.x) < 5.3 && p.y < 5.4 && p.y > -5 && q.objets.every(b => dist(b, p) > 1.1)) break; }
      if (q.muet && !v.ok) { const b = objetDe(q, q.borne), a1 = Math.atan2(b.y - c.y, b.x - c.x), ok = z => { const p = { x: f.x + f.r * Math.cos(z), y: f.y + f.r * Math.sin(z) }; return Math.abs(p.x) < 5.3 && p.y < 5.4 && p.y > -5 && q.objets.every(b => dist(b, p) > 1.1); }; for (let k = 13; k < 45; k++) { const z = [a1 + k * .1, a1 - k * .1].find(ok); if (z != null) { a = z; break; } } }
      const a0 = Math.atan2(cr.y - f.y, cr.x - f.x); dire(pick(['Je cherche… je cherche…', 'Snif, snif…', 'Ça sent le trésor…']), 'oui', true);
      await marcher(cr, f.x + f.r * Math.cos(a0), f.y + f.r * Math.sin(a0), 9); let tour = a - a0; while (tour < 1.2) tour += TAU; while (tour > TAU + 1) tour -= TAU; cr.pose = 'marche';
      await anim(350 + tour * f.r * 95, t => { const b = a0 + tour * t; cr.miroir = Math.sin(b) > 0; cr.x = f.x + f.r * Math.cos(b); cr.y = f.y + f.r * Math.sin(b); if (Math.random() < .3) jet(cr.x, cr.y, 1, { c: 'rgba(240,220,170,.9)', v: .8, r: .1, d: .4 }); });
      cr.pose = 'creuse'; for (let i = 0; i < 3; i++) { son.jouer('pelle', .5, .8 + i * .1); jet(cr.x, cr.y, 9, { c: ['#f3d9a0', '#e2bf7d', '#fff0c8'], v: 1.6, vz: 4, g: 11, r: .1, d: .6 }); await attends(210); }
      const T0 = { x: cr.x, y: cr.y };
      if (v.ok) { L.trouve = { x: T0.x, y: T0.y, k: 0 }; await marcher(cr, T0.x + (T0.x > 3.5 ? -1.6 : 1.6), T0.y + .1, 8); son.jouer('pieces', .7); await anim(650, t => { L.trouve.k = t; }, rebond); L.mesures = [{ a: c, b: T0, txt: q.muet ? null : m(q.r) }]; if (q.muet) L.mesures.push({ a: c, b: objetDe(q, q.borne), c: '#8fe3ff' });
        bravo(q.muet ? maj(objetDe(q, q.borne).le) + ' et le trésor sont sur le <b>même cercle</b> : même distance <b>' + c.du + '</b> !' : pick(['Trouvé ! Partout sur ce cercle, on est à <b>' + m(q.r) + '</b> ' + c.du + '.', 'Gagné ! Ton cercle a un <b>rayon de ' + m(q.r) + '</b>.', 'Un coffre ! Il était bien à <b>' + m(q.r) + '</b> ' + c.du + '.'])); return; }
      L.arete = { x: T0.x, y: T0.y, k: 0 }; await anim(400, t => { L.arete.k = t; }, sortie); const d = dist(c, T0); L.mesures = [{ a: c, b: T0, k: q.muet ? 1.45 : .5, txt: q.muet ? (Math.abs(d - q.r) < .15 ? null : d < q.r ? 'trop près' : 'trop loin') : m(d), fond: '#ffd9cf', c: '#ff8a6b' }]; if (q.muet) L.mesures.unshift({ a: c, b: objetDe(q, q.borne), c: '#8fe3ff' });
      if (v.faute === 'centre') rate(f.centre ? 'Une arête… Ta pointe est sur <b>' + objetDe(q, f.centre).le + '</b>. Il faut mesurer à partir <b>' + c.du + '</b>.' : 'Une arête… Plante la pointe <b>pile sur ' + c.le + '</b>.');
      else if (q.muet) rate('Une arête… Ici, on est <b>plus ' + (v.faute === 'loin' ? 'loin' : 'près') + '</b> ' + c.du + ' que ' + objetDe(q, q.borne).le + '.');
      else rate('Une arête… Ici, on est à <b>' + m(f.r) + '</b> ' + c.du + '. Relis la distance !');
      guide(q); reprendre(); const ar = L.arete; attends(2600).then(() => { if (L.arete === ar) L.arete = null; }); effacer(f.t, 2400);
    }
  };
  /* ---------- 2. Les geysers : le compas prend le rayon ---------- */
  SCENES.geyser = async function (q, k, o) {
    const c = q.objets[0], cr = L.crabe; L.vapeur = 1; son.boucle('bulles', .25); cr.pose = 'repos'; const cx = c.x > 0 ? -4.9 : 4.9; cr.x = cx; cr.y = c.y > 0 ? -3.6 : 4.7; dire(o.premiere && P.etape < 2 ? 'La vapeur cache le trou ! Taille le bon couvercle.' : pick(['Aïe, ça chauffe ! Un couvercle !', 'Taille-le pile à la bonne taille !']), null, true);
    await poserCompas(q); indice(q.sens === 'd' ? 'Le diamètre va d\'un bord à l\'autre. Et toi, le compas, tu le plantes où ?' : 'Le rayon va du centre jusqu\'au bord.'); L.aide = aideCompas(q);
    for (;;) {
      const f = await unTour(); L.mesures = []; const v = T.geyser.juger(q, f);
      if (v.faute === 'centre') { rate('Le couvercle tombe à côté ! Plante la pointe <b>au milieu du geyser</b>.'); reprendre(); effacer(f.t, 1400); continue; }
      dire(pick(['Attention là-dessous !', 'Et hop, je le lance !']), 'oui', true); L.couvercle = { r: f.r, h: 9, al: 1, rot: 0 }; await Promise.all([anim(650, t => { L.couvercle.h = 9 * (1 - t); }, t => t * t), anim(500, t => { L.vapeur = 1 - .85 * t; })]); C.visible = false; L.traces = [];
      if (v.ok) { L.vapeur = 0; son.boucle('bulles', 0); son.jouer('planter', .9, .6); jet(c.x, c.y, 26, { c: ['#e9c79a', '#fff'], v: f.r * 1.7, vz: 2, g: 6, r: .14, d: .8 }); await attends(250); L.mesures = [{ a: c, b: { x: c.x + q.r, y: c.y }, txt: m(q.r) }]; if (q.sens === 'd') L.mesures = [{ a: { x: c.x - q.r, y: c.y }, b: c, txt: m(q.r) }, { a: c, b: { x: c.x + q.r, y: c.y }, txt: m(q.r), c: '#8fe3ff' }]; await marcher(cr, c.x, c.y + Math.min(q.r * .55, 1.5), 9);
        bravo(q.sens === 'd' ? 'Pile dedans ! ' + m(2 * q.r) + ' de diamètre, c\'est <b>2 rayons de ' + m(q.r) + '</b>.' : 'Pile dedans ! Un <b>rayon de ' + m(q.r) + '</b>, comme l\'écart du compas.'); return; }
      const petit = f.r < q.r, w = L.couvercle;
      if (petit) { son.jouer('plouf', .8); await anim(420, t => { w.al = 1 - t; w.r = f.r * (1 - .3 * t); w.h = -.6 * t; }); } else { son.jouer('planter', .8, .5); await anim(500, t => { w.rot = Math.sin(t * 18) * .06 * (1 - t); w.h = Math.abs(Math.sin(t * 14)) * .3; }); }
      L.vapeur = 1.8; son.boucle('bulles', .6); jet(c.x, c.y, 40, { c: 'rgba(255,255,255,.75)', doux: 1, v: 1.2, vz: 8, r: .5, gros: .8, d: 1.1 }); if (!petit) anim(900, t => { w.h = 14 * t; w.rot = t * 5; w.al = 1 - t * .6; }); anim(900, t => { cr.haut = Math.sin(t * Math.PI) * 3; }).then(() => { cr.haut = 0; });
      await attends(petit ? 500 : 900); L.couvercle = null; L.vapeur = 1; son.boucle('bulles', .25);
      rate(v.faute === 'double' ? 'Bien trop grand ! ' + m(2 * q.r) + ', c\'est le <b>diamètre</b> : toute la largeur. Le compas, lui, prend le <b>rayon</b>.' : v.faute === 'moitie' ? 'Trop petit ! ' + m(q.r) + ', c\'était <b>déjà le rayon</b>. Pas besoin de couper en deux.' : petit ? 'Trop petit, il coule ! Ton couvercle fait <b>' + m(2 * f.r) + ' de diamètre</b>.' : 'Trop grand, il s\'envole ! Ton couvercle fait <b>' + m(2 * f.r) + ' de diamètre</b>.');
      C.visible = true; guide(q); reprendre();
    }
  };
  /* ---------- 3. Le lagon : tendre une corde d'un piquet à l'autre ---------- */
  const DITC = { rayon: 'Un <b>rayon</b> : du centre jusqu\'au cercle.', diametre: 'Un <b>diamètre</b> : il passe par le centre O.', corde: 'Une <b>corde</b> : deux points du cercle, sans passer par O.', diametreDe: 'En face, en passant par O : un <b>diamètre</b> !', longue: 'La corde la plus longue, c\'est le <b>diamètre</b> !', rayonNomme: 'Un rayon part toujours <b>du centre</b>.', cordeNommee: 'Une corde relie <b>deux points du cercle</b>.' };
  SCENES.corde = async function (q, k, o) {
    C.visible = false; const cr = L.crabe; cr.pose = 'repos'; cr.haut = 0; L.requin = 1; L.lien = null; const libre = q.pts.slice(0, -1); 
    const coin = p => { // la place libre au bord de l'eau la plus proche de p, entre deux piquets
      let b; for (let i = 0; i < 48; i++) { const a = i * TAU / 48, z = { x: borne(5.75 * Math.cos(a), -5.2, 5.2), y: borne(5.75 * Math.sin(a), -5.3, 5.9) }; if (Math.hypot(z.x, z.y) < 5.1) continue; const d = Math.min.apply(0, libre.map(w => dist({ x: w.x * 1.1, y: w.y * 1.1 - .2 }, z))), n = Math.min(d, 1.5) * 4 - dist(p, z) * .4; if (!b || n > b.n) b = { x: z.x, y: z.y, n: n }; } return b; };
    { const p = coin(libre[ri(0, libre.length - 1)]); cr.x = p.x; cr.y = p.y; }
    dire(k === 0 ? 'Pose ton doigt sur un piquet et glisse jusqu\'à un autre.' : pick(['Tends la corde, je passe dessus !', 'Vite, il me regarde…', 'D\'un piquet à l\'autre !']), null, true);
    const pres = (p, r) => { let b = null; q.pts.forEach(z => { const d = Math.hypot(p.x - z.x, p.y - z.y); if (d < Math.max(r, 40 / V.s) && (!b || d < b.d)) b = { z: z, d: d }; }); return b && b.z; };
    if (k === 0) tuto = { type: 'glisser', de: () => q.pts[0], vers: () => q.pts[2] };
    L.prises = (p, T0) => { if (L.occupe) return; q.pts.forEach(z => T0.push({ type: 'piquet', z: z, d: ecart(p, { x: z.x, y: z.y - .3 }) })); };
    L.surPrise = p => { tuto = null; if (L.lien && L.lien.attente && L.lien.a !== p.s.z) { p.type = 'fini'; tendu(L.lien.a, p.s.z); return; } L.lien = { a: p.s.z, b: p.s.z, vers: null }; L.mesures = []; son.jouer('corde', .7); };
    L.surBouge = (p, w) => { if (p.type !== 'piquet' || !L.lien) return; const z = pres(w, .95); if (z && z !== L.lien.a && z !== L.lien.vers) { son.jouer('cran', .6); if (navigator.vibrate) navigator.vibrate(8); } L.lien.vers = z && z !== L.lien.a ? z : null; L.lien.b = L.lien.vers || w; };
    L.surLache = p => { if (p.type !== 'piquet' || !L.lien) return; if (L.lien.vers) tendu(L.lien.a, L.lien.vers); else if (!p.bouge) L.lien.attente = true; else { L.lien = null; } };
    let fini; const essai = () => new Promise(r => { fini = r; }); const tendu = (a, b) => { L.lien = { a: a, b: b, vers: b, tendu: true }; L.occupe = true; son.jouer('corde', .9, 1.3); fini([a, b]); };
    indice('O est le centre. Regarde où sont les deux bouts, et si la corde passe par O.'); L.aide = () => ({ type: 'glisser', de: () => q.pts[0], vers: () => q.pts[2] });
    for (;;) {
      const e = await essai(); let a = e[0], b = e[1]; const v = T.corde.juger(q, { a: a.id, b: b.id }); if (dist(b, cr) < dist(a, cr) && a.id !== 'O' || b.id !== 'O' && a.id === 'O') { const t = a; a = b; b = t; }
      await sauterVers(cr, a.x, a.y - .35); cr.pose = 'marche'; const but = v.ok ? 1 : .5; cr.miroir = b.x < a.x; await anim(dist(a, b) * but * 190, t => { cr.x = mix(a.x, b.x, t * but); cr.y = mix(a.y, b.y, t * but) - .3 + Math.sin(t * but * Math.PI) * .15; L.lien.creux = Math.sin(t * but * Math.PI) * .35; });
      if (v.ok) { L.lien.creux = 0; bravo(DITC[q.ask]); return; }
      L.lien = null; son.jouer('corde', .9, .6); const x = cr.x, y = cr.y; await anim(260, t => { cr.y = y + .5 * t; }); cr.cache = true; son.jouer('plouf', .9); jet(x, y + .4, 26, { c: ['#fff', '#aeeaf2', '#6fd0df'], v: 2.4, vz: 5, g: 10, r: .12, d: .8 }); L.chasse = { x: x, y: y }; await attends(650); cr.cache = false; const r = coin(a.id === 'O' ? b : a); await sauterVers(cr, r.x, r.y, 3); L.chasse = null;
      rate(v.faute === 'depart' ? 'Plouf ! Il fallait partir du point <b>' + q.x + '</b>.' : v.faute === 'arrivee' ? 'Plouf ! Relis bien les deux lettres : <b>' + q.x + '</b> et <b>' + q.y + '</b>.' : q.ask === 'longue' ? (v.nature === 'rayon' ? 'Plouf ! O n\'est pas sur le cercle : ce n\'est pas une corde.' : 'Plouf ! On peut faire <b>plus long</b>. Par où faut-il passer ?')
        : q.ask === 'rayon' ? 'Plouf ! Un rayon a un bout <b>au centre O</b>. Pas celle-ci.' : q.ask === 'corde' ? (v.nature === 'rayon' ? 'Plouf ! O n\'est pas <b>sur</b> le cercle : ce n\'est pas une corde.' : 'Plouf ! Celle-ci passe par O : c\'est un <b>diamètre</b>.') : v.nature === 'rayon' ? 'Plouf ! Tu t\'arrêtes au centre : c\'est un <b>rayon</b>. Un diamètre traverse tout.' : 'Plouf ! Cette corde <b>ne passe pas par O</b>.');
      if (fautes >= 3) { const s = q.x ? [q.x, q.y] : q.ask === 'rayon' ? ['O', q.pts[0].id] : [q.pts[0].id, (q.pts.find((z, i) => i && T.corde.nature(q, q.pts[0].id, z.id) === q.ask) || q.pts[1]).id]; let A = q.pts.find(z => z.id === s[0]), B = q.pts.find(z => z.id === s[1]); if (!q.x && q.ask !== 'rayon') q.pts.forEach(u => q.pts.forEach(w => { if (u.id !== 'O' && w.id !== 'O' && T.corde.nature(q, u.id, w.id) === q.ask) { A = u; B = w; } })); tuto = { type: 'glisser', de: () => A, vers: () => B }; }
      reprendre();
    }
  };
  async function sauterVers(c, x, y, h) { const a = c.x, b = c.y; c.miroir = x < a; await anim(430, t => { c.x = mix(a, x, t); c.y = mix(b, y, t); c.haut = Math.sin(t * Math.PI) * (h || 1.5); }); c.haut = 0; }
  /* ---------- 4. Le phare : un disque de lumière ---------- */
  SCENES.phare = async function (q, k, o) {
    const c = q.objets[0], cr = L.crabe; cr.cache = true; L.brume = 1; L.lumiere = null; q.cibles.forEach(b => { b.ph = Math.random() * 6; }); dire(o.premiere ? 'On ne voit rien ! Règle la lumière avec le compas.' : pick(['Trop de brume ! Jusqu\'où éclairer ?', 'Pas trop loin, sinon le requin se réveille !']), null, true);
    await poserCompas(q); C.couleur = '#ffe58a'; indice('La barque la plus loin doit être éclairée. Le requin, non.'); L.aide = aideCompas(q);
    L.surPlante = L.surEcart = () => { if (L.lumiere && !L.occupe) { L.lumiere = null; L.mesures = []; anim(400, t => { L.brume = t; }); } };
    for (;;) {
      const f = await unTour(), v = T.phare.juger(q, f); L.mesures = [];
      if (v.faute === 'centre') { rate('La lumière part <b>du phare</b> ! Plante la pointe dessus.'); reprendre(); effacer(f.t, 1300); continue; }
      L.lumiere = { x: c.x, y: c.y, r: f.r, k: 0 }; L.traces = []; son.jouer('verrou', .8, .7); await Promise.all([anim(900, t => { L.lumiere.k = t; }, sortie), anim(900, t => { L.brume = 1 - t; })]); await attends(300);
      const voir = b => ({ a: c, b: b, txt: m(b.d), k: .72 });
      if (v.ok) { L.mesures = q.cibles.filter(b => b.type === 'barque').map(voir); bravo(D.proche(f.r, q.min) ? 'Tous dans le disque ! À ' + m(q.min) + ', on est <b>sur le bord</b> : ça compte !' : 'Toutes les barques sont <b>dans le disque</b> !'); return; }
      const cible = v.faute === 'noir' ? q.cibles.filter(b => b.type === 'barque' && b.d > f.r).sort((a, b) => b.d - a.d)[0] : q.cibles.find(b => b.type === 'requin'); L.mesures = [Object.assign(voir(cible), { c: '#ff8a6b', fond: '#ffd9cf' })]; if (v.faute !== 'noir') { L.reveil = true; son.jouer('monstre', .6); }
      rate(v.faute === 'noir' ? 'La barque à <b>' + m(cible.d) + '</b> est restée dans le noir : ta lumière s\'arrête à ' + m(f.r) + '.' : v.faute === 'bord' ? 'Le requin est pile sur le bord. Et <b>le bord fait partie du disque</b> !' : 'Tu as éclairé le requin ! Il est à ' + m(q.requin) + ', ta lumière va jusqu\'à ' + m(f.r) + '.');
      L.reveil = false; guide(q.min ? { cercles: [{ c: 'phare', r: q.min }], objets: q.objets } : q); reprendre();
    }
  };
  /* ---------- 5. Le récif : deux cercles se croisent ---------- */
  SCENES.recif = async function (q, k, o) {
    const cr = L.crabe; cr.cache = true; if (!L.tentacule) L.tentacule = { x: 0, y: 0, k: 0 }; const T1 = L.tentacule; { let b; for (let i = 0; i < 60; i++) { const p = { x: (Math.random() - .5) * 10, y: -4 + Math.random() * 8.6 }, d = Math.min(dist(p, q.objets[0]), dist(p, q.objets[1]), dist(p, q.croix[0]), dist(p, q.croix[1])); if (!b || d > b.d) b = { x: p.x, y: p.y, d: d }; } T1.k = 0; T1.x = b.x; T1.y = b.y; T1.al = b.d > 1.5 ? 1 : 0; anim(900, t => { T1.k = t; }, sortie); }
    dire('Deux distances ? Alors <b>deux cercles</b> !', null, true); await poserCompas(q); indice('Un cercle pour chaque distance. Le navire doit être sur les deux à la fois.'); L.aide = () => L.viser ? { type: 'toucher', vers: () => ({ x: 0, y: 0 }) } : aideCompas({ objets: q.objets, c: q.cercles.find(c => !c.fait).c })();
    let reste = 2;
    while (reste) {
      const f = await unTour(), v = T.recif.jugerCercle(q, f), c = q.cercles.find(x => x.c === f.centre);
      if (v.ok && !c.fait) { c.fait = true; f.t.c = f.centre === 'rocher' ? '#ffd34d' : '#8fe3ff'; reste--; son.jouer('juste', .55); if (reste) { dire('Un cercle, c\'est fait. Et l\'autre distance ?', 'oui', true); reprendre(); } }
      else if (v.ok) { effacer(f.t, 700); dire('Ce cercle est déjà tracé. Fais l\'autre !', null, true); reprendre(); }
      else { const ob = c && objetDe(q, c.c); rate(v.faute === 'centre' ? 'Plante la pointe sur <b>le rocher</b> ou sur <b>la bouée</b>.' : v.faute === 'echange' ? 'Attention, ' + m(f.r) + ', c\'est la distance <b>' + q.objets.find(b => b !== ob).du + '</b> !' : 'Ton cercle a un rayon de ' + m(f.r) + '. Le navire est à combien <b>' + ob.du + '</b> ?'); guide(q); if (L.guides) L.guides = L.guides.filter((_, i) => !q.cercles[i].fait); effacer(f.t, 1500); reprendre(); }
    }
    C.visible = false; L.guides = null; L.occupe = false; L.viser = true; dernierGeste = temps; dire('Super ! Alors, où est le navire ? <b>Touche l\'endroit.</b>', 'oui'); indice('À cet endroit, les deux distances sont bonnes en même temps.');
    for (;;) {
      const p = await new Promise(r => { L.surTouche = r; }); L.surTouche = null; const v = T.recif.juger(q, p); L.mesures = [];
      if (v.ok) { const x = q.croix[v.i]; L.viser = false; L.navire = { x: x.x, y: x.y, k: 0 }; son.jouer('plouf', .8); jet(x.x, x.y, 26, { c: ['#fff', '#aeeaf2'], v: 2.6, vz: 5, g: 9, r: .12, d: .9 }); await anim(800, t => { L.navire.k = t; }, sortie); L.mesures = q.objets.map((b, i) => ({ a: b, b: x, txt: m(q.cercles[i].r), c: i ? '#8fe3ff' : '#ffd34d' })); cr.x = x.x; cr.y = x.y; bravo(pick(['Au croisement, les <b>deux distances</b> sont bonnes !', 'Navire trouvé ! Il est <b>sur les deux cercles</b> à la fois.'])); return; }
      const j = q.objets.map((b, i) => Math.abs(v.d[i] - q.cercles[i].r) < .4); L.mesures = q.objets.map((b, i) => ({ a: b, b: p, txt: m(v.d[i]), c: j[i] ? '#9be36b' : '#ff8a6b', fond: j[i] ? '#e2f7d2' : '#ffd9cf' })); son.jouer('plouf', .5, 1.3); jet(p.x, p.y, 10, { c: '#fff', v: 1.5, vz: 3, g: 9, r: .1, d: .6 });
      rate(j[0] || j[1] ? 'Ici, la distance ' + q.objets[j[0] ? 0 : 1].du + ' est bonne. Mais pas celle <b>' + q.objets[j[0] ? 1 : 0].du + '</b>.' : 'Rien ici. Les deux distances sont fausses.'); if (fautes >= 3) tuto = { type: 'toucher', vers: () => q.croix[0] };
    }
  };
  /* ---------- 6. Le camp : trouver une bonne cachette ---------- */
  SCENES.camp = async function (q, k, o) {
    const cr = L.crabe, ga = objetDe(q, 'garde'), co = objetDe(q, 'coffre'); cr.cache = false; cr.pose = 'repos'; cr.x = q.depart.x; cr.y = q.depart.y; cr.haut = 0; L.garde = { dos: true, al: 1 }; son.jouer('ronfle', .35);
    dire(k === 0 ? 'Glisse-moi dans une bonne cachette. Le compas peut t\'aider !' : pick(['Où je me mets ? Chut…', 'Vite, une cachette !']), null, true); await poserCompas(q); if (k === 0 && o.premiere) tuto = { type: 'glisser', de: () => ({ x: cr.x, y: cr.y - .4 }), vers: () => ({ x: mix(cr.x, 0, .6), y: mix(cr.y, 0, .6) }) };
    indice('Trace le cercle : « moins de », c\'est dedans. « Plus de », c\'est dehors.'); L.prises = (p, T0) => { if (!L.occupe) T0.push({ type: 'crabe', d: ecart(p, { x: cr.x, y: cr.y - .45 }) * .8 }); };
    L.surPrise = (p, w) => { tuto = null; p.dx = cr.x - w.x; p.dy = cr.y - w.y; cr.pose = 'marche'; L.mesures = []; }; L.surBouge = (p, w) => { cr.x = borne(w.x + p.dx, -5.5, 5.5); cr.y = borne(w.y + p.dy, -5.1, 5.6); cr.haut = .25; }; L.surLache = () => { cr.pose = 'repos'; cr.haut = 0; son.jouer('planter', .35, 1.4); if (!L.bouge) { L.bouge = true; } };
    L.surTrace = function f1(f) { L.traces = L.traces.filter(t => dist(t, f) > .05); L.traces.push(f.t); f.t.c = f.centre === 'garde' ? '#ff9d86' : f.centre === 'feu' ? '#ffd34d' : '#8fe3ff'; if (L.traces.length > 3) L.traces.shift(); C.libre = true; L.surTrace = f1; if (!f.centre) dire('Plante la pointe sur un des repères, ce sera plus utile.', null, true); };
    for (;;) {
      await new Promise(r => bouton('#action', 'Je me cache ici !', r)); if (prise) prise = null; if (C.trace) { C.trace = null; son.boucle('craie', 0); } bouton('#action'); L.occupe = true; C.libre = false; tuto = null; L.mesures = []; const v = T.camp.juger(q, cr);
      dire('Chuuut…', null, true); cr.pose = 'repos'; await anim(500, t => { cr.e = 1 - .25 * t; }); await attends(400); if (v.ok || v.cond.c === 'garde') { L.garde.dos = false; son.jouer('oups', .5, .7); await attends(700); }
      if (v.ok) { L.garde.dos = true; L.cle = true; cr.e = 1; C.visible = false; bravo(pick(['Ni vu ni connu ! Toutes les distances sont bonnes.', 'Il n\'a rien vu ! Cachette parfaite.'])); return; }
      cr.e = 1; const ob = objetDe(q, v.cond.c), dd = v.cond.t === '<' ? Math.max(v.d, v.cond.r + .1) : Math.min(v.d, v.cond.r - .1); L.mesures = [{ a: ob, b: { x: cr.x, y: cr.y }, txt: m(dd), c: '#ff8a6b', fond: '#ffd9cf' }];
      rate(v.cond.t === '>' ? 'Il m\'a entendu ! Je suis à ' + m(dd) + ' de lui. Il faut <b>plus de ' + m(v.cond.r) + '</b>.' : 'Trop loin ' + ob.du + ' : ' + m(dd) + '. Il faut <b>moins de ' + m(v.cond.r) + '</b>.'); attends(1600).then(() => { if (L.garde) L.garde.dos = true; });
      if (fautes >= 3) { L.guides = q.conds.map(c => ({ x: objetDe(q, c.c).x, y: objetDe(q, c.c).y, r: c.r })); dire($('#dit').innerHTML + ' Regarde les pointillés.', null, true); } reprendre();
    }
  };
  /* ---------- 7. La porte ronde : la rosace ---------- */
  const COUL = ['#ffcf3f', '#ff6a4a', '#36cdbb', '#ff8dc2', '#4a86ff', '#a06bff'];
  SCENES.porte = async function (q) {
    const cr = L.crabe, Oo = q.objets[0], R = q.r; cr.x = -4.9; cr.y = 5; cr.pose = 'repos'; L.petales = []; L.rosace = true; dire('Place les 6 gemmes en traçant la rosace. D\'abord, le grand cercle !', null, true); await poserCompas(q); indice('La pointe sur le point O, au milieu.'); L.aide = aideCompas(Object.assign({ c: 'O' }, q));
    for (;;) { const f = await unTour(); if (f.centre === 'O' && D.proche(f.r, R)) { son.jouer('juste', .5); break; } rate(f.centre !== 'O' ? 'Plante la pointe sur <b>le point O</b>, au milieu.' : 'Il faut un rayon de <b>' + m(R) + '</b>. Regarde l\'étiquette du compas.'); effacer(f.t, 1100); reprendre(); }
    C.verrou = true; C.muet = true; C.cercleAimant = { x: 0, y: 0, r: R }; C.aimants = []; mission('Garde <b>le même écart</b>. Plante la pointe <b>sur le cercle</b>, et tourne.'); dire('Où tu veux sur le cercle, pour commencer.', 'oui', true); indice('Ne touche plus à l\'écart. La pointe se plante sur le trait.'); L.aide = () => C.aimants.length || Math.abs(dist(C, Oo) - R) > .05 ? { type: 'glisser', de: G => G.pN, vers: () => C.aimants[0] || { x: 0, y: R } } : { type: 'tourner' }; reprendre();
    const centres = [];
    while (centres.length < 6) {
      const f = await unTour(), sur = Math.abs(Math.hypot(f.x, f.y) - R) < .06, bon = sur && (!centres.length || C.aimants.some(a => dist(a, f) < .1));
      if (!bon) { rate(!sur ? 'La pointe doit être <b>sur le cercle</b> du milieu.' : 'Vise un <b>croisement</b> : là où ton dernier cercle coupe le grand.'); effacer(f.t, 900); reprendre(); continue; }
      const i = centres.length; centres.push({ x: f.x, y: f.y }); f.t.c = COUL[i]; const pe = { x: f.x, y: f.y, c: COUL[i], k: 0, i: i }; L.petales.push(pe); anim(700, t => { pe.k = t; }, sortie); son.jouer('juste', .6, .8 + i * .12); jet(f.x, f.y, 16, { c: [COUL[i], '#fff'], v: 3, vz: 3, g: 6, r: .12, d: .9 });
      // les croisements avec le grand cercle, pas encore utilisés
      const A = []; centres.forEach(c => D.croisements(Oo, R, c, R).forEach(p => { if (!centres.some(z => dist(z, p) < .2) && !A.some(z => dist(z, p) < .2)) A.push({ id: 'x' + A.length, x: p.x, y: p.y }); })); C.aimants = A; C.cercleAimant = null;
      if (i === 0) { mission('Même écart ! Plante la pointe <b>au croisement</b> des deux cercles.'); dire('Ça se croise ! Vise un croisement.', 'danse'); indice('Regarde où ton nouveau cercle coupe le grand cercle.'); } else if (i < 5) dire(['', 'Un pétale ! Ça marche !', 'Continue, c\'est magnifique !', 'Plus que deux !', 'Le dernier !'][i], 'oui', i % 2); if (i < 5) reprendre();
    }
    C.visible = false; mission(''); bravo('La rosace est finie ! Tu entends ce bruit ?'); await attends(1500);
  };
  async function tresorFinal() {
    const cr = L.crabe; L.mesures = []; son.jouer('porte', .9, .6); L.tourne = 0; await anim(2300, t => { L.tourne = t * 5; L.eclat = t; }, t => t * t); son.jouer('pieces', .8); L.rosace = false; L.petales = []; L.traces = []; L.puits = 0; jet(0, 0, 60, { c: FETE, v: 7, vz: 6, g: 7, d: 1.6, r: .17 }); await anim(700, t => { L.eclat = 1 - t; L.puits = t; }); L.eclat = 0;
    L.oeuf = { k: 0, casse: 0, sec: 0 }; await anim(1300, t => { L.oeuf.k = t; }, sortie); cr.pose = 'non'; dire('Le trésor de Barbe-Cercle… c\'est un <b>œuf</b> ? Touche-le, pour voir !', 'non'); tuto = { type: 'toucher', vers: () => ({ x: 0, y: -.8 }) };
    for (let i = 0; i < 3; i++) { await new Promise(r => { L.surTouche = p => { if (Math.hypot(p.x, p.y + .8) < 2.6) r(); }; }); L.surTouche = null; tuto = null; son.jouer('verrou', .8, 1.2 + i * .3); jet(0, -1, 8, { c: ['#b6efdc', '#fff'], v: 2, vz: 3, g: 9, r: .1, d: .6 }); await anim(380, t => { L.oeuf.sec = Math.sin(t * 25) * (1 - t) * .16; }); if (i < 2) dire(['Il a bougé !', 'Encore, encore !'][i], 'oui'); }
    L.oeuf.casse = 1; son.jouer('juste', .8); jet(0, -1, 50, { c: ['#b6efdc', '#2f9c86', '#fff'], v: 5, vz: 6, g: 9, r: .15, d: 1.2 }); L.bebe = { k: 0 }; await anim(900, t => { L.bebe.k = t; }, sortie); son.jouer('bulle', .8, 1.3); cr.pose = 'danse'; dire('Un <b>bébé kraken</b> ! Je l\'appelle Bulle. Voilà ce que cherchait le tentacule !', 'danse', true); await suite('Et sa maman ?');
    L.maman = [{ x: -4, y: -2.6, k: 0 }, { x: 3.7, y: -3, k: 0 }]; son.jouer('monstre', .6, .7); await Promise.all(L.maman.map((t, i) => attends(i * 260).then(() => anim(800, k => { t.k = k; }, sortie)))); dire('Elle est là ! Elle veut bien que Bulle parte à l\'aventure avec nous.', 'oui'); await suite('Hourra !');
    const neuf = P.etape < 7; P.etape = 7; const tr = donnerTrouvaille(); garder(); fiche({ image: 'bulle', titre: 'Trésor trouvé !', texte: 'Tu as ouvert la porte ronde. <b>Le grand large</b> t\'attend : des défis toujours différents, et ' + (TROUV.length - P.trouv.length) + ' trouvailles à rapporter.', sous: neuf ? 'Bravo, capitaine !' : 'Encore une fois !', trouv: tr, bouton: 'Voir la carte' }, () => carte(6));
  }

  /* ================= Boucle de dessin ================= */
  const nuance = {}; // versions de nuit des dessins
  function dessinerLieu(dt) {
    const q = L.q, ob = [];
    if (L.rosace) dessinerRosace();
    if (L.puits != null) { const r = 3.4 * L.puits * V.s, d = g.createRadialGradient(X(0), Y(0), 0, X(0), Y(0), Math.max(1, r)); d.addColorStop(0, '#fff6c4'); d.addColorStop(.55, 'rgba(255,214,110,.85)'); d.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = d; g.beginPath(); g.arc(X(0), Y(0), Math.max(1, r), 0, TAU); g.fill(); }
    if (q && q.type === 'geyser') dessinerGeyser(q);
    if (L.couvercle && L.couvercle.h <= 0) couvercle(q.objets[0]);
    if (L.lumiere) lumiere();
    if (q && q.type === 'corde') { craie(() => g.arc(X(0), Y(0), T.corde.R * V.s, 0, TAU), '#fff', .55, .1); }
    if (L.requin && (!q || q.type === 'corde')) { const a = temps / 1500, h = L.chasse, x = h ? h.x + .4 : 2.7 * Math.cos(a), y = h ? h.y + .9 : 2.2 * Math.sin(a), mir = h ? false : Math.sin(a) > 0; g.save(); g.translate(X(x), Y(y)); if (mir) g.scale(-1, 1); g.translate(-X(x), -Y(y)); sprite('requin', x, y, .85, .88); g.restore(); }
    (L.guides || []).forEach(c => { g.save(); g.strokeStyle = '#fff'; g.globalAlpha = .55 + .3 * Math.sin(temps / 250); g.lineWidth = 4; g.setLineDash([2, 11]); g.lineCap = 'round'; g.beginPath(); g.arc(X(c.x), Y(c.y), c.r * V.s, 0, TAU); g.stroke(); g.restore(); });
    (L.traces || []).forEach(dessinerTrace); if (C.trace) dessinerTrace(C.trace); if (L.rosace && !L.tourne && !L.eclat) gemmesRosace();
    // tout ce qui est debout, du plus loin au plus près
    (L.objets || []).forEach(o => ob.push({ y: o.y, f: () => objetDebout(o) }));
    if (q && q.type === 'phare') q.cibles.forEach(b => ob.push({ y: b.y, f: () => cible(b) }));
    if (q && q.type === 'corde') q.pts.forEach(p => ob.push({ y: p.y, f: () => piquet(p) }));
    if (L.trouve) ob.push({ y: L.trouve.y, f: () => { sprite('coffre', L.trouve.x, L.trouve.y - (1 - L.trouve.k) * .9, 1.15 * Math.min(1, L.trouve.k * 2)); } });
    if (L.arete) ob.push({ y: L.arete.y + .01, f: () => tresorIcone(6, L.arete.x, L.arete.y - 1.1 * L.arete.k, 1.3 * L.arete.k) });
    if (L.navire) ob.push({ y: L.navire.y, f: () => sprite('navire', L.navire.x, L.navire.y + .12 * Math.sin(temps / 500), 1.1 * L.navire.k, L.navire.k, .03 * Math.sin(temps / 700)) });
    if (L.tentacule && L.tentacule.k > 0 && L.tentacule.al !== 0) ob.push({ y: L.tentacule.y, f: () => tentacule(L.tentacule) }); (L.maman || []).filter(t => t.k > 0).forEach(t => ob.push({ y: t.y, f: () => tentacule(t, 1.25) }));
    if (L.crabe) ob.push({ y: L.crabe.y + .02, f: () => dessinerCrabe(L.crabe) });
    if (L.oeuf) ob.push({ y: 0, f: () => { sprite(L.oeuf.casse ? 'oeuf1' : 'oeuf0', 0, .5 - (1 - L.oeuf.k) * -.4, 1.15 * L.oeuf.k, L.oeuf.k, L.oeuf.sec); if (L.bebe) dessinerBulle(0, -.1 - 1.1 * L.bebe.k, 1.3 * L.bebe.k); } });
    if (q && q.type === 'corde' && L.lien) { const y = L.lien; ob.push({ y: 5.99, f: () => {} }); corde({ x: y.a.x, y: y.a.y - .32 }, y.vers ? { x: y.b.x, y: y.b.y - .32 } : y.attente ? { x: y.a.x + .5, y: y.a.y + .1 } : y.b, y.tendu ? y.creux || 0 : .25); }
    ob.sort((a, b) => a.y - b.y).forEach(o => o.f());
    if (q && q.type === 'corde') q.pts.forEach(lettrePiquet);
    if (L.ami && L.crabe) dessinerBulle(V.couche ? -5.2 : -4.8, V.couche ? -4.6 : -5.2, .9);
    if (L.vapeur > 0 && q) vapeur(q.objets[0]);
    if (L.couvercle && L.couvercle.h > 0) couvercle(q.objets[0]);
    if (L.brume > 0) brume();
    /* pendant qu'on lit la correction, le compas s'efface : il revient dès qu'on touche l'île */
    g.save(); if (L.mesures && L.mesures.length && C.libre && !prise && !C.trace) g.globalAlpha = .28; dessinerCompas(); g.restore();
    (L.mesures || []).forEach(mesure);
    if (L.cle && L.crabe) tresorCle();
    dessinerGrains(dt); dessinerTuto();
    if (L.eclat > 0) { g.fillStyle = 'rgba(255,248,214,' + L.eclat * .92 + ')'; g.fillRect(0, 0, V.W, V.H); }
  }
  function objetDebout(o) {
    if (o.type === 'geyser') return; if (o.type === 'O') { if (L.rosace) { point(0, 0); lettre('O', X(0) + 17, Y(0) + 15); } return; }
    if (o.type === 'feu') { const l = g.createRadialGradient(X(o.x), Y(o.y - .3), 0, X(o.x), Y(o.y - .3), 3 * V.s), a = .4 + .06 * Math.sin(temps / 90); l.addColorStop(0, 'rgba(255,170,60,' + a + ')'); l.addColorStop(1, 'rgba(255,150,40,0)'); g.fillStyle = l; g.fillRect(X(o.x - 3), Y(o.y - 3.3), 6 * V.s, 6 * V.s); sprite('feu' + Math.floor(temps / 130) % 3, o.x, o.y, 1.15); point(o.x, o.y); return; }
    if (o.type === 'garde') { const d = !L.garde || L.garde.dos, f = d ? 5 + Math.floor(temps / 300) % 4 : 1 + Math.floor(temps / 100) % 4; bete('garde', GA, f, o.x, o.y + .1, Math.max(1.35, 38 / V.s)); if (d) { g.font = police(borne(V.s * .5, 15, 28)); g.fillStyle = '#fff'; g.textAlign = 'center'; for (let i = 0; i < 3; i++) { const k = (temps / 2200 + i / 3) % 1; g.globalAlpha = Math.sin(k * Math.PI) * .9; g.fillText('z', X(o.x + .7 + k * .5), Y(o.y - 1 - k * 1)); } g.globalAlpha = 1; } point(o.x, o.y); return; }
    const y = o.type === 'bouee' ? .05 * Math.sin(temps / 450) : 0; sprite(o.type, o.x, o.y + y, o.type === 'phare' ? .8 : o.type === 'coffre' ? 1.1 : 1); point(o.x, o.y);
  }
  /* le point exact d'où l'on mesure : une croix blanche au pied de l'objet */
  function point(x, y) { if (L.fini && !(L.q && L.q.type === 'porte')) return; const r = borne(V.s * .16, 5, 9), a = X(x), b = Y(y); g.save(); g.lineCap = 'round'; [[6.5, 'rgba(50,25,35,.75)'], [3.2, '#fff']].forEach(k => { g.lineWidth = k[0]; g.strokeStyle = k[1]; g.beginPath(); g.moveTo(a - r, b - r); g.lineTo(a + r, b + r); g.moveTo(a + r, b - r); g.lineTo(a - r, b + r); g.stroke(); }); g.restore(); }
  function lettre(t, x, y) { g.font = police(borne(V.s * .62, 19, 34)); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#4a2c14'; g.strokeText(t, x, y); g.fillStyle = '#fff'; g.fillText(t, x, y); }
  function piquet(p) {
    const vise = L.lien && (L.lien.a === p || L.lien.vers === p); if (vise) { g.fillStyle = 'rgba(255,220,90,.55)'; g.beginPath(); g.arc(X(p.x), Y(p.y - .3), .75 * V.s, 0, TAU); g.fill(); } sprite('piquet', p.x, p.y + .1, vise ? 1.15 : 1);
  }
  function lettrePiquet(p) {
    const d = p.id === 'O' ? { x: .62, y: .3 } : { x: p.x / T.corde.R * .82, y: p.y / T.corde.R * .82 - (p.y < 0 ? .22 : -.05) }; lettre(p.id, X(p.x + d.x), Y(p.y + d.y));
  }
  function tresorIcone(i, x, y, e) { const s = images.trouvailles; if (!s.ok || e <= 0) return; const w = Math.max(1.1 * V.s, 34) * e; g.drawImage(s, i % 6 * 120, Math.floor(i / 6) * 120, 120, 120, X(x) - w / 2, Y(y) - w / 2, w, w); }
  function tresorCle() { tresorIcone(5, L.crabe.x, L.crabe.y - 2 - .12 * Math.sin(temps / 300), 1); }
  function tentacule(t, e) { const f = Math.floor(temps / 170) % 6; g.save(); g.beginPath(); g.rect(X(t.x) - 6 * V.s, Y(t.y) - 8 * V.s, 12 * V.s, 8 * V.s + .18 * V.s); g.clip(); sprite('tentacule' + f, t.x, t.y + (1 - t.k) * 4, .82 * (e || 1)); g.restore(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.beginPath(); g.ellipse(X(t.x + .02), Y(t.y + .02), .62 * V.s * (1 + .08 * Math.sin(temps / 200)), .26 * V.s, 0, 0, TAU); g.stroke(); }
  function dessinerGeyser(q) { const c = q.objets[0]; if (L.vapeur < .9 || L.couvercle || L.fini) sprite('cratere', c.x, c.y, q.r / 1.95, borne((1 - (L.vapeur > 1 ? 1 : L.vapeur)) * 4, L.couvercle ? 1 : 0, 1)); if (!L.fini) point(c.x, c.y); }
  function vapeur(c) { const n = L.vapeur; if (Math.random() < .5 * n) jet(c.x + (Math.random() - .5) * 1.2, c.y + (Math.random() - .5), 1, { c: 'rgba(255,255,255,.26)', doux: 1, v: .9, vz: 2.4 * n, r: .7, gros: 1.1, d: 1.9 }); [0, 1, 2, 3, 4, 5, 6].forEach(i => { const a = i * .9 + temps / 2600, r = i ? 1.5 + .35 * Math.sin(temps / 900 + i) : 0, x = X(c.x + r * Math.cos(a)), y = Y(c.y + r * .85 * Math.sin(a)), t = 1.7 * V.s, d = g.createRadialGradient(x, y, 0, x, y, t); d.addColorStop(0, 'rgba(255,255,255,' + .3 * Math.min(1, n) + ')'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.beginPath(); g.arc(x, y, t, 0, TAU); g.fill(); }); point(c.x, c.y); }
  function couvercle(c) { const w = L.couvercle, ombre = Math.max(0, 1 - w.h / 9); g.fillStyle = 'rgba(30,20,50,' + .25 * ombre + ')'; g.beginPath(); g.arc(X(c.x), Y(c.y), Math.max(0, w.r * V.s * (.7 + .3 * ombre)), 0, TAU); g.fill(); sprite('couvercle', c.x, c.y - w.h, w.r / 2.03, w.al, w.rot); }
  function lumiere() {
    const l = L.lumiere, r = Math.max(1, l.r * l.k * V.s), x = X(l.x), y = Y(l.y); g.save(); g.globalCompositeOperation = 'lighter'; const d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, 'rgba(255,226,130,.75)'); d.addColorStop(.7, 'rgba(150,170,110,.5)'); d.addColorStop(1, 'rgba(110,150,130,.45)'); g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = '#fff0a8'; g.lineWidth = Math.max(4, .14 * V.s); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  }
  function cible(b) { const v = 1 - L.brume; if (v <= .02) return; const l = L.lumiere, dedans = l && b.d <= l.r + .01, y = .08 * Math.sin(temps / 480 + b.ph); g.save(); g.globalAlpha = v; const n = b.type === 'barque' ? 'barque' : 'requin', e = b.type === 'barque' ? 1.05 : .82; sprite(n, b.x + (n === 'requin' ? .1 * Math.sin(temps / 600) : 0), b.y + y, e); if (!dedans) { g.globalAlpha = v * .62; nuit(n, b.x, b.y + y, e); } else if (n === 'barque') { g.globalAlpha = v; bete('pinceau', CR, 16 + Math.floor(temps / 80) % 8, b.x, b.y + y - .05, .62); } g.restore(); }
  function nuit(n, x, y, e) { // même dessin, bleu nuit
    if (!nuance[n]) { const a = O[n], c = document.createElement('canvas'); c.width = a[2]; c.height = a[3]; const h = c.getContext('2d'); h.drawImage(images.objets, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#0c2f6e'; h.fillRect(0, 0, a[2], a[3]); nuance[n] = c; }
    const a = O[n], k = V.s / a[6] * e; g.drawImage(nuance[n], X(x) - a[4] * k, Y(y) - a[5] * k, a[2] * k, a[3] * k);
  }
  const NUEES = Array.from({ length: 17 }, (_, i) => ({ a: i * 2.4, r: 1.7 + (i % 5) * 1.05, t: 1.5 + (i % 3) * .5 }));
  function brume() { const c = L.q.objets[0]; NUEES.forEach((n, i) => { const a = n.a + temps / 9000 * (i % 2 ? 1 : -1), x = X(c.x + n.r * Math.cos(a) * 1.05), y = Y(c.y + n.r * Math.sin(a)), t = n.t * V.s * 1.25, d = g.createRadialGradient(x, y, 0, x, y, t); d.addColorStop(0, 'rgba(196,212,240,' + .34 * L.brume + ')'); d.addColorStop(1, 'rgba(196,212,240,0)'); g.fillStyle = d; g.beginPath(); g.arc(x, y, t, 0, TAU); g.fill(); }); }
  const gemmesRosace = () => L.petales.forEach(p => tresorIcone(p.i, p.x * .56, p.y * .56, .95 * p.k));
  function dessinerRosace() {
    const R = L.q ? L.q.r : 3; g.save(); g.translate(X(0), Y(0)); if (L.tourne) g.rotate(L.tourne); g.translate(-X(0), -Y(0));
    L.petales.forEach(p => { g.save(); g.beginPath(); g.arc(X(0), Y(0), R * V.s, 0, TAU); g.clip(); g.globalAlpha = .55 * p.k; g.globalCompositeOperation = 'multiply'; g.fillStyle = p.c; g.beginPath(); g.arc(X(p.x), Y(p.y), R * V.s, 0, TAU); g.fill(); g.restore(); });
    if (L.tourne || L.eclat) (L.traces || []).forEach(dessinerTrace);
    if (L.tourne || L.eclat) gemmesRosace(); g.restore()
  }
  function dessinerCarte() {
    // le chemin, en pointillés
    const N = noeuds(); g.save(); g.lineCap = 'round'; for (let i = 0; i < Math.min(N.length, 7) - 1; i++) { const a = N[i], b = N[i + 1], fait = i < P.etape; g.strokeStyle = 'rgba(70,35,20,.5)'; g.lineWidth = fait ? 8 : 6; g.setLineDash([1, 13]); const mx = (a.x + b.x) / 2 + (i % 2 ? -1 : 1), my = (a.y + b.y) / 2; [[g.lineWidth, 'rgba(70,35,20,.55)'], [g.lineWidth - 3, fait ? '#ffd34d' : '#fff']].forEach(k => { g.lineWidth = k[0]; g.strokeStyle = k[1]; g.beginPath(); g.moveTo(X(a.x), Y(a.y)); g.quadraticCurveTo(X(mx), Y(my), X(b.x), Y(b.y)); g.stroke(); }); } g.restore();
    if (P.etape >= 7) { tentacule({ x: 5.6, y: 3.9, k: 1 }, .8); }
    if (P.etape >= 7) dessinerBulle(L.crabe.x + 1.7, L.crabe.y - .6, 1);
  }
  function boucle(t) {
    const dt = Math.min(50, t - (boucle.t || t)); boucle.t = t; avancer(dt * essai.vitesse); g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); g.clearRect(0, 0, V.W, V.H); g.imageSmoothingQuality = 'high';
    if (ecran === 'carte') { dessinerCarte(); const h = L.crabe; cH(h); dessinerGrains(dt); } else dessinerLieu(dt);
    tetePinceau(); requestAnimationFrame(boucle);
  }
  /* sur la carte, Pinceau est au-dessus des boutons : il a son propre petit dessin */
  function cH(c) { if (!c) return; const e = $('#marcheur'), p = POSES[c.pose], f = p[0] + Math.floor(temps / 1000 * p[2]) % p[1], h = Math.max(1.75 * V.s, 40), k = h / CR[4]; e.style.width = CR[0] * k + 'px'; e.style.height = CR[1] * k + 'px'; e.style.transform = 'translate(' + (X(c.x) - CR[2] * k) + 'px,' + (Y(c.y - c.haut) - CR[3] * k) + 'px)'; e.style.backgroundPosition = f % 8 / 7 * 100 + '% ' + Math.floor(f / 8) / 5 * 100 + '%'; }

  /* ================= Le carnet ================= */
  function carnet() {
    const e = $('#fiche'); e.innerHTML = '<div class="feuille large"><button type="button" class="fermer" aria-label="Fermer"><i class="ic ic5"></i></button><h2>Le carnet de Pinceau</h2><div class="savoirs">' + LIEUX.slice(0, 6).map((l, i) => i < P.etape ? '<div><i class="gemme prise" style="' + styleTrouv(i) + '"></i><p><b class="t">' + l.savoir[0] + '</b>' + l.savoir[1] + '</p></div>' : '<div class="vide"><i class="gemme" style="' + styleTrouv(i) + '"></i><p>Il manque cette gemme.</p></div>').join('') + '</div><h3>Mes trouvailles : ' + P.trouv.length + ' sur ' + TROUV.length + '</h3><div class="vitrine">' + TROUV.map((t, i) => '<button type="button" class="' + (P.trouv.indexOf(i) >= 0 ? '' : 'vide') + '" data-i="' + i + '" aria-label="' + (P.trouv.indexOf(i) >= 0 ? t[0] : 'Pas encore trouvé') + '"><i class="gemme" style="' + styleTrouv(6 + i) + '"></i></button>').join('') + '</div><p class="legende" aria-live="polite">' + (P.trouv.length ? 'Touche une trouvaille.' : 'Chaque étape en cache une.') + '</p></div>';
    e.hidden = false; e.querySelector('.fermer').onclick = () => { son.jouer('clic', .6); e.hidden = true; }; e.querySelectorAll('.vitrine button').forEach(b => b.onclick = () => { const i = +b.dataset.i; son.jouer('clic', .5); e.querySelector('.legende').innerHTML = P.trouv.indexOf(i) >= 0 ? '<b>' + TROUV[i][0] + '.</b> « ' + TROUV[i][1] + ' »' : 'Pas encore trouvée !'; }); e.querySelector('.fermer').focus({ preventScroll: true });
  }
  function peindreSon() { $('#btnSon').setAttribute('aria-pressed', P.son); $('#btnSon').setAttribute('aria-label', P.son ? 'Couper le son' : 'Remettre le son'); $('#btnSon i').className = 'ic ' + (P.son ? 'ic2' : 'ic3'); }
  $('#btnSon').onclick = () => { P.son = !P.son; garder(); son.ouvrir(); son.regler(); peindreSon(); son.jouer('clic', .6); };
  $('#btnCarnet').onclick = () => { son.ouvrir(); son.jouer('clic', .6); carnet(); };
  $('#btnRetour').onclick = () => { son.ouvrir(); son.jouer('clic', .6); carte(); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('#fiche .fermer') && !$('#fiche').hidden) $('#fiche').hidden = true; });
  document.addEventListener('pointerdown', () => son.ouvrir(), true);
  document.addEventListener('visibilitychange', () => son.veille(document.hidden));
  addEventListener('resize', mesurer); addEventListener('orientationchange', () => setTimeout(mesurer, 200));

  const essai = window.__ile = { vitesse: 1, fautes: () => fautes, get L() { return L; }, C: C, V: V, P: P, X: X, Y: Y, geo: geo, son: son, get jeton() { return jeton; }, get ecran() { return ecran; }, get prise() { return prise; }, get grains() { return grains.length; } };
  peindreSon(); if (window.mlSonAuLancement) window.mlSonAuLancement(son.ouvrir);
  const lancer = () => { mesurer(); carte(); requestAnimationFrame(boucle); document.body.classList.add('pret'); };
  Promise.race([Promise.all(ATT.map(i => i.pret).concat(document.fonts ? document.fonts.ready : [])), new Promise(r => setTimeout(r, 4000))]).then(lancer);
})();
