// Essai des effets de combat : un seul combat, toujours le même, avec les
// effets d'origine (« Avant ») ou les nouveaux (« Après »). À part du jeu publié :
// rien n'est enregistré, et le jeu ne contient pas ce code.

import { startCombat } from "../engine/combat.ts";
import { newRun } from "../engine/run.ts";
import { app } from "../ui/app.ts";
import { $, $$, esc, reducedMotion } from "../ui/dom.ts";
import { render } from "../ui/main.ts";
import { Spectacle } from "../ui/spectacle/spectacle.ts";
import type { Outcome } from "../ui/quizview.ts";
import plan from "./combat.json";
import { spectacle } from "./pont.ts";

const T = plan.textes;
let nouveaux: Spectacle | null = null;
let apres = true;

function lancer(): void {
  const { content } = app;
  const run = newRun(content, { seed: "ESSAI-ENCRE", level: "4e", deck: plan.deck });
  let uid = 1;
  const cartes = (ids: string[]) => ids.map((id) => ({ uid: uid++, id, upgraded: false }));
  const main = cartes(plan.main), pioche = cartes(plan.pioche);
  run.relics = []; run.supplies = []; run.deck = [...main, ...pioche]; run.nextUid = uid;
  const combat = startCombat(content, { act: plan.act, tier: "normal", encounter: "essai", enemies: plan.ennemis.map((e) => e.id), deck: run.deck, relics: [], hp: run.hp, maxHp: run.maxHp, streak: 0, rng: run.rng.combat });
  combat.hand = main.map((c) => ({ ...c }));
  combat.draw = pioche.map((c) => ({ ...c })).reverse();
  combat.log = [];
  combat.enemies.forEach((e, i) => { e.hp = e.maxHp = plan.ennemis[i]!.hp; });
  const node = Object.keys(run.map.nodes)[0]!;
  run.position = node;
  run.screen = { kind: "combat", node, combat };
  app.run = run; app.training = { after: "back", from: "title" };
  app.view = "game"; app.modal = null; app.sel = null; app.aim = null; app.busy = false;
  $("#fin-essai")?.remove();
  nouveaux?.nouveauCombat();
  render();
}
function choisir(v: boolean): void {
  apres = v && !!nouveaux;
  if (nouveaux) { nouveaux.actif = apres; nouveaux.monter(); }
  for (const b of $$("#essai [data-effets]")) b.setAttribute("aria-pressed", String((b.dataset.effets === "apres") === apres));
}
spectacle.fini = () => {
  const gagne = (app.run?.hp ?? 0) > 0, el = document.createElement("div");
  el.id = "fin-essai";
  el.innerHTML = `<div class="sheet-wrap"><div class="sheet info" role="dialog" aria-modal="true" aria-label="${esc(T.gagne)}"><h2>${esc(gagne ? T.gagne : T.perdu)}</h2><p class="lead">${esc(T.fin)}</p><div class="q-actions"><button type="button" class="btn ghost" data-essai="meme">${esc(T.meme)}</button><button type="button" class="btn primary" data-essai="autre">${esc(T.encore.replace("{autre}", apres ? T.avant : T.apres))}</button></div></div></div>`;
  $("#overlay")!.append(el);
};

const barre = document.createElement("div");
barre.id = "essai";
barre.innerHTML = `<div class="ab" role="group" aria-label="${esc(T.effets)}"><button type="button" data-effets="avant">${esc(T.avant)}</button><button type="button" data-effets="apres">${esc(T.apres)}</button></div>` +
  `<label><span>${esc(T.reponses)}</span><select id="essai-reponses">${Object.entries(T.choix).map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join("")}</select></label>` +
  `<button type="button" class="encore" data-essai="meme">${esc(T.recommencer)}</button>`;
document.body.prepend(barre);
barre.querySelector("select")!.addEventListener("change", (e) => { spectacle.reponse = ((e.target as HTMLSelectElement).value || null) as Outcome | null; });
// avant le jeu : ses propres boutons de fin de guide ne mènent nulle part ici
document.addEventListener("click", (e) => {
  const c = e.target as HTMLElement, b = c.closest<HTMLElement>("[data-effets], [data-essai], [data-act=guideskip], [data-act=guidedone]");
  if (!b) return;
  e.stopImmediatePropagation(); e.preventDefault();
  if (b.dataset.effets) { choisir(b.dataset.effets === "apres"); return; }
  if (app.busy && !$("#fin-essai") && !b.dataset.act) return; // un coup est en cours : on le laisse finir
  if (b.dataset.essai === "autre") choisir(!apres);
  lancer();
}, true);

void Spectacle.creer().then((s) => {
  nouveaux = spectacle.effets = s;
  app.content.guide.skip = T.recommencer;
  lancer();
  choisir(true);
  if (!s || reducedMotion()) { const p = document.createElement("p"); p.className = "sans"; p.textContent = T.sans; barre.append(p); }
});
