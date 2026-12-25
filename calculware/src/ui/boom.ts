// L'explosion de dessin animé : la mèche a fini de brûler, ou la réponse était fausse.

import { icon } from "./art.ts";
import { h } from "./dom.ts";
import { Heap } from "./physics/heap.ts";

/** Étoile d'onomatopée : des pointes inégales, toujours les mêmes, pour garder un dessin net. */
function star(points: number, outer: number, inner: number, wobble: number): string {
  return Array.from({ length: points * 2 }, (_, i) => {
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? inner : outer - ((i * 7) % 5) * wobble;
    return `${(Math.cos(a) * r * 1.22).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  }).join(" ");
}
const BURST = `<svg viewBox="-125 -105 250 210" aria-hidden="true"><g stroke="#14101C" stroke-width="6" stroke-linejoin="round"><polygon points="${star(15, 100, 66, 4)}" fill="#E5203A"/><polygon points="${star(13, 80, 53, 4)}" fill="#FF9F1C"/><polygon points="${star(11, 61, 41, 3)}" fill="#FFF3B0"/></g></svg>`;

/** Durée de l'explosion. Le jeu, lui, n'attend pas : la correction est déjà affichée au-dessus. */
export const BOOM_MS = 900;
/** Les débris finissent de rouler un peu après, en bas de l'écran. */
export const RUBBLE_MS = 2100;

/** Ce qu'il y avait dans la bombe : boulons, clé, éclats de fonte. Tout part du même point et retombe. */
const SCRAP = ["boulon", "boum", "boulon", "cle-anglaise", "boulon", "etoile", "boulon", "croix"];
export function rubble(page: HTMLElement): { el: HTMLElement; stop: () => void } {
  const el = h("div", { class: "rubble", "aria-hidden": "true" }), { clientWidth: w, clientHeight: hh } = page, u = hh / 12, wide = w / u;
  const heap = new Heap(34, (t, p) => { t.el.style.transform = `translate(${(p.x * u).toFixed(1)}px, ${(hh - p.y * u).toFixed(1)}px) translate(-50%, -50%) rotate(${(-p.a).toFixed(3)}rad)`; });
  heap.flat.solid({ x: wide / 2, y: -1, w: wide * 3, h: 2, mass: 0 });
  const from = { x: wide * (w > hh ? 0.37 : 0.5), y: 5 };
  for (let i = 0; i < 16; i++) {
    const shell = i % 2 === 0, size = shell ? 0.5 + (i % 3) * 0.16 : 0.95, piece = h("div", { class: shell ? "shard" : "scrap", style: `width:${size * u}px;height:${size * u}px` }, shell ? null : icon(SCRAP[(i >> 1) % SCRAP.length]!));
    el.append(piece);
    const t = heap.add({ x: from.x, y: from.y, w: size, h: size, round: !shell, mass: 1, el: piece, bounce: 0.42, angle: i }), a = Math.PI * (0.12 + 0.76 * (i / 15));
    // Les débris ne se cognent pas entre eux : ils partent tous du même point.
    t.body.collisionFilterGroup = 2; t.body.collisionFilterMask = 1;
    const speed = 11 + (i * 5) % 9;
    t.body.velocity.set(Math.cos(a) * speed * Math.min(1.15, wide / 18), Math.sin(a) * speed, 0);
    t.body.angularVelocity.set(0, 0, ((i * 7) % 5 - 2) * 6);
  }
  heap.draw();
  heap.play(RUBBLE_MS / 1000);
  return { el, stop: () => { heap.stop(); el.remove(); } };
}

export function boom(word: string): HTMLElement {
  const ring = (n: number, cls: string) => Array.from({ length: n }, (_, i) => h("i", { class: cls, style: `--a:${Math.round((360 / n) * i + (i % 2) * 11)}deg;--far:${1 + ((i * 3) % 4) * 0.22};--s:${0.7 + ((i * 5) % 4) * 0.2}` }));
  return h("div", { class: "blast", "aria-hidden": "true" }, h("i", { class: "white" }), h("div", { class: "blast-at" },
    ...ring(10, "smoke"), h("div", { class: "burst-star", html: BURST }), h("b", { style: `--n:${word.length}` }, word)));
}
