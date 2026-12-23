import * as THREE from "three";
import { PONT } from "../plan.ts";
import { boite, maille, souder, tige, v3 } from "./outils.ts";
import type { Matieres } from "./matieres.ts";

/** Mire de géomètre : 4 m, un trait par décimètre, chiffres lisibles de loin. */
function mire(): THREE.CanvasTexture {
  const c = document.createElement("canvas"); c.width = 128; c.height = 4096; const x = c.getContext("2d")!, dm = 4096 / 40, teinte = (i: number) => Math.floor(i / 10) % 2 ? "#16181a" : "#c3261c";
  x.fillStyle = "#f1eee4"; x.fillRect(0, 0, 128, 4096);
  for (let i = 0; i < 40; i++) { const y = 4096 - (i + 1) * dm; x.fillStyle = teinte(i); x.fillRect(i % 2 ? 0 : 74, y, 54, dm); for (let k = 0; k < 10; k += 2) x.fillRect(58, y + k * dm / 10, 12, dm / 10); }
  x.textAlign = "center"; x.font = "bold 58px Arial, sans-serif";
  for (let i = 1; i < 40; i++) { const y = 4096 - i * dm; x.fillStyle = teinte(i); x.fillText(i % 10 ? String(i % 10) : `${i / 10} m`, i % 2 ? 98 : 30, y + 72, 60); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export interface Materiel {
  groupe: THREE.Group; kit: { caisse: THREE.Group; valise: THREE.Group; couvercle: THREE.Group; mire: THREE.Group; ranger: () => void }; laser: THREE.Group; mireObj: THREE.Group; tache: THREE.Sprite;
  tendre: (x: number, z: number) => void; detendre: () => void; poserLaser: (x: number, z: number) => void; pointer: (vers: THREE.Vector3 | null, touche: boolean) => void;
  poserMire: (x: number, z: number, cap: number, vert: number | null) => void; craie: (k: number, texte: string, x: number, z: number, cap?: number) => void; effacer: (k?: number) => void;
}

export function construireMateriel(m: Matieres): Materiel {
  const G = new THREE.Group(), bois = m.matiere("bois", { taches: .4 }), clair = m.matiere("bois", { couleur: 0xffe2ae, taches: .2 }), noir = m.uni(0x15181a, { rugosite: .45, taches: .2 }), jaune = m.uni(0xe0a410, { rugosite: .42, taches: .25 }), acier = m.uni(0x9aa3a6, { rugosite: .3, metal: .9, taches: .4 }), rougeP = m.uni(0xb5261a, { rugosite: .5, taches: .4 });

  // La prise au sol : le point de départ de toutes les mesures
  const cercle = maille(new THREE.RingGeometry(.3, .4, 48).rotateX(-Math.PI / 2), m.uni(0xe2ac12, { rugosite: .75, taches: .9 }), 0, PONT + .004, 0, false); G.add(cercle);
  for (let i = 0; i < 4; i++) { const o = maille(new THREE.PlaneGeometry(.055, .22).rotateX(-Math.PI / 2).translate(0, 0, .5), cercle.material as THREE.Material, 0, PONT + .004, 0, false); o.rotation.y = i * Math.PI / 2; G.add(o); }
  G.add(maille(new THREE.CylinderGeometry(.2, .22, .03, 32), acier, 0, PONT + .012, 0), maille(new THREE.CylinderGeometry(.075, .08, .05, 24), noir, 0, PONT + .03, 0), maille(new THREE.TorusGeometry(.075, .012, 8, 28).rotateX(Math.PI / 2), acier, 0, PONT + .055, 0));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; G.add(maille(new THREE.CylinderGeometry(.013, .013, .012, 6), acier, Math.sin(a) * .16, PONT + .03, Math.cos(a) * .16)); }

  // La mire, debout sur son trépied
  const mm = new THREE.MeshStandardMaterial({ map: mire(), roughness: .6 }), cotes = m.uni(0xe9e5da, { taches: .1 }), faces = [cotes, cotes, cotes, cotes, mm, mm] as unknown as THREE.Material;
  const mireObj = new THREE.Group(); mireObj.visible = false; G.add(mireObj); const regle = maille(new THREE.BoxGeometry(.13, 4, .03), cotes, 0, 2, 0); regle.material = faces as never; mireObj.add(regle, maille(new THREE.BoxGeometry(.16, .03, .06), acier, 0, .015, 0));
  for (const a of [.6, 2.6, 4.6]) mireObj.add(tige(v3(Math.sin(a) * .42, 0, Math.cos(a) * .42 - .05), v3(0, 1.15, -.03), .012, noir, 6)); mireObj.add(maille(new THREE.BoxGeometry(.17, .07, .06), noir, 0, 1.15, -.01));

  // Caisse de matériel, à l'entrée de la jetée
  const caisse = new THREE.Group(); caisse.position.set(1.55, PONT, 86.6); caisse.rotation.y = -.5; G.add(caisse);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) caisse.add(maille(boite(1, .13, .025, 1.1, i * .3), bois, 0, .09 + i * .145, s * .3), maille(boite(.025, .13, .58, 1.1, i * .4), bois, s * .49, .09 + i * .145, 0)); caisse.add(maille(boite(1.02, .03, .64, 1.1), bois, 0, .6, 0));
  souder(caisse);
  // La valise s'ouvre : le laser et le mètre ruban sont rangés dedans, la mire repliée est appuyée contre la caisse
  const valise = new THREE.Group(), fond = new THREE.Group(), couvercle = new THREE.Group(), mousse = m.uni(0x24282a, { rugosite: .95, taches: .1 }); valise.add(fond, couvercle); caisse.add(valise); couvercle.position.set(0, .13, -.17);
  fond.add(maille(new THREE.BoxGeometry(.46, .012, .34), jaune, 0, .006, 0)); for (const [l, p, x, z] of [[.46, .012, 0, .164], [.46, .012, 0, -.164], [.012, .34, .224, 0], [.012, .34, -.224, 0]] as const) fond.add(maille(new THREE.BoxGeometry(l, .13, p), jaune, x, .065, z)); fond.add(maille(new THREE.BoxGeometry(.44, .03, .32), mousse, 0, .026, 0));
  for (const x of [-.13, .13]) fond.add(maille(new THREE.BoxGeometry(.04, .03, .012), acier, x, .118, .174));
  fond.add(maille(new THREE.BoxGeometry(.15, .1, .24), jaune, -.12, .088, 0), maille(new THREE.BoxGeometry(.154, .026, .244), noir, -.12, .09, 0), maille(new THREE.CylinderGeometry(.036, .04, .04, 20).rotateX(Math.PI / 2), noir, -.12, .09, .13), maille(new THREE.CylinderGeometry(.024, .024, .004, 18).rotateX(Math.PI / 2), m.uni(0x2f8a4c, { rugosite: .1 }), -.12, .09, .151));
  fond.add(maille(new THREE.CylinderGeometry(.095, .095, .045, 30), jaune, .11, .062, .01), maille(new THREE.CylinderGeometry(.062, .062, .05, 24), noir, .11, .062, .01), maille(new THREE.TorusGeometry(.03, .006, 8, 18).rotateX(Math.PI / 2), acier, .11, .09, .01), maille(new THREE.BoxGeometry(.03, .022, .08), jaune, .11, .062, .12)); souder(fond);
  couvercle.add(maille(new THREE.BoxGeometry(.464, .012, .344), jaune, 0, .062, .17)); for (const [l, p, x, z] of [[.464, .012, 0, .336], [.464, .012, 0, .004], [.012, .344, .226, .17], [.012, .344, -.226, .17]] as const) couvercle.add(maille(new THREE.BoxGeometry(l, .06, p), jaune, x, .032, z)); couvercle.add(maille(new THREE.BoxGeometry(.44, .025, .32), mousse, 0, .042, .17));
  couvercle.add(maille(new THREE.CylinderGeometry(.011, .011, .13, 12).rotateZ(Math.PI / 2), noir, 0, .112, .17)); for (const x of [-.065, .065]) couvercle.add(maille(new THREE.BoxGeometry(.016, .05, .02), noir, x, .09, .17)); souder(couvercle);
  const repliee = new THREE.Group(), regleP = maille(new THREE.BoxGeometry(.13, 1.4, .05), cotes, 0, .7, 0); regleP.material = faces as never; repliee.add(regleP); caisse.add(repliee);
  const ranger = () => { valise.position.set(0, .615, 0); valise.rotation.set(0, 0, 0); couvercle.rotation.x = 0; repliee.position.set(.3, 0, .43); repliee.rotation.set(-.16, 0, 0); valise.visible = repliee.visible = true; }; ranger();

  // Le laser de chantier, au ras du sol : le faisceau part du point A
  const laser = new THREE.Group(), tete = new THREE.Group(); laser.visible = false; G.add(laser); laser.add(tete);
  for (const [x, z] of [[-.1, .1], [.1, .1], [0, .3]] as const) laser.add(maille(new THREE.CylinderGeometry(.018, .024, .035, 12), acier, x, .018, z)); laser.add(maille(new THREE.BoxGeometry(.26, .03, .3), noir, 0, .045, .2));
  for (const s of [-1, 1]) laser.add(maille(new THREE.BoxGeometry(.024, .15, .12), jaune, s * .115, .12, .19)); tete.position.set(0, .14, .19);
  tete.add(maille(new THREE.BoxGeometry(.17, .12, .26), jaune), maille(new THREE.BoxGeometry(.175, .03, .265), noir, 0, 0, 0), maille(new THREE.CylinderGeometry(.04, .046, .05, 22).rotateX(Math.PI / 2), noir, 0, 0, -.15), maille(new THREE.CylinderGeometry(.026, .026, .012, 18).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x35ff6a, fog: false }), 0, 0, -.172, false), maille(new THREE.CylinderGeometry(.03, .03, .04, 18).rotateZ(Math.PI / 2), noir, .13, 0, 0)); souder(tete);
  const point = document.createElement("canvas"); point.width = point.height = 64; const px = point.getContext("2d")!, pg = px.createRadialGradient(32, 32, 0, 32, 32, 32); pg.addColorStop(0, "#fff"); pg.addColorStop(.16, "rgba(190,255,205,1)"); pg.addColorStop(.3, "rgba(50,255,110,.55)"); pg.addColorStop(1, "rgba(20,255,80,0)"); px.fillStyle = pg; px.fillRect(0, 0, 64, 64);
  const lueur = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(point), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false }), impact = new THREE.Sprite(lueur), tache = new THREE.Sprite(lueur); impact.visible = tache.visible = false; tache.scale.setScalar(.2); tache.renderOrder = impact.renderOrder = 8; G.add(impact, tache);
  // Un rayon qui garde la même épaisseur à l'écran, de près comme de loin
  const rayon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 40).translate(0, .5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uA: { value: v3(0, 0, 0) }, uB: { value: v3(0, 0, 0) }, uBruit: { value: m.bruit } },
    vertexShader: "uniform vec3 uA, uB; varying float vX; varying vec3 vP; void main(){ vec3 p = mix( uA, uB, position.y ), t = normalize( uB - uA ), v = cameraPosition - p; float d = length( v ); vec3 c = normalize( cross( t, v ) ); vX = position.x * 2.; p += c * position.x * ( .022 + d * .0055 ); vP = p; gl_Position = projectionMatrix * viewMatrix * vec4( p, 1. ); }",
    fragmentShader: "varying float vX; varying vec3 vP; uniform sampler2D uBruit; void main(){ float a = 1. - abs( vX ), n = texture2D( uBruit, vP.yz * .16 + vP.x * .1 ).r; gl_FragColor = vec4( vec3( .10, 1., .28 ) * ( pow( a, 7. ) * .9 + a * a * .16 ) * ( .5 + .8 * n ), 1. ); }" })); rayon.visible = false; rayon.frustumCulled = false; rayon.renderOrder = 7; G.add(rayon);
  const poserLaser = (x: number, z: number) => { laser.position.set(x, PONT, z); laser.rotation.y = Math.atan2(x, z); laser.visible = true; };
  /** Dirige le faisceau vers un point (ou l'éteint). */
  const pointer = (vers: THREE.Vector3 | null, touche: boolean) => { rayon.visible = impact.visible = !!vers; if (!vers) { tache.visible = false; return; } const u = rayon.material.uniforms, a = laser.position; u.uA!.value.set(a.x, a.y + .02, a.z); u.uB!.value.copy(vers); impact.position.copy(vers); impact.scale.setScalar(touche ? 1.5 : .75); tete.rotation.x = Math.atan2(vers.y - a.y, Math.hypot(vers.x - a.x, vers.z - a.z)); };
  const poserMire = (x: number, z: number, cap: number, vert: number | null) => { mireObj.visible = true; mireObj.position.set(x, PONT, z); mireObj.rotation.y = cap; tache.visible = vert !== null; if (vert !== null) tache.position.set(x + Math.sin(cap) * .03, PONT + vert, z + Math.cos(cap) * .03); };

  // La craie : lettres et longueurs écrites sur les dalles
  const traits = Array.from({ length: 6 }, () => { const c = document.createElement("canvas"); c.width = 512; c.height = 160; const t = new THREE.CanvasTexture(c); t.anisotropy = 8; const o = maille(new THREE.PlaneGeometry(1.92, .6).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, color: 0xd8d2c4 }), 0, PONT + .016, 0, false); o.visible = false; o.renderOrder = 2; G.add(o); return { c, t, o, mot: "" }; });
  const craie = (k: number, texte: string, x: number, z: number, cap = 0) => { const { c, t, o, mot } = traits[k]!; o.visible = true; o.position.x = x; o.position.z = z; o.rotation.y = cap; if (mot === texte) return; traits[k]!.mot = texte; const q = c.getContext("2d")!; q.clearRect(0, 0, 512, 160); q.globalCompositeOperation = "source-over"; q.font = "700 104px 'Fredoka One', Nunito, sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = "#fff"; q.fillText(texte, 256, 84, 500);
    q.globalCompositeOperation = "destination-out"; for (let i = 0; i < 2600; i++) { q.globalAlpha = .25 + Math.random() * .6; q.fillRect(Math.random() * 512, Math.random() * 160, 1 + Math.random() * 5, 1 + Math.random() * 1.6); } q.globalAlpha = 1; t.needsUpdate = true; };
  const effacer = (k?: number) => traits.forEach((t, i) => { if (k === undefined || k === i) t.o.visible = false; });

  // Ruban du mètre : posé à plat sur le quai, il part du centre de la prise
  const rt = document.createElement("canvas"); rt.width = 512; rt.height = 32; const rx = rt.getContext("2d")!; rx.fillStyle = "#e9b51c"; rx.fillRect(0, 0, 512, 32); rx.fillStyle = "#1b1b1b"; for (let i = 0; i < 100; i++) rx.fillRect(i * 5.12, 0, 1.4, i % 10 ? (i % 5 ? 8 : 12) : 20); rx.fillStyle = "#b3201a"; rx.fillRect(0, 0, 5, 32);
  const rtex = new THREE.CanvasTexture(rt); rtex.wrapS = THREE.RepeatWrapping; rtex.colorSpace = THREE.SRGBColorSpace; rtex.anisotropy = 8;
  const ruban = maille(new THREE.PlaneGeometry(1, .032).rotateX(-Math.PI / 2).translate(.5, 0, 0), new THREE.MeshStandardMaterial({ map: rtex, roughness: .5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }), 0, PONT + .014, 0, false); ruban.visible = false; ruban.frustumCulled = false; G.add(ruban);
  const crochet = maille(new THREE.BoxGeometry(.05, .03, .04), rougeP, 0, PONT + .06, 0); crochet.visible = false; G.add(crochet);
  const tendre = (x: number, z: number) => { const d = Math.max(.01, Math.hypot(x, z)); ruban.scale.x = d; rtex.repeat.x = d; ruban.rotation.y = Math.atan2(-z, x); ruban.visible = crochet.visible = true; };
  const detendre = () => { ruban.visible = crochet.visible = false; };
  return { groupe: G, kit: { caisse, valise, couvercle, mire: repliee, ranger }, laser, mireObj, tache, tendre, detendre, poserLaser, pointer, poserMire, craie, effacer };
}

/** Le câble : une ligne de points tirée depuis la poulie, avec sa fiche au bout. */
export class Cable {
  readonly groupe = new THREE.Group();
  readonly bout = new THREE.Vector3();
  private fiche = new THREE.Group();
  private mat: THREE.Material;
  private maille: THREE.Mesh | null = null;
  constructor(m: Matieres) {
    this.mat = m.uni(0x101214, { rugosite: .5, taches: .1 }); const acier = m.uni(0xb9bfc0, { rugosite: .25, metal: .9 }), orange = m.uni(0xd3541a, { rugosite: .5 });
    this.fiche.add(maille(new THREE.CylinderGeometry(.045, .032, .13, 18), orange, 0, .145, 0), maille(new THREE.CylinderGeometry(.05, .05, .05, 18), this.mat, 0, .06, 0), maille(new THREE.CylinderGeometry(.034, .034, .05, 18), acier, 0, .02, 0)); this.groupe.add(this.fiche);
  }
  /** Déroule `l` mètres depuis `haut` ; au-delà du sol, le reste s'enroule par terre. */
  dessiner(haut: THREE.Vector3, l: number, t: number, vent: number): void {
    const chute = haut.y - PONT, pts: THREE.Vector3[] = [], pend = Math.min(l, chute - .02), osc = vent * Math.min(1, l / 12);
    const libre = l < chute - .01, dx = libre ? Math.sin(t * 1.13) * .1 * osc + Math.sin(t * .47) * .07 * osc : 0, dz = libre ? Math.sin(t * .9 + 1) * .06 * osc : 0;
    for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(v3(haut.x + dx * u * u + (libre ? 0 : Math.sin(u * Math.PI) * Math.sin(t * 1.7) * .035 * vent), haut.y - pend * u, haut.z + dz * u * u)); }
    const reste = l - chute;
    if (reste > .02) { const tours = Math.min(reste, 34) / 2.1, n = Math.ceil(tours * 14); for (let i = 1; i <= n; i++) { const a = i / 14 * 6.283, r = Math.min(i / 9, 1) * (.3 + .07 * Math.sin(i * .37) + .05 * Math.sin(i * 1.1)); pts.push(v3(haut.x + .12 + Math.sin(a) * r, PONT + .03 + i / n * Math.min(.34, tours * .035) + .01 * Math.sin(i * 2.3), haut.z + .1 + Math.cos(a) * r - .1)); } }
    this.maille?.geometry.dispose(); if (this.maille) this.groupe.remove(this.maille);
    this.maille = maille(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 4, .017, 7), this.mat); this.groupe.add(this.maille);
    const f = pts.at(-1)!; this.bout.copy(f); this.fiche.position.copy(f); this.fiche.position.y -= .02; this.fiche.rotation.set(0, 0, reste > .02 ? 1.45 : dx * .4);
  }
}
