// Les albums (un par classe), puis la planche des sept scènes d'un album.
import { bestRank, isDone, isOpen, isWon, nextScene, replayArc } from "../engine/profile.ts";
import { scoreArc } from "../engine/ranking.ts";
import type { Arc, Rank, Scene } from "../schemas/index.ts";
import { panelCostume } from "../content/look.ts";
import { castFigure, place, ui, type Figure } from "./art.ts";
import { button, h, icon, plural, tidyText } from "./dom.ts";
import type { Game, Screen, ScreenMaker } from "./game.ts";
import { heroScreen } from "./heroes.ts";
import { topBar } from "./hud.ts";
import { boardMesh, comicPage, coverMesh, storyMesh, span, type Cell } from "./page.ts";
import { pow } from "./bubbles.ts";
import { challengesOf } from "./challenges.ts";
import { challengeId } from "../engine/challenges.ts";
import { stains } from "./noir.ts";
import { playScene } from "./play.ts";
import { isSketched, nextSketch } from "../engine/sketches.ts";
import { chapterOf, playNext } from "./sketches.ts";
import { comicScreen } from "./comic.ts";
import { arcSummaryScreen } from "./summary.ts";
import { titleScreen } from "./title.ts";
import { fitPage, phone, slideTo, TALL, tall } from "./phone.ts";

const KIND = { enquête: ["magnifying-glass", "Enquête"], création: ["puzzle-piece", "Script à créer"], sabotage: ["wrench", "Script saboté à réparer"] } as const;
export const medal = (r: Rank | null, cls = ""): HTMLElement | null => (r ? h("img", { class: `rang ${cls}`, src: ui(`rang-${r}`), alt: `Rang ${r}` }) : null);
const heroChip = (g: Game) => button(h("span", { class: "puce-heros" }, g.face("hero", "héros", "neutre"), g.hero.name), () => void g.go(heroScreen), { title: "Changer de héros", cls: "plat" });

export const arcsScreen = (): ScreenMaker => (g: Game): Screen => {
  g.audio.playTheme(g.content.audio.screens.title); g.audio.playBackdrop("salle-planches");
  const p = g.profile, books: ResizeObserver[] = [];
  const covers = g.content.arcs.map((a, i) => {
    const done = a.scenes.filter((s) => isDone(p, s.id)).length, best = bestRank(g.content, p.arcs[a.id]), rival = castFigure(a.adversary, g.content.casting.cast.find((m) => m.id === a.adversary)!.costumes[0]!.id, a.cover.adversary_pose), hero = castFigure(g.hero.id, "héros", a.cover.hero_pose);
    // Une case par scène : elle prend son décor quand la scène est réussie.
    const cells = a.scenes.map((s, k): Cell => { const f = k === 2 ? rival : k === 3 ? hero : null, img = f && h("img", { class: "perso", src: f.src, alt: "" }), boom = k < 4 ? null : pow(s.verdicts.success.onomatopoeia.text, s.verdicts.success.onomatopoeia.style, k);
      return { el: h("span", { class: "vignette", style: { "--fond": INKS[(k + i * 2) % INKS.length]! } }, (isDone(p, s.id) || k === 2 || k === 3) && h("img", { class: "fond", src: place(k === 2 || k === 3 ? a.cover.backdrop : s.comic_panels[0]!.backdrop), alt: "" }), h("i", { class: "points" }), img), over: h("span", { class: "dessus-case" }, boom), place: (_, w, k2) => { if (img) frame(img, f!, w, k2, 0.5, 0.62); if (boom) { const l = Math.min(w * 1.12, k2 * 1.5), up = k === 1 ? k2 * 0.3 : 0; boom.style.setProperty("--l", `${l}px`); Object.assign(boom.style, { left: `${(w - l) / 2}px`, top: `${(k2 - l * 0.62) / 2 - up}px` }); } } }; });
    const book = comicPage(cells, () => coverMesh(i), { gutter: 0.75 }); books.push(book.watch);
    return h("button", { type: "button", class: `album ${a.noir ? "noir" : ""}`, "data-tip": i === 0 ? "arc" : null, style: { "--teinte": a.cover.color, "--i": i }, onclick: () => { g.cue("arc_start"); void g.go(arcScreen(a)); } },
      h("span", { class: "couv" }, book.el, h("span", { class: "bandeau" }, h("em", null, a.level), h("b", null, tidyText(a.title))), medal(best)),
      h("span", { class: "dos" }, h("span", null, tidyText(a.subtitle)), h("span", { class: "jauge", role: "img", "aria-label": `${done} scènes réussies sur ${a.scenes.length}` }, a.scenes.map((s) => h("i", { class: isDone(p, s.id) ? "plein" : "" })), h("small", null, `${done}/${a.scenes.length}`))));
  });
  const el = h("main", { class: "ecran-albums avec-barre", style: { "--decor": `url(${place("salle-planches")})` } }, topBar(g, { back: { label: "Écran titre", go: () => void g.go(titleScreen) }, title: "Les albums", sub: "Un album par classe. Commence par le tien, ou révise les autres.", right: heroChip(g) }), h("div", { class: "contenu" }, h("div", { class: "rangee" }, covers)));
  return { el, back: () => void g.go(titleScreen), leave: () => books.forEach((b) => b.disconnect()), key: (e) => { if (e.key === "Escape") { void g.go(titleScreen); return true; } return walk(e, covers); } };
};
/** Flèches du clavier dans une rangée de boutons. */
export function walk(e: KeyboardEvent, list: readonly HTMLElement[]): boolean { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return false; const i = list.indexOf(document.activeElement as HTMLElement), n = i < 0 ? 0 : (i + d + list.length) % list.length; list[n]!.focus(); return true; }

export const arcScreen = (arc: Arc): ScreenMaker => (g: Game): Screen => {
  g.darken(arc); g.audio.playArc(arc.id); g.audio.setMood("investigation"); g.audio.playBackdrop(arc.scenes[0]!.search_backdrop);
  const p = g.profile, next = nextScene(p, arc), run = p.arcs[arc.id]?.run ?? {}, done = arc.scenes.filter((s) => isDone(p, s.id)).length, total = scoreArc(g.content.rules, arc, run);
  const few = arc.scenes.flatMap((s) => s.sketches.map((k) => isSketched(p, s, k)));
  const cells = arc.scenes.map((s, i) => sceneCell(g, arc, s, i, s === next)), tiles = cells.map((c) => c.el as HTMLButtonElement);
  const rival = castFigure(arc.adversary, g.content.casting.cast.find((m) => m.id === arc.adversary)!.costumes[0]!.id, arc.cover.adversary_pose), end = panelCell({ cls: "fin", backdrop: total ? arc.finale_panels[0]!.backdrop : null, figure: total ? castFigure(g.hero.id, "héros", "victoire") : rival, boom: ["FIN !", "splash"], number: null, title: "La fin", note: total ? "Relire la dernière page" : `Encore ${plural(arc.scenes.length - Object.keys(run).length, "scène")}`, icon: total ? "book-open" : "lock-key", open: !!total, rank: null, k: 7, label: "Dernière page", go: () => { g.cue("page_turn"); void g.go(comicScreen(arc.finale_panels, null, arc.title, () => void g.go(arcSummaryScreen(arc)))); } }), last = end.el as HTMLButtonElement;
  const intro = h("aside", { class: "resume" }, h("p", null, tidyText(arc.summary)), h("h3", null, "Tu vas apprendre à"), h("ul", null, arc.skills.map((x) => h("li", null, tidyText(x)))), next ? button(h("span", null, done ? "Continuer" : "Commencer", h("small", null, tidyText((nextSketch(p, next) ?? next).title))), () => { g.cue("ui_click"); playNext(g, next, arc.scenes.indexOf(next) + 1); }, { look: "jaune", big: true, icon: "play" }) : button("Voir le bilan", () => void g.go(arcSummaryScreen(arc)), { look: "jaune", big: true, icon: "trophy" }), total && button("Rejouer l'album", () => { g.save(replayArc(g.profile, arc.id)); void g.go(arcScreen(arc)); g.toast("L'album est à refaire. Tes meilleurs rangs et tes succès restent."); }, { icon: "arrow-counter-clockwise" }));
  const narrow = matchMedia(TALL), at = g.content.arcs.indexOf(arc), wide = !tall(), page = comicPage([...(wide ? [{ el: intro, cls: "intro" }] : []), ...cells, end], () => (phone ? storyMesh([[1.35, ...Array<number>(8).fill(1)]], at, 0.85) : boardMesh(at, !wide)), { cls: "planche" }); if (g.dark) page.el.insertBefore(stains(wide ? 3 : 2, 1, wide ? [[98, 3], [99, 92], [62, 101]] : [[97, 3], [2, 98]]), page.el.querySelector(".dessus-case")); const turned = () => { if (!phone) void g.go(arcScreen(arc), { quick: true }); }; narrow.addEventListener("change", turned);
  const el = h("main", { class: "ecran-planche avec-barre", style: { "--decor": `url(${place(arc.scenes[0]!.search_backdrop)})` } },
    topBar(g, { back: { label: "Les albums", go: () => void g.go(arcsScreen()) }, title: h("span", null, h("em", { class: "niveau" }, arc.level), " ", tidyText(arc.title)), sub: `${done}/${arc.scenes.length} scènes réussies${few.length ? ` · ${few.filter(Boolean).length}/${few.length} esquisses` : ""}${done ? ` · ${arc.scenes.flatMap((s) => s.challenges.filter((c) => isWon(p, challengeId(s, c)))).length}/${arc.scenes.flatMap((s) => s.challenges).length} défis relevés` : ""}`, right: heroChip(g) }),
    h("div", { class: "contenu" }, !wide && intro, h("div", { class: "feuillet" }, page.el)));
  return { el, back: () => void g.go(arcsScreen()), leave: () => { page.watch.disconnect(); narrow.removeEventListener("change", turned); }, ready: () => { void document.fonts.ready.then(() => { page.layout(); if (phone) fitPage(intro); /* Au début, on voit d'abord de quoi parle l'album. */ if (phone && next && next !== arc.scenes[0]) slideTo(tiles[arc.scenes.indexOf(next)]!, true); g.tip("arcs"); }); }, key: (e) => { if (e.key === "Escape") { void g.go(arcsScreen()); return true; } if (e.key === "Enter" && next && document.activeElement === document.body) { playNext(g, next, arc.scenes.indexOf(next) + 1); return true; } return walk(e, [...tiles, last].filter((t) => !t.disabled)); } };
};
/** Les encres vives des cases. */
const INKS = ["#ffc928", "#4fb8f5", "#ff7f3f", "#8f6be8", "#7ed348", "#ff5f94"];
/** Cadre un personnage dans sa case : la bouche à `y` de la hauteur, la tête grande. */
function frame(img: HTMLElement, f: Figure, w: number, k: number, x: number, y: number): void { const m = Math.min(k * 0.62, w * 0.62); Object.assign(img.style, { width: `${f.w * m}px`, left: `${w * x - f.mx * m}px`, top: `${k * y - f.my * m}px` }); }
interface PanelLook { cls: string; backdrop: string | null; figure: Figure; boom: [string, string]; number: string | null; title: string; note: string; icon: Parameters<typeof icon>[0]; open: boolean; rank: Rank | null; k: number; label: string; go: () => void; /** Défis relevés, sur combien. */ trials?: { won: number; of: number; open: () => void } | null }
function panelCell(o: PanelLook): Cell {
  const img = h("img", { class: "perso", src: o.figure.src, alt: "" }), boom = pow(o.boom[0], o.boom[1], o.k), num = o.number ? h("b", { class: "numero" }, o.number) : null, title = h("span", { class: "titre-case" }, h("b", null, o.title), h("small", null, icon(o.icon), o.note)), rank = medal(o.rank, "dans-titre"); if (rank) { title.append(rank); title.classList.add("avec-rang"); }
  const trials = o.trials ? h("button", { type: "button", class: `defi-puce ${o.trials.won === o.trials.of ? "releve" : ""}`, title: o.trials.won === o.trials.of ? "Défi relevé" : "Relever un défi", onclick: o.trials.open }, icon("epees"), h("span", null, o.trials.won === o.trials.of ? "Relevé" : "Défi")) : null;
  return { cls: o.cls, el: h("button", { type: "button", class: `vignette ${o.cls} ${o.open ? "" : "fermee"}`, style: { "--fond": INKS[(o.k * 5 + 1) % INKS.length]! }, disabled: !o.open, "aria-label": `${o.label}. ${o.note}`, title: o.open ? null : "Réussis d'abord la scène d'avant", onclick: o.go }, o.backdrop && h("img", { class: "fond", src: place(o.backdrop), alt: "" }), h("i", { class: o.k % 3 === 1 && !o.backdrop ? "eclats" : "points" }), img), over: h("span", { class: `dessus-case ${o.cls} ${o.open ? "" : "fermee"}` }, boom, title, num, trials),
    place: (poly, w, k) => {
      const flip = o.k % 2 === 1, l = Math.min(w * 0.6, k * 1.12, 380);
      frame(img, o.figure, w, k, flip ? 0.72 : 0.3, 0.6); const [ml, mr] = span(poly, k * 0.7, k * 0.86); Object.assign(title.style, { left: "0px", maxWidth: `${Math.min(w * 0.86, mr - ml - 14)}px` });
      // Le titre descend aussi bas que le biais de la case le permet.
      const tw = title.offsetWidth, th = title.offsetHeight; let y = k - th - 7, [tl, tr] = span(poly, y, y + th); while (tr - tl < tw + 8 && y > k * 0.52) { y -= 4; [tl, tr] = span(poly, y, y + th); } Object.assign(title.style, { left: `${flip ? tl + 6 : tr - 9 - tw}px`, top: `${y}px` });
      const [bl, br] = span(poly, k * 0.3, k * 0.4);
      // Sous un bord en biais, le numéro et le défi descendent jusqu'à trouver leur place.
      let top = 4, [hl, hr] = span(poly, top, top + 40); const room = trials ? trials.offsetWidth + 62 : 50; while (hr - hl < room && top < k * 0.35) { top += 3; [hl, hr] = span(poly, top, top + 40); }
      if (num) Object.assign(num.style, { left: `${hl + 4}px`, top: `${top}px` }); if (trials) Object.assign(trials.style, { left: `${Math.min(hr - trials.offsetWidth - 6, hl + (num ? 52 : 6))}px`, top: `${top + 2}px` });
      // L'onomatopée déborde un peu de la case, du côté opposé au personnage.
      boom.style.setProperty("--l", `${l}px`); Object.assign(boom.style, { left: `${flip ? bl + (num ? 20 : -6) : br - l + 8}px`, top: `${Math.max(-k * 0.05, Math.min(k * 0.06, y - l * 0.62))}px` });
    } };
}
function sceneCell(g: Game, arc: Arc, s: Scene, i: number, next: boolean): Cell {
  const p = g.profile, open = isOpen(p, arc, s.id), todo = open ? nextSketch(p, s) : null, done = isDone(p, s.id), draft = p.drafts[s.id] !== undefined, [ic, kind] = KIND[s.kind], shown = s.comic_panels.find((x) => x.actors.some((a) => a.who !== "hero")) ?? s.comic_panels.find((x) => x.actors.length)!, a = shown.actors.find((x) => x.who !== "hero" && !next) ?? shown.actors.find((x) => x.who === "hero") ?? shown.actors[0]!, win = s.verdicts.success.onomatopoeia;
  return panelCell({ cls: `${done ? "faite" : ""} ${next ? "suivante" : ""}`, backdrop: open ? s.comic_panels[0]!.backdrop : null, figure: castFigure(g.who(a.who), panelCostume(g.content.casting, s, a), a.pose), boom: [win.text, win.style], number: String(i + 1), title: tidyText(s.title), note: todo ? `${g.content.rules.sketches.names} ${s.sketches.filter((k) => isSketched(p, s, k)).length}/${s.sketches.length}` : draft && !done ? "Scène commencée" : kind, icon: open ? ic : "lock-key", open, rank: bestRank(g.content, p.scenes[s.id]), k: i, label: `Scène ${i + 1} : ${s.title}`, go: () => { if (s.sketches.length) { chapterOf(g, s, i + 1); return; } g.cue("ui_click"); playScene(g, s, { word: `SCÈNE ${i + 1}` }); }, trials: done ? { won: s.challenges.filter((c) => isWon(p, challengeId(s, c))).length, of: s.challenges.length, open: () => challengesOf(g, s) } : null });
}
