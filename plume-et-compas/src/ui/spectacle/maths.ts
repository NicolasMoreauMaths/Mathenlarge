// Les maths dans l'effet : la bonne réponse se voit. Trois quarts : la cible est
// coupée en quatre parts égales et trois s'en vont. 60° : l'angle s'ouvre jusqu'à
// 60 graduations. 25 % : 25 cases sur 100. Le dessin est exact, toujours.

import { Container, Graphics, Mesh, MeshGeometry, Rectangle, Sprite, Texture } from "pixi.js";
import { hote } from "./hote.ts";
import type { Preuve } from "./preuve.ts";
import { douce, hasard, lance, rebond } from "./scene.ts";
import type { Point } from "./scene.ts";
import type { Spectacle } from "./spectacle.ts";
import { BLANC, NUIT, OR, css } from "./teintes.ts";

const PI = Math.PI, HAUT = -PI / 2;
/** Où et en quelle taille ; `reste` : ce qui n'est pas parti reprend sa place à la fin. */
export type Pose = Point & { r: number; reste: boolean };
type Fond = { clair: Texture; dore: Texture };
/** La fin de l'effet, une fois le coup montré : les morceaux retombent, le reste se recolle. */
export type Suite = () => Promise<void>;

/** Le dessin posé sur une pastille ronde ou un carré, en clair et en doré. */
async function fonds(s: Spectacle, dessin: string, rond: boolean): Promise<Fond> {
  const im = (await s.texture(dessin, 420)).source.resource as HTMLCanvasElement, n = 440;
  const peindre = (c: string): Texture => {
    const t = document.createElement("canvas"), x = t.getContext("2d")!;
    t.width = t.height = n;
    if (rond) { x.beginPath(); x.arc(n / 2, n / 2, n / 2, 0, 2 * PI); x.clip(); }
    x.fillStyle = c; x.fillRect(0, 0, n, n);
    const e = n * (rond ? 0.8 : 0.9);
    x.drawImage(im, (n - e) / 2, (n - e) / 2, e, e);
    return Texture.from(t);
  };
  return { clair: peindre(css(BLANC)), dore: peindre("#ffcf5c") };
}
/** La réponse, écrite à côté de la figure, du côté où il y a la place. */
function ecrire(html: string, x: number, y: number): HTMLElement {
  const p = document.createElement("p");
  p.className = "preuve"; p.setAttribute("aria-hidden", "true"); p.innerHTML = html;
  p.style.left = `${x}px`; p.style.top = `${y}px`; p.style.opacity = "0";
  document.body.append(p);
  return p;
}
function montrer(p: HTMLElement, u: number): void { const v = Math.max(0, Math.min(1, u)); p.style.opacity = String(Math.min(1, v * 3)); p.style.transform = `translate(-50%, -50%) scale(${0.3 + 0.7 * rebond(v)})`; }
function effacer(s: Spectacle, p: HTMLElement): void { void s.s.anim(420, (u) => { p.style.opacity = String(Math.min(1, (1 - u) * 2)); }).then(() => p.remove()); }
const cote = (p: Pose, large: number): number => (innerWidth - p.x > p.x || p.x - p.r - large < 0 ? 1 : -1);
/** À côté de la figure s'il y a la place, sinon dans le coin dessous, hors du cercle. */
function place(p: Pose, loin: number): [number, number] {
  const c = cote(p, p.r), x = p.x + c * p.r * loin;
  return x > 44 && x < innerWidth - 44 ? [x, p.y] : [Math.max(44, Math.min(innerWidth - 44, p.x + c * p.r * 1.12)), p.y + p.r * 1.3];
}
/** Une valeur qui monte par à-coups : la part numéro `i` sur `n`, entre `de` et `a`. */
const tour = (u: number, i: number, n: number, de: number, a: number): number => { const l = (a - de) / (n + 0.6); return Math.max(0, Math.min(1, (u - de - i * l) / (l * 1.6))); };

async function fraction(s: Spectacle, a: number, b: number, dessin: string, p: Pose): Promise<Suite> {
  const f = await fonds(s, dessin, true), r = p.r, w = (2 * PI) / b, tout = new Container(), traits = new Graphics();
  // la première part commence en haut, puis on tourne comme une aiguille
  const parts = Array.from({ length: b }, (_, i) => {
    const de = HAUT + i * w, n = Math.max(3, Math.ceil(40 / b)), pts = [{ x: 0, y: 0 }, ...Array.from({ length: n + 1 }, (_x, k) => ({ x: Math.cos(de + (w * k) / n), y: Math.sin(de + (w * k) / n) }))];
    const geo = { positions: new Float32Array(pts.flatMap((q) => [q.x * r, q.y * r])), uvs: new Float32Array(pts.flatMap((q) => [0.5 + q.x / 2, 0.5 + q.y / 2])), indices: new Uint32Array(Array.from({ length: n }, (_x, k) => [0, k + 1, k + 2]).flat()) };
    const c = new Container(), clair = new Mesh({ geometry: new MeshGeometry(geo), texture: f.clair }), dore = new Mesh({ geometry: new MeshGeometry(geo), texture: f.dore });
    dore.alpha = 0;
    const bord = new Graphics().poly(pts.map((q) => ({ x: q.x * r, y: q.y * r }))).stroke({ width: Math.max(3, r * 0.045), color: NUIT, join: "round" });
    bord.alpha = 0; // pas encore coupée : on ne voit que le tour
    c.addChild(clair, dore, bord);
    tout.addChild(c);
    return { c, dore, bord, dx: Math.cos(de + w / 2), dy: Math.sin(de + w / 2) };
  });
  const rond = new Graphics().circle(0, 0, r).stroke({ width: Math.max(3, r * 0.045), color: NUIT });
  tout.addChild(rond, traits);
  tout.position.set(p.x, p.y);
  s.s.ajouter(tout, "haut");
  const l = ecrire(`<span class="haut">${a}</span><i></i><span>${b}</span>`, ...place(p, 1.95));
  let dites = 0;
  await s.s.anim(1500, (u) => {
    tout.scale.set(0.7 + 0.3 * rebond(Math.min(1, u * 7)));
    // on coupe, un trait après l'autre
    traits.clear();
    for (let i = 0; i < b; i++) { const v = tour(u, i, b, 0.1, 0.4), g = HAUT + i * w; if (v > 0 && u < 0.46) traits.moveTo(Math.cos(g) * r * 1.12, Math.sin(g) * r * 1.12).lineTo(Math.cos(g) * r * 1.12 * (1 - v), Math.sin(g) * r * 1.12 * (1 - v)).stroke({ width: r * 0.09, color: s.perso.c.feu, cap: "round" }); }
    const e = 0.06 * douce(Math.max(0, Math.min(1, (u - 0.38) * 8)));
    rond.visible = u < 0.38;
    parts.forEach((q, i) => {
      q.bord.alpha = u < 0.38 ? 0 : 1;
      const v = i < a ? tour(u, i, a, 0.46, 0.82) : 0, d = r * (e + 0.3 * rebond(v));
      q.c.position.set(q.dx * d, q.dy * d); q.dore.alpha = Math.min(1, v * 2);
      if (v > 0 && i >= dites) { dites = i + 1; hote.son("quiz.key"); }
    });
    montrer(l, (u - 0.44) * 6);
  });
  return async () => {
    parts.slice(0, a).forEach((q) => { const v = hasard(380, 620); q.c.position.set(p.x + q.c.x, p.y + q.c.y); s.s.ajouter(q.c, "haut"); s.s.lancer(q.c, { x: 0, y: 0, taille: 0, vx: q.dx * v, vy: q.dy * v * 0.8 - 240, poids: 1300, vrille: q.dx * 5, vie: 1.1 }); });
    effacer(s, l);
    await recoller(s, tout, p);
  };
}
/** Ce qui reste se resserre et rend sa place au vrai dessin ; sinon il retombe aussi. */
async function recoller(s: Spectacle, tout: Container, p: Pose): Promise<void> {
  if (p.reste) await s.s.anim(260, (u) => { tout.scale.set(1 - 0.35 * lance(u)); tout.alpha = Math.min(1, (1 - u) * 2.5); });
  else await s.s.anim(420, (u) => { tout.y = p.y + p.r * 2.2 * lance(u); tout.rotation = 0.5 * u; tout.alpha = Math.min(1, (1 - u) * 2.5); });
  tout.destroy({ children: true });
}

async function pourcent(s: Spectacle, a: number, dessin: string, p: Pose): Promise<Suite> {
  // cent cases, remplies ligne par ligne : on peut les compter
  const f = await fonds(s, dessin, false), c = (p.r * 1.8) / 10, tout = new Container(), n = 44;
  const cases = Array.from({ length: 100 }, (_, i) => {
    const x = i % 10, y = Math.floor(i / 10), q = new Container();
    const [clair, dore] = [f.clair, f.dore].map((t) => { const m = new Sprite(new Texture({ source: t.source, frame: new Rectangle(x * n, y * n, n, n) })); m.anchor.set(0.5); m.scale.set((c * 0.9) / n); q.addChild(m); return m; }) as [Sprite, Sprite];
    dore.alpha = 0;
    q.position.set((x - 4.5) * c, (y - 4.5) * c);
    tout.addChild(q);
    return { q, clair, dore, x: q.x, y: q.y };
  });
  const cadre = new Graphics().roundRect(-5 * c - 4, -5 * c - 4, 10 * c + 8, 10 * c + 8, 4).fill(NUIT);
  tout.addChildAt(cadre, 0);
  tout.position.set(p.x, p.y);
  s.s.ajouter(tout, "haut");
  const l = ecrire("0 %", ...place(p, 1.75));
  let dites = 0;
  await s.s.anim(1400, (u) => {
    tout.scale.set(0.7 + 0.3 * rebond(Math.min(1, u * 7)));
    const k = Math.round(a * Math.max(0, Math.min(1, (u - 0.2) / 0.5)));
    cases.forEach((q, i) => { q.dore.alpha = i < k ? 1 : 0; });
    l.textContent = `${k} %`;
    if (k >= dites + 10 || (k === a && dites < a)) { dites = k; hote.son("quiz.key"); }
    montrer(l, (u - 0.16) * 6);
    if (u > 0.72) { const v = rebond(Math.min(1, (u - 0.72) * 6)); for (const q of cases.slice(0, a)) q.q.scale.set(1 + 0.07 * v); }
  });
  return async () => {
    for (const { q, x, y } of cases.slice(0, a)) { q.position.set(p.x + x, p.y + y); s.s.ajouter(q, "haut"); s.s.lancer(q, { x: 0, y: 0, taille: 0, vx: (x / p.r) * hasard(260, 520), vy: (y / p.r) * 260 - hasard(160, 420), poids: 1300, vrille: hasard(-7, 7), vie: hasard(0.7, 1.2) }); }
    effacer(s, l);
    await recoller(s, tout, p);
  };
}

async function angle(s: Spectacle, a: number, p: Pose): Promise<Suite> {
  // les deux côtés partent du milieu de la cible ; le premier est à plat, comme sur un rapporteur
  const g = new Graphics(), r = p.r * 1.15, long = p.r * 1.75, sens = cote(p, p.r), vif = s.perso.c.vif, max = (a * PI) / 180;
  g.position.set(p.x, p.y);
  s.s.ajouter(g, "haut");
  const dir = (w: number, d: number): [number, number] => [sens * Math.cos(w) * d, -Math.sin(w) * d];
  const compas = s.s.poser(await s.texture(hote.svgs["card-compas"] ?? "", 200, true), { x: p.x, y: p.y, taille: p.r * 0.75 });
  // assez loin du sommet pour ne toucher aucun des deux côtés, même quand l'angle est petit
  const [lx, ly] = dir(a < 40 ? max + 0.42 : max / 2, r * (a < 40 ? 1.2 : 1.45)), l = ecrire("0°", Math.max(46, Math.min(innerWidth - 46, p.x + lx)), Math.max(40, p.y + ly));
  const dessiner = (w: number, fin: number, alpha = 1): void => {
    const cote2 = (v: number, d = long): Graphics => g.moveTo(0, 0).lineTo(...dir(v, d));
    const arc = (): void => { g.moveTo(...dir(0, r)); for (let i = 1; i <= 48; i++) g.lineTo(...dir((w * i) / 48, r)); };
    g.clear(); g.alpha = alpha;
    // l'ouverture
    g.moveTo(0, 0); for (let i = 0; i <= 48; i++) g.lineTo(...dir((w * i) / 48, r)); g.closePath().fill({ color: vif, alpha: 0.3 + 0.4 * fin });
    for (const [large, teinte] of [[14, BLANC], [7, NUIT]] as const) {
      cote2(0); g.stroke({ width: large, color: teinte, cap: "round" });
      cote2(w); g.stroke({ width: large, color: teinte, cap: "round" });
      if (a === 90 && fin > 0) { const c = p.r * 0.34; g.moveTo(sens * c, 0).lineTo(sens * c, -c).lineTo(0, -c).stroke({ width: large * 0.8, color: teinte, join: "round" }); }
      arc(); g.stroke({ width: large * 0.8, color: teinte, cap: "round" });
    }
    // une graduation tous les dix degrés, posée au passage
    for (let d = 0; d <= (w * 180) / PI + 0.01; d += 10) { const v = (d * PI) / 180; g.moveTo(...dir(v, r * 0.93)).lineTo(...dir(v, r * (d % 30 ? 1.07 : 1.13))).stroke({ width: 3, color: NUIT, cap: "round" }); }
    if (compas.destroyed) return;
    const [x, y] = dir(w, r);
    compas.position.set(p.x + x, p.y + y - p.r * 0.3);
  };
  let dites = 0;
  await s.s.anim(1400, (u) => {
    const v = douce(Math.max(0, Math.min(1, (u - 0.06) / 0.62))), w = max * v, d = Math.round(a * v), fin = Math.max(0, Math.min(1, (u - 0.7) * 6));
    dessiner(w, fin);
    l.textContent = `${d}°`;
    if (d >= dites + 15 || (d === a && dites < a)) { dites = d; hote.son("quiz.key"); }
    montrer(l, u * 6);
    compas.alpha = u > 0.72 ? Math.max(0, 1 - (u - 0.72) * 8) : 1;
  });
  compas.destroy();
  return async () => {
    // l'angle se referme d'un coup sec sur la cible
    effacer(s, l);
    for (let i = s.s.nombre(16); i--;) { const w = max * hasard(0, 1), v = hasard(200, 520), [x, y] = dir(w, 1); s.s.grain("etoile5", { x: p.x + x * r, y: p.y + y * r, taille: hasard(12, 26), teinte: i % 2 ? OR : vif, vx: x * v, vy: y * v, poids: 500, frein: 1.4, vrille: 5, vie: hasard(0.5, 0.9), vers: 0.2 }); }
    await s.s.anim(240, (u) => dessiner(max * (1 - lance(u)), 1 - u, Math.min(1, (1 - u) * 3)));
    g.destroy();
  };
}

/** `dessin` : le svg de la cible (ou de la carte, quand elle ne vise personne). */
export async function prouver(s: Spectacle, q: Preuve, dessin: string, p: Pose): Promise<Suite> {
  return q.t === "fraction" ? fraction(s, q.a, q.b, dessin, p) : q.t === "pourcent" ? pourcent(s, q.a, dessin, p) : angle(s, q.a, p);
}
