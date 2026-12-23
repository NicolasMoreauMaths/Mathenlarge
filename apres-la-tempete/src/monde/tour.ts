import * as THREE from "three";
import { AXE_Z, ESCALIER, PONT, PORTE, fenetres, galerie, hauteurMarche, montee, rayonTour } from "../plan.ts";
import { SOLEIL } from "./ciel.ts";
import { souder, v3 } from "./outils.ts";
import type { Matieres, Nom } from "./matieres.ts";

export interface Tour { groupe: THREE.Group; eclairer: (cam: THREE.Camera, nuit: boolean, courant: number) => void }
const N = 6, DEMI = .31, HAUT = 1.15;

/** Assemble des quadrilatères : position, normale, UV en mètres, et une ombre de coin par sommet. */
class Pierre {
  p: number[] = []; n: number[] = []; u: number[] = []; o: number[] = [];
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, n: THREE.Vector3 | THREE.Vector3[], uv: [number, number][], ao: number[] = [1, 1, 1, 1]): void {
    const s = [a, b, c, d]; for (const i of [0, 1, 2, 0, 2, 3]) { const m = Array.isArray(n) ? n[i]! : n; this.p.push(s[i]!.x, s[i]!.y, s[i]!.z); this.n.push(m.x, m.y, m.z); this.u.push(...uv[i]!); this.o.push(ao[i]!); }
  }
  geometrie(): THREE.BufferGeometry { const g = new THREE.BufferGeometry(); for (const [k, t, l] of [["position", this.p, 3], ["normal", this.n, 3], ["uv", this.u, 2], ["ao", this.o, 1]] as const) g.setAttribute(k, new THREE.Float32BufferAttribute(t, l)); return g; }
}

/** L'escalier du phare. Il a sa propre lumière : le jour des fenêtres, la tache du soleil, la lampe frontale, puis les ampoules. */
export function construireTour(m: Matieres, hPoulie: number): Tour {
  const G = new THREE.Group(); G.position.set(0, PONT, AXE_Z); G.visible = false;
  const { mur: R, pilier: r, marches, tour, depart, palier } = ESCALIER, max = montee(hPoulie), plafond = galerie(hPoulie) - .06, pas = Math.PI * 2 / marches, liste = fenetres(hPoulie);
  const P = (a: number, ray: number, y: number) => v3(Math.sin(a) * ray, y, Math.cos(a) * ray), dehors = (a: number) => v3(Math.sin(a), 0, Math.cos(a)), long = (a: number) => v3(Math.cos(a), 0, -Math.sin(a)), oppose = (a: number) => dehors(a).negate();
  const commun = { uL: { value: Array.from({ length: N }, () => new THREE.Vector4()) }, uS: { value: Array.from({ length: N }, () => new THREE.Vector4()) }, uC: { value: Array.from({ length: N }, () => new THREE.Color()) }, uSoleil: { value: SOLEIL }, uJour: { value: 1 }, uCam: { value: new THREE.Vector3() }, uVers: { value: new THREE.Vector3() }, uLampe: { value: 1 }, uBruit: { value: m.bruit } };
  const matiere = (nom: Nom | null, couleur: number, brillant: number) => new THREE.ShaderMaterial({
    side: THREE.DoubleSide, fog: false, defines: nom ? { PHOTO: 1 } : {}, uniforms: { ...commun, uTeinte: { value: new THREE.Color(couleur) }, uBrillant: { value: brillant }, ...(nom ? { uPhoto: { value: m.image(nom) }, uRelief: { value: m.image(nom + "_n", false) } } : {}) },
    vertexShader: "attribute float ao; varying vec3 vP, vN; varying vec2 vU; varying float vO; void main(){ vec4 w = modelMatrix * vec4( position, 1. ); vP = w.xyz; vN = normalize( mat3( modelMatrix ) * normal ); vU = uv; vO = ao; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `varying vec3 vP, vN; varying vec2 vU; varying float vO; uniform vec4 uL[ ${N} ], uS[ ${N} ]; uniform vec3 uC[ ${N} ], uSoleil, uCam, uVers, uTeinte; uniform float uJour, uLampe, uBrillant; uniform sampler2D uBruit;
      #ifdef PHOTO
        uniform sampler2D uPhoto, uRelief;
      #endif
      void main(){
        vec3 n = normalize( vN ), V = normalize( uCam - vP ), c = uTeinte; if( dot( n, V ) < 0. ) n = -n;
        #ifdef PHOTO
          c *= texture2D( uPhoto, vU ).rgb; vec3 a = dFdx( vP ), b = dFdy( vP ); vec2 s = dFdx( vU ), t = dFdy( vU );
          vec3 bp = cross( b, n ), ap = cross( n, a ), T = bp * s.x + ap * t.x, B = bp * s.y + ap * t.y; float k = inversesqrt( max( max( dot( T, T ), dot( B, B ) ), 1e-9 ) );
          vec3 q = texture2D( uRelief, vU ).xyz * 2. - 1.; n = normalize( T * k * q.x + B * k * q.y + n * q.z );
        #endif
        float tache = texture2D( uBruit, vec2( vP.x + vP.z, vP.y ) * .11 ).r * .6 + texture2D( uBruit, vec2( vP.x - vP.z, vP.y ) * .47 ).b * .4; c *= .55 + .8 * tache;
        vec3 l = vec3( .05, .058, .07 ) * ( .7 + .3 * n.y ), e = vec3( 0. ); float mouille = .35 + .65 * smoothstep( .45, .7, tache );
        for( int i = 0; i < ${N}; i++ ){
          vec3 d = uL[ i ].xyz - vP; float d2 = dot( d, d ); d /= sqrt( d2 );
          float f = uS[ i ].w > .5 ? clamp( dot( uS[ i ].xyz, d ) * 1.15 + .12, 0., 1. ) : 1.;
          vec3 x = uC[ i ] * uL[ i ].w * f / ( .35 + d2 ); l += x * ( max( dot( n, d ), 0. ) * .85 + .07 );
          e += x * pow( max( dot( n, normalize( d + V ) ), 0. ), 26. ) * mouille;
          if( uS[ i ].w > .5 && uJour > 0. ){ vec3 o = uS[ i ].xyz; float so = dot( uSoleil, o );
            if( so > .15 ){ vec3 z = vP + uSoleil * dot( uL[ i ].xyz - vP, o ) / so - uL[ i ].xyz; float lar = abs( dot( z, vec3( o.z, 0., -o.x ) ) );
              float net = smoothstep( ${DEMI.toFixed(2)}, ${(DEMI - .035).toFixed(3)}, lar ) * smoothstep( ${(HAUT / 2).toFixed(3)}, ${(HAUT / 2 - .035).toFixed(3)}, abs( z.y ) ) * smoothstep( .018, .034, lar ) * smoothstep( .018, .034, abs( z.y ) ) * step( dot( vP - uL[ i ].xyz, o ), .05 );
              l += vec3( 1., .62, .3 ) * 12. * net * max( dot( n, uSoleil ), 0. ) * uJour; } }
        }
        vec3 d = uCam - vP; float dc = length( d ); d /= dc; float cone = smoothstep( .72, .97, dot( -d, uVers ) ); l += vec3( 1., .93, .8 ) * uLampe * ( cone * 1.3 + .32 ) * max( dot( n, d ), 0. ) / ( 1.1 + dc * dc * .55 );
        gl_FragColor = vec4( c * l * vO + e * uBrillant * vO, 1. );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const dalle = matiere("granit_sol", 0xfff4e2, .12), fer = matiere(null, 0x2b2f31, .5), bois = matiere("bois", 0x7ea5a6, .06), chaux = matiere("crepi", 0xd8d4c8, .04);
  const ajoute = (g: Pierre, mat: THREE.Material) => { const o = new THREE.Mesh(g.geometrie(), mat); G.add(o); return o; };

  // Le mur, percé aux fenêtres
  const coupes = new Set<number>(); for (let i = 0; i < 40; i++) coupes.add(i / 40 * Math.PI * 2 - Math.PI); const larg = Math.asin(DEMI / R);
  for (const { a } of liste) { for (const c of [...coupes]) if (Math.abs(c - a) < larg + .06) coupes.delete(c); coupes.add(a - larg); coupes.add(a); coupes.add(a + larg); }
  const A = [...coupes].sort((x, y) => x - y); A.push(A[0]! + Math.PI * 2); const Y = [...new Set([0, plafond, ...liste.flatMap(({ y }) => [y, y + HAUT]), ...Array.from({ length: Math.floor(plafond / 1.6) }, (_, i) => (i + 1) * 1.6)])].sort((x, y) => x - y), mur = new Pierre();
  for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) {
    const a = A[i]!, b = A[i + 1]!, y = Y[j]!, z = Y[j + 1]!, ma = (a + b) / 2, my = (y + z) / 2; if (liste.some((f) => Math.abs(ma - f.a) < larg && my > f.y && my < f.y + HAUT)) continue;
    mur.quad(P(a, R, y), P(b, R, y), P(b, R, z), P(a, R, z), [oppose(a), oppose(b), oppose(b), oppose(a)], [[a * R / 2.6, y / 2.6], [b * R / 2.6, y / 2.6], [b * R / 2.6, z / 2.6], [a * R / 2.6, z / 2.6]]);
  }
  ajoute(mur, chaux);
  // Les embrasures, blanchies à la chaux pour renvoyer le jour
  const emb = new Pierre();
  for (const { a, y } of liste) { const o = dehors(a), t = long(a), d0 = Math.sqrt(R * R - DEMI * DEMI), d1 = rayonTour(y + HAUT / 2, hPoulie) - .12, pt = (s: number, h: number, d: number) => o.clone().multiplyScalar(d).addScaledVector(t, s).setY(y + h), e = d1 - d0;
    for (const s of [-1, 1]) emb.quad(pt(s * DEMI, 0, d0), pt(s * DEMI, 0, d1), pt(s * DEMI, HAUT, d1), pt(s * DEMI, HAUT, d0), t.clone().multiplyScalar(-s), [[0, 0], [e / 1.6, 0], [e / 1.6, HAUT / 1.6], [0, HAUT / 1.6]]);
    for (const [h, ny] of [[0, 1], [HAUT, -1]] as const) emb.quad(pt(-DEMI, h, d0), pt(DEMI, h, d0), pt(DEMI, h, d1), pt(-DEMI, h, d1), v3(0, ny, 0), [[0, 0], [DEMI / .8, 0], [DEMI / .8, e / 1.6], [0, e / 1.6]]); }
  ajoute(emb, chaux);
  // Le pilier, les marches, le sol, le palier du haut
  const pil = new Pierre(), sol = new Pierre();
  for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832, b = (i + 1) / 20 * 6.2832; pil.quad(P(a, r, 0), P(b, r, 0), P(b, r, plafond), P(a, r, plafond), [dehors(a), dehors(b), dehors(b), dehors(a)], [[a * r / 1.6, 0], [b * r / 1.6, 0], [b * r / 1.6, plafond / 1.6], [a * r / 1.6, plafond / 1.6]]); }
  const secteur = (g: Pierre, a: number, b: number, y0: number, y1: number, ny: number, ao: [number, number] = [1, 1], R = ESCALIER.mur) => { const n = v3(0, ny, 0), q = [P(a, r, y0), P(a, R, y0), P(b, R, y1), P(b, r, y1)]; g.quad(q[0]!, q[1]!, q[2]!, q[3]!, n, q.map((p) => [p.x / 1.7, p.z / 1.7]) as [number, number][], [ao[0] * .7, ao[0] * .92, ao[1] * .92, ao[1] * .7]); };
  const h = tour / marches, nb = Math.round(max / pas);
  for (let i = 0; i < nb; i++) { const a = depart + i * pas, b = a + pas, y = (i + 1) * h, t = long(a).negate();
    secteur(sol, a - .03, b, y, y, 1, [1, .8]); sol.quad(P(a, r, y - h), P(a, R, y - h), P(a, R, y), P(a, r, y), t, [[r / 1.7, .1], [R / 1.7, .1], [R / 1.7, .1 + h / 1.7], [r / 1.7, .1 + h / 1.7]], [.5, .6, 1, .8]);
    secteur(sol, a, b, y - h - .13, y - .13, -1, [.8, .8]); }
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, b = (i + 1) / 24 * 6.2832; secteur(sol, a, b, 0, 0, 1, [1, 1], R + .2); secteur(sol, a, b, plafond - .02, plafond - .02, -1, [1, 1], R + .2); }
  const yp = hauteurMarche(max, max); for (let i = 0; i < 8; i++) { const a = depart + max + i / 8 * (palier + .4), b = a + (palier + .4) / 8; secteur(sol, a, b, yp, yp, 1); secteur(sol, a, b, yp - .2, yp - .2, -1); }
  { const a = depart + max + palier + .4; sol.quad(P(a, r, yp - .2), P(a, R, yp - .2), P(a, R, yp), P(a, r, yp), long(a), [[0, 0], [1.2, 0], [1.2, .12], [0, .12]]); }
  ajoute(pil, matiere("granit_mur", 0xfff6e8, .05)); ajoute(sol, dalle);

  // Ferronnerie : main courante, échelle de la trappe, ampoules ; et la porte vue du dedans
  const pose = (g: THREE.BufferGeometry, mat: THREE.Material, o?: THREE.Vector3, tourne = 0) => { const q = g.index ? g.toNonIndexed() : g; q.setAttribute("ao", new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position!.count).fill(1), 1)); const x = new THREE.Mesh(q, mat); if (o) x.position.copy(o); x.rotation.y = tourne; G.add(x); return x; };
  const barre = (a: THREE.Vector3, b: THREE.Vector3, ray: number) => { const g = new THREE.CylinderGeometry(ray, ray, a.distanceTo(b), 7), o = pose(g, fer, a.clone().add(b).multiplyScalar(.5)); o.quaternion.setFromUnitVectors(v3(0, 1, 0), b.clone().sub(a).normalize()); };
  const helice = Array.from({ length: Math.round(max / .22) + 1 }, (_, i) => { const f = i * .22; return P(depart + f, R - .09, hauteurMarche(f, max) + .84); });
  pose(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helice), helice.length * 2, .018, 6), fer); for (let i = 3; i < helice.length; i += 6) barre(helice[i]!, helice[i]!.clone().multiply(v3(1.04, 1, 1.04)), .012);
  const at = depart + max + 1; for (const s of [-.2, .2]) barre(P(at, R - .16, yp).addScaledVector(long(at), s), P(at, R - .16, plafond).addScaledVector(long(at), s), .02);
  for (let y = yp + .28; y < plafond - .1; y += .29) barre(P(at, R - .16, y).addScaledVector(long(at), -.2), P(at, R - .16, y).addScaledVector(long(at), .2), .014);
  pose(new THREE.BoxGeometry(.8, .05, .8), fer, P(at, R - .5, plafond - .03), at);
  pose(new THREE.BoxGeometry(1.05, 2.1, .08), bois, P(PORTE, R - .06, 1.05), PORTE); for (const y of [.4, 1.7]) pose(new THREE.BoxGeometry(.9, .07, .03), fer, P(PORTE, R - .115, y), PORTE);
  for (const [x, y, l, k] of [[-.62, 1.1, .2, 2.2], [.62, 1.1, .2, 2.2], [0, 2.24, 1.44, .22]] as const) pose(new THREE.BoxGeometry(l, k, .16), dalle, P(PORTE, R - .05, y).addScaledVector(long(PORTE), x), PORTE);
  const verre = new THREE.MeshBasicMaterial({ color: 0x3a3d3a, fog: false }), ampoules: THREE.Vector3[] = [];
  for (let f = -.6; f < max + 1; f += 2.35) { const p = P(depart + f, r + .13, hauteurMarche(f, max) + 2.15); ampoules.push(p); const o = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 9), verre); o.position.copy(p); G.add(o); barre(p.clone().setY(p.y + .05), p.clone().setY(p.y + .13), .03); }

  souder(G);
  // Les six lumières les plus proches de celui qui monte
  const sources = [...liste.map(({ a, y }) => ({ p: P(a, R + .18, y + HAUT / 2), o: dehors(a), f: true })), ...ampoules.map((p) => ({ p, o: v3(0, 0, 0), f: false }))], ordre = sources.map((s) => ({ s, d: 0 }));
  const jour = [new THREE.Color(.62, .78, 1), new THREE.Color(1, .78, .55)], lune = new THREE.Color(.3, .42, .7), tungstene = new THREE.Color(1, .66, .34), v = new THREE.Vector3();
  const eclairer = (cam: THREE.Camera, nuit: boolean, courant: number) => {
    commun.uCam.value.copy(cam.position); cam.getWorldDirection(commun.uVers.value); commun.uJour.value = nuit ? 0 : 1; commun.uLampe.value = nuit ? 1.2 : 3.6; verre.color.setRGB(.05 + 3 * courant, .05 + 2.1 * courant, .05 + 1.1 * courant);
    for (const o of ordre) o.d = Math.abs(o.s.p.y - (cam.position.y - PONT)) + (o.s.f || courant > .01 ? 0 : 50); ordre.sort((a, b) => a.d - b.d);
    for (let i = 0; i < N; i++) { const s = ordre[i]!.s, bord = THREE.MathUtils.smoothstep(6.5 - ordre[i]!.d, 0, 1.5); v.copy(s.p).add(G.position); commun.uL.value[i]!.set(v.x, v.y, v.z, (s.f ? (nuit ? .2 : 7) : 2 * courant) * bord); commun.uS.value[i]!.set(s.o.x, 0, s.o.z, s.f ? 1 : 0); commun.uC.value[i]!.copy(s.f ? (nuit ? lune : jour[s.o.x > 0 ? 1 : 0]!) : tungstene); }
  };
  return { groupe: G, eclairer };
}
