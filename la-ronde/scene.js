// Le couloir en 3D. Un mètre de la règle = un mètre du couloir : z = -distance.
import * as T from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js';
import { LAMPE } from './regles.js';
const INC = 50 * Math.PI / 180, lire = new GLTFLoader(), tex = new T.TextureLoader();
const image = async (n, x, y) => { const t = await tex.loadAsync(`images/${n}.webp`); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); t.anisotropy = 4; return t; };
// Les couleurs des modèles passent par une image ordinaire : certaines pages interdisent l'autre chemin.
lire.register(p => { p.textureLoader = new T.TextureLoader(p.options.manager); return { name: 'images-simples' }; });

class Perso {
  constructor(modele, gestes, k) {
    this.g = new T.Group(); modele.scale.setScalar(k); this.g.add(modele); this.mix = new T.AnimationMixer(modele); this.a = {}; this.nom = '';
    for (const c of gestes) this.a[c.name] = this.mix.clipAction(c);
    modele.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } }); this.faire('idle');
  }
  faire(n, v = 1) { const a = this.a[n]; a.timeScale = v; if (n === this.nom) return; const b = this.a[this.nom]; a.reset().play(); if (b) a.crossFadeFrom(b, .15, false); this.nom = n; }
  poser(x, d, cap, dt) { this.g.position.x += (x - this.g.position.x) * (dt ? 1 - Math.exp(-dt * 11) : 1); this.g.position.z = -d; let e = cap - this.g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); this.g.rotation.y += e * (dt ? 1 - Math.exp(-dt * 13) : 1); this.mix.update(dt); }
}

export async function creer(toile, avance) {
  const r = new T.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
  const s = new T.Scene(); s.background = new T.Color(0x0e1526); const cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 80);
  let n = 0; const suivi = p => p.then(v => { avance(++n / 9); return v; });
  const [eleve, garde, g1, g2, meubles, objets, sol, mur, bois] = await Promise.all([...['avatar-male-a', 'avatar-male-d', 'gestes', 'gestes2', 'meubles', 'objets2'].map(f => suivi(lire.loadAsync(`modeles/${f}.glb`))), suivi(image('sol', 2.2, 7)), suivi(image('mur', 4, 1)), suivi(image('bois', 3, 6))]);
  const gestes = [...g1.animations, ...g2.animations], M = Object.fromEntries(meubles.scene.children.map(o => [o.name, o]));
  s.add(new T.HemisphereLight(0x9db6ff, 0x2a2440, 1.1)); const lune = new T.DirectionalLight(0xbfd0ff, 1.7); lune.position.set(-7, 11, 3); lune.target.position.set(0, 0, -5); lune.castShadow = true; lune.shadow.mapSize.set(2048, 2048); Object.assign(lune.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); lune.shadow.bias = -.0006; lune.shadow.normalBias = .03; s.add(lune, lune.target);

  const decor = new T.Group(); s.add(decor);
  const mat = (c, map) => new T.MeshStandardMaterial({ color: c, map, roughness: .85 });
  const bloc = (x, y, z, w, h, p, m, ombre = true) => { const o = new T.Mesh(new T.BoxGeometry(w, h, p), m); o.position.set(x, y, z); o.castShadow = ombre; o.receiveShadow = true; decor.add(o); return o; };
  bloc(0, -.1, -5, 4.4, .2, 13.4, mat(0x9aaccb, sol), false);                       // couloir
  for (const c of [-1, 1]) bloc(c * 5.3, -.12, -5, 6, .2, 13.4, mat(0x6b5138, bois), false);   // salles de chaque côté
  const mm = mat(0x5f86a8, mur), haut = mat(0xe9dfca);
  // Les murs sont bas, et ouverts devant les portes des salles.
  for (const [c, trous] of [[-1, [-2.2, -8]], [1, [-5]]]) { let z = 1.7; for (const t of [...trous, null]) { const f = t === null ? -11.7 : t + .6, l = z - f; bloc(c * 2.3, .45, (z + f) / 2, .2, .9, l, mm); bloc(c * 2.3, .93, (z + f) / 2, .26, .07, l, haut); if (t !== null) z = t - .6; } }
  const boite = new T.Box3(), taille = new T.Vector3(), centre = new T.Vector3();
  const meuble = (nom, x, z, cap, h, parent = decor) => { const g = new T.Group(), o = M[nom].clone(); o.position.set(0, 0, 0); g.add(o); boite.setFromObject(g); boite.getSize(taille); boite.getCenter(centre); o.position.sub(centre); o.position.y += taille.y / 2; g.scale.setScalar(h / taille.y); g.position.set(x, 0, z); g.rotation.y = cap; g.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); parent.add(g); return g; };
  for (const c of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = c * (3.7 + j * 1.7), z = .3 - i * 3.1; meuble('desk', x, z, Math.PI, .62); meuble('chair', x, z + .75, Math.PI, .85); }
  meuble('bench', -1.85, -5.1, Math.PI / 2, .6); meuble('pottedPlant', -1.85, .6, 0, .9); meuble('pottedPlant', -1.85, -10.6, 0, .9); meuble('trashcan', 1.9, .9, 0, .55);

  // Les meubles qui cachent : deux blocs, l'élève s'accroupit entre les deux.
  const cachettes = new T.Group(), casier = new T.Group(); decor.add(cachettes, casier);
  for (const d of [3, 7]) for (const e of [-.72, .72]) meuble('bookcaseClosedWide', 1.55, -d + e, 0, .78, cachettes);
  const arm = meuble('bookcaseClosedDoors', 1.85, -4, -Math.PI / 2, 1.35, casier);
  const porte = bloc(0, .62, -10.95, 1.5, 1.25, .12, mat(0xc9542f)); const pivot = new T.Group(); pivot.position.set(-.75, 0, -10.95); decor.add(pivot); pivot.attach(porte);
  for (const x of [-.85, .85]) bloc(x, .68, -10.95, .16, 1.36, .22, haut); bloc(0, 1.38, -10.95, 1.9, .14, .24, haut); for (const c of [-1, 1]) { bloc(c * 1.6, .45, -11, 1.4, .9, .2, mm); bloc(c * 1.6, .93, -11, 1.4, .07, .26, haut); }
  const paillasson = bloc(0, .01, .45, 1.7, .03, .8, mat(0xc9542f), false);

  const E = new Perso(eleve.scene, gestes, 1.75), G = new Perso(garde.scene, gestes, 2.05); s.add(E.g, G.g);
  const sac = objets.scene.getObjectByName('sac'); sac.position.set(0, 0, 0); boite.setFromObject(sac); boite.getSize(taille); boite.getCenter(centre); const porteSac = new T.Group(); sac.position.sub(centre); porteSac.add(sac); porteSac.scale.setScalar(.62 / taille.y); sac.traverse(o => { if (o.isMesh) o.castShadow = true; });
  let ex = 1;
  // Le faisceau : exactement LAMPE mètres, pour que l'œil et la règle disent la même chose.
  const f = new T.BufferGeometry(), N = 14, P = [], K = [], I = [];
  for (let i = 0; i <= N; i++) { const k = i / N, w = .22 + k * 1.5; for (const c of [-1, 0, 1]) { P.push(c * w, 0, k * LAMPE); const a = (c ? .25 : 1) * (.85 - .5 * k); K.push(1, .88, .55, a); } if (i < N) for (const j of [0, 1]) { const a = i * 3 + j; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } }
  f.setAttribute('position', new T.Float32BufferAttribute(P, 3)); f.setAttribute('color', new T.Float32BufferAttribute(K, 4)); f.setIndex(I);
  const faisceau = new T.Mesh(f, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false })); faisceau.position.y = .03; G.g.add(faisceau);
  const lampe = new T.SpotLight(0xffe0a0, 26, LAMPE + 1.2, .42, .6, 1.2); lampe.position.set(0, 1.1, .2); lampe.target.position.set(0, .2, LAMPE); G.g.add(lampe, lampe.target);

  let W = 1, H = 1, px = 1, qualite = Math.min(devicePixelRatio || 1, 2);
  return {
    // Le mètre 0 tombe à y0 pixels, le mètre 10 à y1, et le milieu du couloir à cx.
    cadrer(w, h, cx, y0, y1, largeur, k) {
      W = w; H = h; r.setPixelRatio(qualite); r.setSize(w, h, false); px = (y0 - y1) / (10 * Math.sin(INC));
      ex = Math.min(1, largeur / (4.8 * px)); decor.scale.x = ex; for (const o of decor.children) if (o.position.x > 2.5) o.visible = ex === 1; E.g.scale.setScalar(k); G.g.scale.set(k, k, 1); const dir = new T.Vector3(0, Math.sin(INC), Math.cos(INC)), ym = (y0 + y1) / 2; cam.position.set(0, 0, -5).addScaledVector(dir, 30); cam.lookAt(0, 0, -5);
      cam.left = -cx / px; cam.right = (w - cx) / px; cam.top = ym / px; cam.bottom = -(h - ym) / px; cam.updateProjectionMatrix();
    },
    niveau(N) { cachettes.visible = N.caches.length > 0; casier.visible = N.cle !== undefined; pivot.rotation.y = 0; porteSac.visible = !!N.garde; if (N.noir) { E.g.add(porteSac); porteSac.position.set(0, .78, -.42); porteSac.rotation.y = Math.PI; } else { decor.add(porteSac); porteSac.position.set(1.3, .31, -10.3); porteSac.rotation.y = .3; } mm.color.set(N.nom === 'Couloir 1' ? 0x5f86a8 : 0x7d6fae); },
    ouvrir(k) { pivot.rotation.y = -k * 1.5; },
    eleve(d, v, s, cache, prend, dt) { E.faire(prend ? 'interact-right' : cache ? 'crouch' : Math.abs(v) < .01 ? 'idle' : Math.abs(v) > 2.6 ? 'sprint' : 'walk', Math.abs(v) > 2.6 ? .55 + Math.abs(v) * .18 : Math.abs(v) > .01 ? .6 + Math.abs(v) * .5 : 1); E.poser((cache ? 1.55 : prend ? .95 : .6) * ex, d, prend ? Math.PI / 2 : cache ? (s > 0 ? Math.PI : 0) : s > 0 ? Math.PI : 0, dt); },
    garde(vis, d, v, s, dt) { G.g.visible = !!vis; if (!vis) return; G.faire(Math.abs(v) < .01 ? 'idle' : 'walk', .6 + Math.abs(v) * .5); G.poser(-.6 * ex, d, s > 0 ? Math.PI : 0, dt); },
    montrer(oui) { E.g.visible = oui; },
    alerte(oui) { lampe.color.set(oui ? 0xff5040 : 0xffe0a0); faisceau.material.color.set(oui ? 0xff6a50 : 0xffffff); },
    ecran(p, h = 1.5) { const g = p === 'g' ? G.g : E.g, v = new T.Vector3(g.position.x, h, g.position.z).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; },
    px: () => px, leger() { if (qualite > 1) { qualite = 1; return true; } return false; }, dessiner() { r.render(s, cam); },
  };
}
