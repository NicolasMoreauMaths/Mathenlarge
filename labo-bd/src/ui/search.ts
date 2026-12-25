// L'enquête : on fouille le décor, on manipule les objets, le carnet se remplit, puis le cadenas donne la mission.
import { clueStatus, decodeWith, missingFacts, missingFor, notebook, openClue, shuffledPieces, tryGesture, type Gesture } from "../engine/investigation.ts";
import { answerLock, passTime, skipInvestigation, withInvestigation, type Session } from "../engine/session.ts";
import type { EscapeClue, Scene } from "../schemas/index.ts";
import { arcScreen } from "./arcs.ts";
import { clueSprite, place, preload, support, ui } from "./art.ts";
import { benchScreen } from "./bench.ts";
import { button, clamp, h, icon, iconButton, steps, tidyText, type Kid } from "./dom.ts";
import type { Game, Screen, ScreenMaker } from "./game.ts";
import { hintButton, stopwatch } from "./hints.ts";
import { openWords, topBar } from "./hud.ts";
import { keep } from "./play.ts";
import { centre, overlay, scatter, shock, spark } from "./effects.ts";
import { bubble, drawBubble, pow } from "./bubbles.ts";

const DO = { inspect: "", flip: "Retourne-le !", lamp: "De l'encre invisible ? Promène la lampe.", assemble: "Remets les morceaux dans l'ordre.", decode: "Un message codé." } as const;
/** Les lignes d'une affiche sont séparées par une barre dans les données. */
const lines = (g: Game, s: string): Kid => s.split(/\s*[|/]\s+/).length > 2 ? h("span", { class: "vers" }, s.split(/\s*[|/]\s+/).map((x) => h("span", null, g.text(x)))) : g.text(s);

export const searchScreen = (scene: Scene, start: Session): ScreenMaker => (g: Game): Screen => {
  let s = start; const arc = g.arcOf(scene), costume = scene.stage.actors.find((a) => a.sprite === "hero")?.costume ?? "héros";
  const set = (n: Session) => { s = n; keep(g, s); };
  g.audio.setMood("investigation"); g.audio.playBackdrop(scene.search_backdrop);
  void preload([...new Set(scene.escape_clues.map((c) => support(c.kind)))]);
  const stop = stopwatch((t) => { s = passTime(s, t); });

  const spots = scene.escape_clues.map((c) => {
    const i = clueSprite(scene.id, c.id), cx = c.hotspot.x + c.hotspot.w / 2, cy = c.hotspot.y + c.hotspot.h / 2;
    const el = h("button", { type: "button", class: "objet", "data-tip": "clue", style: { left: `${c.hotspot.x}%`, top: `${c.hotspot.y}%`, width: `${c.hotspot.w}%`, height: `${c.hotspot.h}%` }, onclick: () => touch(c) },
      h("img", { src: i.src, alt: "", style: { left: `${50 + (i.x / 16) * (10000 / c.hotspot.w)}%`, width: `${(i.w / 16) * (10000 / c.hotspot.w)}%`, top: `${50 + (i.y / 9) * (10000 / c.hotspot.h)}%` } }), h("span", { class: "nom" }), h("i", { class: "etat" }));
    void cx; void cy; return { c, el };
  });
  const picture = h("div", { class: "lieu" }, h("img", { class: "fond", src: place(scene.search_backdrop), alt: "" }), h("i", { class: "nuit" }), spots.map((x) => x.el));
  const count = h("b"), notes = button(h("span", null, "Carnet ", count), () => spread(false), { tip: "notebook", cls: "dock", key: "C" }); notes.prepend(h("img", { src: ui("carnet"), alt: "" }));
  const lockImg = h("img", { src: ui("cadenas"), alt: "" }), lock = button("Cadenas", () => spread(true), { tip: "lock", cls: "dock", key: "V" }); lock.prepend(lockImg);
  const speech = bubble("speech", tidyText(g.hero.lines.investigate)), guide = h("div", { class: "heros-coin" }, g.face("hero", costume, "réfléchit"), speech);

  function paint(): void {
    for (const { c, el } of spots) { const st = clueStatus(scene, s.investigation, c.id); el.dataset.etat = st; el.querySelector(".nom")!.textContent = c.name; el.setAttribute("aria-label", `${c.name}${{ sealed: ", encore fermé", closed: "", opened: ", à terminer", understood: ", compris" }[st]}`); el.querySelector(".etat")!.replaceChildren(...(st === "understood" ? [icon("check")] : st === "sealed" ? [icon("lock-key")] : st === "opened" ? [icon("question")] : [])); }
    count.textContent = `${s.investigation.understood.length}/${scene.escape_clues.length}`;
    const ready = missingFacts(scene, s.investigation).length === 0; lock.classList.toggle("pret", ready && !s.investigation.unlocked);
  }
  const talk = (t: string) => { speech.querySelector("p")!.textContent = g.text(t); requestAnimationFrame(() => drawBubble(speech, { x: -16, y: speech.offsetHeight * 0.7 })); guide.classList.remove("muet"); clearTimeout(quiet); quiet = window.setTimeout(() => guide.classList.add("muet"), 6000); }; let quiet = 0;

  function touch(c: EscapeClue): void {
    if (clueStatus(scene, s.investigation, c.id) === "sealed") { const need = missingFor(scene, s.investigation, c.id).map((id) => scene.escape_clues.find((x) => x.id === id)!.name).join(" et "); g.cue("block_bad"); talk(`Impossible pour l'instant. Je dois d'abord comprendre : ${need}.`); return; }
    const first = clueStatus(scene, s.investigation, c.id) === "closed"; set(withInvestigation(s, openClue(scene, s.investigation, c.id))); g.cue("clue_open"); const c0 = centre(spots.find((x) => x.c === c)!.el); shock(overlay(), c0.x, c0.y, 260); paint();
    examine(g, scene, c, () => s, set, first, () => { paint(); const inv = s.investigation; if (inv.understood.includes(c.id) && c.decoy && first) talk("Rien d'utile là-dedans... mais c'est bon à savoir."); if (missingFacts(scene, inv).length === 0 && !inv.unlocked) { talk("J'ai tout ce qu'il me faut. Au cadenas !"); g.tip("lock"); } else if (inv.opened.length) g.tip("notebook"); });
  }

  // Le carnet ouvert : à gauche ce qu'on sait, à droite le cadenas. Tout reste sous les yeux.
  function spread(toLock: boolean): void {
    g.cue("page_turn"); g.coach.hide(); const u = scene.unlock, known = notebook(scene, s.investigation), by = scene.escape_clues.filter((c) => s.investigation.opened.includes(c.id));
    const left = h("div", { class: "page-g" }, h("h2", null, "Ce que je sais"), by.length ? h("ul", null, by.map((c) => { const f = known.filter((x) => x.clue === c.id), again = !s.investigation.understood.includes(c.id); return h("li", null, h("button", { type: "button", title: `Revoir : ${c.name}`, onclick: () => { g.closeDialog(); touch(c); } }, h("img", { src: clueSprite(scene.id, c.id).src, alt: "" })), h("div", null, h("small", null, c.name), f.map((x) => h("p", null, lines(g, x.evidence))), again ? h("p", { class: "note" }, "Il reste un geste à faire.") : !f.length && h("p", { class: "note" }, "Rien d'utile pour la mission."))); })) : h("p", null, "Rien pour l'instant. Touche les objets du décor."), by.length < scene.escape_clues.length && h("p", { class: "note" }, `Encore ${scene.escape_clues.length - by.length} à trouver.`));
    const note = h("p", { class: "retour", role: "status" });
    const tell = (t: string, bad = true) => { note.textContent = g.text(t); note.className = `retour ${bad ? "non" : "oui"}`; right.classList.remove("tremble"); void right.offsetWidth; if (bad) right.classList.add("tremble"); };
    const answer = (v: string | number) => {
      const r = answerLock(scene, s, v); set(r.session);
      if (r.result === "open") { g.cue("lock_open"); opened(); return; }
      g.cue("lock_wrong"); tell({ wrong: u.wrong, repeated: "Tu as déjà essayé cette réponse. Relis ton carnet.", empty: "Écris d'abord une réponse.", missing: "Il me manque encore une information. Continue à fouiller !" }[r.result]);
    };
    const field = u.lock === "choice" ? null : h("input", { type: "text", inputmode: u.lock === "number" ? "decimal" : "text", maxlength: 24, autocomplete: "off", autocapitalize: "characters", spellcheck: "false", "aria-label": "Ta réponse", autofocus: toLock, class: u.lock, onkeydown: (e: KeyboardEvent) => { if (e.key === "Enter") { e.preventDefault(); if (!e.repeat) answer(field!.value); } }, oninput: () => { g.cue("dial_tick"); note.textContent = ""; } });
    const pad = u.lock === "number" ? h("div", { class: "pave" }, [..."123456789", "−", "0", "⌫"].map((k) => k === "−" && scene.stage.view.x_min >= 0 ? h("span") : h("button", { type: "button", class: "btn b-papier", "aria-label": k === "⌫" ? "Effacer" : k, onclick: () => { g.cue("dial_tick"); field!.value = k === "⌫" ? field!.value.slice(0, -1) : field!.value + k; note.textContent = ""; } }, k === "⌫" ? icon("backspace") : k))) : null;
    const right = h("div", { class: "page-d" }, h("h2", null, h("img", { src: ui("cadenas"), alt: "" }), "Le cadenas"), h("p", { class: "question" }, g.text(u.prompt)), u.lock === "choice" ? h("div", { class: "choix" }, u.choices!.map((c, i) => h("button", { type: "button", class: "btn b-bleu", autofocus: toLock && i === 0, onclick: () => answer(c) }, h("span", null, g.text(c))))) : h("div", { class: "reponse" }, field, pad, button("Ouvrir", () => answer(field!.value), { look: "jaune", big: true, icon: "lock-key" })), note);
    const box = h("div", { class: "carnet-ouvert" }, left, right); g.dialog(box, { label: "Carnet et cadenas", cls: "sombre" });
    function opened(): void {
      paint(); lockImg.src = ui("cadenas-ouvert"); box.classList.add("ouvert"); const words = scene.new_words;
      const go = button("À l'atelier !", () => void g.go(benchScreen(scene, s), { word: "CLIC !" }), { look: "jaune", big: true, icon: "arrow-right" });
      right.replaceChildren(h("div", { class: "ouverture" }, pow("", "splash", 3), h("img", { src: ui("cadenas-ouvert"), alt: "" }), pow("CLIC !", "metal", 5)), h("h2", null, "Ouvert ! Ta mission"), h("p", { class: "mission" }, g.text(u.mission)), words.length ? h("div", { class: "mots-neufs" }, words.map((w) => h("p", null, h("b", null, w.word), " : ", g.text(w.meaning)))) : "", go); go.focus(); const c1 = centre(right.firstElementChild!); scatter(overlay(), c1.x, c1.y, 20, 300);
    }
  }
  const skip = () => { set(skipInvestigation(s)); void g.go(benchScreen(scene, s)); }, back = () => void g.go(arcScreen(arc));
  const el = h("main", { class: "ecran-enquete avec-barre", style: { "--decor": `url(${place(scene.search_backdrop)})` } }, topBar(g, { back: { label: "Quitter la scène", go: back }, title: tidyText(scene.title), sub: steps("enquête"), right: [g.isDone(scene) && button("Passer l'enquête", skip, { icon: "skip-forward" }), iconButton("book-open", "Lexique", () => openWords(g)), hintButton(g, scene, () => s, set)] }),
    h("div", { class: "contenu", onpointermove: (e: PointerEvent) => { const r = picture.getBoundingClientRect(); picture.style.setProperty("--mx", `${clamp(((e.clientX - r.left) / r.width) * 100, -10, 110)}%`); picture.style.setProperty("--my", `${clamp(((e.clientY - r.top) / r.height) * 100, -10, 110)}%`); } }, picture), h("footer", { class: "dock-barre" }, guide, notes, lock));
  paint();
  return { el, back, leave: () => { stop(); clearTimeout(quiet); if (s.phase !== "done") keep(g, s); }, ready: () => { talk(g.hero.lines.investigate); g.tip("search"); }, key: (e) => { const k = e.key.toLowerCase(); if (k === "escape") { back(); return true; } if (k === "c") { spread(false); return true; } if (k === "v") { spread(true); return true; } if (k === "i") { (el.querySelector(".indice") as HTMLElement).click(); return true; } if (k === "m") { (el.querySelector(".son") as HTMLElement).click(); return true; } } };
};

/** Un objet en gros plan, à lire et à manipuler. */
function examine(g: Game, scene: Scene, c: EscapeClue, get: () => Session, set: (s: Session) => void, first: boolean, closed: () => void): void {
  const i = c.interaction, known = () => get().investigation.understood.includes(c.id), status = h("p", { class: "consigne", role: "status" });
  const attempt = (x: Gesture): boolean => { if (known()) return true; const r = tryGesture(scene, get().investigation, c.id, x, g.content.rules); if (r.ok) { set(withInvestigation(get(), r.inv)); g.cue("gesture_ok"); done(); } return r.ok; };
  const done = () => { box.classList.add("compris"); if (shownOnce) { const c1 = centre(status); spark(overlay(), c1.x, c1.y - 10, 150, "eclair"); } shownOnce = true; status.replaceChildren(icon("check"), " Noté dans le carnet"); ok.hidden = false; ok.focus({ preventScroll: true }); };
  let shownOnce = !known(); const ok = button("Ranger", () => g.closeDialog(), { look: "jaune", big: true, icon: "notebook" }), text = h("p", { class: "ecrit" }, lines(g, c.text)), front = h("div", { class: "face avant" }, h("h2", null, tidyText(c.name)), text), tool = h("div", { class: "geste", "data-tip": "gesture" });
  const thing = h("div", { class: `gros-objet s-${c.kind}`, style: { "--support": `url(${support(c.kind)})` } }, front);
  if (i.type === "flip") {
    const turn = () => { g.cue("clue_flip"); thing.classList.toggle("retourne"); if (thing.classList.contains("retourne")) setTimeout(() => attempt({ type: "flip" }), g.calm ? 0 : 420); };
    thing.append(h("div", { class: "face dos" }, h("h2", null, "Au dos"), h("p", { class: "ecrit main" }, lines(g, i.back_text)))); thing.addEventListener("click", turn); thing.classList.add("tournable"); tool.append(button("Retourner", turn, { icon: "arrows-clockwise", look: "bleu", big: true }));
    if (known()) thing.classList.add("retourne");
  } else if (i.type === "lamp") {
    const N = 14, M = 5, lit = new Set<number>(), secret = h("p", { class: "secret" }, g.text(i.hidden_text)), zone = h("div", { class: "encre", tabindex: 0, role: "application", "aria-label": "Zone à éclairer : promène la lampe avec la souris, le doigt ou les flèches" }, secret, h("i", { class: "halo" }), h("span", { class: "part" })); let px = 0.5, py = 0.5;
    const shine = (x: number, y: number) => {
      if (known()) return; px = clamp(x, 0, 1); py = clamp(y, 0, 1); zone.style.setProperty("--lx", `${px * 100}%`); zone.style.setProperty("--ly", `${py * 100}%`); const r = zone.getBoundingClientRect(), R = r.height * 0.42, before = lit.size;
      for (let k = 0; k < N * M; k++) { const cx = ((k % N) + 0.5) / N, cy = (Math.floor(k / N) + 0.5) / M; if (Math.hypot((cx - px) * r.width, (cy - py) * r.height) < R) lit.add(k); }
      if (lit.size !== before) { g.cue("lamp_sweep"); (zone.querySelector(".part") as HTMLElement).style.setProperty("--q", String(Math.min(1, lit.size / (N * M) / g.content.rules.investigation.lamp_share))); if (attempt({ type: "lamp", share: lit.size / (N * M) })) zone.classList.add("tout"); }
    };
    zone.addEventListener("pointermove", (e) => { const r = zone.getBoundingClientRect(); shine((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }); zone.addEventListener("pointerdown", (e) => { const r = zone.getBoundingClientRect(); shine((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
    zone.addEventListener("keydown", (e) => { const d = ({ ArrowLeft: [-0.09, 0], ArrowRight: [0.09, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] } as Record<string, [number, number]>)[e.key]; if (d) { shine(px + d[0], py + d[1]); e.preventDefault(); } });
    zone.dataset.tip = "gesture"; front.append(zone); if (known()) zone.classList.add("tout");
  } else if (i.type === "assemble") {
    let order = known() ? i.pieces.map((_, k) => k) : shuffledPieces(c, get().seed); const list = h("ol", { class: "bandes-papier", "data-tip": "gesture" });
    const move = (from: number, to: number) => { if (to < 0 || to >= order.length || from === to || known()) return; const next = [...order]; next.splice(to, 0, next.splice(from, 1)[0]!); order = next; g.cue("block_snap"); draw(); (list.children[to]?.querySelector("button") as HTMLElement | null)?.focus({ preventScroll: true }); attempt({ type: "assemble", order }); draw(); };
    const draw = () => list.replaceChildren(...order.map((p, k) => {
      const li = h("li", { style: { "--k": p } }, h("span", null, g.text(i.pieces[p]!)), !known() && h("span", { class: "fl" }, h("button", { type: "button", "aria-label": "Monter", disabled: k === 0, onclick: () => move(k, k - 1) }, icon("caret-up")), h("button", { type: "button", "aria-label": "Descendre", disabled: k === order.length - 1, onclick: () => move(k, k + 1) }, icon("caret-down"))));
      li.addEventListener("pointerdown", (e) => { if (known() || (e.target as Element).closest("button")) return; e.preventDefault(); const y0 = e.clientY, rects = [...list.children].map((x) => x.getBoundingClientRect()); li.classList.add("prise"); li.setPointerCapture(e.pointerId); let to = k;
        const drag = (m: PointerEvent) => { li.style.translate = `0 ${m.clientY - y0}px`; const mid = rects[k]!.top + rects[k]!.height / 2 + m.clientY - y0; to = rects.reduce((best, r, q) => (Math.abs(r.top + r.height / 2 - mid) < Math.abs(rects[best]!.top + rects[best]!.height / 2 - mid) ? q : best), k); [...list.children].forEach((x, q) => { if (x !== li) (x as HTMLElement).style.translate = q > k && q <= to ? `0 ${-rects[k]!.height - 8}px` : q < k && q >= to ? `0 ${rects[k]!.height + 8}px` : ""; }); };
        const end = () => { li.removeEventListener("pointermove", drag); if (to === k) draw(); else move(k, to); }; li.addEventListener("pointermove", drag); li.addEventListener("pointerup", end, { once: true }); li.addEventListener("pointercancel", end, { once: true }); });
      return li; }));
    draw(); front.append(list);
  } else if (i.type === "decode") {
    const coded = h("p", { class: "code" }, i.coded), read = h("p", { class: "clair", "aria-live": "polite" }), mirror = i.cipher.type === "mirror";
    front.append(h("div", { class: "decodeur" }, coded, icon("arrow-fat-down"), read));
    if (mirror) { const paint = (q: number) => { const t = decodeWith(i.coded, i.cipher), n = Math.round(q * t.length); read.textContent = t.slice(0, n) + "·".repeat(t.length - n); };
      const bar = h("input", { type: "range", min: 0, max: 100, value: known() ? 100 : 0, "aria-label": "Glisser le miroir", oninput: () => { const q = Number(bar.value) / 100; g.cue("dial_tick"); paint(q); if (q >= 0.97) attempt({ type: "decode", text: read.textContent! }); } }); paint(known() ? 1 : 0); tool.append(h("label", { class: "miroir" }, h("span", null, "Glisse le miroir sur le message"), bar)); }
    else { const spec = i.cipher; let shift = known() ? (spec as { shift: number }).shift : ((spec as { shift: number }).shift + 9) % 26; const show = h("b"), letters = spec.type === "caesar"; let t = 0;
      const paint = () => { read.textContent = decodeWith(i.coded, { ...spec, shift } as typeof spec); show.textContent = letters ? (shift ? `A devient ${String.fromCharCode(65 + shift)}` : "A reste A") : `A = ${1 + shift}`; wheel.style.setProperty("--a", `${(shift * -360) / 26}deg`); };
      const wheel = h("div", { class: "roue", "aria-hidden": "true" }, [...Array(26)].map((_, k) => h("i", { style: { "--k": k } }, letters ? String.fromCharCode(65 + k) : String(k + 1)))), turn = (d: number) => { if (known()) return; shift = (shift + d + 26) % 26; g.cue("dial_tick"); paint(); clearTimeout(t); t = window.setTimeout(() => attempt({ type: "decode", text: read.textContent! }), 550); };
      tool.append(h("div", { class: "cadran" }, iconButton("arrow-left", "Tourner la roue vers la gauche", () => turn(-1), { look: "bleu" }), h("div", { class: "fenetre" }, h("i", { class: "repere" }), wheel, show), iconButton("arrow-right", "Tourner la roue vers la droite", () => turn(1), { look: "bleu" }))); tool.addEventListener("wheel", (e) => { e.preventDefault(); turn(Math.sign(e.deltaY)); }, { passive: false }); paint(); }
  }
  const box = h("div", { class: `examen ${first ? "neuf" : ""}` }, thing, tool, h("div", { class: "bas" }, status, ok));
  if (known()) { done(); } else { status.textContent = DO[i.type]; ok.hidden = true; }
  g.dialog(box, { label: c.name, cls: "sombre", closed }); if (!known()) g.tip("gesture");
}
