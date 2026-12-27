// Le moteur commun des autres sports : temps, caméra, visée, score, puis le déroulement d'une partie.
import * as T from 'three';
import * as S from './scene.js';
import { V } from './scene.js';
import * as TR from './terrains.js';
import { tennis } from './tennis.js';
import { foot } from './foot.js';
import { bowling } from './bowling.js';
import { arc } from './arc.js';

export const SPORTS = {
  basket: { nom: 'Basket', qui: 'malik', lieu: 'La Cage', idee: 'Les ensembles de nombres' },
  tennis: { nom: 'Tennis', qui: 'lya', lieu: 'Le court de la rue Haute', idee: 'Renvoyer dans la bonne zone' },
  foot: { nom: 'Foot', qui: 'noor', lieu: 'Le city-stade', idee: 'Tirer là où personne ne couvre' },
  bowling: { nom: 'Bowling', qui: 'malik', lieu: 'Le Garage', idee: 'Choisir la bonne boule' },
  arc: { nom: 'Tir à l’arc', qui: 'sacha', lieu: 'Le toit de la tour Sud', idee: 'Traquer un nombre au centième' }
};
// Défis : [clé, nom, ce qu'il faut faire, bronze, argent, or, unité] ; m : épreuve de basket correspondante
export const DEFIS = {
  basket: [{ k: 'b7', m: 7, nom: 'Duel sur la ligne', sous: 'Un ballon peut prendre trois paniers', p: [300, 600, 900], u: 'points' }, { k: 'b1', m: 1, nom: 'Ça bouge', sous: 'Trois ballons, trois paniers en mouvement', p: [800, 1500, 2400], u: 'points' }, { k: 'b4', m: 4, nom: 'La craie', sous: 'Trace le panier toi-même', p: [500, 900, 1300], u: 'points' }, { k: 'b5', m: 5, nom: 'La panne', sous: 'Deux paniers dans le noir', p: [500, 900, 1300], u: 'points' }, { k: 'b3', m: 3, nom: 'Le mur', sous: 'Contre les tirs qui n’ont rien à faire là', p: [500, 900, 1300], u: 'points' }],
  tennis: [{ k: 't1', nom: 'Terrain miné', sous: 'Éteins les six zones avec le moins de balles possible', p: [12, 9, 7], u: 'balles', moins: 1 }, { k: 't2', nom: 'L’échange sans fin', sous: 'Tiens le plus longtemps possible, sans aucune erreur', p: [5, 10, 16], u: 'échanges' }],
  foot: [{ k: 'f1', nom: 'Trou de souris', sous: 'Huit tirs, et presque aucune place libre', p: [4, 6, 8], u: 'buts' }, { k: 'f2', nom: 'Dernier rempart', sous: 'Garde le but jusqu’à la troisième erreur', p: [5, 10, 16], u: 'arrêts' }],
  bowling: [{ k: 'q1', nom: 'Une seule boule', sous: 'Une boule par jeu : strike, ou rien. Trois ratés et c’est fini', p: [4, 8, 12], u: 'strikes' }, { k: 'q2', nom: 'Boules à crochets', sous: 'Huit jeux avec des boules-intervalles', p: [4, 6, 8], u: 'strikes' }],
  arc: [{ k: 'a1', nom: 'La loupe', sous: 'Un seul nombre, dix flèches : va le plus loin possible', p: [2, 3, 4], u: 'décimales' }, { k: 'a2', nom: 'Les grandes racines', sous: 'Dix flèches, dix racines : entre quels entiers sont-elles ?', p: [5, 8, 10], u: 'flèches' }]
};
export const medaille = (d, x) => x === undefined || x === null ? 0 : d.p.filter(p => d.moins ? x <= p : x >= p).length;

export function sports(C) {
  const { $, son } = C; let g = 0, fonctions = [], actif = null, vit = 1, vise = null, choixEnCours = null, vue = { o: V(0, 2, 10), c: V(0, 1, 0), dx: 0, dy: 0 }, vueV = { o: V(0, 2, 10), c: V(0, 1, 0), dx: 0, dy: 0 }, secousse = 0, score = [0, 0], jauge = null, traine = [];
  const po = () => C.L / C.H < .8, bas = () => C.H < 480 && !po(), lisse = x => (x = Math.min(1, Math.max(0, x)), x * x * (3 - 2 * x));
  const K = {
    $, S, V, T, TR: Object.fromEntries(Object.entries(TR).map(([k, f]) => [k, k === 'modele' || k === 'objet' ? (...x) => { const moi = g; return new Promise((ok, ko) => f(...x).then(r => moi === g && ok(r), ko)); } : f])), son, C, po, bas, lisse, get L() { return C.L; }, get H() { return C.H; }, get J() { return C.J; }, get lui() { return C.pnj[actif.qui]; }, get qui() { return actif.qui; }, get niv() { return actif.niveau; }, get opt() { return actif; }, get terrain() { return TR.lieu(); }, pop: C.pop, mots: C.mots, nb: C.nb, ecran: C.ecran, video: C.video, succes: C.succes, P: C.P,
    // chaque attente est liée à la partie : si on quitte, la suite ne se fait jamais
    anime: (d, f) => new Promise(r => { let t = 0; const moi = g; fonctions.push(dt => { if (moi !== g) return true; t += dt * vit; const s = Math.min(1, t / d); f && f(s, t); if (s >= 1) { r(); return true; } }); }),
    pause: d => K.anime(d), tousLes: f => { const moi = g; let stop = false; fonctions.push(dt => { if (stop || moi !== g) return true; f(dt * vit); }); return () => { stop = true; }; },
    attendre: p => new Promise(r => { const moi = g; p.then(x => { if (moi === g) r(x); }); }),
    get vitesse() { return vit; }, set vitesse(x) { vit = x; }, secouer: x => { secousse = C.calme() ? 0 : x; }, get enJeu() { return g; },
    // cadrage : la boîte (largeur l, hauteur h) autour du point c tient entre les bandeaux du haut et du bas, en pixels
    cadre({ c, dir, l, h, haut = 96, bas: b = 120, gauche = 0, net }) { const tn = Math.tan(S.camera.fov * Math.PI / 360), uh = Math.max(.3, 1 - (haut + b) / C.H), ul = Math.max(.3, 1 - gauche / C.L), d = Math.max(l / 2 / (tn * C.L / C.H * ul), h / 2 / (tn * uh)); vue.c.set(...c); vue.o.set(...dir).normalize().multiplyScalar(d).add(vue.c); vue.dy = (b - haut) / 2; vue.dx = -gauche / 2; vue.refaire = () => K.cadre({ c, dir, l, h, haut, bas: b, gauche }); if (net) K.net(); },
    camera(o, c, net) { vue.o.set(...o); vue.c.set(...c); vue.dx = vue.dy = 0; vue.refaire = null; if (net) K.net(); },
    net() { vueV.o.copy(vue.o); vueV.c.copy(vue.c); vueV.dx = vue.dx; vueV.dy = vue.dy; },
    coupe: C.coupe, get oeil() { return vue.o; },
    // textes
    dire: async (t, b, h, q) => { const v = vit; vit = 0; await K.attendre(C.dire(t, b, h, q || 'nadia')); vit = v; },
    enonce(html) { const e = $('enonce'); e.hidden = !html; e.innerHTML = html || ''; }, barre(html) { const e = $('sBarre'); e.hidden = !html; e.innerHTML = html || ''; return e; }, consigne(t, h) { const e = $('sConsigne'); e.hidden = !t; e.className = h || ''; e.textContent = t || ''; }, fiche(n, t, h) { const e = $('sConsigne'); e.hidden = false; e.className = h || ''; e.innerHTML = `<b class="bal">${C.nb(n.t)}</b><span>${C.mots(t)}</span>`; },
    score(a, b, nom, val) { const [x, y] = score; score = [a, b]; C.score(a, b, nom, val, a !== x && x !== null, b !== y && y !== null); }, visage: C.visage,
    juste(quoi) { actif.justes++; C.compter('justes', 1); quoi && C.compter(quoi, 1); actif.suite++; if (actif.suite === 5) K.succes('serie5'); if (actif.suite === 10) K.succes('serie10'); if (actif.suite % 3 === 0) K.fete(); }, faute(n) { actif.suite = 0; actif.erreurs.push(n); C.retenir(n); }, fete() { S.acclamer(); son.jouer('foule', .55); },
    ralenti: async f => { vit = 0; $('voile').classList.add('ralenti'); await K.pauseVraie(.5); $('voile').classList.remove('ralenti'); await K.attendre(f()); vit = 1; }, pauseVraie: d => new Promise(r => { const moi = g; let t = 0; fonctions.push(dt => { if (moi !== g) return true; if ((t += dt) >= d) { r(); return true; } }); }),
    // choisir une cible dans le décor : [{ pts: [Vector3], survol(on) }] ; clavier : flèches puis espace
    choisir: (cibles, o = {}) => new Promise(r => { const moi = g; vise = o.debut ?? null; choixEnCours = { cibles, fin: i => { if (moi !== g) return; choixEnCours = null; cibles.forEach(c => c.survol?.(false)); C.curseur(''); son.jouer('clic', .4); r(i); }, colonnes: o.colonnes || cibles.length }; }), annulerChoix() { choixEnCours?.cibles.forEach(c => c.survol?.(false)); choixEnCours = null; },
    // un geste continu : { debut(x,y), glisse(x,y), fin(x,y), touche(code) }
    geste(o) { actif.geste = o; }, sol: (x, y, h = 0) => rayon(x, y, new T.Plane(V(0, 1, 0), -h)), mur: (x, y, z) => rayon(x, y, new T.Plane(V(0, 0, 1), -z)),
    // cercle qui se referme : renvoie l'écart (en secondes) entre l'appui et l'instant voulu
    frapper: (p, d, ref = 0) => new Promise(r => { const moi = g, t0 = { t: 0 }; jauge = { p, d, t: 0 }; const fin = e => { if (moi !== g) return; jauge = null; $('anneau').style.opacity = 0; actif.geste = null; r(e); }; fonctions.push(dt => { if (moi !== g || !jauge) return true; t0.t += dt * vit; jauge.t = t0.t; if (t0.t > d + .3) { fin(1); return true; } }); K.geste({ debut: () => t0.t > .08 && fin(t0.t - d + ref), touche: c => c === 'Space' && fin(t0.t - d) }); }),
    trait(pts, coul = '#fff') { traine.forEach((m, i) => { const p = pts?.[i]; m.visible = !!p; if (p) { m.position.copy(p); m.material.color.set(coul); } }); },
    personne(p, x, z, ry, geste, o) { p.o.visible = true; p.o.position.set(x, 0, z); p.o.rotation.y = ry; p.retour = 0; if (geste) p.jouer(geste, o); return p; }, vers: (a, b) => Math.atan2(a.x - b.x, a.z - b.z),
    balle(geo, tex, o = {}) { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: .6, emissive: '#fff', emissiveMap: tex, emissiveIntensity: .3, ...o })); m.castShadow = true; S.scene.add(m); actif.jeter.push(m); return m; }, jeter(m) { S.scene.remove(m); m.material?.map?.dispose(); m.material?.dispose?.(); }, ajouter(o) { S.scene.add(o); actif.jeter.push(o); return o; }
  };
  const ray = new T.Raycaster(); function rayon(x, y, plan) { ray.setFromCamera({ x: x / C.L * 2 - 1, y: 1 - y / C.H * 2 }, S.camera); return ray.ray.intersectPlane(plan, V()); }
  const jeux = { tennis: tennis(K), foot: foot(K), bowling: bowling(K), arc: arc(K) };
  const proche = (x, y) => { let m = Math.max(70, Math.min(C.L, C.H) * .13), r = null; choixEnCours.cibles.forEach((c, i) => c.pts.forEach(p => { const [a, b, z] = C.ecran(p), d = Math.hypot(a - x, b - y); if (z < 1 && d < m) { m = d; r = i; } })); return r; };
  const survoler = i => { if (vise === i) return; const l = choixEnCours.cibles; if (vise !== null) l[vise]?.survol?.(false); vise = i; if (i !== null) l[i].survol?.(true); C.curseur(i === null ? '' : 'pointer'); };

  // --- déroulement : installer le lieu, jouer, rendre le résultat
  async function lancer(o) {
    quitter(); const moi = ++g; actif = { justes: 0, suite: 0, erreurs: [], jeter: [], geste: null, ...o }; vit = 1; score = [null, null]; $('tableau').hidden = false; C.adversaire(o.defi ? null : o.qui);
    if (!traine.length) traine = Array.from({ length: 20 }, (_, i) => { const m = new T.Mesh(new T.SphereGeometry(.065, 10, 8), new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .9, depthTest: false })); m.renderOrder = 9; m.visible = false; S.scene.add(m); return m; });
    const att = setTimeout(() => { $('attente').hidden = false; }, 250); const lieu = await TR.aller(o.sport); clearTimeout(att); $('attente').hidden = true; if (moi !== g) return null; for (const k in C.pnj) C.pnj[k].o.visible = false; S.venir(o.foule ?? 8, lieu.public); C.coupe();
    const r = await jeux[o.sport](actif); if (moi !== g) return null; menage(); return { ...r, justes: actif.justes, erreurs: actif.erreurs };
  }
  function menage() { choixEnCours = null; jauge = null; vise = null; if (actif) actif.geste = null; $('anneau').style.opacity = 0; $('sBarre').hidden = $('sConsigne').hidden = $('enonce').hidden = true; traine.forEach(m => { m.visible = false; }); C.curseur(''); }
  function quitter() { g++; fonctions = []; menage(); if (actif) { for (const m of actif.jeter) K.jeter(m); for (const p of [C.J, ...Object.values(C.pnj)]) { p.apres = null; p.lacher(0); p.lacher(1); p.o.position.y = 0; p.o.rotation.z = 0; p.regard = null; p.poing = .3; } actif = null; } $('attente').hidden = true; TR.quitter(); S.camera.clearViewOffset(); }

  function maj(dt, vrai, pause) {
    if (!actif) return; if (!pause) { const la = fonctions; fonctions = []; const reste = la.filter(f => !f(dt)); if (!actif) return; fonctions = [...reste, ...fonctions]; const l = [C.J, ...Object.values(C.pnj)]; for (const p of l) if (p.o.visible) { if (p.retour > 0 && (p.retour -= dt * vit) <= 0) p.jouer('attente', { fondu: .4, debut: Math.random() * 3 }); p.maj(dt * Math.max(vit, .001)); } }
    const k = 1 - Math.exp(-vrai * 4.5); vueV.o.lerp(vue.o, k); vueV.c.lerp(vue.c, k); vueV.dx += (vue.dx - vueV.dx) * k; vueV.dy += (vue.dy - vueV.dy) * k; secousse = Math.max(0, secousse - vrai); const c = S.camera, t = performance.now() / 1000; c.position.copy(vueV.o); c.position.x += Math.sin(t * 71) * secousse * .2; c.position.y += Math.cos(t * 57) * secousse * .15; c.lookAt(vueV.c); c.setViewOffset(C.L, C.H, vueV.dx, vueV.dy, C.L, C.H); c.updateMatrixWorld();
    if (jauge) { const [x, y] = C.ecran(typeof jauge.p === 'function' ? jauge.p() : jauge.p), A = $('anneau'), s = Math.max(0, 1 - jauge.t / jauge.d), bon = Math.abs(jauge.t - jauge.d) < .13; A.style.opacity = 1; A.style.transform = `translate(${x - 60}px,${y - 60}px)`; A.firstElementChild.style.transform = `scale(${1 + s * 2.2})`; A.classList.toggle('bon', bon); }
  }
  const occupe = () => !actif || C.bloque() || C.video.ouvert;
  const E = {
    lancer, quitter, maj, jeux, K, get actif() { return actif; }, retailler() { vue.refaire?.(); K.net(); actif?.retailler?.(); },
    appui(x, y) { if (occupe()) return; if (choixEnCours) { const i = proche(x, y); survoler(i); if (i !== null) choixEnCours.fin(i); return; } actif.geste?.debut?.(x, y); },
    glisse(x, y, souris) { if (occupe()) return; if (choixEnCours) { if (souris) survoler(proche(x, y)); return; } actif.geste?.glisse?.(x, y, souris); }, lache(x, y) { if (!actif || C.bloque()) return; actif.geste?.fin?.(x, y); },
    touche(e) { if (occupe()) return; const c = e.code, d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 }[c]; if (choixEnCours) { const n = choixEnCours.cibles.length, k = choixEnCours.colonnes; if (d) { e.preventDefault(); let i = vise ?? -1; i = i < 0 ? 0 : Math.abs(d) === 1 ? (i + d + n) % n : (i + d / 2 * k + n * k) % n; survoler(i); } const m = /^(Digit|Numpad)([1-9])$/.exec(c); if (m && m[2] <= n) survoler(m[2] - 1); if ((c === 'Space' || c === 'Enter') && vise !== null) { e.preventDefault(); if (!e.repeat) choixEnCours.fin(vise); } return; } if (actif.geste?.touche) { if (d || c === 'Space') e.preventDefault(); if (!e.repeat || d) actif.geste.touche(c); } }, relache(e) { if (!occupe()) actif.geste?.relache?.(e.code); },
    essai: { choix: () => choixEnCours && choixEnCours.cibles, prendre: i => choixEnCours.fin(i) }
  };
  return E;
}
