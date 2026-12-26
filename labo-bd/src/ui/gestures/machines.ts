// Les machines et les objets qui résistent : câbles, engrenages, tuyaux, interrupteurs, balance, tiroirs, touches, coups et poursuites.
import { mixedPipes, pipeFlow, pipeSides, pressLight, shuffled, solveLights, tangle } from "../../engine/gestures.ts";
import { makeRng, seedFrom } from "../../engine/rng.ts";
import { clueSprite, tool } from "../art.ts";
import { button, h, svg, wait } from "../dom.ts";
import { boom, centre, overlay, puff, shake as rattle, spark } from "../effects.ts";
import { carry, picture, settle, type GestureView } from "./kit.ts";

export const cable: GestureView<"cable"> = (b) => {
  const n = b.play.count; let tries = 0, W = 300, H = 140; const wires = svg("svg", {}), Y = (k: number) => ((k + 0.5) / n) * H;
  const left = [...Array(n)].map(() => h("i", null, picture(tool("fiche")))), right = [...Array(n)].map((_, k) => h("button", { type: "button", "aria-label": `Prise ${k + 1}`, onclick: () => choose(k) }, picture(tool("prise")))); let glow: SVGElement | null = null;
  const draw = () => {
    const t = tangle(n, b.clue.id, b.seed, tries), rng = makeRng(seedFrom(`${b.clue.id}:${tries}`, b.seed)), via = [1, 2, 3].map((c) => shuffled(n, `${b.clue.id}:${tries}:${c}`, b.seed)), xs = [0, 0, 0, 0, 0]; wires.replaceChildren();
    W = wires.clientWidth || W; H = wires.clientHeight || H; xs.forEach((_, i) => { xs[i] = (i / 4) * W; }); wires.setAttribute("viewBox", `0 0 ${W} ${H}`);
    // Du fond vers l'avant : chaque câble passe par trois points au hasard, sans jamais s'arrêter dessus.
    for (const k of shuffled(n, `z${tries}${b.clue.id}`, b.seed)) { const ys = [Y(k), ...via.map((v) => Y(v[k]!) + (rng() - 0.5) * H * 0.06), Y(t.ends[k]!)]; let d = `M0,${ys[0]}`; for (let i = 1; i < 5; i++) { const w = (xs[i]! - xs[i - 1]!) * 0.5; d += `C${xs[i - 1]! + w},${ys[i - 1]} ${xs[i]! - w},${ys[i]} ${xs[i]},${ys[i]}`; } const lit = svg("path", { d, class: "courant", pathLength: 100 }); wires.append(svg("path", { d, class: "bord" }), svg("path", { d, class: `gaine g${k % 3}` }), lit); if (k === t.lit) glow = lit; }
    left.forEach((e, k) => e.classList.toggle("allume", k === t.lit)); right.forEach((e) => { e.className = ""; e.querySelector("img")!.src = tool("prise"); });
  };
  const choose = (k: number) => { if (b.known()) return; const c = centre(right[k]!); if (b.attempt({ type: "cable", end: k, tries, seed: b.seed })) { b.g.cue("plug"); glow?.classList.add("passe"); right[k]!.classList.add("ok"); right[k]!.querySelector("img")!.src = tool("prise-allumee"); return; } b.g.cue("zap"); spark(overlay(), c.x, c.y, 130, "eclair"); rattle(b.thing, true); tries++; b.wrong(); draw(); };
  b.area.append(h("div", { class: "cablage" }, h("div", null, left), wires, h("div", null, right))); requestAnimationFrame(draw);
  return { assist: () => { glow?.classList.remove("moitie"); void glow?.getBoundingClientRect(); glow?.classList.add("moitie"); } };
};

const RADIUS = [0, 0.6, 0.9, 1.2];
export const gears: GestureView<"gears"> = (b) => {
  const { cogs, spare } = b.play, n = cogs.length, chain = [2, ...cogs, 2], bag = [...cogs, ...spare], tray = shuffled(bag.length, b.clue.id, b.seed), slots: (number | null)[] = cogs.map(() => null); let pick = -1;
  const xs: number[] = [], ys: number[] = []; chain.forEach((r, k) => { if (!k) { xs.push(0); ys.push(0); return; } const d = RADIUS[chain[k - 1]!]! + RADIUS[r]! + 0.03, up = k % 2 ? -0.5 : 0.5, dy = k === n + 1 && n % 2 === 0 ? 0.5 : up; xs.push(xs[k - 1]! + Math.sqrt(Math.max(0.2, d * d - dy * dy))); ys.push(ys[k - 1]! + dy); });
  const x0 = -RADIUS[2]! - 0.2, W = xs.at(-1)! + RADIUS[2]! + 0.2 - x0, H = 3.1, ym = (Math.min(...ys) + Math.max(...ys)) / 2, spot = (el: HTMLElement, k: number, r: number) => { el.style.left = `${((xs[k]! - x0) / W) * 100}%`; el.style.top = `${(((ys[k]! - ym) + H / 2) / H) * 100}%`; el.style.setProperty("--w", `${((RADIUS[r]! + 0.11) * 2 / W) * 100}%`); return el; };
  const board = h("div", { class: "rouages", style: { "aspect-ratio": `${W} / ${H}` } }), rack = h("div", { class: "a-poser" });
  const cog = (r: number) => picture(tool(`roue-${r as 1 | 2 | 3}`), `t${r}`);
  const set = (slot: number, i: number) => { if (b.known()) return; const back = slots.indexOf(i); if (back >= 0) slots[back] = null; slots[slot] = i; pick = -1; b.g.cue("gear"); draw(); if (slots.some((s) => s === null)) return; if (b.attempt({ type: "gears", cogs: slots.map((s) => bag[s!]!) })) { board.classList.add("marche"); b.g.cue("machine"); } else { b.wrong(); rattle(b.thing); board.classList.remove("coince"); void board.offsetWidth; board.classList.add("coince"); } draw(); };
  const drop = (i: number) => (x: number, y: number) => { let best = -1, near = 70; [...board.querySelectorAll(".axe")].forEach((e, k) => { const c = centre(e), d = Math.hypot(c.x - x, c.y - y); if (d < near) { near = d; best = k; } }); if (best < 0) { const at = slots.indexOf(i); if (at >= 0) { slots[at] = null; draw(); } return false; } set(best, i); return true; };
  const piece = (i: number, onTap: () => void, label: string) => { const el = h("button", { type: "button", class: `cran ${pick === i ? "choisi" : ""}`, "aria-label": label }, cog(bag[i]!)); carry(el, drop(i), onTap); return el; };
  const NAMES = ["", "Petite roue", "Roue moyenne", "Grande roue"];
  const draw = () => {
    board.replaceChildren(spot(h("i", { class: "cran fixe" }, cog(2)), 0, 2), spot(h("i", { class: `cran fixe ${(n + 1) % 2 ? "envers" : ""}` }, cog(2)), n + 1, 2), ...slots.map((s, k) => { const axe = spot(h("button", { type: "button", class: "axe", "aria-label": `Axe ${k + 1}`, onclick: () => { if (pick >= 0) set(k, pick); } }, picture(tool("axe"))), k + 1, 1); return axe; }), ...slots.flatMap((s, k) => { if (s === null) return []; const el = spot(piece(s, () => { if (pick >= 0) { set(k, pick); return; } slots[k] = null; b.g.cue("block_pick"); draw(); }, `Retirer : ${NAMES[bag[s]!]}`), k + 1, bag[s]!); if (k % 2 === 0) el.classList.add("envers"); return [el]; }));
    rack.replaceChildren(...tray.map((i) => (slots.includes(i) ? h("span", { class: "vide" }, cog(bag[i]!)) : piece(i, () => { pick = pick === i ? -1 : i; b.g.cue("block_pick"); const free = slots.indexOf(null); if (pick >= 0 && free >= 0 && slots.filter((s) => s === null).length === 1) set(free, pick); else draw(); }, NAMES[bag[i]!]!))));
  };
  draw(); b.area.append(board, rack);
  return { assist: () => { const k = cogs.findIndex((r, i) => slots[i] === null || bag[slots[i]!] !== r); if (k < 0) return; const i = tray.find((q) => bag[q] === cogs[k] && !slots.some((s, z) => s === q && cogs[z] === cogs[k])); if (i !== undefined) set(k, i); } };
};

const PIPE = { 5: ["droit", 1], 10: ["droit", 0], 3: ["coude", 0], 6: ["coude", 1], 12: ["coude", 2], 9: ["coude", 3], 7: ["te", 0], 14: ["te", 1], 13: ["te", 2], 11: ["te", 3], 15: ["croix", 0] } as const;
export const pipes: GestureView<"pipes"> = (b) => {
  const p = b.play, w = p.rows[0]!.length, rows = p.rows.length, turns = mixedPipes(p, b.clue.id, b.seed);
  const cells = [...p.rows.join("")].map((c, k) => { if (c === " ") return h("span", { hidden: true }); const [kind, base] = PIPE[pipeSides(p, k, []) as keyof typeof PIPE]; return h("button", { type: "button", class: `tuyau ${kind}`, "data-base": base, style: { "grid-area": `${Math.floor(k / w) + 1} / ${(k % w) + 2}` }, "aria-label": `Tuyau, ligne ${Math.floor(k / w) + 1}, colonne ${(k % w) + 1}`, onclick: () => turn(k), oncontextmenu: (e: Event) => { e.preventDefault(); turn(k, 3); } }, picture(tool(`tuyau-${kind}`), "sec"), picture(tool(`tuyau-${kind}-plein`), "mouille")); });
  const paint = () => { const f = pipeFlow(p, turns); cells.forEach((el, k) => { if (el.dataset.base === undefined) return; el.style.setProperty("--a", `${(Number(el.dataset.base) + turns[k]!) * 90}deg`); el.classList.toggle("plein", f.wet.has(k)); }); board.classList.toggle("sort", f.out); return f; };
  const turn = (k: number, by = 1) => { if (b.known()) return; const before = pipeFlow(p, turns).wet.size; turns[k]! += by; const f = paint(); b.g.cue(f.wet.size > before ? "flow" : "gear"); if (f.out) b.attempt({ type: "pipes", turns }); };
  const board = h("div", { class: "plomberie", style: { "--w": w, "--h": rows, "--in": p.enter, "--out": p.exit } }, h("i", { class: "entree" }), cells, h("i", { class: "sortie" })); paint(); b.area.append(board);
  return { assist: () => { const k = cells.findIndex((el, i) => el.dataset.base !== undefined && pipeSides(p, i, turns) !== pipeSides(p, i, [])); if (k >= 0) { let q = 0; while (q < 3 && pipeSides(p, k, turns.map((t, i) => (i === k ? t + q : t))) !== pipeSides(p, k, [])) q++; turn(k, q); } } };
};

export const lights: GestureView<"lights"> = (b) => {
  let on = [...b.play.start]; const presses: number[] = [];
  const cols = on.map((_, k) => h("button", { type: "button", "aria-label": `Interrupteur ${k + 1}`, onclick: () => press(k) }, picture(tool("ampoule-eteinte"), "off"), picture(tool("ampoule"), "on"), picture(tool("interrupteur"), "levier")));
  const paint = () => cols.forEach((c, k) => { c.classList.toggle("allume", on[k]); c.setAttribute("aria-pressed", String(on[k])); }), press = (k: number) => { if (b.known()) return; on = pressLight(on, k); presses.push(k); b.g.cue("box_change"); cols[k]!.classList.toggle("bas"); paint(); if (on.every(Boolean)) b.attempt({ type: "lights", presses }); };
  paint(); b.area.append(h("div", { class: "tableau-elec" }, cols)); return { assist: () => { const s = solveLights(on); if (s?.length) press(s[0]!); } };
};

export const balance: GestureView<"balance"> = (b) => {
  const { weights, target, unit } = b.play, order = shuffled(weights.length, b.clue.id, b.seed), used: number[] = [], sum = () => used.reduce((a, k) => a + weights[k]!, 0), fr = (x: number) => String(x).replace(".", ","), sprite = clueSprite(b.scene.id, b.clue.id);
  const beam = h("div", { class: "fleau" }, picture(tool("fleau"))), pan = (cls: string) => h("div", { class: `plateau ${cls}` }, picture(tool("plateau")), h("div", { class: "pose" })), left = pan("g"), right = pan("d"), read = h("p", { class: "somme" }), rack = h("div", { class: "a-poser" }), scale = h("div", { class: "balance" }, picture(tool("pied"), "pied"), beam, left, right); left.querySelector(".pose")!.append(h("img", { src: sprite.src, alt: "" }));
  const weight = (k: number) => { const el = h("button", { type: "button", class: "poids", "aria-label": `Poids de ${fr(weights[k]!)}`, onclick: () => { if (b.known()) return; const at = used.indexOf(k); if (at >= 0) used.splice(at, 1); else used.push(k); b.g.cue("weight"); draw(); stop.touch(); } }, picture(tool("poids")), h("b", null, fr(weights[k]!))); return el; };
  const draw = () => { const d = sum() - target, a = Math.max(-1, Math.min(1, d / Math.max(4, target * 0.5))); scale.style.setProperty("--p", String(a)); right.querySelector(".pose")!.replaceChildren(...used.map(weight)); rack.replaceChildren(...order.map((k) => (used.includes(k) ? h("span", { class: "poids vide" }, picture(tool("poids"))) : weight(k)))); read.textContent = `${used.length > 1 ? `${used.map((k) => fr(weights[k]!)).join(" + ")} = ` : ""}${fr(sum())} ${unit}`; b.tell(!used.length ? b.g.content.guide.gestures.balance.todo : d < 0 ? "Pas assez lourd." : d > 0 ? "Trop lourd !" : "Équilibre !"); };
  const stop = settle(b, 500, () => { b.attempt({ type: "balance", used }); }); draw(); b.area.append(scale, h("div", { class: "a-peser" }, read, rack));
  return { assist: () => { const best = [...Array(1 << weights.length).keys()].map((m) => weights.map((_, k) => k).filter((k) => m & (1 << k))).find((s) => Math.abs(s.reduce((a, k) => a + weights[k]!, 0) - target) < 1e-9)!, bad = used.find((k) => !best.includes(k)), next = bad ?? best.find((k) => !used.includes(k)); if (next !== undefined) { const at = used.indexOf(next); if (at >= 0) used.splice(at, 1); else used.push(next); b.g.cue("weight"); draw(); stop.touch(); } } };
};

export const drawers: GestureView<"drawers"> = (b) => {
  const { drawers: list, answer } = b.play, note = h("p", { class: "contenu-tiroir" }, "…");
  const els = list.map((d, k) => h("button", { type: "button", onclick: () => open(k) }, picture(tool("tiroir"), "clos"), picture(tool("tiroir-ouvert"), "beant"), h("b", null, d.label)));
  const open = (k: number) => { if (b.known()) return; els.forEach((e, i) => e.classList.toggle("ouvert", i === k)); b.g.cue("drawer"); note.textContent = b.g.text(list[k]!.content); note.classList.remove("bond"); void note.offsetWidth; note.classList.add("bond"); if (!b.attempt({ type: "drawers", open: k })) { els[k]!.classList.add("vu"); b.wrong(); } };
  b.area.append(h("div", { class: "commode", style: { "--n": list.length > 6 ? 4 : list.length === 4 ? 2 : 3 } }, els), note);
  return { assist: () => { const k = els.findIndex((e, i) => i !== answer && !e.classList.contains("vu")); if (k >= 0) els[k]!.classList.add("vu"); } };
};

export const simon: GestureView<"simon"> = (b) => {
  const { pads, sequence } = b.play; let played: number[] = [], busy = false, run = 0;
  const flash = async (k: number, ms = 300) => { b.g.cue(`note_${k as 0 | 1 | 2 | 3 | 4}`); keys[k]!.classList.add("allume"); await wait(ms); keys[k]!.classList.remove("allume"); };
  const demo = async () => { const me = ++run; busy = true; played = []; steps.replaceChildren(...sequence.map(() => h("i"))); row.classList.add("ecoute"); b.tell("Écoute bien..."); await wait(450); for (const k of sequence) { if (me !== run || b.known()) return; await flash(k, 380); await wait(170); } if (me !== run) return; busy = false; row.classList.remove("ecoute"); b.tell("À toi !"); };
  const press = (k: number) => { if (busy || b.known()) return; void flash(k, 200); played.push(k); if (sequence[played.length - 1] !== k) { b.wrong(); rattle(b.thing); busy = true; setTimeout(() => void demo(), 1100); return; } steps.children[played.length - 1]!.classList.add("plein"); if (played.length === sequence.length) b.attempt({ type: "simon", played }); };
  const keys = [...Array(pads)].map((_, k) => h("button", { type: "button", "aria-label": `Touche ${k + 1}`, onclick: () => press(k) }, picture(tool(`touche-${k as 0 | 1 | 2 | 3 | 4}`)))), steps = h("div", { class: "goupilles" }), row = h("div", { class: "touches" }, keys); b.area.append(row, steps); b.tool.append(button("Réécouter", () => { if (!b.known()) void demo(); }, { icon: "speaker-high", look: "bleu" }));
  b.onLeave(() => { run++; }); setTimeout(() => { if (row.isConnected) void demo(); }, 500);
  return { assist: () => { const k = sequence[played.length]; if (!busy && k !== undefined) { keys[k]!.classList.add("ici"); setTimeout(() => keys[k]!.classList.remove("ici"), 900); } } };
};

export const shake: GestureView<"shake"> = (b) => {
  const { hits, noise } = b.play, s = clueSprite(b.scene.id, b.clue.id); let n = 0; const img = h("img", { src: s.src, alt: "" }), gauge = h("div", { class: "goupilles" }, [...Array(hits)].map(() => h("i")));
  const el = h("button", { type: "button", class: "a-taper", "aria-label": `Taper sur : ${b.clue.name}`, onclick: (e: MouseEvent) => { if (b.known()) return; n++; gauge.children[n - 1]?.classList.add("plein"); b.g.cue("thump"); const c = e.detail ? { x: e.clientX, y: e.clientY } : centre(el); el.style.setProperty("--r", `${(n % 2 ? 1 : -1) * (5 + n * 2)}deg`); el.classList.remove("cogne"); void el.offsetWidth; el.classList.add("cogne"); rattle(b.thing, n > hits / 2); if (n < hits) boom(overlay(), noise, "splash", c.x + (n % 2 ? 60 : -60), c.y - 50, 130 + n * 14, 420); puff(overlay(), c.x, c.y + 20, 36, n % 2 ? 50 : -50); b.attempt({ type: "shake", hits: n }); } }, img);
  b.area.append(el, gauge); return {};
};

export const catchIt: GestureView<"catch"> = (b) => {
  const { what, times } = b.play, rng = makeRng(seedFrom(b.clue.id, b.seed)), calm = b.g.calm; let n = 0, x = 50, slow = 1; const gauge = h("div", { class: "goupilles" }, [...Array(times)].map(() => h("i")));
  const el = h("button", { type: "button", class: `fuyard f-${what}`, "aria-label": "Attraper", onclick: () => grab() }, picture(tool(what))), zone = h("div", { class: "poursuite" }, el, gauge);
  const flee = () => { if (b.known()) return; let to = 8 + rng() * 84; if (Math.abs(to - x) < 24) to = (to + 45) % 84 + 8; el.style.setProperty("--s", to < x ? "1" : "-1"); x = to; el.style.left = `${x}%`; el.style.top = `${16 + rng() * 62}%`; el.style.setProperty("--t", `${rng() * 40 - 20}deg`); };
  const pace = () => (calm ? 2600 : 1050 + n * -60) * slow; let t = 0; const loop = () => { flee(); el.style.setProperty("--ms", `${calm ? 0 : pace()}ms`); t = window.setTimeout(loop, pace()); }; b.onLeave(() => clearTimeout(t));
  // Le pointeur appuyé suffit : sur une cible qui bouge, attendre le relâchement ferait tout rater.
  let just = 0; const grab = () => { if (performance.now() - just < 250 || b.known()) return; just = performance.now(); n++; gauge.children[n - 1]?.classList.add("plein"); b.g.cue("flap"); const c = centre(el); spark(overlay(), c.x, c.y, 150, "splash"); if (b.attempt({ type: "catch", caught: n })) { clearTimeout(t); el.classList.add("pris"); return; } boom(overlay(), "HOP !", "souffle", c.x, c.y - 50, 150, 500); clearTimeout(t); loop(); };
  el.addEventListener("pointerdown", grab); b.area.append(zone); requestAnimationFrame(loop); return { assist: () => { slow *= 1.7; } };
};
