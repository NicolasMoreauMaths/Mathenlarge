// Le décor : plateau, table, lumière, reflets, matières. Rien ici ne connaît les règles du jeu.
import {
  AmbientLight, BackSide, BufferAttribute, CanvasTexture, Color, DirectionalLight, Fog, FrontSide, Group, HalfFloatType, LinearFilter, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, MirroredRepeatWrapping, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RepeatWrapping, Scene, SRGBColorSpace, TextureLoader,
  Vector2, WebGLRenderTarget, BoxGeometry,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export const Y_TABLE = -0.66;
const YEUX = { jour: { fond: "#5a3d28", table: [1.5, 1.45, 1.38], cle: "#fff6ea", force: 2.3, ciel: 0.7, ambiance: 0.2 }, soir: { fond: "#120b07", table: [0.8, 0.72, 0.62], cle: "#ffe0b8", force: 2.3, ciel: 0.42, ambiance: 0.1 } };

/** Charge les fichiers et annonce l'avancement (0 à 1). */
export class Fichiers {
  constructor(base, taille) { this.base = base; this.taille = taille; this.gltf = new GLTFLoader(); this.images = new TextureLoader(); this.fait = 0; this.total = 0; this.avance = null; }
  async suivi(p) { this.total++; const r = await p; this.fait++; this.avance?.(this.fait / this.total); return r; }
  async modele(nom) {
    const r = await this.suivi(fetch(`${this.base}modeles/${nom}.glb`).then(x => { if (!x.ok) throw new Error(nom); return x.arrayBuffer(); }));
    const g = await this.gltf.parseAsync(r, ""), m = {};
    g.scene.updateMatrixWorld(true);
    g.scene.traverse(o => { if (o.isMesh) { const geo = delie(o.geometry); geo.applyMatrix4(o.matrixWorld); geo.computeBoundingSphere(); geo.computeBoundingBox(); m[o.name] = geo; } });
    return m;
  }
  image(nom, couleur) {
    return this.suivi(this.images.loadAsync(`${this.base}images/${nom}-${this.taille}.webp`)).then(t => { if (couleur) t.colorSpace = SRGBColorSpace; t.flipY = false; t.anisotropy = 4; return t; });
  }
}
/** Positions compactées (entiers) → nombres à virgule, pour pouvoir y appliquer une matrice sans perte. */
function delie(g) {
  for (const n of ["position", "normal", "uv"]) { const a = g.getAttribute(n); if (!a) continue; const t = n === "uv" ? 2 : 3, f = new Float32Array(a.count * t); for (let i = 0; i < a.count; i++) for (let c = 0; c < t; c++) f[i * t + c] = a.getComponent(i, c); g.setAttribute(n, new BufferAttribute(f, t)); }
  return g;
}

export class Decor {
  constructor(renderer) {
    this.r = renderer; this.scene = new Scene(); this.plateau = new Group(); this.pieces = new Group(); this.marques = new Group();
    this.scene.add(this.plateau, this.marques, this.pieces);
    this.cle = new DirectionalLight("#fff", 2.4); this.cle.position.set(-5.5, 12, 3.2); this.cle.castShadow = true;
    const s = this.cle.shadow; Object.assign(s.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 2, far: 24 }); s.bias = -0.0006; s.normalBias = 0.012; s.radius = 3.5; s.autoUpdate = false;
    this.douce = new AmbientLight("#ffe9cf", 0.3); this.scene.add(this.cle, this.cle.target, this.douce);
    this.miroir = null; this.uReflet = { value: null }; this.uMatrice = { value: new Matrix4() }; this.uForce = { value: 0 }; this.uPas = { value: new Vector2(1 / 512, 1 / 512) };
    this.camMiroir = new PerspectiveCamera(); this.teintes = { claire: new Color("#ead2a5"), sombre: new Color("#9c6a43") };
  }

  /** Une salle de club imaginaire, seulement pour les reflets : grande fenêtre, lampes chaudes, murs sombres. */
  salle(soir) {
    const sc = new Scene(), boite = new BoxGeometry(1, 1, 1), objets = [];
    const pose = (c, f, x, y, z, a, b, d) => { const m = new Mesh(boite, new MeshBasicMaterial({ color: new Color(c).multiplyScalar(f), side: a > 15 ? BackSide : FrontSide })); m.position.set(x, y, z); m.scale.set(a, b, d); sc.add(m); objets.push(m); };
    pose(soir ? "#4a3020" : "#a98a6a", soir ? .55 : .8, 0, 4, 0, 24, 14, 24);
    pose(soir ? "#3a2414" : "#7a5636", soir ? .5 : .7, 0, -2.6, 0, 14, .2, 14);
    pose(soir ? "#ffb869" : "#fff6e6", soir ? 7 : 11, -11.6, 5.5, 1, .3, 5, 6);        // fenêtre ou grande lampe, à gauche
    pose(soir ? "#ffb869" : "#fff6e6", soir ? 4 : 8, -11.6, 5.5, -7, .3, 5, 3);
    pose("#ffdcae", soir ? 13 : 9, 1, 10.6, -3, 5, .3, 1.1); pose("#ffdcae", soir ? 13 : 9, 1, 10.6, 3, 5, .3, 1.1);   // deux suspensions
    pose("#ffe6c4", soir ? 2.4 : 4, 11.6, 4, -2, .3, 6, 2.2); pose("#cfe0ff", soir ? 1.6 : 3, 2, 5, -11.6, 7, 3, .3);
    const g = new PMREMGenerator(this.r), env = g.fromScene(sc, 0.05, .1, 60).texture; g.dispose(); boite.dispose(); objets.forEach(o => o.material.dispose());
    return env;
  }
  ambiance(soir) {
    const a = soir ? YEUX.soir : YEUX.jour;
    this.scene.environment?.dispose(); this.scene.environment = this.salle(soir); this.scene.environmentIntensity = a.ciel;
    this.scene.background = new Color(a.fond); this.scene.fog = new Fog(a.fond, 60, 120);
    this.cle.color.set(a.cle); this.cle.intensity = a.force; this.douce.intensity = a.ambiance;
    if (this.table) this.table.material.color.setRGB(...a.table);
    this.r.toneMappingExposure = soir ? 1.02 : 1.0;
  }

  /** Cases, filet, cadre et table. */
  monte(geo, im) {
    this.im = im; const place = (g, m, ombre = true) => { const o = new Mesh(g, m); o.receiveShadow = true; o.castShadow = ombre; this.plateau.add(o); return o; };
    for (const n of ["claires", "sombres"]) { const g = geo[n]; grainCases(g); const m = new MeshStandardMaterial({ roughness: .34, metalness: 0 }); this.reflechit(m); this[n] = place(g, m, false); }
    this.filet = place(geo.filet, new MeshStandardMaterial({ color: "#d9a95a", metalness: 1, roughness: .26 }));
    const cadre = geo.cadre.index ? geo.cadre.toNonIndexed() : geo.cadre; grainCadre(cadre);
    this.boisCadre = im.table.clone(); this.boisCadre.wrapS = this.boisCadre.wrapT = RepeatWrapping;
    this.cadre = place(cadre, new MeshStandardMaterial({ map: this.boisCadre, color: "#c9b3a2", roughness: .4 }));
    const bois = im.table; bois.wrapS = bois.wrapT = MirroredRepeatWrapping; bois.repeat.set(13, 13); bois.rotation = Math.PI / 2;
    const mt = new MeshStandardMaterial({ map: bois, roughness: .5 });
    mt.onBeforeCompile = s => {                                        // la lampe éclaire le centre, le bord de la table se perd dans la pénombre
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vSol;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvSol = (modelMatrix * vec4(position, 1.)).xz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vSol;").replace("#include <map_fragment>", "#include <map_fragment>\nfloat dSol = length(vSol * vec2(.8, 1.)); diffuseColor.rgb *= mix(.34, 1., smoothstep(17., 4.5, dSol));");
    };
    this.table = new Mesh(new PlaneGeometry(90, 90), mt); this.table.rotation.x = -Math.PI / 2; this.table.position.y = Y_TABLE; this.table.receiveShadow = true; this.plateau.add(this.table);
    this.lettres = new Mesh(new PlaneGeometry(8, .46), lettres("abcdefgh")); this.chiffres = new Mesh(new PlaneGeometry(8, .46), lettres("87654321", true));
    this.gLettres = new Group(); this.gLettres.add(this.lettres, this.chiffres); this.plateau.add(this.gLettres);
  }
  /** Lettres devant l'élève, chiffres à sa gauche, toujours à l'endroit pour lui. */
  oriente(noirs) {
    for (const [m, t, v] of [[this.lettres, noirs ? "hgfedcba" : "abcdefgh", false], [this.chiffres, noirs ? "12345678" : "87654321", true]]) { m.material.map.dispose(); m.material.dispose(); m.material = lettres(t, v); }
    const y = -.19, d = 4 + .115 + .235; this.lettres.rotation.set(-Math.PI / 2, 0, 0); this.lettres.position.set(0, y, d);
    this.chiffres.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); this.chiffres.position.set(-d, y, 0); this.gLettres.rotation.y = noirs ? Math.PI : 0;
  }
  /** Matière des cases (bois ou marbre) et couleurs choisies dans les réglages. */
  matiere(style, claire, sombre) {
    for (const [n, c, t] of [["claires", claire, this.im[`${style}Claire`]], ["sombres", sombre, this.im[`${style}Sombre`]]]) {
      t.wrapS = t.wrapT = MirroredRepeatWrapping; const m = this[n].material; m.map = t; m.roughness = style === "marbre" ? .3 : .38;
      m.color.set(c); const g = (m.color.r + m.color.g + m.color.b) / 3; m.color.lerp(new Color(g, g, g), .16).multiplyScalar(n === "claires" ? 1.5 : 1.35); m.needsUpdate = true;       // la photo de matière a une clarté moyenne de 200/255
    }
    this.reflet = style === "marbre" ? .34 : .2; if (this.uForce.value) this.uForce.value = this.reflet;
  }

  // ── Reflet des pièces dans le plateau poli : la scène est dessinée une fois à l'envers, puis mélangée aux cases ──
  reflechit(m) {
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, { uReflet: this.uReflet, uMatrice: this.uMatrice, uForce: this.uForce, uPas: this.uPas });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 uMatrice; varying vec4 vMiroir; varying vec3 vMonde;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvec4 pMonde = modelMatrix * vec4(position, 1.); vMonde = pMonde.xyz; vMiroir = uMatrice * pMonde;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uReflet; uniform float uForce; uniform vec2 uPas; varying vec4 vMiroir; varying vec3 vMonde;")
        .replace("#include <opaque_fragment>", `#include <opaque_fragment>
          if (uForce > 0.) {
            vec2 q = vMiroir.xy / vMiroir.w; vec4 r = texture2D(uReflet, q) * .28;
            r += (texture2D(uReflet, q + uPas * vec2(1.6, .7)) + texture2D(uReflet, q + uPas * vec2(-1.6, -.7)) + texture2D(uReflet, q + uPas * vec2(.7, -1.6)) + texture2D(uReflet, q + uPas * vec2(-.7, 1.6))) * .18;
            float rasant = pow(1. - clamp(dot(normalize(cameraPosition - vMonde), vec3(0., 1., 0.)), 0., 1.), 2.);
            float k = clamp(uForce * (1. + 2.2 * rasant), 0., .85);
            gl_FragColor.rgb = mix(gl_FragColor.rgb, r.rgb / max(r.a, .001), r.a * k);
          }`);
    };
  }
  reglerMiroir(largeur, hauteur) {
    if (!largeur) { this.miroir?.dispose(); this.miroir = null; this.uForce.value = 0; this.uReflet.value = null; return; }
    if (!this.miroir) { this.miroir = new WebGLRenderTarget(largeur, hauteur, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter }); this.miroir.samples = 2; }
    else this.miroir.setSize(largeur, hauteur);
    this.uReflet.value = this.miroir.texture; this.uPas.value.set(1.1 / largeur, 1.1 / hauteur); this.uForce.value = this.reflet ?? .2;
  }
  /** Caméra reflétée par le plan du plateau (y = 0). L'axe x de l'image est retourné pour que les faces gardent leur sens. */
  dessineMiroir(camera, caches) {
    const c = this.camMiroir, P = camera.projectionMatrix.elements;
    c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false;
    c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrix.elements[8] = -P[8]; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    c.matrixWorld.makeScale(1, -1, 1).multiply(camera.matrixWorld).multiply(new Matrix4().makeScale(-1, 1, 1)); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    const R = this.r, S = this.scene, fond = S.background, brume = S.fog, coul = R.getClearColor(new Color()), alpha = R.getClearAlpha(), tous = [this.plateau, this.marques, ...caches].filter(o => o.visible);
    tous.forEach(o => { o.visible = false; }); S.background = null; S.fog = null;
    R.setClearColor(0, 0); R.setRenderTarget(this.miroir); R.clear(); R.render(S, c); R.setRenderTarget(null); R.setClearColor(coul, alpha);
    tous.forEach(o => { o.visible = true; }); S.background = fond; S.fog = brume;
    this.uMatrice.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  }
}

/** Matières d'un jeu de pièces : { "wK": [matière du corps, matière de la tête], … } */
export async function matieres(f, style) {
  const M = {}, P = "KQBNRP".split("");
  await Promise.all(P.map(async t => {
    if (style === "marbre") {
      const [w, b, orm, relief] = await Promise.all([f.image(`marbre-${t}-w`, true), f.image(`marbre-${t}-b`, true), f.image(`marbre-${t}-orm`), f.image(`marbre-${t}-relief`)]);
      for (const [c, map] of [["w", w], ["b", b]]) M[c + t] = new MeshStandardMaterial({ map, normalMap: relief, roughnessMap: orm, metalnessMap: orm, aoMap: orm, roughness: .92, metalness: 1, aoMapIntensity: .8, envMapIntensity: c === "b" ? 1.5 : 1 });
    } else {
      const [w, b, creux] = await Promise.all([f.image(`bois-${t}-w`, true), f.image(`bois-${t}-b`, true), f.image(`bois-${t}-creux`)]);
      for (const [c, map] of [["w", w], ["b", b]]) M[c + t] = new MeshStandardMaterial({ map, aoMap: creux, roughness: c === "w" ? .42 : .34, metalness: 0, aoMapIntensity: .95, envMapIntensity: c === "b" ? 1.35 : 1 });
    }
  }));
  // têtes des pions de marbre : la boule de verre d'origine se voyait mal, elle devient ivoire ou malachite comme la tête du fou
  // la dorure garde un peu de sa propre lumière : sans cela, face à l'élève, elle reflète la table et brunit
  for (const m of new Set(Object.values(M))) if (m.metalnessMap) m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * metalnessFactor * .42;"); };
  M.wP_tete = new MeshStandardMaterial({ color: "#f3ead6", roughness: .2 }); M.bP_tete = new MeshStandardMaterial({ color: "#33664d", roughness: .2, envMapIntensity: 1.3 });
  return M;
}

/** Petite ombre de contact, douce, collée sous chaque pièce. */
export function ombreContact() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 20, 64, 64, 64);
  g.addColorStop(0, "rgba(20,10,4,.5)"); g.addColorStop(.6, "rgba(20,10,4,.24)"); g.addColorStop(1, "rgba(20,10,4,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false });
}
function lettres(texte, vertical) {
  const L = 128, c = document.createElement("canvas"); c.width = L * 8; c.height = Math.round(L * .46); const x = c.getContext("2d");
  x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#f2d596"; x.shadowColor = "rgba(0,0,0,.7)"; x.shadowBlur = 5;
  x.font = `800 ${Math.round(L * .4)}px "DM Sans", sans-serif`;
  [...texte].forEach((l, i) => { x.save(); x.translate(L * (i + .5), c.height / 2 + 3); if (vertical) x.rotate(-Math.PI / 2); x.fillText(l, 0, 0); x.restore(); });
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8;
  return new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false });
}
/** Grain des cases : chaque case prend un morceau différent de la photo, comme un vrai plateau en marqueterie. */
function grainCases(g) {
  const p = g.getAttribute("position") , I = g.index.array, uv = new Float32Array(p.count * 2);
  for (let k = 0; k < I.length; k += 3) {
    const cx = (p.getX(I[k]) + p.getX(I[k + 1]) + p.getX(I[k + 2])) / 3, cz = (p.getZ(I[k]) + p.getZ(I[k + 1]) + p.getZ(I[k + 2])) / 3;
    const f = Math.floor(cx + 4), r = Math.floor(cz + 4), dx = ((f * 37 + r * 71) % 17) / 17, dy = ((f * 53 + r * 29) % 13) / 13;
    for (let j = 0; j < 3; j++) { const v = I[k + j]; uv[2 * v] = p.getX(v) * .34 + dx * 3; uv[2 * v + 1] = p.getZ(v) * .34 + dy * 3 + p.getY(v) * .3; }
  }
  g.setAttribute("uv", new BufferAttribute(uv, 2));
}
function grainCadre(g) {
  const p = g.getAttribute("position"), uv = new Float32Array(p.count * 2);
  for (let k = 0; k < p.count; k += 3) {
    const cx = (p.getX(k) + p.getX(k + 1) + p.getX(k + 2)) / 3, cz = (p.getZ(k) + p.getZ(k + 1) + p.getZ(k + 2)) / 3, cote = Math.abs(cx) > Math.abs(cz);
    for (let v = k; v < k + 3; v++) { const a = cote ? p.getX(v) : p.getZ(v), l = cote ? p.getZ(v) : p.getX(v); uv[2 * v] = (a - p.getY(v)) * .22 + (cote ? .1 : .55); uv[2 * v + 1] = l * .11 + (cote ? 0 : .4); }
  }
  g.setAttribute("uv", new BufferAttribute(uv, 2));
}
