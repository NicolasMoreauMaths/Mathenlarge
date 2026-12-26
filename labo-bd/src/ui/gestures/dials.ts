// Les boutons à tourner : décodeur, radio, coffre, manivelle, cache à trous.
import { grilleHoles, grilleRead } from "../../engine/gestures.ts";
import { decodeWith } from "../../engine/investigation.ts";
import { makeRng, seedFrom } from "../../engine/rng.ts";
import { tool } from "../art.ts";
import { button, clamp, h, icon, iconButton } from "../dom.ts";
import { centre, overlay, shake, spark } from "../effects.ts";
import { picture, settle, spinner, type GestureView } from "./kit.ts";

export const decode: GestureView<"decode"> = (b) => {
  const { play: i, g } = b, coded = h("p", { class: "code" }, i.coded), read = h("p", { class: "clair", "aria-live": "polite" });
  b.area.append(h("div", { class: "decodeur" }, coded, icon("arrow-fat-down"), read));
  if (i.cipher.type === "mirror") {
    const paint = (q: number) => { const t = decodeWith(i.coded, i.cipher), n = Math.round(q * t.length); read.textContent = t.slice(0, n) + "·".repeat(t.length - n); };
    const bar = h("input", { type: "range", min: 0, max: 100, value: b.known() ? 100 : 0, "aria-label": "Glisser le miroir", oninput: () => { const q = Number(bar.value) / 100; g.cue("dial_tick"); paint(q); if (q >= 0.97) b.attempt({ type: "decode", text: read.textContent! }); } }); paint(b.known() ? 1 : 0); b.tool.append(h("label", { class: "miroir" }, h("span", null, "Glisse le miroir sur le message"), bar)); return;
  }
  const spec = i.cipher, letters = spec.type === "caesar"; let shift = b.known() ? spec.shift : (spec.shift + 9) % 26; const show = h("b"), stop = settle(b, 550, () => b.attempt({ type: "decode", text: read.textContent! }));
  const paint = () => { read.textContent = decodeWith(i.coded, { ...spec, shift } as typeof spec); show.textContent = letters ? (shift ? `A devient ${String.fromCharCode(65 + shift)}` : "A reste A") : `A = ${1 + shift}`; wheel.style.setProperty("--a", `${(shift * -360) / 26}deg`); };
  const wheel = h("div", { class: "roue", "aria-hidden": "true" }, [...Array(26)].map((_, k) => h("i", { style: { "--k": k } }, letters ? String.fromCharCode(65 + k) : String(k + 1)))), turn = (d: number) => { if (b.known()) return; shift = (shift + d + 26) % 26; g.cue("dial_tick"); paint(); stop.touch(); };
  b.tool.append(h("div", { class: "cadran" }, iconButton("arrow-left", "Tourner la roue vers la gauche", () => turn(-1), { look: "bleu" }), h("div", { class: "fenetre" }, h("i", { class: "repere" }), wheel, show), iconButton("arrow-right", "Tourner la roue vers la droite", () => turn(1), { look: "bleu" }))); b.tool.addEventListener("wheel", (e) => { e.preventDefault(); turn(Math.sign(e.deltaY)); }, { passive: false }); paint();
};

const NOISE = [..."#%~*¤§=+/<>"];
export const tune: GestureView<"tune"> = (b) => {
  const { min, max, step, target, unit, hidden_text } = b.play, n = Math.round((max - min) / step), goal = Math.round((target - min) / step), rng = makeRng(seedFrom(b.clue.id, b.seed)), said = b.g.text(hidden_text), order = [...said].map(() => rng());
  // On part loin de la bonne fréquence.
  let at = goal > n / 2 ? Math.round(n * 0.06) : Math.round(n * 0.94), rest = 0; const fr = (k: number) => String(Math.round((min + k * step) * 100) / 100).replace(".", ",");
  const heard = h("p", { class: "entendu", "aria-live": "off" }), needle = h("i", { class: "aiguille" }), read = h("b"), knob = h("button", { type: "button", class: "tourne", "aria-label": "Bouton de réglage : tourne-le, ou utilise les flèches" }, picture(tool("bouton"))), bars = h("div", { class: "ondes", "aria-hidden": "true" }, [...Array(28)].map(() => h("i")));
  const paint = () => { const far = Math.min(1, Math.abs(at - goal) / Math.max(4, n * 0.22)); heard.textContent = [...said].map((c, k) => (c === " " || order[k]! >= (at === goal ? 0 : 0.18 + far * 0.8) ? c : NOISE[(k * 7 + at * 3) % NOISE.length])).join(""); heard.classList.toggle("net", at === goal); needle.style.left = `${(at / n) * 100}%`; read.textContent = `${fr(at)} ${unit}`; knob.style.setProperty("--a", `${-140 + (280 * at) / n}deg`); [...bars.children].forEach((x, k) => (x as HTMLElement).style.setProperty("--v", String(at === goal ? 0.35 + 0.55 * Math.abs(Math.sin(k * 0.7)) : 0.1 + ((k * 37 + at * 53) % 17) / 17 * (0.35 + far * 0.6)))); };
  const stop = settle(b, 600, () => b.attempt({ type: "tune", value: min + at * step })), set = (k: number) => { const v = clamp(Math.round(k), 0, n); if (v === at || b.known()) return; at = v; b.g.cue(at === goal ? "safe_near" : "static"); paint(); stop.touch(); };
  spinner(knob, (deg) => { rest += (deg / 280) * n * 0.8; const k = Math.trunc(rest) || (Math.abs(deg) >= 15 ? Math.sign(deg) : 0); if (k) { rest = 0; set(at + k); } });
  const band = h("div", { class: "graduations" }, [...Array(11)].map((_, k) => h("span", { style: { left: `${k * 10}%` } }, k % 2 ? "" : fr(Math.round((k / 10) * n)))), needle); band.addEventListener("pointerdown", (e) => { band.setPointerCapture(e.pointerId); }); for (const t of ["pointerdown", "pointermove"] as const) band.addEventListener(t, (e) => { if (e.buttons || t === "pointerdown") { const r = band.getBoundingClientRect(); set(((e.clientX - r.left) / r.width) * n); } });
  b.area.append(h("div", { class: "poste" }, h("div", { class: "haut-parleur" }, bars, heard), h("div", { class: "reglage" }, iconButton("arrow-left", "Un cran en arrière", () => set(at - 1), { look: "bleu" }), h("div", null, band, read), iconButton("arrow-right", "Un cran en avant", () => set(at + 1), { look: "bleu" }), knob))); paint();
  return { assist: () => set(at + Math.sign(goal - at) * Math.max(1, Math.ceil(Math.abs(goal - at) / 2))) };
};

export const safe: GestureView<"safe"> = (b) => {
  const { size, stops } = b.play; let at = stops[0]! > size / 2 ? 2 : Math.floor(size * 0.7), k = 0, rest = 0, turnTotal = (-at * 360) / size, near = false; const got: number[] = [];
  const dist = () => { const d = Math.abs(at - stops[k]!); return Math.min(d, size - d); };
  const face = h("div", { class: "disque" }, picture(tool("cadran")), [...Array(size)].map((_, q) => h("i", { style: { rotate: `${(q * 360) / size}deg` } }, q % (size > 24 ? 5 : 2) === 0 ? h("b", null, String(q)) : h("s")))), dial = h("button", { type: "button", class: "cadran-coffre", "aria-label": `Cadran du coffre, sur ${at}` }, face), lights = stops.map(() => h("i", { class: "goupille" })), bars = h("div", { class: "ondes", "aria-hidden": "true" }, [...Array(18)].map(() => h("i"))), read = h("b", { class: "nombre" });
  const paint = () => { const v = got.length === stops.length ? 1 : Math.max(0.06, 1 - dist() / (size * 0.22)); [...bars.children].forEach((x, q) => (x as HTMLElement).style.setProperty("--v", String(v * (0.45 + 0.55 * Math.abs(Math.sin(q * 1.3 + at)))))); bars.classList.toggle("fort", v > 0.98); face.style.rotate = `${turnTotal}deg`; read.textContent = String(at); dial.setAttribute("aria-label", `Cadran du coffre, sur ${at}`); lights.forEach((l, q) => l.classList.toggle("ouverte", q < got.length)); };
  const stop = settle(b, 520, () => { if (b.known() || got.length === stops.length || dist() !== 0) return; got.push(at); k++; b.g.cue("safe_drop"); shake(b.thing, true); const c = centre(lights[got.length - 1]!); spark(overlay(), c.x, c.y, 120, "metal"); if (got.length === stops.length) b.attempt({ type: "safe", stops: got }); else { near = false; b.tell(`${got.length === 1 ? "Un premier déclic" : "Encore un déclic"} ! ${got.length} sur ${stops.length}.`); } paint(); });
  const move = (d: number) => { if (b.known() || !d) return; const was = dist(); at = (((at + d) % size) + size) % size; turnTotal -= (d * 360) / size; const now = dist(); b.g.cue(now <= Math.max(1, size * 0.08) ? "safe_near" : "dial_tick"); if (now === 0) near = true; else if (near && now > was && now >= 3) { near = false; b.wrong(); } paint(); stop.touch(); };
  spinner(dial, (deg) => { rest -= deg; const d = Math.trunc(rest / (360 / size)) || (Math.abs(deg) === 15 ? -Math.sign(deg) : 0); if (d) { rest = Math.abs(deg) === 15 ? 0 : rest % (360 / size); move(Math.abs(deg) === 15 ? -d : d); } });
  b.area.append(h("div", { class: "coffre" }, h("div", { class: "cadran-boite" }, h("i", { class: "repere" }), dial), h("div", { class: "oreille" }, bars, h("div", { class: "goupilles" }, lights), h("div", { class: "crans" }, iconButton("arrow-left", "Un cran en arrière", () => move(-1), { look: "bleu" }), read, iconButton("arrow-right", "Un cran en avant", () => move(1), { look: "bleu" }))))); paint();
  return { assist: () => { let d = stops[k]! - at; if (Math.abs(d) > size / 2) d -= Math.sign(d) * size; move(Math.sign(d) * Math.max(d ? 1 : 0, Math.ceil(Math.abs(d) / 2))); if (!d) stop.touch(); } };
};

export const crank: GestureView<"crank"> = (b) => {
  const { turns, start = 0, per_turn, counter } = b.play; let deg = 0, whole = 0; const value = h("b", null, String(start)), wheel = h("button", { type: "button", class: "manivelle", "aria-label": "Manivelle à tourner" }, picture(tool("manivelle"))), drops = h("div", { class: "ondes", "aria-hidden": "true" }, [...Array(turns)].map(() => h("i")));
  const turn = (d: number) => { if (b.known()) return; deg = Math.max(0, deg + d); wheel.style.rotate = `${deg}deg`; const n = Math.min(turns, Math.floor(deg / 360 + 1e-6)); if (Math.floor((deg - d) / 60) !== Math.floor(deg / 60)) b.g.cue("gear"); if (n <= whole) return; whole = n; b.g.cue("weight"); value.textContent = String(start + whole * (per_turn ?? 1)); value.classList.remove("bond"); void value.offsetWidth; value.classList.add("bond"); [...drops.children].forEach((x, k) => x.classList.toggle("plein", k < whole)); const c = centre(value); spark(overlay(), c.x, c.y, 110, "splash"); b.attempt({ type: "crank", turns: whole }); };
  spinner(wheel, turn, 45); b.area.append(h("div", { class: "treuil" }, h("div", { class: "socle" }, picture(tool("socle")), wheel), h("div", { class: "cadran-lu" }, h("small", null, counter ?? "Tours"), value, drops))); b.tool.append(button("Tourner", () => turn(90), { icon: "arrow-clockwise", look: "bleu", big: true }));
  return { assist: () => turn(360) };
};

export const grille: GestureView<"grille"> = (b) => {
  const p = b.play, n = p.rows.length; let q = 0, deg = 0; const holes = new Set(p.holes.map(([r, c]) => r * n + c)), read = h("p", { class: "clair" });
  const mask = h("div", { class: "cache" }, [...Array(n * n)].map((_, k) => h("i", { class: holes.has(k) ? "trou" : "" }))), board = h("div", { class: "carre", style: { "--n": n } }, h("div", { class: "lettres" }, [...p.rows.join("")].map((l) => h("span", null, l))), mask);
  const stop = settle(b, 700, () => b.attempt({ type: "grille", turn: q })), paint = () => { mask.style.rotate = `${deg}deg`; read.textContent = grilleRead(p, q); void grilleHoles; };
  const turn = (d: number) => { if (b.known()) return; q = (q + d + 4) % 4; deg += d * 90; b.g.cue("gear"); paint(); stop.touch(); };
  board.addEventListener("click", () => turn(1)); b.area.append(h("div", { class: "a-trous" }, board, h("div", null, h("small", null, "Dans les trous :"), read, h("div", { class: "crans" }, iconButton("arrow-counter-clockwise", "Tourner le cache vers la gauche", () => turn(-1), { look: "bleu" }), iconButton("arrow-clockwise", "Tourner le cache vers la droite", () => turn(1), { look: "bleu" }))))); paint();
  return { assist: () => { if (q !== p.turn) turn(1); } };
};
