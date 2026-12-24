// Les fenêtres : réglages, lexique, succès, objectifs, présentation d'un scénario. <dialog> gère le clavier et la touche Échap.
import { rankGoals } from "../engine/dashboard.ts";
import type { Scenario, Settings, Term } from "../schemas/index.ts";
import type { App } from "./app.ts";
import { eur, h, percent, pic, plural } from "./dom.ts";

type Child = Node | string | false | null;
export function createDialogs(app: App) {
  const { content } = app.engine;
  function open(icon: string, title: string, body: Child | Child[], cls = ""): HTMLDialogElement {
    const d = h("dialog", { class: `paper ${cls}`, "aria-label": title, on: { close: () => d.remove(), click: (e: MouseEvent) => { if (e.target === d) d.close(); } } }, h("div", { class: "paper-in" }, h("header", null, pic(icon), h("h2", null, title), h("button", { type: "button", class: "close", "aria-label": "Fermer", on: { click: () => d.close() } }, "×")), h("div", { class: "paper-body" }, body)));
    document.body.append(d); d.showModal(); return d;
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
    open("succes", "Mes succès", [h("p", { class: "count" }, `${profile.achievements.length} sur ${content.achievements.length}`),
      h("ul", { class: "achievements" }, [...content.achievements].sort((a, b) => Number(won(b.id)) - Number(won(a.id))).map((a) => h("li", { class: won(a.id) ? "won" : "" }, pic(won(a.id) ? "succes" : "cadenas", "", won(a.id) ? "Obtenu" : "À obtenir"), h("div", null, h("strong", null, a.title), h("p", null, a.text)))))]);
  }
  function goals() {
    const { engine, run } = app, sc = engine.scenarioOf(run), ok = (text: string, yes: boolean) => h("td", { class: yes ? "yes" : "no" }, text, h("span", null, yes ? " ✓" : ""));
    open("etoile", "Ta mission", [h("p", { class: "mission" }, sc.mission), h("p", null, `Voici ce qu'il faut à la fin des ${sc.duration_days} jours. Un ✓ : c'est bon pour l'instant.`),
      h("table", { class: "goals" }, h("thead", null, h("tr", null, ["Rang", "Bénéfice net", "Clients servis", "Gaspillage"].map((x) => h("th", { scope: "col" }, x)))), h("tbody", null, rankGoals(engine, run).map((g) => h("tr", null, h("th", { scope: "row" }, pic(`rang-${g.rank}`, "", `Rang ${g.rank}`)), ok(`${eur(g.profit)} ou plus`, g.profitOk), ok(`${percent(g.satisfaction)} ou plus`, run.history.length > 0 && g.satisfactionOk), ok(`${percent(g.waste)} ou moins`, run.history.length > 0 && g.wasteOk))))),
      h("p", { class: "quiet" }, "Bénéfice net : les bénéfices de chaque journée, moins le prix des améliorations, plus les primes d'audit.")]);
  }
  function confirm(title: string, text: string, yes: string, act: () => void) {
    const d = open("alerte", title, [h("p", null, text), h("div", { class: "row" }, h("button", { type: "button", class: "btn creme", on: { click: () => d.close() } }, "Annuler"), h("button", { type: "button", class: "btn brique", on: { click: () => { document.querySelectorAll("dialog").forEach((x) => x.close()); act(); } } }, yes))], "small");
  }
  function intro(sc: Scenario) {
    open("logo", sc.title, [h("p", { class: "lead" }, sc.intro), h("p", { class: "mission" }, pic("etoile"), sc.mission),
      h("ul", { class: "intro-facts" }, [["pieces", `${eur(sc.starting_cash)} en caisse`], ["loyer", `${eur(sc.fixed_costs.rent)} de loyer par jour`], ["calendrier", plural(sc.duration_days, "jour")]].map(([i, t]) => h("li", null, pic(i!), t!))),
      h("div", { class: "row" }, h("button", { type: "button", class: "btn vert", "data-start": sc.id, on: { click: () => app.start(sc.id) } }, "Prendre les clés"))]);
  }
  function settings() {
    const s = () => app.save.settings, playing = app.phase !== "title" && app.save.run;
    const toggle = (id: keyof Settings, title: string, text: string, on: boolean, act: (v: boolean) => void) => { const box = h("input", { type: "checkbox", role: "switch", id: `set-${id}`, checked: on, on: { change: () => act(box.checked) } }); return h("li", null, h("label", { for: `set-${id}` }, h("strong", null, title), h("span", null, text)), box); };
    const volume = h("input", { type: "range", min: 0, max: 100, step: 5, value: s().volume, id: "set-volume", on: { input: () => { out.textContent = percent(Number(volume.value)); }, change: () => app.change({ volume: Number(volume.value), muted: false }) } }), out = h("output", { for: "set-volume" }, percent(s().volume));
    const d = open("reglages", "Réglages", [h("ul", { class: "settings" },
      toggle("zen", "Mode zen", "Pas de faillite : même avec une caisse vide, le café reste ouvert.", s().zen, (v) => app.change({ zen: v })),
      toggle("speed", "Journée animée", "Voir les clients entrer et la caisse tourner. Sinon, le bilan arrive tout de suite.", s().speed === "animated", (v) => app.change({ speed: v ? "animated" : "instant" })),
      toggle("guide", "Conseils de Tante Odette", "Les bulles qui expliquent les premiers jours.", s().guide, (v) => app.change({ guide: v })),
      toggle("muted", "Son", "Machine à café, caisse et petites alertes.", !s().muted, (v) => app.change({ muted: !v })),
      h("li", { class: "volume" }, h("label", { for: "set-volume" }, h("strong", null, "Volume"), out), volume)),
      h("div", { class: "row" }, playing && h("button", { type: "button", class: "btn bois", on: { click: () => { d.close(); app.toTitle(); } } }, "Quitter vers le menu"), h("button", { type: "button", class: "btn brique", on: { click: () => confirm("Tout effacer ?", "Ta partie, tes records et tes succès seront effacés pour toujours.", "Tout effacer", () => app.reset()) } }, "Effacer ma sauvegarde")),
      h("p", { class: "quiet" }, "La partie s'enregistre toute seule après chaque journée, sur cet appareil. ", h("a", { href: "licences.txt", target: "_blank", rel: "noopener" }, "Crédits des images")) ]);
  }
  return { open, term, lexicon, achievements, goals, confirm, intro, settings };
}
export type Dialogs = ReturnType<typeof createDialogs>;
