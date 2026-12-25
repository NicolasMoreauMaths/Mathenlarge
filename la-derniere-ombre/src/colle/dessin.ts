// Le dessin de M. Malice, à la craie : des traits simples, comme au tableau. Chaque trait tremble un peu ; on peut le tracer jusqu'à un certain point (le souvenir de 15 h 20).
import { borne } from "../monde/outils.ts";
export type P2 = readonly [number, number];
export type Yeux = "ouverts" | "fermes" | "caches" | "grands";
/** Angles en radians, comptés depuis le bas, vers l'extérieur : bras [haut, avant-bras], jambe [cuisse, mollet]. */
export interface Pose { bg: P2; bd: P2; jg: P2; jd: P2; tete?: number; sourire?: number; yeux?: Yeux; bas?: number; craie?: boolean; carton?: boolean; sac?: boolean; /** Vu de dos : ni yeux ni sourire. */ dos?: boolean }
export const POSES = {
  debout: { bg: [.16, .08], bd: [.16, .08], jg: [.06, .04], jd: [.06, .04] },
  dos: { bg: [.16, .08], bd: [.16, .08], jg: [.06, .04], jd: [.06, .04], dos: true },
  marche1: { bg: [.5, .75], bd: [-.1, .55], jg: [.36, .1], jd: [.3, .62], tete: .05 },
  marche2: { bg: [-.1, .55], bd: [.5, .75], jg: [.3, .62], jd: [.36, .1], tete: -.05 },
  ecrit: { bg: [.2, .1], bd: [1.75, 2.65], jg: [.08, .04], jd: [.1, .06], tete: -.12, craie: true },
  salut: { bg: [.45, -.5], bd: [2.1, 3.0], jg: [.05, .03], jd: [.12, .05], tete: .14, sourire: 1 },
  vu: { bg: [.95, 2.45], bd: [.95, 2.45], jg: [.22, .1], jd: [.22, .1], sourire: 1.35, yeux: "grands", tete: .08 },
  /** La même, vue de tout près : le sourire s'élargit. */ pres: { bg: [.95, 2.45], bd: [.95, 2.45], jg: [.22, .1], jd: [.22, .1], sourire: 1.8, yeux: "grands", tete: .24 },
  yeux: { bg: [2.54, 4.32], bd: [2.54, 4.32], jg: [.05, .03], jd: [.05, .03], yeux: "caches", sourire: .8 },
  penche: { bg: [.35, -.35], bd: [.7, .2], jg: [.05, .03], jd: [.12, .06], tete: -.42, sourire: 1.1 },
  carton: { bg: [.2, -.95], bd: [.2, -.95], jg: [.2, .1], jd: [.14, .3], carton: true },
  carton2: { bg: [.2, -.95], bd: [.2, -.95], jg: [.14, .3], jd: [.2, .1], carton: true },
  verse: { bg: [.4, -.7], bd: [1, 2.45], jg: [.1, .05], jd: [.1, .05], sac: true, tete: .1 },
  assis: { bg: [.55, -.6], bd: [.55, -.6], jg: [1.2, .06], jd: [1.2, .06], bas: .56, sourire: .9 },
  boude: { bg: [.55, -1.35], bd: [.55, -1.35], jg: [.06, .04], jd: [.06, .04], sourire: -.7, tete: .1 },
} satisfies Record<string, Pose>;
export type NomPose = keyof typeof POSES;
interface Trait { p: P2[]; g: number; a: number; plein?: number }
/** Taille du dessin, en mètres. */
export const CADRE = { l: 2.1, h: 2.72 } as const;

function courbe(p: readonly P2[], ferme = false): P2[] { const r: P2[] = [], n = p.length, q = (i: number) => (ferme ? p[(i + n) % n]! : p[borne(i, 0, n - 1)]!); for (let i = 0; i < (ferme ? n : n - 1); i++) { const a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); for (let k = 0; k < 8; k++) { const t = k / 8, u = t * t, w = u * t, f = (j: 0 | 1) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * w); r.push([f(0), f(1)]); } } r.push(ferme ? p[0]! : p.at(-1)!); return r; }
const ovale = (x: number, y: number, a: number, b: number, d = 0, f = 6.5): P2[] => Array.from({ length: 15 }, (_, i) => { const t = d + i / 14 * f; return [x + a * Math.cos(t), y + b * Math.sin(t)] as const; });
const tourne = (p: readonly P2[], x: number, y: number, a: number): P2[] => p.map(([u, w]) => { const c = Math.cos(a), s = Math.sin(a), dx = u - x, dy = w - y; return [x + dx * c - dy * s, y + dx * s + dy * c] as const; });

/** Tous les traits, dans l'ordre où l'élève les a faits : le sourire, le nœud papillon, puis le reste. */
export function traits(q: Pose): Trait[] {
  const r: Trait[] = [], bas = q.bas ?? 0, H = 1.04 - bas, N = H + .8, T: P2 = [0, N + .31], t = q.tete ?? 0, ty = N + .06, tete = (p: readonly P2[]) => tourne(p, 0, ty, t), s = q.sourire ?? .7, l = (p: readonly P2[], g = .02, a = 1, ferme = false) => { r.push({ p: courbe(p, ferme), g, a }); }, plein = (p: readonly P2[], a: number) => { r.push({ p: courbe(p, true), g: 0, a, plein: a }); };
  // le sourire
  if (!q.dos) { const w = .125 + .025 * Math.max(0, s), y = T[1] - .095, c = s * .085; const haut: P2[] = [[-w, y + c * .55], [-w * .5, y - c * .1], [0, y - c * .32], [w * .5, y - c * .1], [w, y + c * .55]], dessous: P2[] = [[-w, y + c * .55], [-w * .55, y - c * .75], [0, y - c * 1.15], [w * .55, y - c * .75], [w, y + c * .55]]; l(tete(haut), .017); if (s > .3) { l(tete(dessous), .017); for (const x of [-.6, -.3, 0, .3, .6]) l(tete([[x * w, y - c * (.32 - Math.abs(x) * .5)], [x * w * .98, y - c * (1.1 - Math.abs(x) * .75)]]), .009, .85); } for (const k of [-1, 1]) l(tete([[k * (w - .012), y + c * .55 + .022], [k * (w + .012), y + c * .55 - .005]]), .012); }
  // le nœud papillon
  { const y = N - .015, b = .15, h = .075; for (const k of [-1, 1]) { plein([[k * .02, y], [k * b, y + h], [k * (b - .02), y], [k * b, y - h]], .95); l([[k * .018, y + .01], [k * b * .6, y + h * .72], [k * b, y + h], [k * (b - .018), y], [k * b, y - h], [k * b * .6, y - h * .72], [k * .018, y - .01]], .015); } plein(ovale(0, y, .028, .032).slice(0, 14), 1); }
  // la tête, les cheveux, les yeux
  plein(tete(ovale(T[0], T[1], .178, .245).slice(0, 14)), .3); l(tete(ovale(T[0], T[1], .18, .248, 1.9)), .019); for (const [a, b] of [[-.1, -.19], [-.045, -.07], [.02, .045], [.085, .17]] as const) l(tete([[a, T[1] + .225], [(a + b) / 2 + .015, T[1] + .29], [b, T[1] + .335]]), .014); for (const k of [-1, 1]) l(tete([[k * .178, T[1] + .02], [k * .222, T[1] + .035], [k * .21, T[1] - .045], [k * .176, T[1] - .05]]), .014);
  if (q.dos) l(tete([[-.1, T[1] - .1], [0, T[1] - .13], [.1, T[1] - .1]]), .012, .6); else if (q.yeux === "fermes") for (const k of [-1, 1]) l(tete([[k * .1, T[1] + .06], [k * .068, T[1] + .042], [k * .034, T[1] + .06]]), .015); else if (q.yeux !== "caches") { const g = q.yeux === "grands" ? 1.4 : 1; for (const k of [-1, 1]) { plein(tete(ovale(k * .07, T[1] + .065, .042 * g, .056 * g).slice(0, 14)), .96); r.push({ p: tete(ovale(k * .07 + .006, T[1] + .056, .014, .02).slice(0, 14)), g: 0, a: -1, plein: 1 }); l(tete([[k * .125, T[1] + .15 + (g - 1) * .05], [k * .075, T[1] + .172 + (g - 1) * .05], [k * .03, T[1] + .152 + (g - 1) * .05]]), .014); } }
  // la veste : une longue forme, hachurée
  const V: P2[] = [[-.075, N - .06], [-.215, N - .1], [-.2, N - .42], [-.225, H - .1], [-.03, H - .13], [0, H - .04], [.03, H - .13], [.225, H - .1], [.2, N - .42], [.215, N - .1], [.075, N - .06]]; plein(V, .3); for (let i = 0; i < 11; i++) { const y = N - .14 - i * .076; l([[-.195, y], [-.03 - (i < 5 ? .035 : 0), y + .075]], .012, .5); l([[.03 + (i < 5 ? .035 : 0), y], [.195, y + .075]], .012, .5); } l(V, .019); l([[-.07, N - .07], [-.05, N - .3], [0, N - .44], [.05, N - .3], [.07, N - .07]], .014); for (const y of [.52, .62, .72]) plein(ovale(.012, N - y, .014, .014).slice(0, 14), 1);
  // les jambes, les chaussures
  const membre = (x: number, y: number, k: number, [a, b]: P2, L: number, M: number): [P2, P2] => { const m: P2 = [x + k * Math.sin(a) * L, y - Math.cos(a) * L]; return [m, [m[0] + k * Math.sin(b) * M, m[1] - Math.cos(b) * M]]; };
  for (const [k, j] of [[-1, q.jg], [1, q.jd]] as const) { const x = k * .1, y = H - .1, court = bas ? .3 : .47, [g, p] = membre(x, y, k, j, court, bas ? y - Math.cos(j[0]) * court - .07 : .42); for (const d of [-.045, .045]) l([[x + d, y], [g[0] + d, g[1]], [p[0] + d * .8, p[1]]], .016); l([[x, y - .02], [g[0], g[1]], [p[0], p[1]]], .05, .28); plein([[p[0] - k * .055, p[1] + .01], [p[0] + k * .05, p[1] + .02], [p[0] + k * .19, p[1] - .035], [p[0] + k * .2, p[1] - .062], [p[0] - k * .06, p[1] - .062]], .8); l([[p[0] - k * .055, p[1] + .01], [p[0] + k * .05, p[1] + .02], [p[0] + k * .19, p[1] - .035], [p[0] + k * .2, p[1] - .062], [p[0] - k * .06, p[1] - .062], [p[0] - k * .055, p[1] + .01]], .014); }
  // les bras, les mains
  for (const [k, b] of [[-1, q.bg], [1, q.bd]] as const) {
    const x = k * .2, y = N - .13, [g, m] = membre(x, y, k, b, .42, .4), u = Math.atan2(m[1] - g[1], m[0] - g[0]); l([[x, y], [g[0], g[1]], [m[0], m[1]]], .062, .3); for (const d of [-.036, .036]) { const nx = -Math.sin(u) * d, ny = Math.cos(u) * d; l([[x + k * Math.abs(d) * .2, y + d], [g[0] + nx, g[1] + ny], [m[0] + nx * .8, m[1] + ny * .8]], .015); } const c: P2 = [m[0] + Math.cos(u) * .045, m[1] + Math.sin(u) * .045]; plein(ovale(c[0], c[1], .042, .042).slice(0, 14), .75);
    for (const d of [-.75, -.25, .25, .75]) { const e = u + d; l([[c[0] + Math.cos(e) * .035, c[1] + Math.sin(e) * .035], [c[0] + Math.cos(e) * .078, c[1] + Math.sin(e) * .078], [c[0] + Math.cos(e + d * .15) * .112, c[1] + Math.sin(e + d * .15) * .112]], .017); } if (q.craie && k > 0) l([[c[0] + Math.cos(u) * .09, c[1] + Math.sin(u) * .09], [c[0] + Math.cos(u) * .17, c[1] + Math.sin(u) * .17]], .03);
  }
  if (q.carton) { const y = H + .1; plein([[-.33, y], [.33, y], [.33, y + .36], [-.33, y + .36]], .001); } return r;
}
/** Où sont le bas du carton, le sac : pour poser le vrai objet devant le dessin. */
export const MAINS = { carton: 1.1, sac: 1.18 } as const;

const grain = (() => { let g: HTMLCanvasElement | null = null; return () => { if (g) return g; g = document.createElement("canvas"); g.width = g.height = 256; const c = g.getContext("2d")!, d = c.createImageData(256, 256); let s = 7; const h = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 65536; i++) { const x = i % 256, y = i >> 8, b = Math.sin(x * .9 + y * .23) * .12 + Math.sin(y * 1.3) * .08, v = h() + b; d.data[i * 4 + 3] = v > .62 ? Math.min(255, (v - .5) * 520) : v > .5 ? 60 : 0; } c.putImageData(d, 0, 0); return g; }; })();
/** Peint des traits à la craie. e : pixels par mètre ; part : jusqu'où l'on a dessiné ; vide : seulement le creux laissé au tableau. */
export function peindre(c: CanvasRenderingContext2D, L: number, H: number, t: readonly Trait[], o: { e: number; x?: number; y?: number; graine?: number; part?: number; vide?: boolean; couleur?: string }): P2 | null {
  let s = (o.graine ?? 1) * 7919 + 13; const h = () => (s = (s * 16807) % 2147483647) / 2147483647, ox = o.x ?? L / 2, oy = o.y ?? H, X = (x: number) => ox + x * o.e, Y = (y: number) => oy - y * o.e, total = t.reduce((a, q) => a + (q.plein ? 4 : q.p.length), 0), fin = (o.part ?? 1) * total; let fait = 0, bout: P2 | null = null; c.save(); c.lineCap = c.lineJoin = "round";
  if (o.vide) { c.globalCompositeOperation = "source-over"; c.strokeStyle = c.fillStyle = "rgba(9,18,15,.78)"; for (const q of t) { if (q.a < 0) continue; c.beginPath(); q.p.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); if (q.plein) { c.closePath(); c.fill(); c.lineWidth = .03 * o.e; c.stroke(); } else { c.lineWidth = (q.g + .045) * o.e; c.stroke(); } } c.restore(); return null; }
  const tremble = Math.max(.6, .0035 * o.e), blanc = o.couleur ?? "#f6f4ea";
  for (const q of t) {
    if (fait >= fin) break; const n = q.plein ? 4 : q.p.length, k = Math.min(1, (fin - fait) / n); fait += n; if (q.plein) { if (k < 1) break; c.globalCompositeOperation = q.a < 0 ? "destination-out" : "source-over"; c.globalAlpha = Math.abs(q.a) * (q.a < 0 ? .95 : 1); c.fillStyle = blanc; c.beginPath(); q.p.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); c.closePath(); c.fill(); c.globalCompositeOperation = "source-over"; bout = q.p[0]!; continue; }
    const m = Math.max(2, Math.ceil(q.p.length * k)), dx = (h() - .5) * tremble * 1.6, dy = (h() - .5) * tremble * 1.6; for (const z of [0, 1]) { c.globalAlpha = q.a * (z ? .45 : .95); c.strokeStyle = blanc; c.lineWidth = q.g * o.e * (z ? .6 : 1) * (.9 + h() * .25); c.beginPath(); for (let i = 0; i < m; i++) { const [x, y] = q.p[i]!, a = dx * (z ? -1 : 1) + (h() - .5) * tremble, b = dy * (z ? -1 : 1) + (h() - .5) * tremble; if (i) c.lineTo(X(x) + a, Y(y) + b); else c.moveTo(X(x) + a, Y(y) + b); } c.stroke(); } bout = q.p[m - 1]!;
  }
  c.restore(); return bout;
}
/** La craie laisse voir le tableau : on creuse le grain. */
export function griser(c: CanvasRenderingContext2D, L: number, H: number, k = 1, graine = 0): void { c.save(); c.globalCompositeOperation = "destination-out"; c.globalAlpha = .62; const p = c.createPattern(grain(), "repeat")!; p.setTransform(new DOMMatrix().translate(graine * 37, graine * 61).scale(k)); c.fillStyle = p; c.fillRect(0, 0, L, H); c.restore(); }
