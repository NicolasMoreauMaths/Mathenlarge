// Les gestes de tri et d'assemblage : bandes de papier, page déchirée, paires, points à relier, comptage, comparaison.
import { differences, shuffled } from "../../engine/gestures.ts";
import { makeRng, seedFrom } from "../../engine/rng.ts";
import { castFigure, clueSprite, place, tool } from "../art.ts";
import { h, icon, svg } from "../dom.ts";
import { carry, picture, within, type GestureView } from "./kit.ts";

export const assemble: GestureView<"assemble"> = (b) => {
  const { pieces } = b.play, { g } = b; let order = b.known() ? pieces.map((_, k) => k) : shuffled(pieces.length, b.clue.id, b.seed); const list = h("ol", { class: "bandes-papier", "data-tip": "gesture" });
  const move = (from: number, to: number) => { if (to < 0 || to >= order.length || from === to || b.known()) return; const next = [...order]; next.splice(to, 0, next.splice(from, 1)[0]!); order = next; g.cue("block_snap"); draw(); (list.children[to]?.querySelector("button") as HTMLElement | null)?.focus({ preventScroll: true }); b.attempt({ type: "assemble", order }); draw(); };
  const draw = () => list.replaceChildren(...order.map((p, k) => {
    const li = h("li", { style: { "--k": p } }, h("span", null, g.text(pieces[p]!)), !b.known() && h("span", { class: "fl" }, h("button", { type: "button", "aria-label": "Monter", disabled: k === 0, onclick: () => move(k, k - 1) }, icon("caret-up")), h("button", { type: "button", "aria-label": "Descendre", disabled: k === order.length - 1, onclick: () => move(k, k + 1) }, icon("caret-down"))));
    li.addEventListener("pointerdown", (e) => { if (b.known() || (e.target as Element).closest("button")) return; e.preventDefault(); const y0 = e.clientY, rects = [...list.children].map((x) => x.getBoundingClientRect()); li.classList.add("prise"); li.setPointerCapture(e.pointerId); let to = k;
      const drag = (m: PointerEvent) => { li.style.translate = `0 ${m.clientY - y0}px`; const mid = rects[k]!.top + rects[k]!.height / 2 + m.clientY - y0; to = rects.reduce((best, r, q) => (Math.abs(r.top + r.height / 2 - mid) < Math.abs(rects[best]!.top + rects[best]!.height / 2 - mid) ? q : best), k); [...list.children].forEach((x, q) => { if (x !== li) (x as HTMLElement).style.translate = q > k && q <= to ? `0 ${-rects[k]!.height - 8}px` : q < k && q >= to ? `0 ${rects[k]!.height + 8}px` : ""; }); };
      const end = () => { li.removeEventListener("pointermove", drag); if (to === k) draw(); else move(k, to); }; li.addEventListener("pointermove", drag); li.addEventListener("pointerup", end, { once: true }); li.addEventListener("pointercancel", end, { once: true }); });
    return li; }));
  draw(); b.area.append(list); return { assist: () => { const k = order.findIndex((p, i) => p !== i); if (k >= 0) move(order.indexOf(k), k); } };
};

/** Bord déchiré d'un morceau : la même déchirure des deux côtés. */
const torn = (rng: () => number, n: number): number[] => [...Array(n)].map(() => (rng() - 0.5) * 2);
export const jigsaw: GestureView<"jigsaw"> = (b) => {
  const { cols, rows } = b.play, n = cols * rows, rng = makeRng(seedFrom(`${b.clue.id}^`, b.seed)), K = 6; let order = shuffled(n, b.clue.id, b.seed), pick = -1;
  const V = [...Array(rows * (cols + 1))].map(() => torn(rng, K)), U = [...Array((rows + 1) * cols)].map(() => torn(rng, K));
  const shape = (p: number) => { // contour du morceau, en centièmes ; il déborde un peu pour que les déchirures s'emboîtent
    const c = p % cols, r = Math.floor(p / cols), q = (v: number, edge: boolean) => (edge ? 0 : v * 3), top = U[r * cols + c]!, low = U[(r + 1) * cols + c]!, left = V[r * (cols + 1) + c]!, right = V[r * (cols + 1) + c + 1]!, out: string[] = [], put = (x: number, y: number) => out.push(`${(8 + x * 0.84).toFixed(1)}% ${(8 + y * 0.84).toFixed(1)}%`);
    for (let i = 0; i < K; i++) put((i / K) * 100, q(top[i]!, r === 0)); for (let i = 0; i < K; i++) put(100 + q(right[i]!, c === cols - 1), (i / K) * 100); for (let i = K; i > 0; i--) put((i / K) * 100, 100 + q(low[i % K]!, r === rows - 1)); for (let i = K; i > 0; i--) put(q(left[i % K]!, c === 0), (i / K) * 100);
    return `polygon(${out.join(",")})`;
  };
  const page = () => h("div", { class: "page-photo", style: { "--photo": `url(${place(b.scene.search_backdrop)})` } }, h("p", { class: "ecrit main" }, b.g.text(b.play.hidden_text)));
  const zone = h("div", { class: "puzzle", style: { "--cols": cols, "--rows": rows } }), els = [...Array(n)].map((_, p) => {
    const el = h("button", { type: "button", class: "morceau", "aria-label": `Morceau ${p + 1}` }, h("span", { style: { "clip-path": shape(p), "--c": p % cols, "--r": Math.floor(p / cols) } }, page()));
    carry(el, (x, y) => { const to = els.findIndex((o) => { if (o === el) return false; const r = o.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; }); if (to < 0) return false; swap(order.indexOf(p), order.indexOf(to)); return true; }, () => { const at = order.indexOf(p); if (b.known()) return; if (pick < 0) { pick = at; b.g.cue("block_pick"); draw(); } else swap(pick, at); });
    return el;
  });
  const whole = () => { const p = page(); p.classList.add("seule"); zone.replaceChildren(p); };
  const swap = (a: number, z: number) => { pick = -1; if (a !== z && !b.known()) { order = [...order]; [order[a], order[z]] = [order[z]!, order[a]!]; b.g.cue("block_snap"); draw(); if (b.attempt({ type: "jigsaw", order })) { zone.classList.add("entier"); setTimeout(whole, 320); } } draw(); };
  const draw = () => { for (const [slot, p] of order.entries()) { const el = els[p]!; el.style.setProperty("--x", String(slot % cols)); el.style.setProperty("--y", String(Math.floor(slot / cols))); el.classList.toggle("choisi", slot === pick); el.style.setProperty("--t", b.known() ? "0deg" : `${((p * 7 + slot * 3) % 5) - 2}deg`); } };
  zone.append(...els); draw(); b.area.append(zone); if (b.known()) whole();
  return { assist: () => { const k = order.findIndex((p, i) => p !== i); if (k >= 0) swap(k, order.indexOf(k)); } };
};

export const match: GestureView<"match"> = (b) => {
  const { pairs } = b.play, n = pairs.length, right = shuffled(n, b.clue.id, b.seed), links = new Map<number, number>(); let pick = -1;
  const lines = svg("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none" }), Y = (k: number) => ((k + 0.5) / n) * 100;
  const L = pairs.map((p, k) => h("button", { type: "button", class: "etq", onclick: () => take(k) }, b.g.text(p.left))), R = right.map((p) => h("button", { type: "button", class: "etq", onclick: () => join(p) }, b.g.text(pairs[p]!.right)));
  const take = (k: number) => { if (b.known()) return; pick = pick === k ? -1 : k; b.g.cue("block_pick"); draw(); };
  const join = (p: number) => { if (pick < 0 || b.known()) return; for (const [k, q] of links) if (q === p) links.delete(k); links.set(pick, p); pick = -1; b.g.cue("plug"); draw(); if (links.size < n) return; if (!b.attempt({ type: "match", links: pairs.map((_, k) => links.get(k)!) })) { b.wrong(); for (const [k, q] of [...links]) if (k !== q) links.delete(k); } draw(); };
  const draw = () => { L.forEach((e, k) => { e.classList.toggle("choisi", k === pick); e.classList.toggle("lie", links.has(k)); }); R.forEach((e, i) => e.classList.toggle("lie", [...links.values()].includes(right[i]!))); lines.replaceChildren(...[...links].flatMap(([k, p]) => { const d = `M0,${Y(k)}C45,${Y(k)} 55,${Y(right.indexOf(p))} 100,${Y(right.indexOf(p))}`; return [svg("path", { d, class: "bord" }), svg("path", { d, class: "fil" })]; })); };
  // On peut aussi tirer un trait d'une étiquette à l'autre.
  L.forEach((e, k) => e.addEventListener("pointerdown", (x) => { const up = (u: PointerEvent) => { const i = R.findIndex((r) => { const q = r.getBoundingClientRect(); return u.clientX > q.left && u.clientX < q.right && u.clientY > q.top && u.clientY < q.bottom; }); if (i >= 0) { pick = k; join(right[i]!); } }; if (x.pointerType !== "touch") x.preventDefault(); addEventListener("pointerup", up, { once: true }); }));
  draw(); b.area.append(h("div", { class: "paires" }, h("div", null, L), lines, h("div", null, R)));
  return { assist: () => { const k = pairs.findIndex((_, i) => links.get(i) !== i); if (k >= 0) { pick = k; join(k); } } };
};

export const dots: GestureView<"dots"> = (b) => {
  const { points, labels, closed } = b.play, W = 320, H = 130, P = points.map(([x, y]) => `${(x / 100) * W},${(y / 100) * H}`), order: number[] = [], line = svg("polyline", { class: "fil" }), under = svg("polyline", { class: "bord" }), fill = svg("polygon", { points: P.join(" "), class: "plein" });
  const go = (k: number) => { if (b.known() || order.includes(k)) return; if (k !== order.length) { b.wrong(); els[k]!.classList.add("non"); setTimeout(() => els[k]!.classList.remove("non"), 350); return; } order.push(k); els[k]!.classList.add("fait"); b.g.cue(`note_${(order.length - 1) % 5 as 0 | 1 | 2 | 3 | 4}`); const end = order.length === points.length, pts = [...order, ...(end && closed ? [0] : [])].map((q) => P[q]).join(" "); for (const l of [line, under]) l.setAttribute("points", pts); if (end && b.attempt({ type: "dots", order })) zone.classList.add("tout"); };
  const els = points.map(([x, y], k) => h("button", { type: "button", class: "point", style: { left: `${x}%`, top: `${y}%` }, onclick: () => go(k) }, h("span", null, labels?.[k] ?? String(k + 1))));
  const zone = h("div", { class: "a-relier" }, svg("svg", { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none" }, closed ? fill : svg("g", {}), under, line), els);
  zone.addEventListener("pointermove", (e) => { if (!e.buttons) return; const el = document.elementFromPoint(e.clientX, e.clientY)?.closest(".point"), k = els.indexOf(el as HTMLButtonElement); if (k === order.length) go(k); });
  b.area.append(zone); return { assist: () => go(order.length) };
};

export const tally: GestureView<"tally"> = (b) => {
  const { count, thing } = b.play, rng = makeRng(seedFrom(b.clue.id, b.seed)), src = tool(({ robot: "robot", nœud: "noeud", doigt: "doigt" } as const)[thing]); let done = 0;
  // Une colonne par chose, dans le désordre en hauteur : rien ne se chevauche.
  const out = h("output", { class: "compteur" }, "0"), zone = h("div", { class: `a-compter t-${thing}` }, [...Array(count)].map((_, k) => {
    const el = h("button", { type: "button", "aria-label": `${thing} à marquer`, style: { left: `${((k + 0.5) / count) * 92 + 4 + (rng() - 0.5) * 3}%`, top: `${thing === "robot" ? 54 : 24 + ((k * 2) % 3) * 24 + rng() * 6}%`, rotate: thing === "robot" ? "0deg" : `${rng() * 50 - 25}deg`, "--w": `${Math.min(17, 84 / count)}%` }, onclick: () => { if (el.classList.contains("marque") || b.known()) return; el.classList.add("marque"); el.append(h("b", { style: { rotate: `${rng() * 24 - 12}deg` } }, String(++done))); out.textContent = String(done); b.g.cue("stamp"); b.attempt({ type: "tally", marked: done }); } }, picture(src)); return el;
  }), out);
  b.area.append(zone); return { assist: () => (zone.querySelector("button:not(.marque)") as HTMLElement | null)?.click() };
};

export const compare: GestureView<"compare"> = (b) => {
  const { items, view } = b.play, changed = differences(b.play), found = new Set<number>(), { g } = b;
  const box = (it: (typeof items)[number]) => { // hauteur et largeur de l'image, en centièmes de la case (4/3)
    if (it.picture.type === "cast") { const f = castFigure(g.who(it.picture.who), it.picture.costume, it.picture.pose); return { src: f.src, w: (it.h * f.w) / f.h / (4 / 3), h: it.h }; }
    const s = clueSprite(b.scene.id, it.picture.id); return { src: s.src, w: (it.h * s.w) / s.h / (4 / 3), h: it.h };
  };
  const side = (second: boolean) => {
    const el = h("div", { class: "case-jeu" }, h("img", { class: "fond", src: place(b.play.backdrop), alt: "", style: { width: `${10000 / view.w}%`, left: `${(-view.x * 100) / view.w}%`, top: `${(-view.y * 100) / (view.w * (16 / 9) * (3 / 4))}%` } }));
    items.forEach((it, k) => { const q = box(it), c = second ? it.change : undefined, x = c === "déplacé" ? it.x + (it.x > 50 ? -13 : 13) : it.x, m = c === "agrandi" ? 1.5 : 1;
      el.append(h("button", { type: "button", tabindex: second ? 0 : -1, "aria-label": `Élément ${k + 1}`, class: c === "absent" ? "vide" : "", style: { left: `${x}%`, top: `${it.y}%`, width: `${q.w * m}%`, height: `${q.h * m}%`, transform: `translate(-50%,-50%)${c === "retourné" ? " scaleX(-1)" : c === "penché" ? " rotate(32deg)" : ""}`, filter: c === "recoloré" ? "hue-rotate(150deg) saturate(1.3)" : "none" }, onclick: (e: MouseEvent) => { e.stopPropagation(); hit(k); } }, picture(q.src))); });
    el.addEventListener("click", (e) => { const [x, y] = within(e, el); const k = changed.find((i) => Math.abs(items[i]!.x / 100 - x) < 0.09 && Math.abs(items[i]!.y / 100 - y) < 0.12); if (k !== undefined) hit(k); else miss(); }); return el;
  };
  const miss = () => { if (!b.known()) b.wrong(); };
  const hit = (k: number) => { if (b.known() || found.has(k)) return; if (!changed.includes(k)) { miss(); return; } found.add(k); g.cue("stamp"); const it = items[k]!; for (const s of sides) s.append(h("i", { class: "cercle", style: { left: `${it.x}%`, top: `${it.y}%` } }, svg("svg", { viewBox: "0 0 100 100" }, svg("path", { d: "M52,6C80,6 96,26 94,52C92,80 72,95 48,94C22,93 5,74 7,48C9,24 26,8 60,9" })))); out.textContent = `${found.size}/${changed.length}`; b.attempt({ type: "compare", found: [...found] }); };
  const sides = [side(false), side(true)], out = h("output", { class: "compteur" }, `0/${changed.length}`); b.area.append(h("div", { class: "deux-cases" }, sides, out));
  return { assist: () => { const k = changed.find((i) => !found.has(i)); if (k !== undefined) hit(k); } };
};
