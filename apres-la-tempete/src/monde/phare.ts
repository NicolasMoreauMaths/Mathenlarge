import * as THREE from "three";
import { AXE_Z, PONT, PORTE, R_BASE, R_GALERIE, R_HAUT, fenetres, galerie, rayonTour, trappe } from "../plan.ts";
import { construireTreuil } from "./treuil.ts";
import type { Treuil } from "./treuil.ts";
import { maille, souder, tige, uvMetres, v3 } from "./outils.ts";
import type { Matieres } from "./matieres.ts";

export interface Phare { groupe: THREE.Group; poulie: THREE.Vector3; treuil: Treuil; allumer: (t: number, force: number) => void; faisceau: THREE.Vector4; tambour: THREE.Object3D }

/** Tour en pierre de taille : profil tourné, avec des UV en mètres. */
function tourne(profil: [number, number][], metres: number, tours: number, debut = 0, arc = Math.PI * 2, cotes = 72): THREE.BufferGeometry {
  const g = new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), Math.max(8, Math.round(cotes * arc / 6.283)), debut, arc), uv = g.attributes.uv!;
  let s = 0; const longueurs = profil.map((p, i) => (s += i ? Math.hypot(p[0] - profil[i - 1]![0], p[1] - profil[i - 1]![1]) : 0));
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * tours, longueurs[i % profil.length]! / metres);
  return g;
}
export { tourne };

export function construirePhare(m: Matieres, hPoulie: number): Phare {
  const G = new THREE.Group(); G.position.set(0, PONT, AXE_Z);
  const hGal = galerie(hPoulie); // plancher de la galerie
  const granit = m.matiere("granit_mur", { taches: .55, lichen: .3 }), taille = m.matiere("granit_sol", { couleur: 0xd9d2c6, taches: .4 });
  const fonte = m.uni(0x20272b, { rugosite: .48, metal: .55, taches: .5 }), blanc = m.uni(0xd9d6cc, { rugosite: .5, taches: .45 }), rouge = m.uni(0x8c1a14, { rugosite: .36, metal: .15, taches: .5 });
  const laiton = m.uni(0xb08a45, { rugosite: .3, metal: .9 }), jaune = m.uni(0xd9a514, { rugosite: .45, taches: .4 }), noir = m.uni(0x0b0c0d, { rugosite: .8, taches: 0 });
  const pose = (o: THREE.Object3D) => (G.add(o), o);

  // Soubassement, fût légèrement galbé, corniche
  pose(maille(tourne([[R_BASE + .42, -.3], [R_BASE + .42, .55], [R_BASE + .32, .7], [R_BASE + .02, .82]], 3.6, 7), granit));
  const n = 14, fut: [number, number][] = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [R_BASE + (R_HAUT - R_BASE) * (1 - (1 - t) ** 1.55), .8 + t * (hGal - 1.7)]; });
  pose(maille(tourne(fut, 3.6, 7), granit));
  pose(maille(tourne([[R_HAUT, hGal - .95], [R_HAUT + .16, hGal - .9], [R_HAUT + .16, hGal - .72], [R_HAUT + .02, hGal - .66], [R_HAUT + .02, hGal - .3]], 3.6, 6), taille));
  const corbeaux = new THREE.InstancedMesh(uvMetres(new THREE.CylinderGeometry(.16, .16, 1, 4, 1).rotateY(Math.PI / 4).scale(1, .62, 1), 2), taille, 28), M = new THREE.Matrix4(), Q = new THREE.Quaternion();
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; Q.setFromAxisAngle(v3(0, 1, 0), a); corbeaux.setMatrixAt(i, M.compose(v3(Math.sin(a) * (R_HAUT + .42), hGal - .45, Math.cos(a) * (R_HAUT + .42)), Q, v3(1.15, 1, 3.6))); }
  corbeaux.castShadow = corbeaux.receiveShadow = true; pose(corbeaux);
  pose(maille(tourne([[R_HAUT, hGal - .2], [R_GALERIE, hGal - .2], [R_GALERIE + .08, hGal - .12], [R_GALERIE + .08, hGal - .02], [R_GALERIE, hGal], [1.8, hGal]], 3.6, 7), taille));

  // Garde-corps en fonte
  const barreaux = new THREE.InstancedMesh(new THREE.CylinderGeometry(.013, .013, 1.05, 6), fonte, 96), poteaux = new THREE.InstancedMesh(new THREE.CylinderGeometry(.03, .036, 1.16, 8), fonte, 16);
  for (let i = 0; i < 96; i++) { const a = i / 96 * Math.PI * 2; barreaux.setMatrixAt(i, M.makeTranslation(Math.sin(a) * (R_GALERIE - .1), hGal + .55, Math.cos(a) * (R_GALERIE - .1))); }
  for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * Math.PI * 2; poteaux.setMatrixAt(i, M.makeTranslation(Math.sin(a) * (R_GALERIE - .1), hGal + .58, Math.cos(a) * (R_GALERIE - .1))); }
  barreaux.castShadow = poteaux.castShadow = true; pose(barreaux); pose(poteaux);
  for (const [y, r] of [[1.12, .03], [.62, .016], [.12, .016]] as const) pose(maille(new THREE.TorusGeometry(R_GALERIE - .1, r, 6, 96).rotateX(Math.PI / 2), fonte, 0, hGal + y, 0));

  // Lanterne : muret, vitrage, coupole
  const rl = 1.78, hl = hGal + 1.05, hv = 2.5;
  pose(maille(tourne([[rl, hGal], [rl, hl - .1], [rl + .1, hl - .06], [rl + .1, hl], [rl - .15, hl]], 3, 4), blanc));
  const verre = new THREE.MeshStandardMaterial({ color: 0x9fb4b8, roughness: .04, metalness: .1, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 2.4 });
  const vitre = maille(new THREE.CylinderGeometry(rl - .03, rl - .03, hv, 12, 1, true), verre, 0, hl + hv / 2, 0, false); vitre.receiveShadow = false; vitre.renderOrder = 3; pose(vitre);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = Math.sin(a) * rl, z = Math.cos(a) * rl; pose(tige(v3(x, hl, z), v3(x, hl + hv, z), .032, fonte, 6)); }
  for (const y of [.02, hv / 2, hv]) pose(maille(new THREE.TorusGeometry(rl, .035, 6, 12).rotateX(Math.PI / 2).rotateY(Math.PI / 2), fonte, 0, hl + y, 0));
  const hc = hl + hv;
  pose(maille(tourne([[rl - .1, hc - .02], [rl + .26, hc + .02], [rl + .28, hc + .12], [rl + .08, hc + .2], ...Array.from({ length: 12 }, (_, i): [number, number] => { const a = (i + 1) / 13 * Math.PI / 2; return [Math.cos(a) * (rl + .05), hc + .2 + Math.sin(a) * 1.45]; }), [.3, hc + 1.64], [.22, hc + 1.72], [.24, hc + 1.95], [.36, hc + 2.02], [.3, hc + 2.2], [.05, hc + 2.36], [.001, hc + 2.38]], 3, 4), rouge));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; let q = v3(Math.sin(a) * (rl + .06), hc + .22, Math.cos(a) * (rl + .06)); for (let k = 1; k <= 5; k++) { const b = k / 5.4 * Math.PI / 2, r = Math.cos(b) * (rl + .06), p = v3(Math.sin(a) * r, hc + .2 + Math.sin(b) * 1.46, Math.cos(a) * r); pose(tige(q, p, .022, rouge, 5)); q = p; } }
  const yToit = hc + 3.5;
  pose(tige(v3(0, hc + 2.3, 0), v3(0, yToit, 0), .022, fonte, 6)); pose(maille(new THREE.SphereGeometry(.07, 12, 8), laiton, 0, yToit - .02, 0));
  pose(tige(v3(-.42, hc + 3.02, 0), v3(.42, hc + 3.02, 0), .012, fonte, 5)); const girouette = maille(new THREE.CircleGeometry(.2, 3), m.uni(0x20272b, { double: true, metal: .5 }), -.42, hc + 3.02, 0); pose(girouette);

  // Optique : lentille à échelons, tenue par une armature en laiton
  const tambour = new THREE.Group(); tambour.position.y = hl + hv * .5; pose(tambour);
  const cristal = new THREE.MeshStandardMaterial({ color: 0xc9dcd2, roughness: .06, metalness: .25, transparent: true, opacity: .72, emissive: 0xffd89a, emissiveIntensity: 0, envMapIntensity: 1.8 });
  const profil: [number, number][] = []; for (let i = -9; i <= 9; i++) { const y = i * .092, r = .56 - Math.abs(i) * .022; profil.push([r, y - .044], [r + .05, y + .02], [r, y + .044]); }
  tambour.add(maille(tourne(profil, 1, 1, 0, Math.PI * 2, 24), cristal, 0, 0, 0, false));
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4; tambour.add(tige(v3(Math.sin(a) * .63, -.95, Math.cos(a) * .63), v3(Math.sin(a) * .5, .92, Math.cos(a) * .5), .02, laiton, 6)); }
  tambour.add(maille(new THREE.CylinderGeometry(.5, .66, .18, 24), laiton, 0, -1, 0), maille(new THREE.CylinderGeometry(.35, .5, .5, 20), fonte, 0, -1.35, 0));

  // Porte (à droite de la prise) et fenêtres, prises dans l'épaisseur du mur
  const ouverture = (angle: number, y: number, l: number, h: number, porte: boolean) => {
    const g = new THREE.Group(), r = porte ? R_BASE + .55 : rayonTour(y + h / 2, hPoulie);
    const cadre = (x: number, yy: number, a: number, b: number, p: number, z: number, mat: THREE.Material) => g.add(maille(uvMetres(new THREE.BoxGeometry(a, b, p), 2.2, y), mat, x, yy, z));
    cadre(-l / 2 - .13, h / 2, .26, h + .1, .6, -.17, taille); cadre(l / 2 + .13, h / 2, .26, h + .1, .6, -.17, taille); cadre(0, h + .17, l + .7, .34, .66, -.17, taille); cadre(0, -.09, l + .66, .18, .74, -.13, taille);
    if (porte) {
      const bois = m.matiere("bois", { couleur: 0x4f7f86, taches: .5 });
      g.add(maille(uvMetres(new THREE.BoxGeometry(l, h, .1).rotateZ(Math.PI / 2), 1).rotateZ(-Math.PI / 2), bois, 0, h / 2, -.06));
      for (const yy of [.45, h - .45]) g.add(maille(new THREE.BoxGeometry(l * .82, .07, .03), fonte, -l * .06, yy, .0));
      g.add(maille(new THREE.TorusGeometry(.055, .013, 6, 14), fonte, l * .33, h * .47, .02), maille(new THREE.BoxGeometry(.08, .2, .02), fonte, l * .33, h * .5, -.003));
      g.add(maille(uvMetres(new THREE.BoxGeometry(l + 1, .2, .75), 2), taille, 0, -.12, .4));
    } else {
      g.add(maille(new THREE.PlaneGeometry(l, h), m.uni(0x0d1519, { rugosite: .07, metal: .3 }), 0, h / 2, .035, false));
      for (const x of [-l / 2 + .03, 0, l / 2 - .03]) g.add(maille(new THREE.BoxGeometry(.045, h, .05), blanc, x, h / 2, .05));
      for (const yy of [.03, h * .5, h - .03]) g.add(maille(new THREE.BoxGeometry(l, .045, .05), blanc, 0, yy, .05));
    }
    g.position.set(Math.sin(angle) * r, y, Math.cos(angle) * r); g.rotation.y = angle; pose(g);
  };
  ouverture(PORTE, .22, 1.05, 2.15, true);
  for (const f of fenetres(hPoulie)) ouverture(f.a, f.y, .62, 1.15, false);

  // Potence : mât sur la galerie, bras jaune, poulie. Le câble descend à l'aplomb exact de la prise.
  const zP = -AXE_Z, pied = v3(.0, hGal, R_GALERIE - .42), haut = v3(0, hPoulie + .34, R_GALERIE - .42), bout = v3(0, hPoulie + .34, zP + .12);
  pose(tige(pied, haut, .062, jaune, 12)); pose(tige(haut, bout, .055, jaune, 10)); pose(tige(v3(0, hPoulie - .75, R_GALERIE - .42), v3(0, hPoulie + .32, zP - .35), .035, jaune, 8));
  pose(maille(new THREE.CylinderGeometry(.15, .17, .07, 14), fonte, pied.x, hGal + .035, pied.z));
  const roue = maille(new THREE.TorusGeometry(.13, .035, 10, 28), rouge, -.13, hPoulie, zP), flasque = m.uni(0xe8e4d8, { rugosite: .5, taches: .2 });
  pose(roue); for (const s of [-1, 1]) { pose(maille(new THREE.CylinderGeometry(.115, .115, .012, 24).rotateX(Math.PI / 2), flasque, -.13, hPoulie, zP + s * .035)); pose(maille(new THREE.BoxGeometry(.06, .42, .014), fonte, -.13, hPoulie + .14, zP + s * .06)); }
  pose(maille(new THREE.CylinderGeometry(.022, .022, .16, 10).rotateX(Math.PI / 2), laiton, -.13, hPoulie, zP));
  // Le treuil, et la trappe par où l'on arrive de l'escalier
  const treuil = construireTreuil(m, v3(-.26, hPoulie, zP)); treuil.groupe.position.y = hGal; pose(treuil.groupe);
  const at = trappe(hPoulie), plaque = maille(uvMetres(new THREE.BoxGeometry(.8, .05, .8), 1), m.matiere("rouille", { couleur: 0xa9b0ae, metal: .4, rugosite: .6 }), Math.sin(at) * 2.75, hGal + .02, Math.cos(at) * 2.75); plaque.rotation.y = at; pose(plaque);
  const anneau = maille(new THREE.TorusGeometry(.07, .013, 8, 18).rotateX(Math.PI / 2), fonte, Math.sin(at) * 3, hGal + .055, Math.cos(at) * 3); pose(anneau);

  // Faisceaux : deux cônes de lumière dans la brume
  const cone = new THREE.CylinderGeometry(9, .42, 190, 40, 1, true).translate(0, 95, 0).rotateX(Math.PI / 2), uni = { uF: { value: 0 }, uBruit: { value: m.bruit }, uT: { value: 0 } };
  const rayon = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: "varying vec3 vN, vV, vW; varying float vL; void main(){ vec4 w = modelMatrix * vec4( position, 1. ); vW = w.xyz; vL = position.z / 190.; vN = normalize( mat3( modelMatrix ) * normal ); vV = normalize( cameraPosition - w.xyz ); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `varying vec3 vN, vV, vW; varying float vL; uniform float uF, uT; uniform sampler2D uBruit;
      void main(){ float l = abs( vL ), b = pow( abs( dot( normalize( vN ), normalize( vV ) ) ), 2.2 );
        float n = texture2D( uBruit, vW.xz * .012 + vW.y * .02 + uT * .01 ).r;
        float a = b * pow( 1. - l, 1.7 ) * ( .35 + .9 * n ) * ( .16 + .5 * exp( -l * 9. ) ) * uF;
        gl_FragColor = vec4( vec3( 1., .86, .6 ) * a, 1. );
        #include <colorspace_fragment>
      }` });
  const rayons = new THREE.Group(); rayons.position.copy(tambour.position); for (const s of [0, Math.PI]) { const c = new THREE.Mesh(cone, rayon); c.rotation.y = s; c.frustumCulled = false; c.renderOrder = 5; rayons.add(c); } rayons.visible = false; pose(rayons);
  // Halo autour de la lanterne
  const ha = document.createElement("canvas"); ha.width = ha.height = 128; const cx = ha.getContext("2d")!, gr = cx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,240,205,1)"); gr.addColorStop(.12, "rgba(255,214,150,.55)"); gr.addColorStop(.4, "rgba(255,180,100,.12)"); gr.addColorStop(1, "rgba(255,160,80,0)"); cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(ha), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); halo.position.copy(tambour.position); halo.renderOrder = 6; pose(halo);
  const lampe = new THREE.PointLight(0xffd291, 0, 60, 1.6); lampe.position.copy(tambour.position); pose(lampe);
  const projecteurs = [0, 1].map(() => { const s = new THREE.SpotLight(0xffdca6, 0, 260, .055, .7, 1.1); s.position.copy(tambour.position); G.add(s, s.target); return s; });

  const faisceau = new THREE.Vector4(0, 1, 0, 0);
  const allumer = (t: number, f: number) => {
    const a = t * .55; tambour.rotation.y = rayons.rotation.y = a; faisceau.set(Math.sin(a), Math.cos(a), 0, f);
    cristal.emissiveIntensity = f * 5; uni.uF.value = f; uni.uT.value = t; rayons.visible = f > .01; lampe.intensity = f * 55;
    halo.material.opacity = f; halo.visible = f > .01; halo.scale.setScalar(6 + 12 * f);
    projecteurs.forEach((s, i) => { const b = a + i * Math.PI; s.intensity = f * 2600; s.visible = f > .01; s.target.position.set(Math.sin(b) * 60, tambour.position.y - 26, Math.cos(b) * 60); });
  };
  allumer(0, 0); souder(G, [tambour, rayons, treuil.groupe]);
  return { groupe: G, poulie: v3(0, PONT + hPoulie, 0), treuil, allumer, faisceau, tambour };
}
