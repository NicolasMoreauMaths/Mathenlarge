// L'enquête : on fouille le décor, on manipule les objets, le carnet se remplit, puis le cadenas donne la mission.
import { clueStatus, missingFacts, missingFor, notebook, openClue } from "../engine/investigation.ts";
import { answerLock, passTime, skipInvestigation, withInvestigation, type Session } from "../engine/session.ts";
import type { EscapeClue, Scene } from "../schemas/index.ts";
import { arcScreen } from "./arcs.ts";
import { clueSprite, place, preload, support, ui } from "./art.ts";
import { benchScreen } from "./bench.ts";
import { button, clamp, h, icon, iconButton, steps, tidyText } from "./dom.ts";
import { examine, lines } from "./examine.ts";
import type { Game, Screen, ScreenMaker } from "./game.ts";
import { hintButton, stopwatch } from "./hints.ts";
import { openWords, topBar } from "./hud.ts";
import { keep } from "./play.ts";
import { centre, overlay, scatter, shock } from "./effects.ts";
import { bubble, drawBubble, pow } from "./bubbles.ts";
import { bigField } from "./pad.ts";
import { byFinger, phone } from "./phone.ts";

export const searchScreen = (scene: Scene, start: Session): ScreenMaker => (g: Game): Screen => {
  let s = start; const arc = g.arcOf(scene), costume = scene.stage.actors.find((a) => a.sprite === "hero")?.costume ?? "héros";
  const set = (n: Session) => { s = n; keep(g, s); };
  g.darken(g.arcOf(scene)); g.audio.setMood("investigation"); g.audio.playBackdrop(scene.search_backdrop);
  void preload([...new Set(scene.escape_clues.map((c) => support(c.kind)))]);
  const stop = stopwatch((t) => { s = passTime(s, t); });

  const spots = scene.escape_clues.map((c) => {
    const i = clueSprite(scene.id, c.id), cx = c.hotspot.x + c.hotspot.w / 2, cy = c.hotspot.y + c.hotspot.h / 2;
    const el = h("button", { type: "button", class: "objet", "data-tip": "clue", style: { left: `${c.hotspot.x}%`, top: `${c.hotspot.y}%`, width: `${c.hotspot.w}%`, height: `${c.hotspot.h}%` }, onclick: () => touch(c) },
      h("img", { src: i.src, alt: "", style: { left: `${50 + (i.x / 16) * (10000 / c.hotspot.w)}%`, width: `${(i.w / 16) * (10000 / c.hotspot.w)}%`, top: `${50 + (i.y / 9) * (10000 / c.hotspot.h)}%` } }), h("span", { class: "nom" }), h("i", { class: "etat" }));
    void cx; void cy; return { c, el };
  });
  const picture = h("div", { class: "lieu" }, h("img", { class: "fond", src: place(scene.search_backdrop), alt: "" }), h("i", { class: "nuit" }), spots.map((x) => x.el));
  const torch = byFinger ? torchlight() : null;
  const count = h("b"), notes = button(h("span", null, "Carnet ", count), () => spread(false), { tip: "notebook", cls: "dock", key: "C" }); notes.prepend(h("img", { src: ui("carnet"), alt: "" }));
  const lockImg = h("img", { src: ui("cadenas"), alt: "" }), lock = button("Cadenas", () => spread(true), { tip: "lock", cls: "dock", key: "V" }); lock.prepend(lockImg);
  const speech = bubble("speech", tidyText(g.hero.lines.investigate)), guide = h("div", { class: "heros-coin" }, g.face("hero", costume, "réfléchit"), speech);

  /** Au doigt, on tient une lampe : la lumière tombe au-dessus du doigt, et ce qu'elle a touché reste visible. */
  function torchlight() {
    const hand = h("i", { class: "torche" }, icon("flashlight")), order = h("p", { class: "ordre" }, icon("hand-pointing"), h("span")); let at = { x: 50, y: 56 }, raf = 0, idle = 0, t0 = performance.now(), used = false;
    picture.classList.add("noire"); picture.append(hand, order); const left = () => spots.filter((q) => !q.el.classList.contains("vu"));
    const tell = () => { const n = left().length; order.lastElementChild!.textContent = used ? `Encore ${n} à éclairer` : "Glisse ton doigt : tu tiens la lampe !"; order.hidden = n === 0; picture.classList.toggle("allumee", n === 0); };
    const see = (c: EscapeClue, el: HTMLElement, quiet = false) => { if (el.classList.contains("vu")) return; el.classList.add("vu"); if (!quiet) { g.cue("safe_near"); el.classList.add("trouve-lampe"); } tell(); void c; };
    const aim = (x: number, y: number, seek: boolean) => {
      at = { x: clamp(x, 0, 100), y: clamp(y, 0, 100) }; picture.style.setProperty("--mx", `${at.x}%`); picture.style.setProperty("--my", `${at.y}%`); if (!seek) return;
      for (const { c, el } of spots) { const dx = Math.max(0, Math.abs(at.x - c.hotspot.x - c.hotspot.w / 2) - c.hotspot.w * 0.3) * 16, dy = Math.max(0, Math.abs(at.y - c.hotspot.y - c.hotspot.h / 2) - c.hotspot.h * 0.3) * 9; if (Math.hypot(dx, dy) < 170) see(c, el); }
    };
    const follow = (e: PointerEvent) => { const r = picture.getBoundingClientRect(); aim(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top - Math.min(44, r.height * 0.12)) / r.height) * 100, true); };
    // Tant que personne n'a pris la lampe, elle montre toute seule le geste à faire.
    const demo = () => { if (used) return; const t = (performance.now() - t0) / 1000; if (!g.calm) aim(50 + Math.sin(t * 1.1) * 24, 54 + Math.sin(t * 2.2) * 12, false); raf = requestAnimationFrame(demo); };
    const nudge = () => { clearTimeout(idle); picture.classList.remove("cherche"); idle = window.setTimeout(() => picture.classList.add("cherche"), 9000); };
    picture.addEventListener("pointerdown", (e) => { if (!used) { used = true; cancelAnimationFrame(raf); picture.classList.add("tenue"); } follow(e); tell(); nudge(); });
    picture.addEventListener("pointermove", (e) => { if (e.buttons || e.pressure) { follow(e); nudge(); } });
    for (const { c, el } of spots) if (clueStatus(scene, s.investigation, c.id) !== "closed" && s.investigation.opened.includes(c.id)) see(c, el, true); if (left().length < spots.length) { used = true; picture.classList.add("tenue"); }
    aim(at.x, at.y, false); tell(); demo(); nudge(); return { stop: () => { cancelAnimationFrame(raf); clearTimeout(idle); } };
  }

  function paint(): void {
    for (const { c, el } of spots) { const st = clueStatus(scene, s.investigation, c.id); el.dataset.etat = st; el.querySelector(".nom")!.textContent = c.name; el.setAttribute("aria-label", `${c.name}${{ sealed: ", encore fermé", closed: "", opened: ", à terminer", understood: ", compris" }[st]}`); el.querySelector(".etat")!.replaceChildren(...(st === "understood" ? [icon("check")] : st === "sealed" ? [icon("lock-key")] : st === "opened" ? [icon("question")] : [])); }
    count.textContent = `${s.investigation.understood.length}/${scene.escape_clues.length}`;
    const ready = missingFacts(scene, s.investigation).length === 0; lock.classList.toggle("pret", ready && !s.investigation.unlocked);
  }
  const talk = (t: string) => { speech.querySelector("p")!.textContent = g.text(t); requestAnimationFrame(() => drawBubble(speech, { x: -16, y: speech.offsetHeight * 0.7 })); guide.classList.remove("muet"); clearTimeout(quiet); quiet = window.setTimeout(() => guide.classList.add("muet"), 6000); }; let quiet = 0;

  function touch(c: EscapeClue): void {
    if (torch && !spots.find((x) => x.c === c)!.el.classList.contains("vu")) return;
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
    if (field) { if (u.lock === "number") { if (phone) { field.readOnly = true; field.inputMode = "none"; } } else bigField(field, { label: g.text(u.prompt), number: false, dialog: (e, name) => g.dialog(e, { label: name, cls: "haut", bare: true }), done: (v) => { field.value = v; if (v.trim()) answer(v); } }); }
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
  const el = h("main", { class: "ecran-enquete avec-barre", style: { "--decor": `url(${place(scene.search_backdrop)})` } }, topBar(g, { back: { label: "Quitter la scène", go: back }, title: tidyText(scene.title), sub: steps("enquête"), right: [g.isDone(scene) && button("Passer l'enquête", skip, { icon: "skip-forward" }), !phone && iconButton("book-open", "Lexique", () => openWords(g)), hintButton(g, scene, () => s, set)] }),
    h("div", { class: "contenu", onpointermove: (e: PointerEvent) => { if (torch) return; const r = picture.getBoundingClientRect(); picture.style.setProperty("--mx", `${clamp(((e.clientX - r.left) / r.width) * 100, -10, 110)}%`); picture.style.setProperty("--my", `${clamp(((e.clientY - r.top) / r.height) * 100, -10, 110)}%`); } }, picture), h("footer", { class: "dock-barre" }, guide, notes, lock));
  paint();
  return { el, back, leave: () => { stop(); torch?.stop(); clearTimeout(quiet); if (s.phase !== "done") keep(g, s); }, ready: () => { talk(g.hero.lines.investigate); g.tip("search"); }, key: (e) => { const k = e.key.toLowerCase(); if (k === "escape") { back(); return true; } if (k === "c") { spread(false); return true; } if (k === "v") { spread(true); return true; } if (k === "i") { (el.querySelector(".indice") as HTMLElement).click(); return true; } if (k === "m") { (el.querySelector(".son") as HTMLElement | null)?.click(); return true; } } };
};
