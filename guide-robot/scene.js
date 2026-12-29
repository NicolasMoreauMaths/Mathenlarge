/* scene.js — Guide le robot : le plateau en 3D (three.js), le robot et ses animations.
   Modèles : Platformer Kit de Kenney, robot animé de Quaternius (CC0). Voir licences.txt. */
import * as T from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { lireTerrain, DIRS } from './moteur.js';

const ICI = new URL('.', import.meta.url).href;
const doux = t => t * t * (3 - 2 * t);
function hasard(txt) { let h = 9; for (const x of String(txt)) h = Math.imul(h ^ x.charCodeAt(0), 387420489); return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; }; }

export async function creerScene(boite, { damier = false } = {}) {
  const rendu = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap;
  rendu.toneMapping = T.NeutralToneMapping; rendu.toneMappingExposure = 1;
  boite.prepend(rendu.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 200);
  scene.add(new T.HemisphereLight(0xffffff, 0x86a6b0, 1.35));
  const soleil = new T.DirectionalLight(0xfff1d6, 2.3); soleil.castShadow = true; soleil.shadow.mapSize.set(1536, 1536); soleil.shadow.bias = -.0006; soleil.shadow.normalBias = .03; soleil.shadow.radius = 4; scene.add(soleil, soleil.target);

  const charger = u => new GLTFLoader().loadAsync(ICI + 'modeles/' + u);
  const [decor, rob] = await Promise.all([charger('decor.glb'), charger('robot.glb')]);
  decor.scene.updateMatrixWorld(true);
  const pieces = {}; decor.scene.children.forEach(o => { pieces[o.name] = o; });

  /* la mer, à facettes comme le reste */
  const temps = { value: 0 }, eau = new T.Mesh(new T.PlaneGeometry(90, 90, 90, 90).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x2fa9cc, roughness: .35, metalness: .05, flatShading: true }));
  eau.material.onBeforeCompile = s => { s.uniforms.uT = temps; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.y += .045*sin(position.x*1.7+uT)+.045*sin(position.z*2.1-uT*.8+position.x);'); };
  eau.position.y = -.42; eau.receiveShadow = true; scene.add(eau);
  scene.fog = new T.Fog(0xbfe6f2, 26, 60);

  /* ── robot ── */
  const robot = new T.Group(), corps = rob.scene; robot.add(corps); scene.add(robot);
  corps.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; if (o.material.name === 'Main') o.material.color.set(0xff8a1f); if (o.material.name === 'Grey') o.material.color.set(0xd9dde6); o.material.metalness = .05; o.material.roughness = .55; } });
  corps.updateMatrixWorld(true);
  const bb = new T.Box3().setFromObject(corps, true), ech = .98 / (bb.max.y - bb.min.y); corps.scale.multiplyScalar(ech); corps.position.y = -bb.min.y * ech;
  const mix = new T.AnimationMixer(corps), actes = {}; rob.animations.forEach(a => { actes[a.name] = mix.clipAction(a); });
  let acte = null;
  function jouerActe(nom, { vite = 1, une = false, fondu = .15 } = {}) {
    const a = actes[nom]; if (!a) return; a.timeScale = vite;
    if (acte === a && !une) return;
    a.reset(); a.setLoop(une ? T.LoopOnce : T.LoopRepeat, Infinity); a.clampWhenFinished = une; a.fadeIn(fondu).play();
    if (acte && acte !== a) acte.fadeOut(fondu); acte = a;
  }

  /* ── plateau ── */
  let plateau = new T.Group(); scene.add(plateau);
  let m = null, items = {}, marques = {}, dessus = false, haut = 0;
  function poserPiece(nom, r, c, o = {}) {
    const g = new T.Group(), p = pieces[nom].clone(true); g.add(p); g.position.set(c, o.y || 0, r); if (o.tour) g.rotation.y = o.tour; if (o.e) g.scale.setScalar(o.e);
    g.traverse(x => { if (x.isMesh) { x.castShadow = o.ombre !== false; x.receiveShadow = true; } }); plateau.add(g); return g;
  }
  function serie(nom, places, damier) { // beaucoup de fois la même pièce, en un seul dessin
    if (!places.length) return;
    pieces[nom].traverse(x => {
      if (!x.isMesh) return; const i = new T.InstancedMesh(x.geometry, x.material, places.length), a = new T.Matrix4();
      places.forEach(([r, c, y], k) => i.setMatrixAt(k, a.makeTranslation(c, y, r).multiply(x.matrixWorld)));
      if (damier) places.forEach(([r, c], k) => i.setColorAt(k, new T.Color((r + c) % 2 ? 0xffffff : 0xb9b4c4))); // une case sur deux plus foncée, pour compter
      i.castShadow = i.receiveShadow = true; i.frustumCulled = false; plateau.add(i);
    });
  }
  const texture = (w, h, dessin) => { const k = document.createElement('canvas'); k.width = w; k.height = h; dessin(k.getContext('2d')); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const carre = texture(128, 128, x => { x.fillStyle = 'rgba(255,255,255,.62)'; x.strokeStyle = '#fff'; x.lineWidth = 11; x.beginPath(); x.roundRect(10, 10, 108, 108, 26); x.fill(); x.stroke(); });
  const geoMarque = new T.PlaneGeometry(.92, .92).rotateX(-Math.PI / 2);
  function marquer(r, c, couleur) {
    const k = r + ',' + c; if (marques[k]) { plateau.remove(marques[k]); marques[k].material.dispose(); delete marques[k]; }
    if (!couleur) return;
    const q = new T.Mesh(geoMarque, new T.MeshBasicMaterial({ map: carre, color: couleur, transparent: true, depthWrite: false, toneMapped: false })); q.position.set(c, .025, r); q.renderOrder = 1; plateau.add(q); marques[k] = q;
  }
  function effacerMarques() { Object.keys(marques).forEach(k => { const [r, c] = k.split(',').map(Number); marquer(r, c, null); }); }

  function monter(terrain, monde, graine) {
    arreter();
    m = terrain.cases ? terrain : lireTerrain(terrain);
    plateau.traverse(o => { if (o.userData.jeter) { o.geometry.dispose(); o.material.map && o.material.map.dispose(); o.material.dispose(); } });
    scene.remove(plateau); plateau = new T.Group(); scene.add(plateau); items = {}; marques = {};
    const froid = monde === 'neige', sol = froid ? 'platform' : 'block-grass-low', S = [], N = [];
    for (let r = 0; r < m.h; r++) for (let c = 0; c < m.w; c++) {
      const k = m.cases[r][c]; if (!k) continue;
      (k.neige ? N : S).push([r, c, k.neige || !froid ? -.5 : -.2]);
      if (k.caisse) poserPiece('crate', r, c, { e: 1.25, tour: .12 });
      if (k.n) {
        const t = texture(128, 128, x => { x.font = `800 ${k.n > 99 ? 62 : k.n > 9 ? 80 : 96}px "Baloo 2",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 16; x.lineJoin = 'round'; x.strokeStyle = '#2b2350'; x.strokeText(k.n, 64, 70); x.fillStyle = '#fff'; x.fillText(k.n, 64, 70); });
        const q = new T.Mesh(new T.PlaneGeometry(.94, .94).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); q.userData.jeter = true; q.position.set(c, .03, r); q.renderOrder = 2; plateau.add(q);
      }
    }
    serie(sol, S, damier && froid);
    serie('block-snow-low', N);
    m.pieces.forEach(p => { const [r, c] = p.split(',').map(Number); items[p] = poserPiece('coin-gold', r, c, { e: 1.25, y: .08 }); });
    if (m.arrivee) { const { r, c } = m.arrivee, derriere = r && m.cases[r - 1][c], n = derriere && derriere.n, depart = r === m.depart.r && c === m.depart.c; items.drapeau = poserPiece('flag', r + (depart ? .25 : n ? -.05 : -.3), c - (n || depart ? .44 : .3), { e: n ? .95 : 1.15 }); } // sans cacher un nombre
    if (m.cache && items.drapeau) items.drapeau.visible = false;
    if (m.repere) graduer(m.repere);
    decorer(froid, hasard(graine || 'x'));
    replacer(); cadrer();
  }
  /* repère : les deux axes et leurs graduations, au bord du plateau */
  function graduer([r0, c0]) {
    const encre = new T.MeshBasicMaterial({ color: 0x1d2140, toneMapped: false }), plat = (w, h, x, z, mat, y, jeter) => { const q = new T.Mesh(new T.PlaneGeometry(w, h).rotateX(-Math.PI / 2), mat); q.position.set(x, y, z); q.renderOrder = 1; q.userData.jeter = jeter; plateau.add(q); return q; };
    const fleche = (x, z, a) => { const s = new T.Shape(); s.moveTo(-.17, 0); s.lineTo(.17, 0); s.lineTo(0, .34); const q = new T.Mesh(new T.ShapeGeometry(s).rotateX(-Math.PI / 2), encre); q.rotation.y = a; q.position.set(x, .022, z); plateau.add(q); };
    plat(m.w + .5, .07, m.w / 2 - .25, r0, encre, .02); plat(.07, m.h + .5, c0, m.h / 2 - .75, encre, .021); fleche(m.w - .1, r0, -Math.PI / 2); fleche(c0, -.9, 0);
    const ecrire = (txt, x, z, coul) => { const t = texture(128, 128, k => { k.font = '800 92px "Baloo 2",sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineWidth = 18; k.lineJoin = 'round'; k.strokeStyle = '#1d2140'; k.strokeText(txt, 64, 70); k.fillStyle = coul; k.fillText(txt, 64, 70); }); plat(.66, .66, x, z, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }), .03, true); };
    for (let c = 0; c < m.w; c++) ecrire(String(c - c0).replace('-', '−'), c, m.h - .18, '#ffffff'); for (let r = 0; r < m.h; r++) ecrire(String(r0 - r).replace('-', '−'), -.86, r, '#ffffff');
    ecrire('x', m.w + .32, r0, '#ffd34d'); ecrire('y', c0 + (c0 ? .42 : .45), -1.02, '#ffd34d');
  }
  function decorer(froid, h) {
    const arbres = froid ? ['tree-pine-snow', 'tree-snow', 'tree-pine-snow-small'] : ['tree', 'tree-pine', 'tree-pine-small'], bas = froid ? ['rocks', 'stones', 'rocks'] : ['flowers', 'mushrooms', 'rocks', 'flowers-tall', 'grass'];
    const ile = froid ? 'block-snow-low-large' : 'block-grass-low-large', L = [], un = t => t[Math.floor(h() * t.length)];
    const place = (r, c, grand) => {
      if (L.some(([a, b]) => Math.hypot(a - r, b - c) < 2.35)) return; L.push([r, c, -.62 - h() * .12]); const y = L[L.length - 1][2] + .5;
      if (grand) poserPiece(un(arbres), r - .3, c + (h() - .5) * .9, { y, tour: h() * 6, e: .85 + h() * .3 });
      poserPiece(un(bas), r + .5, c + (h() - .5), { y, tour: h() * 6 }); if (h() > .5) poserPiece(un(bas), r + .1, c - .6 + h() * .3, { y, tour: h() * 6 });
    };
    for (let i = 0; i < 9; i++) place(-2.4 - h() * 2.6, -4 + h() * (m.w + 7), true);
    for (let i = 0; i < 7; i++) { place(h() * m.h, -2.7 - h() * 3, true); place(h() * m.h, m.w + 1.7 + h() * 3, true); }
    for (let i = 0; i < 5; i++) place(m.h + 1.7 + h() * 1.6, -3 + h() * (m.w + 5), false);
    serie(ile, L);
  }

  /* ── cadrage : tout le plateau tient dans l'image ── */
  let L = 1, H = 1, but = null;
  function cadrer(tout) {
    if (!m) return;
    const seul = m.w * m.h === 1, a = (dessus ? 89.5 : m.w > 9 && L < H * 1.2 ? 60 : seul ? 24 : 50) * Math.PI / 180, dir = new T.Vector3(0, Math.sin(a), Math.cos(a)), cx = (m.w - 1) / 2, cz = (m.h - 1) / 2;
    cam.aspect = L / H; cam.updateProjectionMatrix();
    const g = m.repere ? 1 : 0, coins = []; [[-.6 - .7 * g, -.6 - .8 * g], [m.w - .4 + g, -.6 - .8 * g], [-.6 - .7 * g, m.h - .4 + .6 * g], [m.w - .4 + g, m.h - .4 + .6 * g]].forEach(([x, z]) => { coins.push(new T.Vector3(x, 0, z)); coins.push(new T.Vector3(x, dessus ? 0 : z < 0 && !g ? .95 : 0, z)); });
    const mh = Math.min(.42, 2 * haut / H), essai = new T.PerspectiveCamera(cam.fov, cam.aspect, .1, 300); let d = seul ? 5.2 : 4, vise = new T.Vector3(cx, seul ? .3 : 0, cz);
    for (; d < 90; d += .35) { // recule jusqu'à ce que tout tienne sous les étiquettes du haut
      for (let k = 0; k < 6; k++) {
        essai.position.copy(vise).addScaledVector(dir, d); essai.lookAt(vise); essai.updateMatrixWorld();
        const p = coins.map(q => q.clone().project(essai)), y0 = Math.min(...p.map(q => q.y)), y1 = Math.max(...p.map(q => q.y)), centre = (y0 + y1) / 2 - (-mh / 2);
        vise.addScaledVector(new T.Vector3(0, 0, -1), centre * d * .25 / Math.max(.4, Math.sin(a)));
        var ok = p.every(q => Math.abs(q.x) < .9) && y1 < 1 - mh - .03 && y0 > -.95;
        if (ok) break;
      }
      if (ok) break;
    }
    but = { pos: vise.clone().addScaledVector(dir, d), vise: vise.clone() };
    if (tout !== 'doux') { cam.position.copy(but.pos); cam.userData.v = but.vise.clone(); cam.lookAt(but.vise); but = null; }
    soleil.target.position.set(cx, 0, cz); soleil.position.set(cx - 6, 12, cz + 5); const s = Math.max(m.w, m.h) * .8 + 4, o = soleil.shadow.camera; o.left = o.bottom = -s; o.right = o.top = s; o.near = 1; o.far = 40; o.updateProjectionMatrix();
  }
  function tailler() { const b = boite.getBoundingClientRect(); if (!b.width || !b.height) return; L = b.width; H = b.height; rendu.setSize(L, H); cadrer(); dessiner(0); }
  new ResizeObserver(tailler).observe(boite);

  /* ── mouvements ── */
  const angle = d => [Math.PI, Math.PI / 2, 0, -Math.PI / 2][d];
  const etat = { r: 0, c: 0, d: 0 }; let enCours = new Set(), jeton = 0;
  function replacer() { // robot au départ, pièces revenues
    arreter(); if (!m) return; Object.assign(etat, m.depart); robot.position.set(etat.c, 0, etat.r); robot.rotation.set(0, angle(etat.d), 0); robot.scale.setScalar(1); robot.visible = true;
    m.pieces.forEach(p => { const o = items[p]; o.visible = true; o.position.y = .08; o.scale.setScalar(1.25); }); jouerActe('Idle');
  }
  function arreter() { jeton++; enCours.forEach(a => a.fin()); enCours.clear(); }
  function anime(duree, f) {
    return new Promise(ok => { if (duree <= 0) { f(1); ok(); return; } const a = { t: 0, duree, f, fin: ok }; enCours.add(a); });
  }
  const attendre = d => anime(d, () => {});
  async function avancer(n, d) {
    const j = jeton, [dr, dc] = DIRS[etat.d], x = etat.c, z = etat.r; etat.r += dr * n; etat.c += dc * n;
    if (n === 1) { if (d > .12) jouerActe('Walking', { vite: .96 / d }); await anime(d, t => robot.position.set(x + dc * t, 0, z + dr * t)); }
    else { if (d > .12) jouerActe('Jump', { vite: .71 / d / 1.2, une: true, fondu: .08 }); await anime(d * 1.2, t => robot.position.set(x + dc * n * doux(t), Math.sin(Math.PI * t) * .95, z + dr * n * doux(t))); }
    if (j !== jeton) return; const p = etat.r + ',' + etat.c, o = items[p];
    if (o && o.visible) anime(Math.min(.4, d), t => { o.position.y = .1 + t * 1.1; o.rotation.y += .4; o.scale.setScalar(1.25 * (1 - t * t)); if (t === 1) o.visible = false; });
  }
  async function tourner(s, d) { const a = robot.rotation.y; etat.d = (etat.d + s + 4) % 4; if (d > .12) jouerActe('Walking', { vite: .8 / d }); await anime(d, t => { robot.rotation.y = a - s * Math.PI / 2 * doux(t); }); robot.rotation.y = angle(etat.d); }
  async function rater(quoi) {
    const j = jeton, [dr, dc] = DIRS[etat.d], x = etat.c, z = etat.r, n = quoi.saut ? 2 : 1;
    if (quoi.rate === 'vide') { // il tombe à l'eau
      jouerActe(n === 2 ? 'Jump' : 'Walking', { vite: 1.4 }); await anime(.45 * n, t => robot.position.set(x + dc * n * .85 * t, n === 2 ? Math.sin(Math.PI * t) * .9 : 0, z + dr * n * .85 * t));
      if (j !== jeton) return; quoi.bruit && quoi.bruit('chute');
      await anime(.5, t => { robot.position.y = -1.6 * t * t; robot.rotation.x = .5 * t; }); if (j !== jeton) return; robot.visible = false; quoi.bruit && quoi.bruit('plouf'); await eclabousser(robot.position.x, robot.position.z);
    } else if (quoi.rate === 'choc') {
      jouerActe('Walking', { vite: 1.4 }); await anime(.25, t => robot.position.set(x + dc * .3 * t, 0, z + dr * .3 * t)); if (j !== jeton) return; quoi.bruit && quoi.bruit('choc');
      jouerActe('No', { une: true, vite: 1.2 }); await anime(.3, t => robot.position.set(x + dc * .3 * (1 - t), Math.sin(Math.PI * t) * .15, z + dr * .3 * (1 - t))); await attendre(.9);
    } else { jouerActe('Jump', { une: true }); await anime(.6, t => { robot.position.y = Math.sin(Math.PI * t) * .5; }); if (j !== jeton) return; jouerActe('No', { une: true, vite: 1.2 }); await attendre(1); }
  }
  const goutte = new T.IcosahedronGeometry(.09), matG = new T.MeshStandardMaterial({ color: 0xe8fbff, roughness: .3 });
  function eclabousser(x, z) {
    const G = Array.from({ length: 12 }, (_, i) => { const g = new T.Mesh(goutte, matG); plateau.add(g); g.userData.a = i / 12 * 6.28; return g; });
    return anime(.6, t => G.forEach((g, i) => { const a = g.userData.a, q = .2 + t * (.55 + (i % 3) * .15); g.position.set(x + Math.cos(a) * q, -.4 + Math.sin(Math.PI * t) * (.5 + (i % 4) * .15), z + Math.sin(a) * q); g.scale.setScalar(1 - t * .7); if (t === 1) plateau.remove(g); }));
  }
  function feter() { // des pièces jaillissent autour du robot qui danse
    jouerActe('Dance'); const x = robot.position.x, z = robot.position.z;
    const P = Array.from({ length: 14 }, (_, i) => { const g = pieces['coin-gold'].clone(true), q = new T.Group(); q.add(g); plateau.add(q); q.userData = { a: i / 14 * 6.28, v: .7 + (i % 4) * .28, h: 1.5 + (i % 3) * .55 }; return q; });
    return anime(1.25, t => P.forEach(q => { const u = q.userData; q.position.set(x + Math.cos(u.a) * u.v * 1.7 * t, .4 + 4 * u.h * t * (1 - t) - .7 * t, z + Math.sin(u.a) * u.v * 1.7 * t); q.rotation.set(t * 9, t * 12 + u.a, 0); q.scale.setScalar(.8 * (1 - t * t * t)); if (t === 1) plateau.remove(q); }));
  }
  function humeur(nom) { jouerActe(nom, { une: nom !== 'Dance' && nom !== 'Idle' }); }

  /* ── image ── */
  let avant = 0, vivant = true; const suiveurs = [];
  function dessiner(dt) {
    temps.value += dt * 1.3; mix.update(dt);
    enCours.forEach(a => { a.t += dt; const t = Math.min(1, a.t / a.duree); a.f(t); if (t === 1) { enCours.delete(a); a.fin(); } });
    m && m.pieces.forEach(p => { const o = items[p]; if (o.visible && o.position.y < .09) o.rotation.y += dt * 1.6; });
    if (but) { const k = 1 - Math.exp(-dt * 7); cam.position.lerp(but.pos, k); cam.userData.v.lerp(but.vise, k); cam.lookAt(cam.userData.v); if (cam.position.distanceTo(but.pos) < .01) but = null; }
    rendu.render(scene, cam); suiveurs.forEach(f => f());
  }
  function boucle(t) { requestAnimationFrame(boucle); if (!vivant || document.hidden) { avant = t; return; } 
    if (!enCours.size && !but && t - avant < 30) return; // au repos, 30 images par seconde suffisent
    const dt = Math.min(.1, (t - avant) / 1000 || 0); avant = t; dessiner(dt);
    if (dt > .05 && niveau < 2) { if (++lentes > 25) { lentes = 0; niveau++; if (niveau === 1) { rendu.setPixelRatio(1); tailler(); } else { soleil.castShadow = false; rendu.shadowMap.enabled = false; } } } else if (lentes) lentes -= .5; // appareil lent : image allégée
  }
  let lentes = 0, niveau = 0;
  requestAnimationFrame(boucle);
  const rayon = new T.Raycaster(), solP = new T.Plane(new T.Vector3(0, 1, 0), 0);
  function viser(x, y) { // case touchée
    const b = rendu.domElement.getBoundingClientRect(), p = new T.Vector3(); rayon.setFromCamera(new T.Vector2((x - b.left) / b.width * 2 - 1, 1 - (y - b.top) / b.height * 2), cam);
    if (!rayon.ray.intersectPlane(solP, p)) return null; const r = Math.round(p.z), c = Math.round(p.x); return r >= 0 && c >= 0 && r < m.h && c < m.w && m.cases[r][c] ? [r, c] : null;
  }
  function ecran(r, c, y = 0) { const p = new T.Vector3(c, y, r).project(cam); return [(p.x + 1) / 2 * L, (1 - p.y) / 2 * H]; }
  return {
    monter, replacer, arreter, avancer, tourner, rater, humeur, feter, montrerDrapeau: () => { if (items.drapeau) items.drapeau.visible = true; }, attendre, marquer, effacerMarques, viser, ecran, etat,
    tete: () => ecran(robot.position.z, robot.position.x, robot.position.y + 1.12), chaque: f => suiveurs.push(f),
    vue: d => { dessus = d; cadrer('doux'); }, marge: h => { haut = h; cadrer('doux'); }, vivre: v => { vivant = v; if (v) tailler(); }, toile: rendu.domElement,
    photo: () => { dessiner(0); return rendu.domElement.toDataURL('image/webp', .9); }, _: { scene, cam, T, robot, pieces, rendu, dessiner, eau }
  };
}
