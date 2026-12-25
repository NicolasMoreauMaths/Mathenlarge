// Essai des effets de combat : un seul combat, toujours les mêmes cartes pour
// chaque personnage, avec les effets d'origine (« Avant ») ou les nouveaux (« Après »). À part du jeu publié :
// rien n'est enregistré, et le jeu ne contient pas ce code.

import { startCombat } from "../engine/combat.ts";
import { newRun } from "../engine/run.ts";
import { app } from "../ui/app.ts";
import { $, $$, art, esc, reducedMotion } from "../ui/dom.ts";
import { render } from "../ui/main.ts";
import { brancher, hoteDuJeu } from "../ui/effets.ts";
import { creer } from "../ui/spectacle/entree.ts";
import { attaque } from "../ui/spectacle/attaques.ts";
import type { Question } from "../ui/spectacle/preuve.ts";
import type { Spectacle } from "../ui/spectacle/spectacle.ts";
import type { Outcome } from "../ui/quizview.ts";
import plan from "./combat.json";
import { essai } from "./pont.ts";

const T = plan.textes;
let nouveaux: Spectacle | null = null;
let apres = true;
type Id = keyof typeof plan.persos;
let perso: Id = "plume";
let choix = "correct", coups = 0;
/** les poches se remplissent de trois objets, différents à chaque combat */
let poche = 0;
/** le monstre affronté, ou "" : les deux petits monstres */
let boss = "";
const TIERS = ["boss", "elite", "normal"] as const;
const chefs = TIERS.flatMap((tier) => app.content.encounters.filter((e) => e.tier === tier).sort((a, b) => a.act - b.act).flatMap((e) => e.enemies.map((id) => ({ act: e.act, tier, def: app.content.enemies[id]! }))).filter((c, i, l) => c.def.tier === tier && l.findIndex((x) => x.def.id === c.def.id) === i));
// à l'essai, un boss sort tout de suite son grand coup, et le refait souvent ; les autres montrent toutes leurs attaques, l'une après l'autre
const frappe = (id: string, m: string): number => (attaque(id, m)?.g === "elite" ? 0 : attaque(id, m)?.g === "soi" ? 2 : 1);
for (const { tier, def } of chefs) if (tier !== "boss") def.pattern = { type: "cycle", sequence: Object.keys(def.moves).sort((a, b) => frappe(def.id, a) - frappe(def.id, b)) };
else if (def.signature) def.pattern = { type: "cycle", sequence: [def.signature, Object.keys(def.moves).find((m) => m !== def.signature)!] };
/** « Parfois fausses » : une erreur au deuxième coup, puis tous les quatre. */
essai.reponse = () => (choix === "parfois" ? (++coups % 4 === 2 ? "wrong" : "correct") : (choix || null) as Outcome | null);

// une réponse par thème, chacune son tour
const exemples: Record<string, Question[]> = Object.fromEntries(Object.entries(plan.exemples).map(([t, l]) => [t, l.map((x) => ({ type: "numeric", ...x }))])), vus: Record<string, number> = {};
essai.exercice = (tags) => { const t = tags.find((x) => exemples[x]); if (!t) return null; const n = (vus[t] = (vus[t] ?? -1) + 1); return exemples[t]![n % exemples[t]!.length]!; };

function lancer(): void {
  const { content } = app;
  const run = newRun(content, { seed: "ESSAI-ENCRE", level: "4e", deck: perso });
  let uid = 1;
  const cartes = (ids: string[]) => ids.map((id) => ({ uid: uid++, id, upgraded: false }));
  const main = cartes(plan.persos[perso].main), pioche = cartes(plan.persos[perso].pioche), relics = content.decks.find((d) => d.id === perso)!.starting_relics;
  coups = 0;
  const objets = Object.keys(content.supplies);
  run.relics = [...relics, ...plan.reliques]; run.supplies = [0, 1, 2].map((i) => objets[(poche + i) % objets.length]!); poche += 3; run.deck = [...main, ...pioche]; run.nextUid = uid;
  const chef = chefs.find((c) => c.def.id === boss);
  if (chef) run.act = chef.act;
  const combat = startCombat(content, { act: chef?.act ?? plan.act, tier: chef?.tier ?? "normal", encounter: "essai", enemies: chef ? [boss] : plan.ennemis.map((e) => e.id), deck: run.deck, relics: [...run.relics], hp: run.hp, maxHp: run.maxHp, streak: 0, rng: run.rng.combat });
  combat.hand = main.map((c) => ({ ...c }));
  combat.draw = pioche.map((c) => ({ ...c })).reverse();
  combat.log = [];
  combat.enemies.forEach((e, i) => { e.hp = e.maxHp = chef ? plan.pv_boss : plan.ennemis[i]!.hp; });
  const node = Object.keys(run.map.nodes)[0]!;
  run.position = node;
  run.screen = { kind: "combat", node, combat };
  app.run = run; app.training = { after: "back", from: "title" };
  app.view = "game"; app.modal = null; app.sel = null; app.aim = null; app.busy = false;
  $("#fin-essai")?.remove();
  $("#choix-essai")?.remove();
  $("#essai .qui")!.innerHTML = art(content.decks.find((d) => d.id === perso)!.hero);
  render();
}
function choisir(v: boolean): void {
  apres = v && !!nouveaux;
  if (nouveaux) { nouveaux.actif = apres; nouveaux.monter(); }
  for (const b of $$("#essai [data-effets]")) b.setAttribute("aria-pressed", String((b.dataset.effets === "apres") === apres));
}
const persos = (): string => `<label class="contre"><span>${esc(T.contre)}</span><select data-contre><option value="">${esc(T.petits)}</option>${TIERS.map((t) => `<optgroup label="${esc(T.groupes[t])}">${chefs.filter((c) => c.tier === t).map(({ def }) => `<option value="${def.id}" ${def.id === boss ? "selected" : ""}>${esc(def.name)}</option>`).join("")}</optgroup>`).join("")}</select></label><div class="decks">${app.content.decks.map((d) => `<button type="button" class="deck-pick ${d.id === perso ? "on" : ""}" style="--deck:${d.color}" data-perso="${d.id}"><span class="sprite">${art(d.hero)}</span><b>${esc(d.name)}</b><span>${esc(d.style)}</span></button>`).join("")}</div>`;
function fenetre(id: string, titre: string, texte: string, actions: string): void {
  $(`#${id}`)?.remove();
  const el = document.createElement("div");
  el.id = id;
  el.innerHTML = `<div class="sheet-wrap"><div class="sheet info" role="dialog" aria-modal="true" aria-label="${esc(titre)}"><h2>${esc(titre)}</h2><p class="lead">${esc(texte)}</p>${persos()}<div class="q-actions">${actions}</div></div></div>`;
  $("#overlay")!.append(el);
}
essai.fini = () => fenetre("fin-essai", (app.run?.hp ?? 0) > 0 ? T.gagne : T.perdu, T.fin, `<button type="button" class="btn primary" data-essai="autre">${esc(T.encore.replace("{autre}", apres ? T.avant : T.apres))}</button>`);

const barre = document.createElement("div");
barre.id = "essai";
barre.innerHTML = `<button type="button" class="qui" data-essai="choisir" aria-label="${esc(T.changer)}" title="${esc(T.changer)}"></button>` +
  `<div class="ab" role="group" aria-label="${esc(T.effets)}"><button type="button" data-effets="avant">${esc(T.avant)}</button><button type="button" data-effets="apres">${esc(T.apres)}</button></div>` +
  `<label><span>${esc(T.reponses)}</span><select id="essai-reponses" aria-label="${esc(T.reponses)}">${Object.entries(T.choix).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("")}</select></label>` +
  `<button type="button" class="encore" data-essai="meme">${esc(T.recommencer)}</button>`;
document.body.prepend(barre);
const reponses = barre.querySelector("select")!;
document.addEventListener("change", (e) => { const c = e.target as HTMLSelectElement; if (c.matches("[data-contre]")) boss = c.value; });
reponses.addEventListener("change", () => { choix = reponses.value; });
// avant le jeu : ses propres boutons de fin de guide ne mènent nulle part ici
document.addEventListener("click", (e) => {
  const c = e.target as HTMLElement, b = c.closest<HTMLElement>("[data-effets], [data-essai], button[data-perso], [data-act=guideskip], [data-act=guidedone]");
  if (!b) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (b.dataset.effets) { choisir(b.dataset.effets === "apres"); return; }
  if (b.dataset.essai === "fermer") { $("#choix-essai")?.remove(); return; }
  if (app.busy && !$("#fin-essai") && !b.dataset.act) return; // un coup est en cours : on le laisse finir
  if (b.dataset.essai === "choisir") { fenetre("choix-essai", T.choisir, T.aide, `<button type="button" class="btn ghost" data-essai="fermer">${esc(T.fermer)}</button>`); return; }
  if (b.dataset.perso) { perso = b.dataset.perso as Id; choix = reponses.value = plan.persos[perso].reponse; }
  if (b.dataset.essai === "autre") choisir(!apres);
  lancer();
}, true);

(globalThis as { essaiPlume?: unknown }).essaiPlume = { app, render, effets: () => nouveaux }; // pour les contrôles automatiques
void creer(hoteDuJeu).then((s) => {
  nouveaux = s;
  brancher(s);
  app.content.guide.skip = T.recommencer;
  lancer();
  choisir(true);
  fenetre("choix-essai", T.choisir, T.aide, "");
  if (!s || reducedMotion()) { const p = document.createElement("p"); p.className = "sans"; p.textContent = T.sans; barre.append(p); }
});
