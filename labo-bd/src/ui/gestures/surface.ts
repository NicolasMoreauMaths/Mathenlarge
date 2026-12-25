// Les gestes à faire sur le papier : éclairer, frotter, promener la loupe, suivre un trajet.
import { makeRng, seedFrom } from "../../engine/rng.ts";
import { stageFigure, tool, ui } from "../art.ts";
import { clamp, h, svg } from "../dom.ts";
import { ARROWS, picture, within, type GestureView } from "./kit.ts";

const N = 14, M = 5;
/** Retient les morceaux de surface déjà passés sous l'outil. */
class Swept {
  #hit = new Set<number>();
  /** `r` : rayon en part de la hauteur. */
  pass(x: number, y: number, r: number, ratio: number): boolean { const n = this.#hit.size; for (let k = 0; k < N * M; k++) { const cx = ((k % N) + 0.5) / N, cy = (Math.floor(k / N) + 0.5) / M; if (Math.hypot((cx - x) * ratio, cy - y) < r) this.#hit.add(k); } return this.#hit.size !== n; }
  get share(): number { return this.#hit.size / (N * M); }
}

export const lamp: GestureView<"lamp"> = (b) => {
  const swept = new Swept(), part = h("span", { class: "part" }), zone = h("div", { class: "encre", tabindex: 0, role: "application", "aria-label": "Zone à éclairer : promène la lampe avec la souris, le doigt ou les flèches" }, h("p", { class: "secret" }, b.g.text(b.play.hidden_text)), h("i", { class: "halo" }), part); let px = 0.5, py = 0.5;
  const shine = (x: number, y: number) => {
    if (b.known()) return; px = clamp(x, 0, 1); py = clamp(y, 0, 1); zone.style.setProperty("--lx", `${px * 100}%`); zone.style.setProperty("--ly", `${py * 100}%`);
    if (swept.pass(px, py, 0.42, zone.clientWidth / zone.clientHeight)) { b.g.cue("lamp_sweep"); part.style.setProperty("--q", String(Math.min(1, swept.share / b.g.content.rules.investigation.lamp_share))); if (b.attempt({ type: "lamp", share: swept.share })) zone.classList.add("tout"); }
  };
  for (const t of ["pointermove", "pointerdown"] as const) zone.addEventListener(t, (e) => shine(...within(e, zone)));
  zone.addEventListener("keydown", (e) => { const d = ARROWS[e.key]; if (d) { shine(px + d[0] * 0.09, py + d[1] * 0.2); e.preventDefault(); } });
  b.area.append(zone); if (b.known()) zone.classList.add("tout");
};

const COVERS: Record<string, [string, string, string]> = { poussière: ["#a99f93", "#8c8276", "#c4bbae"], buée: ["#dcecf6", "#c3dceb", "#f4fbff"], suie: ["#2c2833", "#17141d", "#45404f"], craie: ["#e9e6df", "#cfcabd", "#ffffff"], givre: ["#cfeaf7", "#a6d3ea", "#ffffff"], rouille: ["#a8562a", "#7c3a18", "#cf7a3f"], café: ["#6b4226", "#4a2b16", "#8b5a36"], encre: ["#2b2550", "#17121f", "#453b78"], crayon: ["#5b5867", "#3e3b49", "#77748a"] };
export const wipe: GestureView<"wipe"> = (b) => {
  const pencil = b.play.cover === "crayon", [base, dark, light] = COVERS[b.play.cover]!, canvas = h("canvas"), swept = new Swept(), hand = picture(tool(pencil ? "crayon" : "eponge"), "main-outil"), rng = makeRng(seedFrom(b.clue.id, b.seed));
  const zone = h("div", { class: `frotte ${pencil ? "creux" : ""}`, tabindex: 0, role: "application", "aria-label": "Zone à frotter : avec la souris, le doigt ou les flèches" }, h("p", { class: "ecrit main" }, b.g.text(b.play.hidden_text)), canvas, hand);
  b.area.append(zone); if (b.known()) { zone.classList.add("tout"); return; }
  const c = canvas.getContext("2d")!; let W = 0, H = 0, px = 0.5, py = 0.5, last: [number, number] | null = null;
  const lay = () => { // taches, traînées et grains : jamais un aplat
    W = canvas.width = zone.clientWidth; H = canvas.height = zone.clientHeight; if (pencil) return;
    c.fillStyle = base; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { c.globalAlpha = 0.25; c.fillStyle = i % 2 ? dark : light; c.beginPath(); c.ellipse(rng() * W, rng() * H, 12 + rng() * 60, 6 + rng() * 26, rng() * 3, 0, 7); c.fill(); }
    c.globalAlpha = 0.8; for (let i = 0; i < 420; i++) { c.fillStyle = i % 3 ? dark : light; c.beginPath(); c.arc(rng() * W, rng() * H, 0.8 + rng() * 2.4, 0, 7); c.fill(); } c.globalAlpha = 1;
  };
  requestAnimationFrame(lay);
  const rub = (x: number, y: number) => {
    if (b.known() || !W) return; px = clamp(x, 0, 1); py = clamp(y, 0, 1); hand.style.left = `${px * 100}%`; hand.style.top = `${py * 100}%`; const X = px * W, Y = py * H, R = H * (pencil ? 0.2 : 0.24), from = last ?? [X, Y];
    c.globalCompositeOperation = pencil ? "source-over" : "destination-out"; c.lineCap = "round";
    if (pencil) { const n = Math.max(1, Math.ceil(Math.hypot(X - from[0], Y - from[1]) / 4)); for (let k = 0; k <= n; k++) for (let q = 0; q < 5; q++) { const cx = from[0] + ((X - from[0]) * k) / n + (Math.random() - 0.5) * R * 1.7, cy = from[1] + ((Y - from[1]) * k) / n + (Math.random() - 0.5) * R * 1.7; c.globalAlpha = 0.5; c.strokeStyle = q % 2 ? base : dark; c.lineWidth = 3.5; c.beginPath(); c.moveTo(cx - R * 0.45, cy + R * 0.4); c.lineTo(cx + R * 0.45, cy - R * 0.4); c.stroke(); } }
    else { c.lineWidth = R * 2; c.beginPath(); c.moveTo(from[0], from[1]); c.lineTo(X, Y + 0.01); c.stroke(); for (let q = 0; q < 6; q++) { c.beginPath(); c.arc(X + (Math.random() - 0.5) * R * 2.2, Y + (Math.random() - 0.5) * R * 2.2, R * 0.3 * Math.random(), 0, 7); c.fill(); } }
    last = [X, Y];
    if (swept.pass(px, py, 0.3, W / H)) { b.g.cue("rub"); if (b.attempt({ type: "wipe", share: swept.share })) { zone.classList.add("tout"); if (pencil) { c.globalAlpha = 1; c.globalCompositeOperation = "destination-over"; c.fillStyle = base; c.fillRect(0, 0, W, H); } } }
  };
  // À la souris, il faut appuyer pour frotter ; la main suit quand même.
  zone.addEventListener("pointermove", (e) => { const [x, y] = within(e, zone); if (e.buttons || e.pointerType !== "mouse") rub(x, y); else { last = null; hand.style.left = `${x * 100}%`; hand.style.top = `${y * 100}%`; } });
  zone.addEventListener("pointerdown", (e) => { last = null; zone.setPointerCapture(e.pointerId); rub(...within(e, zone)); });
  zone.addEventListener("keydown", (e) => { const d = ARROWS[e.key]; if (d) { rub(px + d[0] * 0.07, py + d[1] * 0.2); e.preventDefault(); } });
  let row = 0; return { assist: () => { last = null; for (let x = 0; x <= 1; x += 0.05) rub(x, [0.2, 0.5, 0.8][row % 3]!); row++; } };
};

export const magnify: GestureView<"magnify"> = (b) => {
  const found = new Set<number>(), rng = makeRng(seedFrom(b.clue.id, b.seed)), Z = 4.4;
  const scribbles = [...Array(34)].map(() => ({ x: rng() * 96 + 2, y: rng() * 92 + 4, w: 2 + rng() * 5, r: (rng() - 0.5) * 30 }));
  const layer = (big: boolean) => h("div", { class: `microbes ${big ? "gros" : ""}` }, scribbles.map((s) => h("i", { style: { left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, rotate: `${s.r}deg` } })), b.play.spots.map((s, k) => h("b", { "data-k": k, style: { left: `${s.x}%`, top: `${s.y}%` } }, h("span", null, b.g.text(s.text)))));
  const under = layer(false), over = layer(true), glass = h("div", { class: "verre" }, over), lens = h("div", { class: "loupe-tenue" }, glass, picture(tool("loupe")));
  const list = h("p", { class: "trouvailles" }), zone = h("div", { class: "a-la-loupe", tabindex: 0, role: "application", "aria-label": "Surface à examiner : promène la loupe avec la souris, le doigt ou les flèches" }, under, lens);
  b.area.append(zone, list); let px = 0.5, py = 0.5, on = -1, t = 0; b.onLeave(() => clearTimeout(t));
  const show = () => list.replaceChildren(...b.play.spots.map((s, k) => h("span", { class: found.has(k) ? "vu" : "" }, found.has(k) ? b.g.text(s.text) : "?")));
  const catchIt = (k: number) => { if (found.has(k)) return; found.add(k); b.g.cue("touch"); for (const l of [under, over]) l.querySelector(`[data-k="${k}"]`)!.classList.add("vu"); show(); b.attempt({ type: "magnify", found: [...found] }); };
  const look = (x: number, y: number) => {
    if (b.known()) return; px = clamp(x, 0, 1); py = clamp(y, 0, 1); const W = zone.clientWidth, H = zone.clientHeight, R = glass.clientWidth / 2; lens.style.left = `${px * 100}%`; lens.style.top = `${py * 100}%`;
    over.style.width = `${W}px`; over.style.height = `${H}px`; over.style.transform = `translate(${R - px * W * Z}px, ${R - py * H * Z}px) scale(${Z})`;
    const near = b.play.spots.findIndex((s, k) => !found.has(k) && Math.hypot((s.x / 100 - px) * W, (s.y / 100 - py) * H) < R * 0.3); if (near !== on) { clearTimeout(t); on = near; if (near >= 0) t = window.setTimeout(() => catchIt(near), 260); }
  };
  for (const e of ["pointermove", "pointerdown"] as const) zone.addEventListener(e, (x) => look(...within(x, zone)));
  zone.addEventListener("keydown", (e) => { const d = ARROWS[e.key]; if (d) { look(px + d[0] * 0.04, py + d[1] * 0.08); e.preventDefault(); } });
  show(); requestAnimationFrame(() => look(0.5, 0.5));
  return { assist: () => { const k = b.play.spots.findIndex((_, i) => !found.has(i)); if (k >= 0) { const s = b.play.spots[k]!; look(s.x / 100, s.y / 100); } } };
};

export const trace: GestureView<"trace"> = (b) => {
  const pts = b.play.path, W = 320, H = 130, at = (p: readonly [number, number]): [number, number] => [(p[0] / 100) * W, (p[1] / 100) * H], P = pts.map(at), d = `M${P.map((p) => p.join(",")).join("L")}`;
  const seg = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i]![0], p[1] - P[i]![1])), total = seg.reduce((x, y) => x + y, 0);
  const point = (s: number): [number, number] => { for (const [i, l] of seg.entries()) { if (s <= l) { const q = l ? s / l : 0; return [P[i]![0] + (P[i + 1]![0] - P[i]![0]) * q, P[i]![1] + (P[i + 1]![1] - P[i]![1]) * q]; } s -= l; } return P.at(-1)!; };
  const done = svg("path", { d: "", class: "fait" }), f = stageFigure(b.g.hero.id, "héros", "debout"), pawn = h("img", { src: f.src, alt: "", class: "pion" });
  const flag = picture(ui("drapeau"), "but"), zone = h("div", { class: "piste", tabindex: 0, role: "application", "aria-label": "Trajet à suivre du doigt, à la souris ou aux flèches" }, svg("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none" }, svg("path", { d, class: "bord" }), svg("path", { d, class: "voie" }), done), flag, pawn);
  let s = 0, held = false, ticks = 0; const put = (el: HTMLElement, [x, y]: readonly number[]) => { el.style.left = `${(x! / W) * 100}%`; el.style.top = `${(y! / H) * 100}%`; };
  const draw = () => { let l = 0; const past = P.filter((_, i) => { if (i) l += seg[i - 1]!; return l < s; }); done.setAttribute("d", `M${[...past, point(s)].map((p) => p.join(",")).join("L")}`); put(pawn, point(s)); };
  const go = (to: number) => { if (b.known() || to <= s) return; s = Math.min(total, to); if (Math.floor(s / 14) !== ticks) { ticks = Math.floor(s / 14); b.g.cue("step"); } draw(); if (s >= total - 2) { s = total; draw(); b.attempt({ type: "trace", share: 1 }); } };
  const follow = (x: number, y: number) => { let best = -1, near = 17; for (let q = s; q <= Math.min(total, s + 34); q += 2) { const p = point(q), dist = Math.hypot(p[0] - x * W, p[1] - y * H); if (dist <= near) { near = dist; best = q; } } if (best >= 0) go(best); zone.classList.toggle("perdu", best < 0); };
  zone.addEventListener("pointerdown", (e) => { held = true; zone.setPointerCapture(e.pointerId); follow(...within(e, zone)); }); zone.addEventListener("pointermove", (e) => { if (held) follow(...within(e, zone)); });
  for (const t of ["pointerup", "pointercancel"]) zone.addEventListener(t, () => { held = false; zone.classList.remove("perdu"); });
  zone.addEventListener("keydown", (e) => { const k = ARROWS[e.key]; if (!k) return; e.preventDefault(); const a = point(s), z = point(Math.min(total, s + 5)), l = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1; if (((z[0] - a[0]) * k[0] + (z[1] - a[1]) * k[1]) / l > 0.35) go(s + 9); });
  put(flag, P.at(-1)!); draw(); b.area.append(zone); return { assist: () => go(s + total / 4 + 2) };
};
