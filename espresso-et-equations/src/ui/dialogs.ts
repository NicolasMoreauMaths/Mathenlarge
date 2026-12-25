// Les fenêtres : réglages, lexique, succès, objectifs, présentation d'un scénario. <dialog> gère le clavier et la touche Échap.
import { rankGoals, weekOf } from "../engine/dashboard.ts";
import { threadsOf } from "../engine/story.ts";
import type { RunState, Scenario, Settings, Term } from "../schemas/index.ts";
import { goalText } from "./morning.ts";
import type { App } from "./app.ts";
import { eur, h, percent, pic, plural, portrait, signed } from "./dom.ts";
import { onSite } from "./site.ts";
import { faceOf } from "./story.ts";

type Child = Node | string | false | null;
export function createDialogs(app: App) {
  const { content } = app.engine;
  /** Le site qui accueille le jeu */
  const home = () => h("a", { class: "btn creme", href: "../index.html" }, pic("retour"), "Retour à mathenlarge");
  function open(icon: string, title: string, body: Child | Child[], cls = ""): HTMLDialogElement {
    const d = h("dialog", { class: `paper ${cls}`, "aria-label": title, on: { close: () => { d.remove(); app.stage.hold(!!document.querySelector("dialog[open]")); app.audio.play("close"); }, click: (e: MouseEvent) => { if (e.target === d) d.close(); } } }, h("div", { class: "paper-in" }, h("header", null, pic(icon), h("h2", null, title), h("button", { type: "button", class: "close", "aria-label": "Fermer", on: { click: () => d.close() } }, "×")), h("div", { class: "paper-body" }, body)));
    document.body.append(d); d.showModal(); app.stage.hold(app.phase !== "title"); app.audio.play("open"); return d;
  }
  const definition = (t: Term) => h("div", { class: "def" }, h("p", null, t.definition), h("p", { class: "example" }, h("b", null, "Exemple. "), t.example));

  function term(id: string) { const t = content.glossary.find((x) => x.id === id); if (t) open("lexique", t.term, [definition(t), h("button", { type: "button", class: "link", on: { click: () => { document.querySelectorAll("dialog").forEach((d) => d.close()); lexicon(); } } }, "Voir tout le lexique")], "small"); }
  function lexicon() {
    const flat = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase(), words = [...content.glossary].sort((a, b) => a.term.localeCompare(b.term, "fr"));
    const list = h("div", { class: "lexicon" }, words.map((t) => h("details", { "data-find": flat(`${t.term} ${t.definition}`) }, h("summary", null, t.term), definition(t)))), none = h("p", { class: "none", hidden: true }, "Aucun mot trouvé.");
    const search = h("input", { type: "search", placeholder: "Chercher un mot", "aria-label": "Chercher un mot", on: { input: () => { const q = flat(search.value.trim()); let n = 0; for (const el of list.children as unknown as HTMLElement[]) { el.hidden = !el.dataset.find!.includes(q); if (!el.hidden) n++; } none.hidden = n > 0; } } });
    open("lexique", "Le lexique du café", [search, list, none]);
  }
  function achievements() {
    const { profile } = app.save, won = (id: string) => profile.achievements.includes(id);
    open("succes", "Mes succès", [h("p", { class: "count" }, `${profile.achievements.length} sur ${content.achievements.length}`), onSite() && h("p", { class: "quiet" }, "Chaque succès te rapporte aussi de l'XP pour ton grade sur Mathenlarge."),
      h("ul", { class: "achievements" }, [...content.achievements].sort((a, b) => Number(won(b.id)) - Number(won(a.id))).map((a) => h("li", { class: won(a.id) ? "won" : "" }, pic(won(a.id) ? "succes" : "cadenas", "", won(a.id) ? "Obtenu" : "À obtenir"), h("div", null, h("strong", null, a.title), h("p", null, a.text)), onSite() && h("span", { class: "site-xp" }, `+${a.site_xp} XP`))))]);
  }
  function goals() {
    const week = weekOf(app.engine, app.run, app.phase === "evening" || app.phase === "audit" ? app.last.day : app.run.day);
    if (week) return void open("etoile", "Ta meilleure semaine", [h("p", { class: "mission" }, week.best == null ? "Fais le plus grand bénéfice possible cette semaine : ce sera ton premier record." : `Bats ton record : ${signed(week.best)} de bénéfice en une semaine.`),
      h("p", null, `Semaine ${week.number} : ${signed(week.profit)} après ${plural(week.played, "jour")} sur ${week.length}.`), h("p", { class: "quiet" }, "On additionne les bénéfices de chaque journée, sans les travaux ni les formations.")]);
    const { engine, run } = app, sc = engine.scenarioOf(run), ok = (text: string, yes: boolean) => h("td", { class: yes ? "yes" : "no" }, text, h("span", null, yes ? " ✓" : ""));
    // Le chemin : ce qui est fait, l'objectif du moment, et ce qui attend derrière
    const { path } = sc, at = run.path && path ? run.path.done : null, unit = at != null && path && h("ol", { class: "path" }, path.steps.map((x, k) => { const goal = k === at ? engine.goalOf(run) : null; return h("li", { class: k < at ? "done" : k === at ? "now" : "later" }, h("span", { class: "path-pic" }, pic(x.reward.icon), k > at && pic("cadenas", "lock")), h("div", null, h("strong", null, k < at ? x.reward.title : goalText({ step: x, value: x.goal.value })), h("small", null, k < at ? "C'est ouvert" : `Pour ouvrir : ${x.reward.title.toLowerCase()}`), goal && h("span", { class: "goal-bar" }, h("i", { style: `width:${goal.percent}%` })))); }));
    if (sc.prologue) return void open("etoile", "Tes objectifs", [h("p", { class: "mission" }, sc.mission), unit]);
    open("etoile", "Ta mission", [h("p", { class: "mission" }, sc.mission), unit, h("p", null, `Voici ce qu'il faut à la fin des ${sc.duration_days} jours. Un ✓ : c'est bon pour l'instant.`),
      h("table", { class: "goals" }, h("thead", null, h("tr", null, ["Rang", "Bénéfice net", "Clients servis", "Gaspillage"].map((x) => h("th", { scope: "col" }, x)))), h("tbody", null, rankGoals(engine, run).map((g) => h("tr", null, h("th", { scope: "row" }, pic(`rang-${g.rank}`, "", `Rang ${g.rank}`)), ok(`${eur(g.profit)} ou plus`, g.profitOk), ok(`${percent(g.satisfaction)} ou plus`, run.history.length > 0 && g.satisfactionOk), ok(`${percent(g.waste)} ou moins`, run.history.length > 0 && g.wasteOk))))),
      h("p", { class: "quiet" }, "Bénéfice net : les bénéfices de chaque journée, moins le prix des travaux et des formations, plus les primes d'audit et l'argent des rencontres.")]);
  }
  function confirm(title: string, text: string, yes: string, act: () => void, no = "Annuler") {
    const d = open("alerte", title, [h("p", null, text), h("div", { class: "row" }, h("button", { type: "button", class: `btn ${no === "Annuler" ? "creme" : "vert"}`, "data-dialog": "no", on: { click: () => d.close() } }, no), h("button", { type: "button", class: "btn brique", on: { click: () => { document.querySelectorAll("dialog").forEach((x) => x.close()); act(); } } }, yes))], "small");
  }
  function intro(sc: Scenario) {
    open("logo", sc.title, [h("p", { class: "lead" }, sc.intro), h("p", { class: "mission" }, pic("etoile"), sc.mission),
      h("ul", { class: "intro-facts" }, [["pieces", `${eur(sc.starting_cash)} en caisse`], ...(app.save.profile.nest_egg ? [["caisse", `+ ${eur(app.save.profile.nest_egg)} gagnés au kiosque`]] : []), ["loyer", `${eur(sc.fixed_costs.rent)} de loyer par jour`], ["calendrier", plural(sc.duration_days, "jour")]].map(([i, t]) => h("li", null, pic(i!), t!))),
      h("div", { class: "row" }, h("button", { type: "button", class: "btn vert", "data-start": sc.id, on: { click: () => app.start(sc.id) } }, "Prendre les clés"))]);
  }
  /** Revenir au kiosque du début : le café en cours attend à côté */
  function kiosk(sc: Scenario, going: RunState | null) {
    open("espresso", sc.title, [h("p", { class: "lead" }, sc.intro), going && h("p", { class: "mission" }, pic("caisse"), h("span", null, `Ta partie « ${app.engine.scenarioOf(going).title} » (jour ${going.day}) reste enregistrée : tu la retrouveras ici avec « Reprendre ».`)),
      h("div", { class: "row" }, h("button", { type: "button", class: "btn vert", "data-start": sc.id, on: { click: () => app.start(sc.id) } }, "Commencer"))]);
  }
  /** La radio du comptoir : une station par ambiance, et les deux volumes */
  function radio() {
    const stations = content.radio, body = h("div", { class: "radio-box" }), s = () => app.save.settings;
    const draw = () => {
      const now = app.audio.station(), on = s().music && !s().muted, i = stations.indexOf(now), tune = (id: string) => { app.change({ station: id, music: true, muted: false }); app.audio.play("knob"); draw(); };
      body.replaceChildren(
        h("div", { class: `radio-set${on ? " on" : ""}` },
          h("div", { class: "radio-dial", "aria-hidden": "true" }, stations.map((x) => h("i", { class: x === now ? "on" : "" }, x.frequency.split(",")[0]!)), h("b", { style: `left:${((i + 0.5) / stations.length) * 100}%` })),
          h("p", { class: "radio-now", "aria-live": "polite" }, app.audio.broken() ? "Pas de réseau : cette station reviendra plus tard." : on ? [h("strong", null, now.name), h("span", null, `« ${now.title} », ${now.author}`)] : [h("strong", null, "Radio éteinte"), h("span", null, "Choisis une station pour l'allumer.")]),
          h("div", { class: "radio-knobs" }, h("button", { type: "button", class: "btn small creme", "aria-label": "Station précédente", on: { click: () => tune(stations[(i + stations.length - 1) % stations.length]!.id) } }, "◀"), h("button", { type: "button", class: `btn small ${on ? "brique" : "vert"}`, "data-radio": "power", on: { click: () => { app.audio.play("knob"); app.change(on ? { music: false } : { music: true, muted: false }); draw(); } } }, on ? "Éteindre" : "Allumer"), h("button", { type: "button", class: "btn small creme", "aria-label": "Station suivante", on: { click: () => tune(stations[(i + 1) % stations.length]!.id) } }, "▶"))),
        h("ul", { class: "stations" }, stations.map((x) => h("li", null, h("button", { type: "button", class: x === now && on ? "on" : "", "aria-pressed": x === now && on, "data-station": x.id, on: { click: () => tune(x.id) } }, h("b", null, x.frequency), h("span", null, h("strong", null, x.name), x.style))))),
        h("ul", { class: "settings" }, slider("music_volume", "Volume de la musique"), slider("volume", "Volume des bruitages")));
    };
    draw(); const again = () => { if (body.isConnected) { const f = document.activeElement?.getAttribute("data-station"); draw(); if (f) body.querySelector<HTMLElement>(`[data-station="${f}"]`)?.focus(); } }; document.addEventListener("radio", again);
    open("radio", "La radio du comptoir", body).addEventListener("close", () => document.removeEventListener("radio", again));
  }
  function slider(id: "volume" | "music_volume", label: string) {
    const v = app.save.settings[id], input = h("input", { type: "range", min: 0, max: 100, step: 5, value: v, id: `set-${id}`, on: { input: () => { out.textContent = percent(Number(input.value)); if (id === "music_volume") app.change({ music_volume: Number(input.value) }); }, change: () => app.change({ [id]: Number(input.value), muted: false }) } }), out = h("output", { for: `set-${id}` }, percent(v));
    return h("li", { class: "volume" }, h("label", { for: `set-${id}` }, h("strong", null, label), out), input);
  }
  /** Le carnet de rencontres : ce que tu as vécu avec chacun, dans cette partie */
  function stories() {
    const { engine, run } = app, list = threadsOf(content.story, engine.scenarioOf(run), run);
    open("histoires", "Le carnet de rencontres", h("ul", { class: "threads" }, list.map((t) => h("li", { class: t.finished ? "done" : "" }, portrait(faceOf(t.thread.icon, t.finished ? "joie" : "calme"), "thread-face"), h("div", null, h("strong", null, t.thread.title), t.scenes.length === 0 ? h("p", null, t.thread.teaser) : h("ol", null, t.scenes.map((x) => h("li", null, h("small", null, `Jour ${x.day}`), h("b", null, x.scene.title), h("span", null, `Toi : ${x.choice.text}`)))), t.ending ? h("p", { class: "thread-end" }, t.ending) : t.scenes.length > 0 && h("p", { class: "quiet" }, "À suivre…"))))), "wide");
  }
  function locked(id: string) {
    const x = content.decor.items.find((i) => i.id === id)!, a = content.achievements.find((y) => y.id === x.unlock_id)!;
    open("cadenas", x.name, [h("p", null, x.text), h("p", { class: "mission" }, pic("succes"), h("span", null, `Se débloque avec le succès « ${a.title} » : ${a.text}`))], "small");
  }
  function settings() {
    const s = () => app.save.settings, playing = app.phase !== "title" && app.save.run, leaves = playing && app.phase !== "party";
    const toggle = (id: keyof Settings, title: string, text: string, on: boolean, act: (v: boolean) => void) => { const box = h("input", { type: "checkbox", role: "switch", id: `set-${id}`, checked: on, on: { change: () => act(box.checked) } }); return h("li", null, h("label", { for: `set-${id}` }, h("strong", null, title), h("span", null, text)), box); };
    const d = open("reglages", "Réglages", [playing && h("div", { class: "paused" }, h("p", null, h("strong", null, "Le jeu est en pause"), h("span", { class: "keys" }, "La touche Échap ouvre et ferme cette fenêtre.")), h("button", { type: "button", class: "btn vert", "data-dialog": "back", on: { click: () => d.close() } }, "Reprendre")),
      h("ul", { class: "settings" },
      toggle("zen", "Mode zen", "Pas de faillite : même avec une caisse vide, le café reste ouvert.", s().zen, (v) => app.change({ zen: v })),
      toggle("speed", "Journée animée", "Voir les clients entrer et la caisse tourner. Sinon, le bilan arrive tout de suite.", s().speed === "animated", (v) => app.change({ speed: v ? "animated" : "instant" })),
      toggle("guide", "Conseils de Tante Odette", "Les bulles qui expliquent les premiers jours.", s().guide, (v) => app.change({ guide: v })),
      toggle("muted", "Son", "Tout le son du jeu : la musique et les bruitages.", !s().muted, (v) => app.change({ muted: !v })),
      toggle("music", "Musique", "La radio posée sur le comptoir. Touche-la pour changer de station.", s().music, (v) => app.change({ music: v })),
      slider("music_volume", "Volume de la musique"), slider("volume", "Volume des bruitages")),
      h("div", { class: "row" }, h("button", { type: "button", class: "btn cuivre", on: { click: () => { d.close(); radio(); } } }, pic("radio"), "Choisir la station"), home()),
      h("div", { class: "row" }, leaves && h("button", { type: "button", class: "btn bois", on: { click: () => { d.close(); app.toTitle(); } } }, "Tous les cafés"), h("button", { type: "button", class: "btn brique", on: { click: () => confirm("Tout effacer ?", "Ta partie, ta décoration, tes records et tes succès seront effacés pour toujours.", "Tout effacer", () => app.reset()) } }, "Effacer ma sauvegarde")),
      h("p", { class: "quiet" }, "La partie s'enregistre toute seule après chaque journée, sur cet appareil. ", h("a", { href: "licences.txt", target: "_blank", rel: "noopener" }, "Crédits des images et des musiques")) ]);
  }
  return { open, term, lexicon, achievements, goals, confirm, intro, kiosk, settings, radio, stories, locked, home };
}
export type Dialogs = ReturnType<typeof createDialogs>;
