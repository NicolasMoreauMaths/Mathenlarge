import * as THREE from "three";
import { AXE_Z, DEMI_LARGEUR, FIN_JETEE, PONT, R_PLATEFORME } from "../plan.ts";
import { boite, bruit, graine, maille, pas, relief, souder, tige, uvMetres, v3 } from "./outils.ts";
import { tourne } from "./phare.ts";
import { ZONE } from "./mer.ts";
import type { Matieres } from "./matieres.ts";

/* ── La côte : une fonction de hauteur, utilisée pour le terrain, l'herbe et l'écume ── */
export function sol(x: number, z: number): number {
  const avance = 6 * (relief(x * .035, z * .02, 2, 3) - .5) * 2 + Math.abs(x) * .09 + (Math.abs(x) > 14 ? 4 * (bruit(x * .11, 3) - .3) : 0);
  const dedans = pas(-3, 7, z - 90 - avance), loin = z - 96;
  const colline = PONT + .15 + pas(8, 60, loin) * 9 * relief(x * .02 + 4, z * .02, 1, 3) + (relief(x * .09, z * .09, 5, 4) - .45) * 2.4 * pas(9, 20, Math.max(Math.abs(x), loin - 6));
  const h = -6 + (colline + 6) * dedans + (relief(x * .3, z * .3, 9, 3) - .5) * 2.2 * dedans * (1 - dedans) * 4;
  const plat = pas(12.5, 9, Math.abs(x)) * pas(88, 92, z) * pas(119, 112, z);
  return h + (PONT - .03 - h) * plat;
}

function terrain(m: Matieres): THREE.Mesh {
  const nx = 170, nz = 96, L = 290, l = 150, g = new THREE.PlaneGeometry(L, l, nx, nz).rotateX(-Math.PI / 2).translate(0, 0, 84 + l / 2), p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) p.setY(i, sol(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map: m.image("herbe"), normalMap: m.image("herbe_n", false), roughness: .95 });
  const roc = m.image("rocher"), rocN = m.image("rocher_n", false), grav = m.image("gravier");
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uBruit: { value: m.bruit }, uRoc: { value: roc }, uRocN: { value: rocN }, uGrav: { value: grav } });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vLieu; varying vec3 vHaut;").replace("#include <project_vertex>", "#include <project_vertex>\nvLieu = ( modelMatrix * vec4( transformed, 1. ) ).xyz; vHaut = objectNormal;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vLieu; varying vec3 vHaut; uniform sampler2D uBruit, uRoc, uRocN, uGrav; float pierre, gravier, trempe;")
      .replace("#include <map_fragment>", `{
        vec2 q = vLieu.xz; vec4 b1 = texture2D( uBruit, q * .013 ), b2 = texture2D( uBruit, q * .16 );
        pierre = smoothstep( .86, .70, normalize( vHaut ).y + ( b2.b - .5 ) * .22 ); pierre = max( pierre, smoothstep( 2.9, 2.2, vLieu.y + ( b2.r - .5 ) * 1.6 ) );
        gravier = smoothstep( 9.6, 7.2, abs( q.x ) + ( b2.r - .5 ) * 3.6 ) * smoothstep( 88., 90., q.y ) * smoothstep( 116., 111.5, q.y + ( b2.g - .5 ) * 4. );
        vec3 herbe = texture2D( map, q * .42 ).rgb * mix( .75, 1.1, texture2D( map, q * .07 ).g * 2.2 );
        herbe *= 1.7; herbe = mix( herbe, herbe * vec3( 1.5, 1.22, .82 ), smoothstep( .4, .75, b1.g ) ) * ( .7 + .6 * b2.r );
        vec2 f = vec2( q.x * .7 + q.y * .72, vLieu.y ); vec3 r = mix( texture2D( uRoc, f * .26 ).rgb, texture2D( uRoc, q * .24 ).rgb, smoothstep( .5, .8, normalize( vHaut ).y ) );
        r *= .72 + .6 * b1.r;
        vec3 c = mix( herbe, r, pierre ); c = mix( c, texture2D( uGrav, q * .55 ).rgb * ( .72 + .5 * b2.g ), gravier );
        trempe = max( smoothstep( 2.6, .9, vLieu.y + ( b2.r - .5 ) ), gravier * smoothstep( .52, .62, b1.g * .4 + b2.g * .6 ) );
        c = mix( c, c * vec3( .34, .37, .26 ), smoothstep( 2., .5, vLieu.y ) ); diffuseColor.rgb *= c * ( 1. - .4 * trempe );
      }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix( roughnessFactor, .3, trempe );");
  };
  const o = new THREE.Mesh(g, mat); o.receiveShadow = true; o.castShadow = true;
  const uv = g.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * .42, -p.getZ(i) * .42);
  return o;
}

/* ── Rochers ── */
function rocher(n: number, detail: number): THREE.BufferGeometry {
  const h = graine(100 + n), g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position!, v = v3(0, 0, 0);
  const plans = Array.from({ length: 11 }, () => ({ d: v3(h() - .5, (h() - .5) * 1.1, h() - .5).normalize(), k: .5 + h() * .34 })), e = v3(1 + h() * .5, .72 + h() * .4, 1 + h() * .3);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).multiplyScalar(1 + (relief(v.x * 1.4 + n * 9, v.y * 1.4, v.z * 1.4, 3) - .5) * .5);
    for (const { d, k } of plans) { const s = v.dot(d) - k; if (s > 0) v.addScaledVector(d, -s * .93); }
    v.multiplyScalar(1 + (relief(v.x * 5 + n, v.y * 5, v.z * 5, 3) - .5) * .13).multiply(e); p.setXYZ(i, v.x, v.y, v.z);
  }
  // Normales lissées malgré les sommets répétés
  const cle = (i: number) => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`, som = new Map<string, THREE.Vector3>();
  g.computeVertexNormals(); const q = g.attributes.normal!;
  for (let i = 0; i < p.count; i++) { const c = cle(i), s = som.get(c) ?? v3(0, 0, 0); s.add(v.fromBufferAttribute(q, i)); som.set(c, s); }
  for (let i = 0; i < p.count; i++) { v.copy(som.get(cle(i))!).normalize(); q.setXYZ(i, v.x, v.y, v.z); }
  return uvMetres(g, 1.1, n * .37);
}
interface Bloc { x: number; y: number; z: number; r: number }

/* ── Tout le lieu ── */
export interface Lieu { groupe: THREE.Group; rivage: THREE.DataTexture; animer: (t: number, dt: number) => void }
export function construireLieu(m: Matieres, detail: number): Lieu {
  const G = new THREE.Group(), pose = <T extends THREE.Object3D>(o: T): T => { G.add(o); return o; }, h = graine(11);
  const mur = m.matiere("granit_mur", { taches: .6, maree: true, couleur: 0xe6ded2 }), pave = m.matiere("granit_sol", { taches: .55, flaques: .75, relief: 1.1 }), chaperon = m.matiere("granit_sol", { taches: .5, lichen: .85, couleur: 0xe8e0d2 });
  const fonte = m.matiere("rouille", { metal: .35, rugosite: .7 }), bois = m.matiere("bois", { taches: .5 });
  G.add(terrain(m));

  // Jetée et plateforme : murs qui plongent dans l'eau, dallage mouillé
  const z0 = 4.6, lon = FIN_JETEE + 3 - z0, zc = z0 + lon / 2, L = DEMI_LARGEUR * 2;
  const corps = boite(L, PONT + 5, lon, 3.6); pose(maille(corps, mur, 0, PONT - .02 - (PONT + 5) / 2, zc));
  pose(maille(uvMetres(new THREE.PlaneGeometry(L, lon).rotateX(-Math.PI / 2).translate(0, 0, zc), 3.4), pave, 0, PONT - .004, 0, false));
  pose(maille(tourne([[R_PLATEFORME + .5, -5], [R_PLATEFORME, PONT - .35], [R_PLATEFORME + .12, PONT - .3], [R_PLATEFORME + .12, PONT], [R_PLATEFORME - .1, PONT]], 3.6, 18), mur, 0, 0, AXE_Z));
  pose(maille(uvMetres(new THREE.CircleGeometry(R_PLATEFORME, 64).rotateX(-Math.PI / 2), 3.4, .31), pave, 0, PONT, AXE_Z, false));
  // Parapets : côté du large sur la jetée, et tout autour du phare
  const pH = .92, pE = .46, xP = -DEMI_LARGEUR + pE / 2;
  pose(maille(boite(pE, pH, lon - 1, 3.6, .2), mur, xP, PONT + pH / 2 - .01, zc)); for (let z = z0 + .9; z < FIN_JETEE + 2; z += 1.62) { const c = pose(maille(boite(pE + .14, .15, 1.6, 2.4, h()), chaperon, xP, PONT + pH + .065, z)); c.rotation.set((h() - .5) * .012, (h() - .5) * .01, (h() - .5) * .02); }
  const ouv = .29, a0 = ouv, arc = Math.PI * 2 - ouv * 2;
  pose(maille(tourne([[R_PLATEFORME - .05, PONT], [R_PLATEFORME - .05, PONT + pH], [R_PLATEFORME - .5, PONT + pH], [R_PLATEFORME - .5, PONT]].reverse() as [number, number][], 3.6, 17, a0, arc), mur, 0, 0, AXE_Z));
  pose(maille(tourne([[R_PLATEFORME + .03, PONT + pH - .01], [R_PLATEFORME + .03, PONT + pH + .15], [R_PLATEFORME - .58, PONT + pH + .15], [R_PLATEFORME - .58, PONT + pH - .01]].reverse() as [number, number][], 2.4, 22, a0 - .012, arc + .024), chaperon, 0, 0, AXE_Z));
  // Bordure basse et bittes d'amarrage côté abri
  for (let z = z0 + 1.2; z < FIN_JETEE - 1; z += 2.02) pose(maille(boite(.34, .17, 1.98, 2.4, h()), chaperon, DEMI_LARGEUR - .16, PONT + .075, z));
  const bitte = tourne([[.2, 0], [.2, .05], [.12, .1], [.1, .34], [.17, .42], [.18, .5], [.12, .56], [.001, .58]], .8, 1, 0, Math.PI * 2, 18);
  for (let z = 14; z < FIN_JETEE - 4; z += 15) pose(maille(bitte, fonte, DEMI_LARGEUR - .52, PONT, z));
  // Échelle de quai
  for (const x of [35.2, 35.7]) pose(tige(v3(DEMI_LARGEUR + .1, -.6, x), v3(DEMI_LARGEUR + .1, PONT + .45, x), .024, fonte)); for (let y = -.3; y < PONT + .4; y += .32) pose(tige(v3(DEMI_LARGEUR + .1, y, 35.2), v3(DEMI_LARGEUR + .1, y, 35.7), .015, fonte, 6));

  // Rochers : enrochement le long de la jetée, autour du phare, et au pied de la côte
  const blocs: Bloc[] = [], ajoute = (x: number, z: number, r: number, y: number) => blocs.push({ x, y, z, r });
  for (let i = 0; i < 330; i++) { const cote = h() < .56 ? -1 : 1, z = 3 + h() * 93, e = h() ** 1.5 * 6.5, r = .65 + h() * 1.35 + (e > 3 ? h() * .7 : 0); ajoute(cote * (DEMI_LARGEUR + .75 + e), z, r, Math.min(PONT - .35 - r * .75, 1.15 - e * .3 + h() * .9)); }
  for (let i = 0; i < 190; i++) { const a = h() * Math.PI * 2, e = h() ** 1.4 * 8, r = .8 + h() * 1.7, d = R_PLATEFORME + .9 + e; ajoute(Math.sin(a) * d, AXE_Z + Math.cos(a) * d, r, Math.min(PONT - .5 - r * .75, 1.2 - e * .27 + h())); }
  for (let i = 0; i < 230; i++) { const x = (h() - .5) * 190, z = 82 + h() * 26; if (Math.abs(x) < 11 && z > 90) continue; const s = sol(x, z); if (s > PONT + .4 || s < -4 || (x > -21 && x < -7 && z > 94)) continue; ajoute(x, z, .7 + h() * 2.3, s + .1); }
  for (const [x, z, r] of [[-23, 20, 3.6], [-27, 24, 2.6], [-19.5, 25, 2], [24, -14, 3.4], [28, -18, 4.4], [21, -20, 2.2], [-20, -22, 4.2], [-26, -17, 2.6], [30, 48, 3], [34, 52, 2], [-36, 58, 5], [-31, 63, 3]] as const) ajoute(x, z, r, -.2);
  const formes = [0, 1, 2, 3, 4].map((n) => rocher(n, detail > .8 ? 8 : detail > .7 ? 5 : 4)), roc = m.matiere("rocher", { taches: .7, maree: true, lichen: .75, relief: 1.35 }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  // Trois secteurs : ce qui est derrière le joueur n'est pas dessiné
  for (const secteur of [0, 1, 2]) formes.forEach((f, k) => {
    const liste = blocs.filter((b, i) => i % 5 === k && (b.z < 22 ? 0 : b.z < 76 ? 1 : 2) === secteur); if (!liste.length) return; const o = new THREE.InstancedMesh(f, roc, liste.length), teinte = new THREE.Color();
    liste.forEach((b, i) => { Q.setFromEuler(E.set((h() - .5) * .9, h() * 6.28, (h() - .5) * .9)); o.setMatrixAt(i, M.compose(v3(b.x, b.y, b.z), Q, v3(b.r, b.r * (.8 + h() * .35), b.r))); const t = .78 + h() * .4; o.setColorAt(i, teinte.setRGB(t * 1.02, t, t * .96)); });
    o.castShadow = o.receiveShadow = true; pose(o);
  });

  // Îlots et côte lointaine, noyés dans la brume
  const lointain = m.matiere("rocher", { taches: .6, couleur: 0x6d6a64 });
  for (const [x, z, r, ht] of [[-420, -620, 90, 34], [-300, -700, 60, 20], [560, -520, 120, 40], [700, -380, 80, 26], [-760, -160, 140, 46], [180, -980, 110, 24], [-560, 260, 170, 52], [620, 260, 190, 60]] as const) { const o = pose(maille(formes[Math.abs(x) % 5]!, lointain, x, -ht * .25, z, false)); o.scale.set(r, ht, r * .6); o.rotation.y = x; o.receiveShadow = false; }

  // Herbe : touffes qui plient sous le vent
  const vent = { value: 0 }, carte = new THREE.PlaneGeometry(1.5, .5, 1, 2).translate(0, .23, 0), croix = (() => { const a = carte.toNonIndexed(), b = carte.clone().rotateY(Math.PI / 2).toNonIndexed(), g = new THREE.BufferGeometry(); for (const n of ["position", "uv", "normal"]) g.setAttribute(n, new THREE.Float32BufferAttribute([...a.attributes[n]!.array, ...b.attributes[n]!.array], a.attributes[n]!.itemSize)); const N = g.attributes.normal!; for (let i = 0; i < N.count; i++) N.setXYZ(i, 0, 1, 0); return g; })();
  const touffe = m.image("touffe"), mh = new THREE.MeshStandardMaterial({ map: touffe, alphaTest: .42, side: THREE.DoubleSide, roughness: .9, color: 0xffffff });
  mh.onBeforeCompile = (s) => { s.uniforms.uT = vent; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvec3 pied = instanceMatrix[3].xyz; float souffle = sin( uT * 2.1 + pied.x * .35 + pied.z * .22 ) * .5 + sin( uT * 5.3 + pied.x * 1.7 ) * .18 + .75; transformed.x -= souffle * .16 * uv.y * uv.y; transformed.y -= souffle * .03 * uv.y;"); };
  const nb = Math.round(5200 * detail * detail), pre = new THREE.InstancedMesh(croix, mh, nb), ton = new THREE.Color(); let k = 0;
  for (let e = 0; e < 60000 && k < nb; e++) { const x = (h() - .5) * 76, z = 90 + h() ** 1.3 * 50, s = sol(x, z); if (s < PONT - .3 || (Math.abs(x) < 8.4 + bruit(z * .5, 1) * 1.6 && z < 113) || Math.abs(sol(x + .5, z) - s) > .45 || (x > -20 && x < -9.5 && z > 98 && z < 111.5)) continue; Q.setFromAxisAngle(v3(0, 1, 0), h() * 6.28); const t = .55 + h() * .75; pre.setMatrixAt(k, M.compose(v3(x, s - .03, z), Q, v3(t, t * (.7 + h() * .7), t))); pre.setColorAt(k++, ton.setHSL(.13 + h() * .07, .3 + h() * .2, 1.15 + h() * .5)); }
  pre.count = k; pre.receiveShadow = true; pose(pre);

  maison(m, G); debris(m, G, bois, fonte); souder(G);

  // Carte des distances au rivage, pour l'écume
  const n = 224, d = new Uint8Array(n * n * 4);
  const pres = blocs.filter((b) => b.y + b.r * .75 > -.1).map((b) => ({ ...b, r: b.r * Math.sqrt(Math.max(.15, 1 - (b.y / b.r) ** 2)) }));
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ZONE.x0 + (i + .5) / n * ZONE.l, z = ZONE.z0 + (j + .5) / n * ZONE.p; let e = Math.min(20, Math.hypot(x, z - AXE_Z) - R_PLATEFORME - .3);
    if (z > 0) e = Math.min(e, Math.abs(x) - DEMI_LARGEUR);
    if (z > 70) { const s = sol(x, z); if (s > -5.5) e = Math.min(e, Math.max(0, -s * 1.6)); }
    for (const b of pres) { const q = Math.abs(x - b.x); if (q < e + b.r) e = Math.min(e, Math.hypot(q, z - b.z) - b.r); }
    d[(j * n + i) * 4] = Math.max(0, Math.min(255, e / 20 * 255)); d[(j * n + i) * 4 + 3] = 255;
  }
  const rivage = new THREE.DataTexture(d, n, n); rivage.magFilter = rivage.minFilter = THREE.LinearFilter; rivage.needsUpdate = true;

  // Embruns : gerbes qui montent le long des pierres, côté du large
  const N = detail > .8 ? 900 : 400, pe = new Float32Array(N * 3).fill(-50), vit = new Float32Array(N * 3), vie = new Float32Array(N), al = new Float32Array(N), ge = new THREE.BufferGeometry();
  ge.setAttribute("position", new THREE.BufferAttribute(pe, 3)); ge.setAttribute("al", new THREE.BufferAttribute(al, 1));
  const embruns = new THREE.Points(ge, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uC: ecume }, vertexShader: "attribute float al; varying float vA; void main(){ vA = al; vec4 p = modelViewMatrix * vec4( position, 1. ); gl_Position = projectionMatrix * p; gl_PointSize = min( 130., ( 320. + 700. * ( 1. - al ) ) / -p.z ); }", fragmentShader: "varying float vA; uniform vec3 uC; void main(){ float r = length( gl_PointCoord - .5 ); gl_FragColor = vec4( uC, smoothstep( .5, .05, r ) * vA * .34 );\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}" }));
  embruns.frustumCulled = false; embruns.renderOrder = 4; pose(embruns);
  let prochaine = 1, tete = 0; const hh = graine(77);
  return { groupe: G, rivage, animer(t, dt) {
    vent.value = t;
    if (t > prochaine) { prochaine = t + .8 + hh() * 2.4; const tour = hh() < .4, a = -hh() * 2.6 - .3, cx = tour ? Math.sin(a) * (R_PLATEFORME + 2) : -DEMI_LARGEUR - 1.2 - hh() * 2, cz = tour ? AXE_Z + Math.cos(a) * (R_PLATEFORME + 2) : 6 + hh() * 80, f = .5 + hh() * .8; for (let i = 0; i < N * .16; i++) { const j = tete = (tete + 1) % N, l = (hh() - .5) * 3.4; pe[j * 3] = cx + (tour ? l * .5 : (hh() - .5)); pe[j * 3 + 1] = .3; pe[j * 3 + 2] = cz + l; vit[j * 3] = (hh() - .25) * 2.6; vit[j * 3 + 1] = (2 + hh() * 6.2) * f; vit[j * 3 + 2] = (hh() - .5) * 2; vie[j] = 1 + hh() * .5; } }
    for (let j = 0; j < N; j++) { if (vie[j]! <= 0) { al[j] = 0; continue; } vie[j]! -= dt * .62; vit[j * 3 + 1]! -= 7.4 * dt; vit[j * 3]! += 1.4 * dt; for (let c = 0; c < 3; c++) pe[j * 3 + c]! += vit[j * 3 + c]! * dt; if (pe[j * 3 + 1]! < -.2) vie[j] = 0; al[j] = Math.max(0, Math.min(1, vie[j]!)); }
    ge.attributes.position!.needsUpdate = ge.attributes.al!.needsUpdate = true;
  } };
}
export const ecume = { value: new THREE.Color(.95, .88, .8) };

/** La maison du gardien, à l'arrivée sur la côte. */
function maison(m: Matieres, G: THREE.Group): void {
  const g = new THREE.Group(); g.position.set(-14.6, PONT + .1, 104.5); g.rotation.y = .12; G.add(g);
  const crepi = m.matiere("crepi", { taches: .75 }), pierre = m.matiere("granit_mur", { taches: .4, lichen: .4 }), toit = m.matiere("ardoise", { rugosite: .5, lichen: .5, taches: .5 }), volet = m.matiere("bois", { couleur: 0x4a86a8, taches: .5 }), blanc = m.uni(0xe4e0d5, { taches: .4 }), vitre = m.uni(0x0e171c, { rugosite: .06, metal: .3 });
  const L = 10, P = 5.6, H = 2.7, F = 2.9, a = (x: THREE.Mesh) => g.add(x);
  a(maille(boite(P, H + .6, L, 3), crepi, 0, H / 2 - .3, 0));
  const pignon = new THREE.Shape([new THREE.Vector2(-P / 2, 0), new THREE.Vector2(P / 2, 0), new THREE.Vector2(0, F)]);
  for (const s of [-1, 1]) a(maille(uvMetres(new THREE.ExtrudeGeometry(pignon, { depth: .4, bevelEnabled: false }), 3), crepi, 0, H, s > 0 ? L / 2 - .4 : -L / 2));
  const pente = Math.hypot(P / 2 + .35, F * (1 + .7 / P)), ang = Math.atan2(F, P / 2);
  for (const s of [-1, 1]) { const o = maille(uvMetres(new THREE.PlaneGeometry(L + .5, pente, 1, 1).rotateZ(s > 0 ? 0 : Math.PI), 2.1), toit, s * (P / 4 + .17), H + F / 2 - .12 + .06, 0); o.geometry = (() => { const q = new THREE.BoxGeometry(L + .5, pente, .09), u = q.attributes.uv!; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * (L + .5) / 2.1, u.getY(i) * pente / 2.1); return q; })(); o.rotation.order = "YXZ"; o.rotation.y = s * Math.PI / 2; o.rotation.x = -(Math.PI / 2 - ang); a(o); }
  for (const z of [-L / 2 + .45, L / 2 - .45]) { a(maille(boite(.75, 1.7, .85, 2.4), pierre, 0, H + F + .35, z)); a(maille(boite(.9, .14, 1, 2), pierre, 0, H + F + 1.25, z)); for (const x of [-.17, .17]) a(maille(new THREE.CylinderGeometry(.11, .13, .34, 12), m.uni(0x9a5a3c, { taches: .5 }), x, H + F + 1.48, z)); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) for (let i = 0; i < 9; i++) a(maille(boite(i % 2 ? .34 : .5, .3, i % 2 ? .5 : .34, 2, i * .3 + z), pierre, x * (P / 2 - (i % 2 ? .13 : .21)), .16 + i * .3, z * (L / 2 - (i % 2 ? .21 : .13))));
  const fen = (z: number, l: number, h: number, y: number, porte = false) => {
    const x = P / 2 + .02; for (const s of [-1, 1]) a(maille(boite(.12, h + .1, .2, 2, z), pierre, x, y + h / 2, z + s * (l / 2 + .1))); a(maille(boite(.14, .24, l + .5, 2, z), pierre, x, y + h + .14, z)); if (!porte) a(maille(boite(.24, .1, l + .5, 2, z), pierre, x + .04, y - .05, z));
    if (porte) { a(maille(boite(.07, h, l, 1.2), volet, x - .01, y + h / 2, z)); a(maille(new THREE.SphereGeometry(.035, 10, 8), m.uni(0xa8843f, { metal: .9, rugosite: .3 }), x + .05, y + h * .47, z + l * .36)); return; }
    a(maille(new THREE.BoxGeometry(.03, h, l), vitre, x - .02, y + h / 2, z, false)); for (const s of [-.5, 0, .5]) a(maille(new THREE.BoxGeometry(.05, h, .05), blanc, x, y + h / 2, z + s * (l - .05))); for (const s of [.03, .5, .97]) a(maille(new THREE.BoxGeometry(.05, .045, l), blanc, x, y + h * s, z));
    for (const s of [-1, 1]) { const o = maille(boite(.05, h + .06, l / 2 + .04, .9, s), volet, x + .05, y + h / 2, z + s * (l * .75 + .24)); if (z < -2 && s > 0) { o.rotation.x = .16; o.position.y -= .12; } a(o); }
  };
  fen(-3.1, 1, 1.25, .95); fen(3.1, 1, 1.25, .95); fen(0, 1.05, 2.1, .05, true); a(maille(boite(.7, .18, 1.7, 2), pierre, P / 2 + .35, 0, 0));
}

/** Ce que la tempête a laissé : planches, casiers, bouées, cordages. */
function debris(m: Matieres, G: THREE.Group, bois: THREE.Material, fonte: THREE.Material): void {
  const h = graine(5), corde = m.uni(0x9b8a63, { rugosite: .95, taches: .5 }), orange = m.uni(0xc4431a, { rugosite: .5, taches: .5 }), blanc = m.uni(0xd8d5cb, { rugosite: .5, taches: .6 }), filet = m.uni(0x2d5a55, { rugosite: .9, taches: .4 });
  const planche = (x: number, z: number, l: number, r: number, y = 0, pente = 0) => { const o = maille(boite(l, .045, .19 + h() * .05, 1.4, h()), bois, x, PONT + .025 + y, z); o.rotation.set(0, r, pente); G.add(o); };
  planche(1.2, 62, 2.4, .5); planche(.7, 62.6, 1.7, 1.2, .045); planche(1.5, 63.1, 1.2, -.3); planche(-1.6, 44, 2.1, 1.35); planche(-1.75, 26.5, 1.9, 1.5, .5, .5); planche(1.3, 29, 1.5, .2); planche(5.4, 97, 2.6, .9); planche(5.9, 97.5, 1.8, .3, .045);
  const rouleau = (x: number, z: number, r: number) => { for (let i = 0; i < 5; i++) { const o = maille(new THREE.TorusGeometry(r - (i > 2 ? .05 : 0), .028, 7, 30).rotateX(Math.PI / 2), corde, x + (h() - .5) * .03, PONT + .03 + i * .05, z + (h() - .5) * .03); o.rotation.z = (h() - .5) * .05; G.add(o); } };
  rouleau(1.75, 73.2, .3); rouleau(4.6, 92.6, .36);
  const casier = (x: number, z: number, r: number, y = 0, couche = false) => { const g = new THREE.Group(); g.position.set(x, PONT + y, z); g.rotation.set(couche ? Math.PI / 2 : 0, r, 0, "YXZ"); if (couche) g.position.y += .26;
    for (let i = 0; i < 3; i++) { const q = i * .38 - .38; g.add(tige(v3(q, .02, -.25), v3(q, .02, .25), .017, bois, 6)); let p = v3(q, .02, -.25); for (let k = 1; k <= 8; k++) { const t = k / 8 * Math.PI, n = v3(q, .02 + Math.sin(t) * .42, -Math.cos(t) * .25); g.add(tige(p, n, .014, bois, 5)); p = n; } }
    for (let k = 0; k <= 10; k++) { const t = k / 10 * Math.PI, y = .02 + Math.sin(t) * .42, zz = -Math.cos(t) * .25; g.add(tige(v3(-.38, y, zz), v3(.38, y, zz), k % 5 ? .006 : .015, k % 5 ? filet : bois, 5)); } for (let k = 0; k < 9; k++) { const q = -.34 + k * .085; let p = v3(q, .02, -.25); for (let j = 1; j <= 6; j++) { const t = j / 6 * Math.PI, n = v3(q, .02 + Math.sin(t) * .42, -Math.cos(t) * .25); g.add(tige(p, n, .005, filet, 4)); p = n; } }
    G.add(g); };
  casier(-1.65, 82, .3); casier(-1.6, 81.3, .1, .0); casier(-1.62, 81.6, .2, .46); casier(1.35, 51.5, 1.1, 0, true); casier(6.6, 94.4, .8); casier(6.7, 95.3, .5);
  const bouee = (x: number, z: number, r: number, mat: THREE.Material) => { const o = maille(new THREE.SphereGeometry(r, 20, 14).scale(1, 1.15, 1), mat, x, PONT + r * .95, z); o.rotation.set(1.2, h() * 6, .3); G.add(o); }; bouee(-1.7, 79.7, .17, orange); bouee(-1.4, 79.2, .15, blanc); bouee(1.75, 24.3, .19, orange); bouee(6.1, 95.9, .18, orange);
  const fut = maille(new THREE.CylinderGeometry(.29, .29, .86, 26), fonte, 7.1, PONT + .43, 92.6); G.add(fut); for (const y of [.02, .3, .57, .84]) G.add(maille(new THREE.TorusGeometry(.295, .013, 6, 28).rotateX(Math.PI / 2), fonte, 7.1, PONT + y, 92.6));
  // Bouée de sauvetage sur son poteau
  const pz = 90.4; G.add(tige(v3(2.35, PONT, pz), v3(2.35, PONT + 1.7, pz), .045, blanc)); const an = maille(new THREE.TorusGeometry(.29, .07, 12, 36), orange, 2.35, PONT + 1.3, pz + .1); G.add(an); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .6, o = maille(new THREE.TorusGeometry(.29, .074, 12, 6, .3), blanc, 2.35, PONT + 1.3, pz + .1); o.rotation.z = a; G.add(o); }
  // Laisse de mer : algues jetées sur le quai
  const algue = m.uni(0x2a2814, { rugosite: .35, taches: .6 }); for (let i = 0; i < 46; i++) { const z = 8 + h() * 84, x = -2.1 + h() ** 2 * 3.8, o = maille(new THREE.TorusGeometry(.08 + h() * .16, .008 + h() * .012, 4, 14, 2 + h() * 3), algue, x, PONT + .012, z, false); o.rotation.set(Math.PI / 2 + (h() - .5) * .15, 0, h() * 6); o.scale.y = .4 + h(); G.add(o); }
}
