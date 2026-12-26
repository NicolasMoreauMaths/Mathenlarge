// L'atelier libre : on monte sa scène, on la programme, on la photographie, et on en fait une planche à garder.
import { notReady } from "../engine/judge.ts";
import { openingView, type SceneEvent } from "../engine/sandbox/events.ts";
import { pace } from "../engine/sandbox/pace.ts";
import { Playback } from "../engine/sandbox/playback.ts";
import { Sandbox } from "../engine/sandbox/sandbox.ts";
import { addActor, dropCreation, dropPhoto, movePhoto, newCreation, photoPose, removeActor, saveCreation, setActor, setPhoto, setPhotoActor, studioBlocks, studioScene, takePhoto, troupe } from "../engine/studio.ts";
import { slug } from "../content/look.ts";
import { FRAMINGS, LEVELS, POSES, type Creation, type Photo, type PhotoActor } from "../schemas/index.ts";
import { place, posesOf, propSprite } from "./art.ts";
import { BOARD, boardCells, boardImage, drawBoard, drawPhoto, loadPhotos } from "./board.ts";
import { button, clamp, h, icon, iconButton, plural, svg, tidyText } from "./dom.ts";
import { blockEditor } from "./editor.ts";
import { boom, focus, overlay, puff, scatter } from "./effects.ts";
import type { Game, Screen, ScreenMaker } from "./game.ts";
import { openWords, topBar } from "./hud.ts";
import { bigField } from "./pad.ts";
import { phone } from "./phone.ts";
import { StageView } from "./stage.ts";
import { titleScreen } from "./title.ts";

const empty = { setup: {} };
/** Porte d'entrée : la galerie, ou tout de suite une page blanche s'il n'y a encore rien. */
export const studioScreen = (g: Game): Screen => (g.profile.creations.length ? galleryScreen(g) : makeScreen(newCreation(g.content, g.profile, g.hero.id))(g));
const music = (g: Game, backdrop: string) => { g.audio.playTheme(g.content.audio.screens.title); g.audio.playBackdrop(backdrop); };

// ── La galerie ─────────────────────────────────────────────────────────────────
function galleryScreen(g: Game): Screen {
  const bank = g.content.studio; music(g, "salle-planches"); const list = h("div", { class: "galerie" }), leave = () => void g.go(titleScreen);
  function paint(): void {
    const all = g.profile.creations, full = all.length >= bank.max_creations;
    list.replaceChildren(h("button", { type: "button", class: "planche-carte neuve", disabled: full, onclick: () => { g.cue("arc_start"); void g.go(makeScreen(newCreation(g.content, g.profile, g.hero.id)), { word: "À TOI !" }); } }, h("span", { class: "feuille-blanche" }, icon("plus")), h("b", null, full ? "Galerie pleine" : "Nouvelle planche")), ...[...all].reverse().map((x) => {
      const view = h("canvas", { width: 480, height: 360 }), name = x.title || bank.untitled; void loadPhotos(g, x.photos).then(() => { if (x.photos.length) drawBoard(view, g, x, 0.36); });
      return h("div", { class: "planche-carte" }, h("button", { type: "button", class: "ouvrir", "aria-label": `Ouvrir ${name}`, onclick: () => { g.cue("page_turn"); void g.go(makeScreen(x)); } }, x.photos.length ? view : h("img", { src: place(x.backdrop), alt: "" }), h("b", null, tidyText(name)), h("small", null, x.photos.length ? plural(x.photos.length, "case") : "Pas encore de photo")),
        h("span", { class: "gestes" }, x.photos.length > 0 && iconButton("image", "Voir la planche", () => void g.go(boardScreen(x))), iconButton("trash", "Jeter cette planche", () => { g.dialog(h("div", { class: "feuille petite" }, h("h2", null, "Jeter cette planche ?"), h("p", null, tidyText(`« ${name} » disparaîtra pour toujours, avec son script et ses photos.`)), h("div", { class: "boutons" }, button("La garder", () => g.closeDialog(), { look: "jaune" }), button("Jeter", () => { g.save(dropCreation(g.profile, x.id)); g.cue("rub"); g.closeDialog(); paint(); }, { look: "rouge", icon: "trash" }))), { label: "Jeter une planche", bare: true }); })));
    }));
  }
  paint(); const el = h("main", { class: "ecran-galerie avec-barre", style: { "--decor": `url(${place("salle-planches")})` } }, topBar(g, { back: { label: "Retour", go: leave }, title: tidyText(bank.title), sub: `${plural(g.profile.creations.length, "planche")} sur ${bank.max_creations}` }), h("div", { class: "contenu" }, list));
  return { el, back: leave, key: (e) => { if (e.key === "Escape") { leave(); return true; } } };
}

// ── La fabrique ────────────────────────────────────────────────────────────────
export const makeScreen = (start: Creation): ScreenMaker => (g: Game): Screen => {
  const c = g.content, bank = c.studio, people = troupe(c, g.hero.id); let x = start, mode: "ecrire" | "jouer" = "ecrire", tab: "decor" | "troupe" | "blocs" = "decor", picked: string | null = null;
  music(g, x.backdrop); const scene = () => ({ ...studioScene(c, x, g.hero.id), available_blocks: studioBlocks(c, x) }), nameOf = (id: string) => people.find((t) => t.sprite === id)!.name;
  const store = () => g.save(saveCreation(g.profile, x));
  const frame = h("div", { class: "cadre" }); let stage!: StageView, now = scene();
  const ed = blockEditor(g, { scene: now, ast: x.ast, root: () => el, busy: () => mode !== "ecrire", changed: (ast) => { x = { ...x, ast }; now = scene(); ed.rescene(now); store(); const used = JSON.stringify(ast); if (boxes !== [...now.stage.variables, ...now.stage.lists].filter((v) => used.includes(`"${v.name}"`)).length) { mount(); stage.mark(picked); } } });

  /** Remonte la scène après un changement de décor ou de troupe. */
  function mount(): void { stage?.destroy(); stage?.el.remove(); now = scene(); ed.rescene(now); const used = JSON.stringify(x.ast), told = { ...now, stage: { ...now.stage, variables: now.stage.variables.filter((v) => used.includes(`"${v.name}"`)), lists: now.stage.lists.filter((v) => used.includes(`"${v.name}"`)) } }; boxes = told.stage.variables.length + told.stage.lists.length; stage = new StageView(g, told, openingView(now, empty)); stage.grid = grid; frame.prepend(stage.el); stage.el.addEventListener("pointerdown", (e) => hold(e)); }
  let grid = false, boxes = 0;

  // ── Déplacer et choisir quelqu'un ──
  function hold(e: PointerEvent): void {
    if (mode !== "ecrire" || e.button !== 0) return; const id = stage.under(e.clientX, e.clientY); pick(id); if (!id) return; e.preventDefault(); const a = x.actors.find((q) => q.sprite === id)!, from = stage.locate(e.clientX, e.clientY), dx = a.x - from.x, dy = a.y - from.y, v = bank.view; let moved = false; stage.el.setPointerCapture(e.pointerId); stage.el.classList.add("deplace");
    const move = (m: PointerEvent) => { const p = stage.locate(m.clientX, m.clientY), nx = clamp(p.x + dx, v.x_min + 15, v.x_max - 15), ny = clamp(p.y + dy, v.y_min + 5, v.y_max - 60); if (!moved && Math.hypot(p.x - from.x, p.y - from.y) < 4) return; moved = true; x = setActor(x, id, { x: nx, y: ny }); now = scene(); ed.rescene(now); stage.snap(openingView(now, empty)); panel(); };
    const end = () => { stage.el.removeEventListener("pointermove", move); stage.el.removeEventListener("pointerup", end); stage.el.removeEventListener("pointercancel", end); stage.el.classList.remove("deplace"); if (moved) { g.cue("block_snap"); mount(); stage.mark(id); store(); } };
    stage.el.addEventListener("pointermove", move); stage.el.addEventListener("pointerup", end); stage.el.addEventListener("pointercancel", end);
  }
  const panelBox = h("div", { class: "fiche-acteur", hidden: true });
  function pick(id: string | null): void { picked = id; stage.mark(id); if (id && ed.actor !== id) { ed.actor = id; ed.shelve(); ed.paint(); } panel(); }
  function panel(): void {
    const a = x.actors.find((q) => q.sprite === picked); panelBox.hidden = !a || mode !== "ecrire"; if (!a) return; const t = people.find((q) => q.sprite === a.sprite)!, change = (o: Partial<Creation["actors"][number]>) => { x = setActor(x, a.sprite, o); mount(); stage.mark(a.sprite); store(); panel(); };
    panelBox.replaceChildren(h("b", null, t.name), h("small", null, `x : ${a.x}   y : ${a.y}`.replaceAll("-", "−")), iconButton("arrows-clockwise", "Regarder de l'autre côté", () => { g.cue("block_pick"); change({ direction: a.direction < 0 ? 90 : -90 }); }), ...(t.costumes.length > 1 ? [iconButton("t-shirt", `Changer de costume (${a.costume})`, () => { g.cue("costume"); change({ costume: t.costumes[(t.costumes.indexOf(a.costume) + 1) % t.costumes.length]! }); })] : []), ...(x.actors.length > 1 ? [iconButton("trash", "Faire sortir", () => leaveStage(a.sprite), { look: "rouge" })] : []));
  }
  function enter(sprite: string): void {
    if (x.actors.some((a) => a.sprite === sprite)) { pick(sprite); return; } if (x.actors.length >= bank.max_actors) { g.cue("block_bad"); g.toast(`La scène est pleine : ${bank.max_actors} personnages ou objets au plus. Fais sortir quelqu'un d'abord.`); return; }
    x = addActor(c, x, sprite, g.hero.id); g.cue("costume"); mount(); store(); pick(sprite); choices(); ed.paint();
  }
  function leaveStage(sprite: string): void {
    const lines = x.ast.scripts.some((s) => s.actor === sprite && s.body.length), go = () => { x = removeActor(x, sprite); g.cue("block_trash"); const b = stage.el.getBoundingClientRect(); puff(overlay(), b.left + b.width / 2, b.top + b.height / 2, 120); picked = null; mount(); ed.restart(x.ast, now); ed.shelve(); ed.paint(); store(); panel(); choices(); };
    if (!lines) { go(); return; } g.dialog(h("div", { class: "feuille petite" }, h("h2", null, `Faire sortir ${nameOf(sprite)} ?`), h("p", null, "Ses blocs partiront avec."), h("div", { class: "boutons" }, button("Annuler", () => g.closeDialog(), { look: "jaune" }), button("Faire sortir", () => { g.closeDialog(); go(); }, { look: "rouge" }))), { label: "Faire sortir", bare: true });
  }

  // ── À gauche : décor, troupe, blocs ──
  const tabs = h("div", { class: "volets", role: "tablist", "aria-label": "Fabriquer la scène" }), shelf = h("div", { class: "choix-scene" }), levels = h("div", { class: "niveaux", role: "group", "aria-label": "Blocs proposés" }), left = h("aside", { class: "gauche" }, tabs, shelf, h("div", { class: "blocs-libres" }, levels, ed.reserve));
  function choices(): void {
    tabs.replaceChildren(...([["decor", "Décor", "tree"], ["troupe", "Troupe", "person"], ["blocs", "Blocs", "puzzle-piece"]] as const).map(([id, name, i]) => h("button", { type: "button", role: "tab", "aria-selected": String(id === tab), onclick: () => { tab = id; g.cue("ui_click"); choices(); } }, icon(i), name))); left.dataset.volet = tab;
    levels.replaceChildren(h("span", null, "Blocs jusqu'en"), ...LEVELS.map((l) => h("button", { type: "button", "aria-pressed": String(l === x.level), onclick: () => { x = { ...x, level: l }; now = scene(); ed.rescene(now); g.cue("ui_click"); store(); choices(); ed.shelve(); } }, l))); if (tab === "blocs") { ed.shelve(); return; }
    const top = shelf.scrollTop; if (tab === "decor") shelf.replaceChildren(h("div", { class: "decors" }, c.rules.backdrops.map((b) => h("button", { type: "button", class: "decor", "aria-pressed": String(b.id === x.backdrop), onclick: () => { if (b.id === x.backdrop) return; x = { ...x, backdrop: b.id }; g.cue("page_turn"); g.audio.playBackdrop(b.id); el.style.setProperty("--decor", `url(${place(b.id)})`); mount(); store(); choices(); if (picked) stage.mark(picked); } }, h("img", { src: place(b.id), alt: "", loading: "lazy" }), h("span", null, tidyText(b.name))))));
    else { const group = (title: string, list: typeof people) => [h("h3", null, title), h("div", { class: "troupe" }, list.map((t) => { const on = x.actors.some((a) => a.sprite === t.sprite); return h("button", { type: "button", class: "membre", "aria-pressed": String(on), title: on ? `${t.name} : déjà en scène` : `Faire entrer ${t.name}`, onclick: () => enter(t.sprite) }, t.person ? g.face(t.sprite, t.costumes[0]!, "neutre") : h("span", { class: "visage objet-troupe" }, h("img", { src: propSprite(t.sprite, t.costumes[0]!).src, alt: "" })), h("span", null, t.name)); }))]; const heroes = people.filter((t) => t.sprite === "hero" || c.casting.heroes.some((q) => q.id === t.sprite)); shelf.replaceChildren(...group("Héros", heroes), ...group("Alliés et vilains", people.filter((t) => t.person && !heroes.includes(t))), ...group("Objets", people.filter((t) => !t.person))); }
    shelf.scrollTop = top;
  }

  // ── Jouer ──
  let play: Playback | null = null, tape: { opening: ReturnType<typeof openingView>; events: SceneEvent[] } | null = null, paused = false, raf = 0, last = 0;
  const clock = h("input", { type: "range", class: "temps", min: 0, max: 1000, value: 0, "aria-label": "Avancement de la scène", oninput: () => { if (!play) return; pause(true); play.seek((Number(clock.value) / 1000) * play.duration); stage.snap(play.view); stage.frame(play, 0); lights(); } });
  const run = button("Lancer la scène", () => begin(), { look: "vert", big: true, icon: "play", key: "Ctrl+Entrée" }), halt = iconButton("pause", "Pause", () => { if (play?.done) show(); else pause(!paused); }, { look: "jaune", key: "Espace" }), again = iconButton("skip-back", "Revoir depuis le début", () => show(), { key: "R" }), leave = button("Retour à l'atelier", () => edit(), { icon: "wrench", look: "bleu" });
  const lights = () => ed.lights(new Set(play ? [...play.current.values()] : []));
  function pause(on: boolean): void { paused = on; halt.replaceChildren(icon(on ? "play" : "pause")); halt.title = on ? "Reprendre (Espace)" : "Pause (Espace)"; halt.setAttribute("aria-label", on ? "Reprendre" : "Pause"); }
  function begin(): void {
    if (mode === "jouer") return; if (ed.holding) ed.putBack(true); (document.activeElement as HTMLElement | null)?.blur?.(); const wrong = notReady(x.ast); if (wrong) { g.cue("block_bad"); g.toast(c.rules.notices[wrong.notice], { cls: "alerte" }); ed.showHoles(wrong.holes); return; }
    const box = new Sandbox(now, x.ast.scripts, empty, c.rules).run(); tape = { opening: box.opening, events: box.events }; if (box.notice && box.notice !== "time_up") g.toast(c.rules.notices[box.notice], { cls: "alerte" });
    ed.choose(null); mode = "jouer"; el.dataset.mode = "jouer"; panel(); stage.mark(null); g.cue("run_start"); show(true);
  }
  function show(first = false): void { play = new Playback(pace(tape!)); stage.snap(play.view); clock.value = "0"; pause(false); lights(); if (first && !g.calm) requestAnimationFrame(() => { const W = frame.clientWidth, H = frame.clientHeight, cry = g.gear.shout?.word ?? c.rewards.none.word; focus(stage.el, W / 2, H / 2, 700, "#fff"); boom(frame, cry.text, cry.style, W / 2, H / 2, Math.min(W * 0.6, H), 750); }); cancelAnimationFrame(raf); last = performance.now() + (first && !g.calm ? 650 : 0); raf = requestAnimationFrame(loop); }
  function loop(t: number): void { if (!play || mode !== "jouer") return; if (t > last) { const dt = clamp((t - last) / 1000, 0, 0.1); last = t; if (!paused && !play.done) { for (const e of play.advance(dt * g.profile.settings.speed)) { stage.react(e); g.audio.playEvent(e, []); } lights(); if (play.done) { halt.replaceChildren(icon("arrow-counter-clockwise")); halt.title = "Rejouer (Espace)"; } } stage.frame(play, dt * Math.max(1, g.profile.settings.speed)); clock.value = String(play.duration ? (play.time / play.duration) * 1000 : 1000); } raf = requestAnimationFrame(loop); }
  function edit(): void { cancelAnimationFrame(raf); play = null; mode = "ecrire"; el.dataset.mode = "ecrire"; g.cue("page_turn"); stage.snap(openingView(now, empty)); lights(); ed.paint(); panel(); }

  // ── Photos ──
  const shot = button("Photo", () => shoot(), { look: "rouge", icon: "camera", cls: "declencheur", key: "P" }), film = h("div", { class: "pellicule" }), toBoard = button("Ma planche", () => { store(); g.cue("page_turn"); void g.go(boardScreen(x), { word: "CLAP !" }); }, { look: "jaune", icon: "image", big: true });
  function shoot(): void {
    if (x.photos.length >= bank.max_photos) { g.cue("block_bad"); g.toast(`Ta pellicule est pleine : ${bank.max_photos} photos. Jettes-en une pour en prendre une autre.`); return; }
    const actors: PhotoActor[] = stage.snapshot().map((a) => { const who = g.who(a.sprite), person = people.find((t) => t.sprite === a.sprite)!.person, poses = person ? posesOf(who, a.costume) : []; return { who, outfit: a.sprite === "hero" && a.costume === "héros" ? g.gear.outfit?.id ?? null : null, costume: a.costume, pose: person ? photoPose(a.moving, a.said !== null, (q) => poses.includes(q)) : "neutre", x: Math.round(a.x), y: Math.round(a.y), flip: person && a.face < 0, bubble: a.said ? { text: a.said.text.slice(0, 90), kind: a.said.kind } : null }; });
    x = takePhoto(c, x, actors); store(); g.cue("stamp"); if (!g.calm) { const f = h("i", { class: "flash" }); frame.append(f); setTimeout(() => f.remove(), 420); } roll(); film.children[x.photos.length - 1]?.classList.add("neuve");
  }
  function roll(): void {
    toBoard.disabled = !x.photos.length; film.replaceChildren(...Array.from({ length: bank.max_photos }, (_, i) => { const p = x.photos[i]; if (!p) return h("span", { class: "vue-film vide" }, String(i + 1)); const view = h("canvas", { width: 240, height: 180 }); void loadPhotos(g, [p]).then(() => drawPhoto(view.getContext("2d")!, g, p, [[0, 0], [240, 0], [240, 180], [0, 180]], i + 3, 0)); return h("span", { class: "vue-film" }, view, iconButton("x", `Jeter la photo ${i + 1}`, () => { x = dropPhoto(x, i); g.cue("rub"); store(); roll(); }, { look: "rouge" })); }));
    advice.hidden = x.photos.length > 0;
  }
  const advice = h("ol", { class: "etapes-libres" }, bank.steps.map((s) => h("li", null, tidyText(s))));
  const back = () => { if (mode === "jouer") edit(); else void g.go(g.profile.creations.length ? galleryScreen : titleScreen); };
  const gridButton = iconButton("map-trifold", "Montrer le repère", () => { grid = !grid; stage.grid = grid; g.cue("ui_click"); }, { cls: "btn-repere" });
  const el: HTMLElement = h("main", { class: "ecran-atelier libre avec-barre", "data-mode": "ecrire", style: { "--decor": `url(${place(x.backdrop)})` } }, topBar(g, { back: { label: "Retour", go: back }, title: tidyText(bank.title), sub: tidyText(bank.intro), right: !phone && iconButton("book-open", "Lexique", () => openWords(g)) }),
    h("div", { class: "contenu" }, left, h("section", { class: "etabli" }, h("header", null, ed.tabs), ed.plan, ed.bar), h("section", { class: "vue" }, frame, h("div", { class: "commandes" }, run, again, halt, clock, leave), advice, h("div", { class: "film-rang" }, film, toBoard))));
  mount(); frame.append(gridButton, panelBox, shot);
  return { el, back, leave: () => { cancelAnimationFrame(raf); ed.close(); stage.destroy(); }, ready: () => { void document.fonts.ready.then(() => { ed.open(); choices(); roll(); }); }, key: (e) => {
    const k = e.key; if ((e.ctrlKey || e.metaKey) && k === "Enter") { begin(); return true; } if (e.target instanceof HTMLInputElement && e.target.type === "text") return; if (k === "Escape" && !ed.holding && !ed.chosen) { if (mode === "jouer") edit(); else if (picked) pick(null); else back(); return true; }
    if (ed.key(e)) return true; if (e.ctrlKey || e.metaKey || e.altKey) return; if (k.toLowerCase() === "p") { shoot(); return true; } if (k.toLowerCase() === "m") { (el.querySelector(".son") as HTMLElement).click(); return true; }
    if (mode === "jouer") { if (k === " " && !(e.target instanceof HTMLButtonElement)) { halt.click(); return true; } if (k.toLowerCase() === "r") { show(); return true; } } } };
};

// ── La planche ─────────────────────────────────────────────────────────────────
const KINDS = [["speech", "Parole"], ["thought", "Pensée"], ["shout", "Cri"], ["whisper", "Murmure"]] as const;
const FRAMES: Record<Photo["framing"], string> = { large: "De loin", moyen: "De près", "serré": "Gros plan" };
export const boardScreen = (start: Creation): ScreenMaker => (g: Game): Screen => {
  const bank = g.content.studio; let x = start, at = 0, who = 0; music(g, x.backdrop);
  const canvas = h("canvas", { role: "img" }), hits = svg("svg", { class: "zones-cases", viewBox: `0 0 ${BOARD.w} ${BOARD.h}`, preserveAspectRatio: "none" }), side = h("div", { class: "reglages-case" }), label = (id: string) => g.content.casting.heroes.find((q) => q.id === id)?.name ?? g.content.rules.props.find((q) => q.id === id)?.name ?? g.nameOf(id);
  const change = (n: Creation, redraw = true) => { x = n; g.save(saveCreation(g.profile, x)); paint(); if (redraw) panel(); };
  let turn = 0; function paint(): void { const mine = ++turn; canvas.setAttribute("aria-label", `Planche de ${plural(x.photos.length, "case")} : ${x.title || bank.untitled}`); void loadPhotos(g, x.photos).then(() => { if (mine === turn) drawBoard(canvas, g, x); }); hits.replaceChildren(...boardCells(g, x).map((p, i) => { const q = svg("polygon", { points: p.map((v) => v.join(",")).join(" "), class: i === at ? "vise" : "", role: "button", tabindex: 0, "aria-label": `Case ${i + 1}` }), go = () => { at = i; who = 0; g.cue("ui_click"); paint(); panel(); }; q.addEventListener("click", go); q.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); go(); } }); return q; })); }
  const set = (o: Partial<Photo>, redraw = true) => change(setPhoto(x, at, o), redraw), chip = (text: string, on: boolean, go: () => void) => h("button", { type: "button", class: "pastille", "aria-pressed": String(on), onclick: () => { g.cue("ui_click"); go(); } }, tidyText(text));
  const writable = (f: HTMLInputElement, label: string) => bigField(f, { label, number: false, tick: () => g.cue("dial_tick"), dialog: (e, name) => g.dialog(e, { label: name, cls: "haut", bare: true }), done: (v) => { f.value = v; f.dispatchEvent(new Event("input")); } });
  function panel(): void {
    const p = x.photos[at]; if (!p) { void g.go(makeScreen(x)); return; } const cast = p.actors, a = cast[who], person = a && !g.content.rules.props.some((q) => q.id === a.who), setA = (o: Partial<PhotoActor>, redraw = true) => change(setPhotoActor(x, at, who, o), redraw), poses = a && person ? posesOf(a.who, a.costume) : [];
    const say = h("input", { type: "text", maxlength: 90, value: a?.bubble?.text ?? "", placeholder: "Il ne dit rien.", "aria-label": "Texte de la bulle", oninput: () => setA({ bubble: say.value ? { text: say.value, kind: x.photos[at]!.actors[who]!.bubble?.kind ?? "speech" } : null }, false) }), caption = h("input", { type: "text", maxlength: 70, value: p.caption, placeholder: "Pendant ce temps...", "aria-label": "Texte du cartouche", oninput: () => set({ caption: caption.value }, false) });
    for (const [f, label] of [[say, "Que dit la bulle ?"], [caption, "Que raconte le cartouche ?"]] as const) writable(f, label);
    side.replaceChildren(h("header", null, h("h2", null, `Case ${at + 1}`), iconButton("arrow-left", "Avancer cette case", () => { if (at) { const n = movePhoto(x, at, at - 1); at--; change(n); } }), iconButton("arrow-right", "Reculer cette case", () => { if (at < x.photos.length - 1) { const n = movePhoto(x, at, at + 1); at++; change(n); } }), iconButton("trash", "Jeter cette case", () => { const n = dropPhoto(x, at); at = Math.max(0, Math.min(at, n.photos.length - 1)); who = 0; g.cue("rub"); change(n); }, { look: "rouge" })),
      h("section", null, h("h3", null, "Cadrage"), h("div", { class: "pastilles" }, FRAMINGS.map((f) => chip(FRAMES[f], p.framing === f, () => set({ framing: f }))))),
      a ? h("section", null, h("h3", null, "Personnages"), h("div", { class: "pastilles" }, cast.map((q, i) => chip(label(q.who), i === who, () => { who = i; panel(); }))), person && h("div", { class: "pastilles attitudes" }, poses.map((q) => chip(POSES.find((z) => slug(z) === slug(q)) ?? q, q === a.pose, () => setA({ pose: q }))), chip("retourner", false, () => setA({ flip: !a.flip }))), h("label", { class: "champ" }, h("span", null, "Bulle"), say), h("div", { class: "pastilles" }, KINDS.map(([k, name]) => chip(name, (a.bubble?.kind ?? "speech") === k, () => { const b = x.photos[at]!.actors[who]!.bubble; if (b) setA({ bubble: { ...b, kind: k } }); else say.focus(); })))) : h("section", null, h("p", null, "Personne sur cette photo.")),
      h("section", null, h("label", { class: "champ" }, h("span", null, "Récit"), caption)), h("section", null, h("h3", null, "Bruit"), h("div", { class: "pastilles bruits" }, chip("Aucun", !p.word, () => set({ word: null })), bank.words.map((w) => chip(w.text, p.word?.text === w.text, () => set({ word: { ...w } }))))));
  }
  const title = h("input", { type: "text", class: "titre-planche", maxlength: 40, value: x.title, placeholder: bank.untitled, "aria-label": "Titre de la planche", oninput: () => change({ ...x, title: title.value }, false) }); writable(title, "Quel titre pour ta planche ?");
  async function keepImage(): Promise<void> {
    await loadPhotos(g, x.photos); const blob = await boardImage(g, x).catch(() => null); if (!blob) { document.body.classList.add("imprime-planche"); const done = () => { document.body.classList.remove("imprime-planche"); removeEventListener("afterprint", done); }; addEventListener("afterprint", done); g.toast("Ici, l'image ne peut pas être enregistrée directement : choisis « Enregistrer au format PDF » dans la fenêtre d'impression."); setTimeout(() => print(), 60); return; }
    const a = h("a", { href: URL.createObjectURL(blob), download: `${(x.title || bank.untitled).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "planche"}.png` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); g.cue("scene_win"); const b = canvas.getBoundingClientRect(); scatter(overlay(), b.left + b.width / 2, b.top + b.height / 2, 26, 420); g.toast("Ta planche est enregistrée dans tes téléchargements.");
  }
  const back = () => void g.go(makeScreen(x));
  const el = h("main", { class: "ecran-planche-libre avec-barre", style: { "--decor": `url(${place(x.backdrop)})` } }, topBar(g, { back: { label: "Retour à la fabrique", go: back }, title: "Ma planche", sub: "Touche une case pour la retoucher." }), h("div", { class: "contenu" }, h("div", { class: "papier-planche" }, canvas, hits as unknown as Node), h("aside", { class: "cote-planche" }, title, side, h("footer", null, button("Autre mise en page", () => { g.cue("page_turn"); change({ ...x, layout: (x.layout + 1) % 4 }); }, { icon: "shuffle" }), button("Enregistrer l'image", () => void keepImage(), { look: "jaune", big: true, icon: "download-simple" })))));
  return { el, back, ready: () => { paint(); panel(); }, key: (e) => { if (e.key === "Escape") { back(); return true; } } };
};
