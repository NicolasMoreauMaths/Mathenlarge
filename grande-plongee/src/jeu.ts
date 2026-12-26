// Le déroulé du jeu : port, choix des Starters, descente, remontée, retour au port.
import { isCorrect } from "./contenu/correcteur.js";
import { nommer } from "./contenu/creatures.ts";
import { GARDIENS } from "./contenu/gardiens.ts";
import { JOURNAL, pageTrouvee } from "./contenu/journal.ts";
import { NIVEAU } from "#niveau";
import { Monde, type Cadre } from "./monde/monde.ts";
import { Plongee, ZONES, type Genre, type Rencontre } from "./moteur/plongee.ts";
import type { Mission } from "./moteur/missions.ts";
import { estJuste } from "./moteur/correction.ts";
import { Hasard } from "./moteur/hasard.ts";
import { emportes, valeurs } from "./moteur/leurres.ts";
import { disperser, morceler } from "./moteur/pince.ts";
import { forme } from "./moteur/forme.ts";
import { preparer, chiffre, entierVise, famille } from "./moteur/questions.ts";
import { Carnet, PEINTURES, PRIX, type Amelioration } from "./moteur/sauvegarde.ts";
import { Son } from "./son.ts";
import { mathiser, saisieEnLatex } from "./ui/ecriture.ts";
import { icone } from "./ui/icones.ts";
import { $, assembler, brancher, choisirProposition, corriger, enAttente, maths, poseCourante, poser, ranger, ecrire, lue as texteLu, type Roue } from "./ui/question.ts";
import { brancherLoupe, fermerLoupe, loupeOuverte } from "./ui/loupe.ts";
declare const katex: { render(t: string, e: Element, o: object): void } | undefined; declare const __ESSAI__: boolean; declare const __RES__: string;

const stock = (() => { try { return localStorage; } catch { return undefined; } })();
const carnet = new Carnet(stock), P = carnet.partie, son = new Son(__RES__), monde = new Monde($<HTMLCanvasElement>("#toile"));
const CREATURES = nommer(NIVEAU.creatures), cle = NIVEAU.id, creatures = () => (P.creatures[cle] ??= []), perle = '<img src="images/perle.webp" alt="perles">', pl = (n: number, m: string) => `${n} ${m}${n > 1 ? "s" : ""}`, milliers = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
let ecran: "port" | "choix" | "question" | "trajet" | "fin" = "port", p: Plongee | null = null, pause = false, abandon = false;
/** La page du site d'où l'on vient : le chapitre « Le Starter » du niveau. */
const SITE = `${__ESSAI__ ? "../" : ""}../index.html?chapitre=${NIVEAU.chapitre}:Le%20Starter`;
const airMax = () => 5 + P.ameliorations.air, aidesMax = () => 3 + P.ameliorations.aide;

// ─── Place libre et étiquettes ───
const debout = () => innerWidth <= innerHeight;
function cadrer(): void {
  const q = $("#question"), haut = debout() ? 58 : innerHeight <= 480 ? 48 : 74; let c: Cadre = { x: 0, y: 0, l: innerWidth, h: innerHeight };
  if (!q.hidden) { /* offset… : la place finale, sans le décalage de l'animation d'arrivée. */ c = debout() ? { x: 0, y: haut, l: innerWidth, h: Math.max(130, q.offsetTop - haut) } : { x: 0, y: haut, l: q.offsetLeft, h: innerHeight - haut }; }
  else { const m = document.querySelector<HTMLElement>("#menu>*"); if (ecran === "port" && m && m.classList.contains("accueil") && debout()) { const r = m.getBoundingClientRect(); c = { x: 0, y: 0, l: innerWidth, h: Math.max(200, r.top) }; } }
  monde.cadrer(ecran === "port" && !debout() ? null : c); document.documentElement.style.setProperty("--cx", `${c.x + c.l / 2}px`); document.documentElement.style.setProperty("--cl", `${c.l}px`); document.documentElement.style.setProperty("--cy", `${c.y + c.h * .34}px`); monde.recadrer();
}
new ResizeObserver(() => cadrer()).observe($("#question"));
let etiquettes: { e: HTMLElement; suivre: () => { x: number; y: number } | null }[] = [];
function etiqueter(l: typeof etiquettes): void { const z = $("#etiquettes"); z.innerHTML = ""; etiquettes = l; for (const { e } of l) z.append(e); suivre(); }
function suivre(): void { for (const { e, suivre: f } of etiquettes) { const a = f(); e.style.visibility = a ? "" : "hidden"; if (a) { const l = e.offsetWidth, h = e.offsetHeight; e.style.transform = `translate(${Math.round(Math.min(innerWidth - l - 6, Math.max(6, a.x - l / 2)))}px,${Math.round(Math.min(innerHeight - h - 6, Math.max(64, a.y - h / 2)))}px)`; } } }

// ─── Tableau de bord ───
let affiche = 0;
function bord(): void {
  if (!p) return; const a = $("#air"), n = Math.max(p.reglage.air, p.air); if (a.childElementCount !== n) a.innerHTML = "<i></i>".repeat(n); [...a.children].forEach((e, i) => { const v = i >= p!.air; if (v && !e.classList.contains("vide")) e.classList.add("part"); if (!v) e.classList.remove("part"); e.classList.toggle("vide", v); }); a.classList.toggle("peu", p.air <= 1 && p.phase !== "remontee"); a.setAttribute("aria-label", `Air : ${pl(p.air, "bulle")} sur ${n}`);
  if (p.butin !== affiche) { const b = $("#butin"); b.querySelector("b")!.textContent = String(p.butin); b.querySelector("span")!.textContent = p.butin > 1 ? "perles à bord" : "perle à bord"; b.classList.remove("bond"); void b.offsetWidth; b.classList.add("bond"); affiche = p.butin; }
}
function profondeur(m: number, zone: string): void { $("#jauge b").textContent = `${milliers(m)} m`; $("#jauge span").textContent = zone; $("#jauge i").style.setProperty("--a", `${-135 + 270 * m / 6000}deg`); }
function annoncer(t: string, petit = ""): void { $("#banniere").hidden = true; const d = document.createElement("div"); d.innerHTML = t + (petit ? `<small>${petit}</small>` : ""); $("#annonce").replaceChildren(d); }
function banniere(t: string, s: string, apport = ""): void { const b = $("#banniere"); b.hidden = true; b.querySelector("b")!.textContent = t; b.querySelector("span")!.innerHTML = `${s}${apport ? `<br><b class="apport" style="font-size:1.3rem;line-height:2">${apport}</b>` : ""}`; void b.offsetWidth; b.hidden = false; setTimeout(() => { if (b.querySelector("b")!.textContent === t) b.hidden = true; }, 3000); }

// ─── La radio du port : une explication à la fois, au moment où elle sert, et une seule fois ───
const souris = () => matchMedia("(pointer:fine)").matches;
const RADIO: Record<string, () => string> = {
  passage: () => `Ici la radio du port ! Chaque passage cache une question et un trésor. Choisis celui qui te tente${souris() ? " : clique dessus, ou touches ← et →." : " : touche-le."}`,
  perles: () => `Ramasse les perles : ${souris() ? "le sous-marin suit ta souris, ou les flèches du clavier. Garde Espace appuyé pour aller plus vite." : "fais glisser ton doigt où tu veux, le sous-marin suit. Le bouton éclair fait aller plus vite."}`,
  anneaux: () => "Passe dans les anneaux dorés : chacun te donne deux perles et te pousse en avant.",
  mines: () => "De vieilles mines ! Contourne-les : si tu en touches une, tu perds des perles.",
  guide: () => "Suis l'animal devant toi : il sème des perles derrière lui.",
  spirale: () => "Une spirale de perles. Les deux grosses perles dorées en valent cinq chacune.",
  eboulis: () => "Le gardien fait tomber des rochers ! Passe du côté où tu vois des perles.",
  coffre: () => "Réponds juste, et le coffre s'ouvre. Prends ton temps : il n'y a pas de chrono.",
  creature: () => "Cette créature se laisse photographier seulement si tu réponds juste. Sa photo ira dans ton album.",
  epave: () => "Le coffre de l'épave a un code à trois chiffres. Chaque réponse donne un chiffre.",
  bulles: () => `Un trésor dans chaque bulle, mais une seule est la bonne. ${souris() ? "Clique sur" : "Touche"} ta réponse.`,
  gardien0: () => GARDIENS[0]!.radio, gardien1: () => GARDIENS[1]!.radio, gardien2: () => GARDIENS[2]!.radio, gardien3: () => GARDIENS[3]!.radio,
  page: () => "Tu as trouvé une page du journal du Narval, un sous-marin disparu. Tu pourras la relire au port, dans l'album.",
  lison: () => "Tu as lu la dernière page… Merci. Lison, c'est moi. Ça fait cinquante ans que je suis à cette radio. Je n'ai jamais éteint.",
  air: () => "Une erreur coûte une bulle d'air. Mais rien n'est perdu : cette question reviendra pendant la remontée.",
  remonter: () => "Ton butin n'est à toi qu'une fois remonté. Plus bas, les trésors valent plus. Mais sans air, tu en perds la moitié. Tu continues ?",
  retour: () => "En remontant, tu retrouves les trésors que tu as manqués. Ici, une erreur ne coûte rien.",
};
let filRadio = 0;
function radio(c: string): boolean { if (P.tuto.includes(c)) return false; P.tuto.push(c); carnet.garder(); dire(RADIO[c]!()); return true; }
/** Empêche « : », « ? » ou un nombre de passer seuls à la ligne. */
const insecable = (t: string): string => t.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(\d) (?=\d|m[èe]tres|perles|m\b)/g, "$1\u00a0");
function dire(t: string): void { const r = $("#radio"); r.querySelector("p")!.innerHTML = `${P.pages >= JOURNAL.length ? "<b>Lison</b> : " : ""}${insecable(t)}`; r.hidden = true; void r.offsetWidth; r.hidden = false; son.jouer("radio", .5); const f = ++filRadio; setTimeout(() => { if (f === filRadio) r.hidden = true; }, 14000); }
const taire = () => { filRadio++; $("#radio").hidden = true; };

// ─── Menus du port ───
const menu = $("#menu");
function ouvrir(html: string): void { menu.innerHTML = html; menu.hidden = false; menu.classList.toggle("jeu", ecran !== "port" && ecran !== "fin"); maths(menu); cadrer(); (menu.querySelector<HTMLElement>("[autofocus]"))?.focus({ preventScroll: true }); }
const avoir = () => `<div class="avoir"><span>${perle}<b>${milliers(P.perles)}</b></span></div>`, fermer = `<button type="button" class="rond" data-a="port" aria-label="Fermer">${icone("fermer")}</button>`;
function port(): void {
  ecran = "port"; p = null; $("#hud").hidden = true; $("#choix").hidden = true; ranger(); taire(); etiqueter([]); monde.peindre(PEINTURES.find((x) => x.id === P.peinture)!.couleur); void son.musique("port");
  ouvrir(`<div class="accueil"><h1><small>Réviser les Starters de ${NIVEAU.id.slice(0, -1)}<sup>e</sup></small>La Grande<br>Plongée</h1>${P.plongees ? `<div class="avoir"><span>${perle}<b>${milliers(P.perles)}</b></span><span>Record : <b>${milliers(P.record)} m</b></span></div>` : ""}
    <button type="button" class="bouton orange grand" data-a="starters" autofocus>${icone("descendre")}Plonger</button>
    <div class="rang"><button type="button" class="bouton" data-a="album">${icone("carnet")}Album</button><button type="button" class="bouton" data-a="atelier">${icone("atelier")}Atelier</button><button type="button" class="bouton" data-a="reglages">${icone("reglages")}Réglages</button></div>
    <div class="rang"><a class="bouton sable petit" href="${SITE}">${icone("site")}Retour au site</a></div></div>`);
}
/** Le panneau garde la hauteur de la plus longue description : rien ne bouge quand on survole un numéro. */
function reserver(): void {
  const i = menu.querySelector<HTMLElement>(".panneau.gauche .info"); if (!i) return; const garde = i.innerHTML; i.style.minHeight = "0"; let h = 0; const mesure = (t: string) => { i.innerHTML = t; h = Math.max(h, i.scrollHeight); };
  for (const s of NIVEAU.starters) mesure(decrire(s.n)); for (const n of [0, 1, 2, 9]) mesure(bilanChoix(n)); i.innerHTML = garde; i.style.minHeight = `${Math.ceil(h) + 1}px`;
}
const choisis = new Set<number>(P.starters[cle]?.filter((n) => NIVEAU.starters.some((s) => s.n === n)) ?? []);
function starters(): void {
  ouvrir(`<section class="panneau gauche"><header><h2>Quels Starters veux-tu réviser ?</h2>${fermer}</header>
    <div class="raccourcis" role="group" aria-label="Façon de choisir"><button type="button" class="segment" data-a="jusqua" aria-pressed="${P.choix === "jusqua"}">Tous jusqu'au n°…</button><button type="button" class="segment" data-a="un" aria-pressed="${P.choix === "un"}">Un par un</button>${P.choix === "un" ? `<button type="button" class="segment vider" data-a="rien">Vider</button>` : ""}</div>
    <div class="corps"><div class="grille">${NIVEAU.starters.map((s) => `<button type="button" class="touche" data-s="${s.n}" aria-label="Starter ${s.n}" aria-pressed="${choisis.has(s.n)}">${s.n}${creatures().includes(s.n) ? icone("creature") : ""}</button>`).join("")}</div></div>

    <footer><p class="info"></p><button type="button" class="bouton orange grand" data-a="partir">${icone("descendre")}C'est parti</button></footer></section>`); majStarters(); reserver();
}
const decrire = (n: number): string => { const s = NIVEAU.starters.find((x) => x.n === n)!; return `<b>Starter ${s.n}</b> : ${[...new Set(s.questions.map((q) => famille(q.t, NIVEAU.themes)[1]))].join(", ")}.`; };
const bilanChoix = (n: number): string => n ? `<b>${pl(n, "Starter")} choisi${n > 1 ? "s" : ""}.</b> ${n === 1 ? "Ce sera une petite plongée." : n === 2 ? "Ce sera une plongée moyenne." : "Ce sera une grande plongée."} Tu peux remonter quand tu veux.` : P.choix === "jusqua" ? `${souris() ? "Clique sur" : "Touche"} le <b>dernier Starter vu en classe</b>. Tous ceux d'avant seront choisis aussi.` : souris() ? "Clique sur les numéros. Tu peux aussi garder le bouton appuyé et glisser." : "Touche les numéros que tu veux travailler.";
function majStarters(survol?: number): void {
  menu.querySelectorAll<HTMLElement>("[data-s]").forEach((b) => b.setAttribute("aria-pressed", String(choisis.has(Number(b.dataset.s))))); const i = menu.querySelector(".info"), b = menu.querySelector<HTMLButtonElement>('[data-a="partir"]'); if (!i || !b) return; b.disabled = !choisis.size;
  const J = P.choix === "jusqua", gr = menu.querySelector(".grille"); gr?.classList.toggle("jusqua", J); gr?.querySelectorAll<HTMLElement>("[data-s]").forEach((x) => { const n = Number(x.dataset.s); x.classList.toggle("dernier", J && n === Math.max(0, ...choisis)); x.classList.toggle("avant", J && !!survol && n <= survol); });
  if (survol && J) { i.innerHTML = survol === 1 ? "Réviser le <b>Starter 1</b>." : `Réviser les Starters <b>1 à ${survol}</b>.`; return; }
  if (survol) { i.innerHTML = decrire(survol); return; }
  i.innerHTML = bilanChoix(choisis.size);
}
let lue = 0;
/** L'album : les créatures, les gardiens vaincus et le journal du Narval. */
function album(quoi: "creatures" | "gardiens" | "journal" = "creatures"): void {
  const c = creatures(), T: [typeof quoi, string, string, number, number][] = [["creatures", "creature", "Créatures", c.length, CREATURES.length], ["gardiens", "gardien", "Gardiens", P.gardiens.length, GARDIENS.length], ["journal", "journal", "Journal", P.pages, JOURNAL.length]]; if (quoi === "journal" && !menu.querySelector(".feuille,.manque")) lue = Math.max(0, P.pages - 1);
  const info = { creatures: "Chaque Starter cache une créature. Choisis son Starter, puis réponds juste quand tu la croises.", gardiens: "Un gardien attend au bout de chaque zone. Réussis ses questions pour qu'il recule.", journal: P.pages < JOURNAL.length - 1 ? "Ouvre d'autres épaves pour trouver la suite." : P.pages < JOURNAL.length ? "La dernière page est tout au fond, derrière le gardien des abysses." : "Tu as retrouvé tout le journal." }[quoi];
  ouvrir(`<section class="panneau"><header><h2>Album</h2>${fermer}</header><div class="raccourcis" role="group" aria-label="Rubriques">${T.map(([a, i, n, x, y]) => `<button type="button" class="segment" data-a="${a}" aria-pressed="${a === quoi}">${icone(i)}${n} <small>${x}/${y}</small></button>`).join("")}</div><div class="corps">${quoi === "journal" ? (lue < P.pages ? feuille(lue) : `<div class="manque">${icone("cadenas")}<p>Page ${lue + 1} : pas encore trouvée</p></div>`) : `<div class="album ${quoi}"></div>`}</div><footer>${quoi === "journal" ? `<button type="button" class="bouton petit" data-a="page-avant" aria-label="Page précédente" ${lue ? "" : "disabled"}>${icone("gauche")}</button><p class="info" style="text-align:center"><b>Page ${lue + 1} sur ${JOURNAL.length}</b><br>${info}</p><button type="button" class="bouton petit" data-a="page-apres" aria-label="Page suivante" ${lue < JOURNAL.length - 1 ? "" : "disabled"}>${icone("droite")}</button>` : `<p class="info">${info}</p>`}</footer></section>`);
  const g = menu.querySelector(".album"); if (!g) return; const L = quoi === "gardiens" ? GARDIENS : CREATURES; let i = 0;
  const suite = () => { for (let k = 0; k < 4 && i < L.length; k++, i++) { const x = L[i]!, oui = quoi === "gardiens" ? P.gardiens.includes(i) : c.includes(i + 1), f = document.createElement("figure"); f.style.setProperty("--r", `${((i * 37) % 5 - 2) * .5}deg`); f.innerHTML = `<img src="${quoi === "gardiens" ? monde.gardienPortrait(i, oui) : monde.portrait(i + 1, oui)}" alt=""><figcaption><b>${oui ? x.nom : quoi === "gardiens" ? "Pas encore vaincu" : "Pas encore vue"}</b>${oui ? x.texte : quoi === "gardiens" ? ZONES[i]!.nom : `Starter ${i + 1}`}</figcaption>`; g.append(f); } if (i < L.length && g.isConnected) requestAnimationFrame(suite); }; suite();
}
const ETAL: [Amelioration, string, string, string][] = [["air", "bouteille", "Bouteille d'air", "Une bulle d'air de plus au départ."], ["aide", "aide", "Boîte à idées", "Un coup de pouce de plus par plongée."], ["aimant", "aimant", "Aimant à perles", "Les perles viennent à toi de plus loin."]];
function atelier(): void {
  ouvrir(`<section class="panneau"><header><h2>L'atelier du port</h2>${avoir()}${fermer}</header><div class="corps"><div class="etal">${ETAL.map(([a, i, n, t]) => { const v = P.ameliorations[a], c = PRIX[a][v]; return `<article>${icone(i)}<div><b>${n}</b><p>${t}</p><span class="points">${"●".repeat(v)}${"○".repeat(PRIX[a].length - v)}</span></div>${c === undefined ? "<b>Installé</b>" : `<button type="button" class="bouton petit ${c <= P.perles ? "vert" : ""}" data-achat="${a}" ${c > P.perles ? "disabled" : ""}><img src="images/perle.webp" alt="" width="22">${c}</button>`}</article>`; }).join("")}</div>
    <h3>Peinture du sous-marin</h3><div class="peintures">${PEINTURES.map((c) => `<button type="button" data-peinture="${c.id}" aria-pressed="${P.peinture === c.id}" style="--p:${c.couleur}"><i></i>${c.nom}${P.peintures.includes(c.id) ? "" : `<span><img src="images/perle.webp" alt="">${c.prix}</span>`}</button>`).join("")}</div></div></section>`);
}
function reglages(): void {
  const r = P.reglages, seg = (n: string, l: [string, string][], v: string) => `<div>${l.map(([x, t]) => `<button type="button" class="segment" data-r="${n}" data-v="${x}" aria-pressed="${v === x}">${t}</button>`).join("")}</div>`, jeu = ecran !== "port";
  ouvrir(`<section class="panneau" style="width:min(640px,100%)"><header><h2>${jeu ? "Pause" : "Réglages"}</h2>${jeu ? "" : fermer}</header><div class="corps">
    <div class="reglage"><label for="r-son">Bruitages</label><input type="range" id="r-son" min="0" max="100" step="5" value="${r.son}"></div><div class="reglage"><label for="r-musique">Musique</label><input type="range" id="r-musique" min="0" max="100" step="5" value="${r.musique}"></div>
    <div class="reglage"><span>Image</span>${seg("image", [["auto", "Auto"], ["belle", "Belle"], ["rapide", "Rapide"]], r.image)}</div><div class="reglage"><span>Secousses et sursauts</span>${seg("doux", [["non", "Oui"], ["oui", "Doucement"]], r.doux ? "oui" : "non")}</div>
    ${document.fullscreenEnabled ? `<div class="reglage"><span>Plein écran</span><div><button type="button" class="segment" data-a="plein">${icone("plein")}</button></div></div>` : ""}
    <div class="reglage"><span>Revoir les explications de la radio</span><div><button type="button" class="segment" data-a="tuto">Remettre au début</button></div></div></div>
    ${jeu ? `<p class="info pause">Si tu quittes, les perles déjà à bord sont gardées.</p><footer><a class="bouton sable" href="${SITE}">${icone("site")}Retour au site</a><button type="button" class="bouton" data-a="abandon">${icone("monter")}Remonter</button><button type="button" class="bouton orange" data-a="reprendre" autofocus>Reprendre</button></footer>` : ""}</section>`);
}
function appliquer(): void { const r = P.reglages; son.regler(r.son / 100, r.musique / 100); monde.doux = r.doux; monde.reglerImage(r.image, devicePixelRatio); monde.reglerAimant(P.ameliorations.aimant); }
let glisse: boolean | null = null;
menu.addEventListener("pointerdown", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-s]"); if (!b) return; const n = Number(b.dataset.s); glisse = !choisis.has(n); basculer(n, glisse); (e.target as Element).releasePointerCapture?.(e.pointerId); });
menu.addEventListener("pointerover", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-s]"); if (!b) return; const n = Number(b.dataset.s); if (glisse !== null && e.buttons) basculer(n, glisse); if (e.pointerType === "mouse") majStarters(n); });
menu.addEventListener("pointerout", (e) => { if ((e.target as HTMLElement).closest("[data-s]") && e.pointerType === "mouse") majStarters(); }); addEventListener("pointerup", () => { glisse = null; });
function basculer(n: number, oui: boolean): void { if (P.choix === "jusqua") { if (choisis.size === n && Math.max(...choisis) === n) return; choisis.clear(); for (const s of NIVEAU.starters) if (s.n <= n) choisis.add(s.n); son.jouer("cran", .6, .8 + n / 60); majStarters(); return; } if (choisis.has(n) === oui) return; if (oui) choisis.add(n); else choisis.delete(n); son.jouer("cran", .6, oui ? 1.15 : .9); majStarters(); }
menu.addEventListener("click", (e) => {
  const c = e.target as HTMLElement, a = c.closest<HTMLElement>("[data-a]")?.dataset.a, s = c.closest<HTMLElement>("[data-s]"), ach = c.closest<HTMLElement>("[data-achat]")?.dataset.achat as Amelioration | undefined, pe = c.closest<HTMLElement>("[data-peinture]")?.dataset.peinture, r = c.closest<HTMLElement>("[data-r]");
  if (s) { if (e.detail === 0) basculer(Number(s.dataset.s), !choisis.has(Number(s.dataset.s))); return; } if (a || ach || pe || r) son.jouer("clic");
  if (ach && carnet.acheter(ach)) { son.jouer("tresor", .6); atelier(); appliquer(); } if (pe) { if (carnet.peindre(pe)) { monde.peindre(PEINTURES.find((x) => x.id === pe)!.couleur); atelier(); } else son.jouer("rate", .5); }
  if (r) { if (r.dataset.r === "image") P.reglages.image = r.dataset.v as "auto"; else P.reglages.doux = r.dataset.v === "oui"; carnet.garder(); appliquer(); reglages(); }
  switch (a) { case "port": port(); break; case "starters": starters(); break; case "album": album(); break; case "atelier": atelier(); break; case "reglages": reglages(); break; case "jusqua": case "un": P.choix = a; if (a === "jusqua" && choisis.size) { const n = Math.max(...choisis); for (const s of NIVEAU.starters) if (s.n <= n) choisis.add(s.n); } carnet.garder(); starters(); break; case "creatures": case "gardiens": case "journal": album(a); break; case "page-avant": lue--; album("journal"); break; case "page-apres": lue++; album("journal"); break; case "rien": choisis.clear(); majStarters(); break; case "partir": if (choisis.size) void plonger(); break; case "plein": void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()); break; case "tuto": P.tuto = []; carnet.garder(); c.closest("button")!.textContent = "C'est fait"; break; case "reprendre": reprendre(); break; case "abandon": abandon = true; reprendre(); sortirVite(); break; case "retour": suiteFin?.(); break; }
});
menu.addEventListener("input", (e) => { const i = e.target as HTMLInputElement; if (i.id === "r-son") P.reglages.son = Number(i.value); if (i.id === "r-musique") P.reglages.musique = Number(i.value); carnet.garder(); son.regler(P.reglages.son / 100, P.reglages.musique / 100); if (i.id === "r-son") son.jouer("perle", .5); });
function mettrePause(): void { if (ecran === "port" || ecran === "fin" || pause) return; pause = true; reglages(); }
function reprendre(): void { pause = false; menu.hidden = true; menu.innerHTML = ""; }

// ─── La plongée ───
let reponseChoix: ((i: number) => void) | null = null, visee = -1, suiteFin: (() => void) | null = null, sortirVite: () => void = () => {};
const GENRES: Record<Genre, string> = { coffre: "Coffre", creature: "Créature", epave: "Épave à code", regle: "Règle des profondeurs", bulles: "Bulles au trésor", pince: "Morceaux à attraper", courant: "Chiffres dans le courant", photo: "Poissons à photographier", gardien: "Gardien" };
async function plonger(): Promise<void> {
  if (ecran === "trajet") return; ecran = "trajet"; abandon = false; P.starters[cle] = [...choisis].sort((a, b) => a - b); carnet.garder(); menu.hidden = true; menu.innerHTML = ""; cadrer();
  p = new Plongee({ niveau: NIVEAU, starters: P.starters[cle]!, air: airMax(), aides: aidesMax(), graine: Math.floor(Math.random() * 1e9), connus: carnet.connus, creatures: creatures() }); affiche = -1; $("#air").innerHTML = "";
  await monde.plonger(); document.body.classList.add("voile"); await monde.attendre(.7); monde.nouvelle(p.reglage.graine, p.parZone); $("#hud").hidden = false; bord(); profondeur(0, ZONES[0]!.nom); void son.musique("plongee"); setTimeout(() => document.body.classList.remove("voile"), 900 / monde.vitesse);
  majMission(); banniere(ZONES[0]!.nom, "De 0 à 200 mètres. Les rayons du soleil arrivent jusqu'ici."); await descendre(p); await remonter(p); await finir(p);
}
const MOTS = ["", "De 200 à 1 000 mètres. La lumière s'éteint peu à peu.", "De 1 000 à 4 000 mètres. Ici, il fait nuit tout le temps.", "De 4 000 à 6 000 mètres. Peu de gens sont descendus jusqu'ici."];
async function descendre(p: Plongee): Promise<void> {
  let zone = 0;
  while (p.phase === "choix") {
    ecran = "trajet"; const k = p.fait; let titre = k === 0; cadrer(); if (p.zone !== zone) { titre = true; zone = p.zone; banniere(ZONES[zone]!.nom, MOTS[zone]!, p.airRendu ? "+1 bulle d'air et +1 coup de pouce" : "+1 coup de pouce"); son.jouer(zone === 3 ? "grave" : "sonar"); if (zone === 2) void son.musique("abysses"); if (zone === 3) son.jouer("souffle", .7); }
    profondeur(p.profondeur, ZONES[p.zone]!.nom); bord(); const seul = p.choix.length === 1; let i = 0;
    // Une surprise ou un gardien : pas d'arrêt, on fonce dessus. Sinon, on peut choisir son passage sans attendre d'être arrivé.
    if (seul) { const g = p.choix[0]!; if (g.genre === "gardien") { banniere(GARDIENS[g.zone]!.nom, "Un gardien barre le passage !"); son.jouer("grave", .8); } else annoncer("Droit devant !", g.genre === "creature" && g.nouvelle ? "Créature inconnue" : GENRES[g.genre]); }
    else { void monde.allerAuChoix(k, p.choix); await monde.attendre(titre ? 1.9 : .3); } if (abandon) { p.remonter(); break; }
    // Une mission à la fois ; la toute première n'arrive qu'à la deuxième zone, quand l'élève sait déjà jouer.
    const neuve = !seul && (P.plongees || zone) ? p.donnerMission(P.record, P.mission as Mission["sorte"] | undefined) : undefined; if (neuve) { P.mission = neuve.sorte; carnet.garder(); } majMission();
    if (!seul) { i = await choisir(p, neuve); if (i < 0) { p.remonter(); break; } } else if (abandon) { p.remonter(); break; }
    const r = p.choisir(i); P.enCours = { butin: p.butin, profondeur: p.profondeur }; carnet.garder(); ecran = "trajet"; son.jouer("bulles", .5); await monde.traverser(k, i, seul); await feterMissions(p); if (abandon) { p.remonter(); break; } await rencontrer(p, k, r); if (abandon && (p.phase === "choix" || p.phase === "rencontre")) { p.remonter(); break; }
  }
  etiqueter([]); $("#choix").hidden = true;
}
function majMission(): void { const m = p?.mission, e = $("#mission"); e.hidden = !m; if (!m) return; e.querySelector("p")!.textContent = m.court; e.querySelector("b")!.textContent = m.sorte === "butin" ? `${Math.min(p!.butin, m.but)}/${m.but}` : m.but > 1 ? `${m.fait}/${m.but}` : ""; }
/** Annonce les missions tout juste réussies. */
async function feterMissions(p: Plongee): Promise<void> { for (let m = p.annonce(); m; m = p.annonce()) { majMission(); bord(); son.jouer("fini", .6); annoncer("Mission réussie !", `+${m.prime} perles`); await monde.attendre(1); } }
function choisir(p: Plongee, neuve?: Mission): Promise<number> {
  ecran = "choix"; $("#banniere").hidden = true; $("#annonce").replaceChildren(); visee = -1;
  etiqueter(p.choix.map((c, i) => {
    const e = document.createElement("button"); e.type = "button"; e.className = "passage"; const vue = c.genre === "creature" && !c.nouvelle, themes = [...new Set(c.questions.map((q) => q.theme))];
    e.innerHTML = `${icone(c.genre)}<b>${c.genre === "creature" ? (vue ? CREATURES[c.starter - 1]!.nom : "Créature inconnue") : c.genre === "gardien" ? GARDIENS[c.zone]!.nom : GENRES[c.genre]}</b><span>${themes.length > 2 ? "Thèmes mélangés" : themes.join(", ")}</span>${c.filon ? `<span class="filon">${icone("filon")}À retravailler : trésor plus gros</span>` : ""}<span class="prix">${perle}${c.valeur * c.questions.length + (c.questions.length > 1 ? c.valeur : 0)}</span><kbd>${i ? "→" : "←"}</kbd>`;
    e.onclick = () => { son.jouer("clic"); reponseChoix?.(i); }; e.onpointerenter = (v) => { if (v.pointerType === "mouse") { monde.pencher(i); son.jouer("cran", .25); } }; e.onpointerleave = () => monde.pencher(null); return { e, suivre: () => { const a = monde.ancrePassage(i), v = a && monde.projeter(a); return v?.devant ? v : null; } };
  }));
  $("#choix-texte").textContent = "Quel passage prends-tu ?"; $("#b-remonter span").textContent = p.butin ? `Remonter avec ${pl(p.butin, "perle")}` : "Remonter"; $("#choix").hidden = false; const hs = etiquettes.map((x) => x.e.offsetHeight); etiquettes.forEach((x) => { x.e.style.minHeight = `${Math.max(...hs)}px`; }); const dit = radio("passage") || (p.fait >= 1 && radio("remonter")); if (neuve && !dit) dire(`Une mission pour toi : ${neuve.texte}. Il y a <b>${neuve.prime} perles</b> à gagner.`); if (p.air <= 1) son.jouer("coeur", .6);
  return new Promise((ok) => { sortirVite = () => reponseChoix?.(-1); reponseChoix = (i) => { reponseChoix = null; sortirVite = () => {}; $("#choix").hidden = true; etiqueter([]); monde.pencher(null); taire(); ok(i); }; });
}
async function rencontrer(p: Plongee, k: number, r: Rencontre): Promise<void> {
  const roues: Roue[] = r.questions.map(() => ({ v: null, etat: "" })); $("#question").hidden = true;
  // La place de la fiche est connue avant qu'elle n'apparaisse : la caméra se pose directement au bon endroit.
  const l = innerHeight <= 480 ? Math.min(620, innerWidth * .66) : Math.min(680, Math.max(400, innerWidth * .42)); monde.cadrer(debout() ? { x: 0, y: 58, l: innerWidth, h: innerHeight * .36 } : { x: 0, y: 74, l: innerWidth - l - 18, h: innerHeight - 74 }); await monde.montrer(k, r); taire(); const mot = r.genre === "gardien" ? `gardien${r.zone}` : r.genre; if (mot in RADIO) radio(mot); // La pince et la règle s'expliquent dans la fiche : la radio cacherait le jeu.
  for (let j = 0; j < r.questions.length; j++) {
    const q = r.questions[j]!, mode = r.genre === "regle" ? "regle" : r.genre === "bulles" ? "qcm" : r.genre === "pince" || r.genre === "courant" || r.genre === "photo" ? r.genre : "saisie", nombres = mode === "photo" ? portes(q, p) : [], props = q.qcm ? (q.ordre ? q.qcm : p.h.melange(q.qcm)).map((c) => ({ html: c.text, juste: !!c.correct })) : mode === "photo" ? nombres.map((t) => ({ html: `$${saisieEnLatex(t)}$`, juste: estJuste(q, t) })) : undefined; let visee = 0, regle: { min: number; max: number } | null = null;
    if (mode === "regle") { const v = entierVise(q)!, pas = 5, bas = Math.floor((v - p.h.entier(3, 16)) / pas) * pas; regle = { min: bas, max: bas + 20 }; visee = debout() || p.h.vrai() ? bas : bas + 20; if (visee === v) visee = visee === bas ? bas + 20 : bas; await monde.dresserRegle(regle.min, regle.max, pas); }
    const morceaux = mode === "pince" ? disperser(q, p.h) : mode === "courant" ? emportes(q, p.h) : [], pris: number[] = []; if (mode === "pince") { attraper = null; await monde.dresserPince(morceaux.length); }
    ecran = "question"; const attente = poser({ question: q, valeur: r.valeur, pris: () => pris.map((x) => morceaux[x]!).join(""), relacher: () => { const i = pris.pop(); if (i !== undefined) { if (mode === "pince") monde.relacher(i); assembler(pris.map((x) => morceaux[x]!).join("")); } }, entete: `${q.theme}`, aides: p.aides, mode: q.qcm ? "qcm" : mode, ...(r.genre === "epave" ? { roues } : {}), ...(props ? { propositions: props } : {}), prendreAide: () => { const oui = p.aider(); if (oui) son.jouer("sonar", .5, 1.3); return oui; }, lire: () => visee, bouger: (d) => { visee = Math.min(regle!.max, Math.max(regle!.min, visee + d)); son.jouer("cran", .4); } }); cadrer();
    if (regle) reglee = { viser: (y) => { const v = monde.lireRegle(y); if (v !== visee) { visee = v; son.jouer("cran", .3); } }, tenir: () => monde.placerRegle(visee) };
    if (mode === "pince") {
      etiqueter(morceaux.map((t, i) => { const e = document.createElement("button"); e.type = "button"; e.className = "morceau"; e.setAttribute("aria-label", t); if (typeof katex !== "undefined") katex.render(saisieEnLatex(t), e, { throwOnError: false, strict: false, trust: true }); e.onclick = () => attraper?.(i); e.onpointerenter = (v) => { if (v.pointerType === "mouse") viserMorceau(i); }; e.onpointerleave = () => viserMorceau(-1); return { e, suivre: () => { const a = monde.ancreMorceau(i); if (!a) return null; const d = Math.max(44, monde.tailleMorceau); e.style.width = e.style.height = `${d}px`; e.style.fontSize = `${Math.min(1.9, d / 46) * (t.length > 6 ? .62 : t.length > 4 ? .74 : 1)}rem`; return monde.projeter(a); } }; }));
      attraper = (i) => { if (pris.includes(i) || !enAttente()) return; pris.push(i); monde.attraper(i); viserMorceau(-1); assembler(pris.map((x) => morceaux[x]!).join("")); };
    }
    if (mode === "courant") {
      const dessins = morceaux.map((t) => { const x = document.createElement("i"); if (typeof katex !== "undefined") katex.render(t === "," ? "{,}" : t, x, { throwOnError: false }); return x.innerHTML; }); monde.ouvrirCourant(morceaux, p.h.entier(1, 1e6));
      monde.onAttrape = (v) => { if (!enAttente() || pris.length >= 7) return; pris.push(v); assembler(pris.map((x) => morceaux[x]!).join("")); };
      etiqueter(Array.from({ length: 12 }, (_, i) => { const e = document.createElement("button"); e.type = "button"; e.className = "morceau flot"; e.tabIndex = -1; let vu = -1; e.onclick = () => monde.foncer(i); return { e, suivre: () => { const b = monde.bulleCourant(i); if (!b) return null; if (b.v !== vu) { vu = b.v; e.innerHTML = dessins[vu]!; e.setAttribute("aria-label", morceaux[vu]!); } const d = Math.min(220, Math.max(40, b.px)); e.style.width = e.style.height = `${d}px`; e.style.fontSize = `${Math.min(76, Math.max(20, b.px * .56))}px`; const q = monde.projeter(b.p); return q.devant ? q : null; } }; }));
    }
    if (mode === "photo") { document.body.classList.add("photo"); etiqueter(nombres.map((t, i) => { const e = document.createElement("button"); e.type = "button"; e.className = "morceau pancarte"; e.setAttribute("aria-label", t); if (typeof katex !== "undefined") katex.render(saisieEnLatex(t), e, { throwOnError: false, strict: false, trust: true }); e.onpointerdown = (v) => { v.preventDefault(); choisirProposition(i); }; e.onclick = () => choisirProposition(i); return { e, suivre: () => { const a = monde.ancrePoisson(i); if (!a) return null; const q = monde.projeter(a); return q.devant ? q : null; } }; })); }
    if (r.genre === "bulles") etiqueter(props!.map((x, i) => { const e = document.createElement("button"); e.type = "button"; e.className = "bulle-choix"; const court = x.html.replace(/\\[a-z]+|[{}$\\]|<[^>]+>/g, "").length < 22; e.innerHTML = `<div><i>${"ABCD"[i]}</i>${court ? `<div>${mathiser(x.html)}</div>` : ""}</div>`; maths(e); e.onclick = () => choisirProposition(i); return { e, suivre: () => { const a = monde.ancreBulle(i); return a && monde.projeter(a); } }; }));
    sortirVite = () => choisirSortie?.(); const rep = await Promise.race([attente, new Promise<null>((ok) => { choisirSortie = () => ok(null); })]); choisirSortie = null; sortirVite = () => {}; reglee = null; attraper = null; document.body.classList.remove("photo"); $("#viseur").hidden = true; if (mode === "courant") monde.finirCourant(); viseM = -1; etiqueter([]); taire(); if (!rep) break; carnet.noter(q.id, rep.juste); const v = p.repondre(rep.juste); if (r.genre === "epave") roues[j] = { v: chiffre(q)!, etat: rep.juste ? "bon" : "faux" };
    if (rep.juste) { P.enCours = { butin: p.butin, profondeur: p.profondeur }; carnet.garder(); son.jouer("juste", .7, 1 + Math.min(6, p.serie) * .05); annoncer(p.serie >= 3 ? `Juste ! ${p.serie} d'affilée` : ["Juste !", "Bien vu !", "Exact !", "C'est ça !"][p.repondues % 4]!, `+${v.gagne} perles`); void corriger(q, rep, { titre: "Juste !", seule: monde.attendre(1.5) }); if (r.genre === "epave") majRoues(roues); await Promise.all([monde.reussir(r, j, v.finie, rep.choix), monde.attendre(1.05)]); bord(); await feterMissions(p); if (v.decouverte) await decouvrir(v.decouverte); }
    else { son.jouer("rate", .7); $("#eclat").classList.remove("on"); void $("#eclat").offsetWidth; $("#eclat").classList.add("on"); bord(); if (p.air === 1 && !v.urgence) son.jouer("coeur", .9); void monde.rater(r, v.finie, rep.choix); if (r.genre === "epave") majRoues(roues); const c = corriger(q, rep, { titre: "Pas cette fois", note: v.urgence ? "" : "Tu retrouveras cette question pendant la remontée.", bouton: "Compris" }); cadrer(); if (!v.urgence) radio("air"); await c; taire(); }
    if (v.vaincu !== undefined) { const G = GARDIENS[v.vaincu]!, neuf = !P.gardiens.includes(v.vaincu); if (neuf) { P.gardiens.push(v.vaincu); carnet.garder(); } ranger(); cadrer(); son.jouer("fini", .7); banniere("La voie est libre !", G.recule, neuf ? "Son portrait est dans ton album" : ""); await monde.attendre(1.9); $("#banniere").hidden = true; }
    if (v.finie && !v.urgence) { const n = (r.genre === "epave" && r.reussies >= 2) || v.vaincu === 3 ? pageTrouvee(P.pages, v.vaincu === 3) : undefined; if (n !== undefined) await trouverPage(n); }
    if (v.urgence) break; if (abandon) break;
  }
  ranger(); cadrer(); bord(); if (p.urgence) { banniere("Plus d'air !", "Remontée d'urgence : la moitié du butin est tombée au fond."); son.jouer("coeur"); await monde.attendre(2.2); }
}
/** Les valeurs portées par les poissons : une seule est juste. */
function portes(q: Rencontre["questions"][number], p: Plongee): string[] { for (let i = 0; i < 12; i++) { const v = valeurs(q, p.h); if (v) return v; } return valeurs(q, new Hasard(1))!; }
const majRoues = (l: Roue[]) => { [...$("#roues").children].forEach((e, i) => { e.className = l[i]!.etat; e.textContent = l[i]!.v === null ? "?" : String(l[i]!.v); }); };
let attraper: ((i: number) => void) | null = null, viseM = -1;
function viserMorceau(i: number): void { viseM = i; monde.viserMorceau(i < 0 ? null : i); document.querySelectorAll(".morceau").forEach((x, j) => x.classList.toggle("vise", i === j)); if (i >= 0) son.jouer("cran", .2); }
/** Au clavier : passe au morceau le plus proche dans la direction demandée. */
function allerMorceau(f: string): void { const l = [...document.querySelectorAll<HTMLElement>(".morceau")].map((e, i) => ({ i, vu: e.style.visibility !== "hidden", r: e.getBoundingClientRect() })).filter((x) => x.vu); if (!l.length) return; const a = l.find((x) => x.i === viseM); if (!a) { viserMorceau(l[0]!.i); return; } const [dx, dy] = { gauche: [-1, 0], droite: [1, 0], haut: [0, -1], bas: [0, 1] }[f] as [number, number], n = l.filter((x) => x !== a).map((x) => { const X = x.r.x - a.r.x, Y = x.r.y - a.r.y, k = X * dx + Y * dy; return { i: x.i, k, d: k + 2.2 * Math.abs(X * dy + Y * dx) }; }).filter((x) => x.k > 8).sort((x, y) => x.d - y.d)[0]; if (n) viserMorceau(n.i); }
const feuille = (n: number): string => { const g = JOURNAL[n]!; return `<article class="feuille ${g.main}"><figure><img src="${monde.photo(g.photo)}" alt=""><figcaption>${g.legende}</figcaption></figure><h3>${g.lieu}</h3>${g.texte.map((t) => `<p>${insecable(t)}</p>`).join("")}</article>`; };
async function trouverPage(n: number): Promise<void> {
  P.pages = n + 1; carnet.garder(); ranger(); cadrer(); son.jouer("ouvre", .7); const fin = n === JOURNAL.length - 1; ouvrir(`<section class="panneau page"><header><h2>${fin ? "La dernière page" : `Journal du Narval \u00a0: page\u00a0${n + 1}\u00a0sur\u00a0${JOURNAL.length}`}</h2></header><div class="corps">${feuille(n)}</div><footer><p class="info">${fin ? "Tu connais maintenant toute l'histoire." : "Il reste des pages dans d'autres épaves."}</p><button type="button" class="bouton orange" data-a="retour" autofocus>Continuer</button></footer></section>`);
  await new Promise<void>((ok) => { suiteFin = ok; }); suiteFin = null; menu.hidden = true; menu.innerHTML = ""; if (fin) { radio("lison"); await monde.attendre(6); } else if (radio("page")) await monde.attendre(1);
}
let reglee: { viser(y: number): void; tenir(): void } | null = null;
async function decouvrir(n: number): Promise<void> { creatures().push(n); carnet.garder(); const c = CREATURES[n - 1]!; ranger(); cadrer(); son.jouer("fini", .6); ouvrir(`<section class="panneau fin" style="width:min(460px,100%)"><h2>Nouvelle créature !</h2><div class="album" style="grid-template-columns:min(320px,100%)"><figure style="--r:-1.5deg"><img src="${monde.portrait(n, true)}" alt=""><figcaption><b style="font-size:1.35rem">${c.nom}</b>${c.texte}</figcaption></figure></div><footer><button type="button" class="bouton orange" data-a="retour" autofocus>Continuer</button></footer></section>`); await new Promise<void>((ok) => { suiteFin = ok; }); suiteFin = null; menu.hidden = true; menu.innerHTML = ""; }
async function remonter(p: Plongee): Promise<void> {
  if (p.phase !== "remontee") { ecran = "trajet"; return; } document.body.classList.add("voile"); await monde.attendre(.7); const z = p.zone, n = p.perdues.length; monde.remonter(z, n); void son.musique("plongee"); setTimeout(() => document.body.classList.remove("voile"), 900 / monde.vitesse); cadrer(); banniere("Remontée", `${pl(n, "trésor")} à retrouver en chemin.`); await monde.attendre(1.9); $("#banniere").hidden = true; radio("retour"); let i = 0; const de = p.profondeur; abandon = false;
  while (p.phase === "remontee") {
    ecran = "question"; const x = p.perdues[0]!, q = x.question, props = q.qcm ? (q.ordre ? q.qcm : p.h.melange(q.qcm)).map((c) => ({ html: c.text, juste: !!c.correct })) : undefined, m = Math.round(de * (1 - i / n) / 5) * 5; profondeur(m, ZONES.find((s) => m <= s.a)!.nom); monde.versSurface(z * (1 - i / n));
    const a = poser({ question: q, valeur: x.valeur, entete: `${q.theme} · trésor ${i + 1}/${n}`, aides: p.aides, mode: q.qcm ? "qcm" : "saisie", ...(props ? { propositions: props } : {}), prendreAide: () => p.aider() }); cadrer(); let sorti = false; sortirVite = () => { sorti = true; choisirSortie?.(); }; const rep = await Promise.race([a, new Promise<null>((ok) => { choisirSortie = () => ok(null); })]); choisirSortie = null; if (!rep || sorti) break; taire(); carnet.noter(q.id, rep.juste); const v = p.repondre(rep.juste); i++;
    if (rep.juste) { son.jouer("juste", .7); annoncer("Retrouvé !", `+${v.gagne} perles`); void corriger(q, rep, { titre: "Retrouvé !", seule: monde.attendre(2) }); await Promise.all([monde.rendre(true), monde.attendre(1.5)]); bord(); await feterMissions(p); } else { son.jouer("rate", .5); void monde.rendre(false); await corriger(q, rep, { titre: "Pas encore", note: "Ce trésor retourne au fond. Il t'attendra à la prochaine plongée.", bouton: "Compris" }); }
  }
  ranger(); sortirVite = () => {};
}
let choisirSortie: (() => void) | null = null;
async function finir(p: Plongee): Promise<void> {
  ecran = "trajet"; ranger(); await feterMissions(p); document.body.classList.add("voile"); await monde.attendre(.7); const prof = p.profondeur, record = prof > P.record && P.plongees > 0; P.perles += p.butin; P.record = Math.max(P.record, prof); P.plongees++; delete P.enCours; carnet.garder(); $("#hud").hidden = true; taire(); monde.port(); setTimeout(() => document.body.classList.remove("voile"), 900 / monde.vitesse); ecran = "fin"; void son.musique("port"); son.jouer("fini", .7);
  const fond = p.fait >= p.total, l = [`Profondeur atteinte : <b>${milliers(prof)} m</b>${record ? " · nouveau record !" : ""}`, ...(p.retrouvees ? [`${pl(p.retrouvees, "trésor")} retrouvé${p.retrouvees > 1 ? "s" : ""} en remontant`] : []), ...(p.missionsReussies.length ? [`${pl(p.missionsReussies.length, "mission")} réussie${p.missionsReussies.length > 1 ? "s" : ""}`] : []), ...(p.urgence ? ["Remontée d'urgence : la prochaine fois, remonte un peu plus tôt."] : [])];
  ouvrir(`<section class="panneau fin" style="width:min(${p.trouvees.length > 2 ? 860 : 620}px,100%)"><h2>${fond && !p.urgence ? "Tu as touché le fond de l'océan !" : "De retour au port"}</h2><div class="gain"><img src="images/perle.webp" alt=""><span>+0</span></div><ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul>${p.trouvees.length ? `<div class="corps" style="width:100%"><div class="album">${p.trouvees.map((n) => `<figure style="--r:${n % 3 - 1}deg"><img src="${monde.portrait(n, true)}" alt=""><figcaption><b>${CREATURES[n - 1]!.nom}</b></figcaption></figure>`).join("")}</div></div>` : ""}<footer><a class="bouton sable" href="${SITE}">${icone("site")}Retour au site</a><button type="button" class="bouton" data-a="port">${icone("accueil")}Port</button><button type="button" class="bouton orange" data-a="partir" autofocus>${icone("descendre")}Replonger</button></footer></section>`);
  const g = menu.querySelector<HTMLElement>(".gain span")!, t0 = performance.now(), n = p.butin, pas = () => { const k = Math.min(1, (performance.now() - t0) / 1100); g.textContent = `+${Math.round(n * k)}`; if (k < 1 && g.isConnected) requestAnimationFrame(pas); }; pas();
}

// ─── Commandes ───
brancherLoupe(); brancher(() => son.jouer("cran", .35)); $("#b-remonter").onclick = () => { son.jouer("clic"); reponseChoix?.(-1); }; $("#b-pause").onclick = () => mettrePause(); $("#radio button").onclick = taire; let filet = 0, derniere = 0;
/** Chaque perle attrapée à la suite sonne un peu plus haut. */
monde.onPerle = (n) => { p?.ramasser(n); bord(); majMission(); const t = performance.now(); filet = t - derniere < 900 ? Math.min(14, filet + 1) : 0; derniere = t; son.jouer("perle", .55, .85 + filet * .06); };
monde.onChoc = () => { const n = p?.heurter(3) ?? 0; filet = 0; bord(); $("#eclat").classList.remove("on"); void $("#eclat").offsetWidth; $("#eclat").classList.add("on"); annoncer("Aïe !", n ? `−${pl(n, "perle")}` : ""); }; monde.onTrajet = (t) => { radio(t); }; monde.onSon = (n, v) => son.jouer(n, v);
const toile = $("#toile"), doigts = new Map<number, [number, number]>(), pointer = (e: PointerEvent) => {
  const x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / innerHeight * 2, sur = (e.target as Element | null)?.closest?.("#question,#menu,#radio"); if (document.body.classList.contains("photo")) { const v = $("#viseur"); v.hidden = !!sur || e.pointerType !== "mouse"; v.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }
  if (monde.pilote && !sur) { if (e.pointerType === "mouse") monde.viser(x, y); else { const a = doigts.get(e.pointerId); if (a) monde.glisser(e.clientX - a[0], e.clientY - a[1]); } } if (e.pointerType !== "mouse" && doigts.has(e.pointerId)) doigts.set(e.pointerId, [e.clientX, e.clientY]); if (reglee && ecran === "question" && (e.buttons || e.type === "pointerdown")) reglee.viser(e.clientY); };
addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse" && !(e.target as Element).closest("#question,#menu,#turbo,#hud")) doigts.set(e.pointerId, [e.clientX, e.clientY]); }); for (const n of ["pointerup", "pointercancel"] as const) addEventListener(n, (e) => { doigts.delete(e.pointerId); }); { const b = $("#turbo"), met = (v: boolean) => { monde.turbo = v; b.classList.toggle("on", v); }; b.addEventListener("pointerdown", (e) => { e.preventDefault(); met(true); }); for (const n of ["pointerup", "pointercancel"] as const) addEventListener(n, () => met(false)); b.addEventListener("contextmenu", (e) => e.preventDefault()); }
addEventListener("pointermove", pointer); toile.addEventListener("pointerdown", pointer); addEventListener("pointerdown", () => son.eveiller(), { capture: true }); (window as { mlSonAuLancement?: (demarrer: () => void) => void }).mlSonAuLancement?.(() => son.eveiller()); document.body.classList.toggle("souris", souris());
const FLECHES: Record<string, string> = { ArrowLeft: "gauche", ArrowRight: "droite", ArrowUp: "haut", ArrowDown: "bas", KeyA: "gauche", KeyD: "droite", KeyW: "haut", KeyS: "bas" };
addEventListener("keydown", (e) => {
  son.eveiller(); const f = FLECHES[e.code], ecrit = e.target === $("#q-champ") || e.target === $("#q-cap"); if (loupeOuverte()) { if (e.key === "Escape") fermerLoupe(); if (e.key !== "Control") e.preventDefault(); return; } if (e.key === "Escape") { if (pause) reprendre(); else if (ecran === "port" && !menu.querySelector(".accueil")) port(); else mettrePause(); return; } if (pause || !menu.hidden) return;
  if (ecran === "choix" && reponseChoix) { const n = p!.choix.length; if (f === "gauche" || f === "droite") { e.preventDefault(); visee = n === 1 ? 0 : f === "droite" ? 1 : 0; if (!e.repeat) { son.jouer("clic"); reponseChoix(visee); } } else if ((e.key === "Enter" || e.key === " ") && visee >= 0 && !(e.target as HTMLElement).closest("#choix")) { e.preventDefault(); reponseChoix(visee); } return; }
  if (ecran === "trajet" && e.key === " ") { e.preventDefault(); if (monde.pilote && !e.repeat) { monde.turbo = true; $("#turbo").classList.add("on"); son.jouer("bulles", .35, 1.3); } return; }
  if (ecran === "trajet" && f) { e.preventDefault(); monde.touches.add(f); return; }
  if (ecran === "question" && enAttente() && !ecrit) { const c = poseCourante(); if (c?.mode === "saisie" && e.key === "Enter" && e.target === document.body) { e.preventDefault(); $("#b-valider").click(); } if (c?.mode === "regle" && (f === "haut" || f === "bas")) { e.preventDefault(); c.bouger!(f === "haut" ? 1 : -1); } if (c?.mode === "courant") { if (f) { e.preventDefault(); monde.touches.add(f); } else if (e.key === "Backspace") { e.preventDefault(); c.relacher!(); } else if (e.key === "Enter" && !(e.target as HTMLElement).closest("#question button")) { e.preventDefault(); $("#b-valider").click(); } } if (c?.mode === "photo") { if (f && e.code.startsWith("Arrow")) { e.preventDefault(); allerMorceau(f); } else if ((e.key === " " || e.key === "Enter") && viseM >= 0) { e.preventDefault(); choisirProposition(viseM); } } if (c?.mode === "pince") { if (f && e.code.startsWith("Arrow")) { e.preventDefault(); allerMorceau(f); } else if (e.key === " ") { e.preventDefault(); if (viseM >= 0) attraper?.(viseM); } else if (e.key === "Backspace") { e.preventDefault(); c.relacher!(); } else if (e.key === "Enter" && !(e.target as HTMLElement).closest("#question button")) { e.preventDefault(); $("#b-valider").click(); } } if (c?.mode === "qcm") { const i = "abcd1234".indexOf(e.key.toLowerCase()); if (i >= 0) choisirProposition(i % 4); } if ((c?.mode === "regle" || c?.mode === "saisie") && e.key === "Enter" && e.target === document.body) { e.preventDefault(); $("#b-valider").click(); } }
});
addEventListener("keyup", (e) => { if (e.key === " ") { monde.turbo = false; $("#turbo").classList.remove("on"); } const f = FLECHES[e.code]; if (f) monde.touches.delete(f); }); addEventListener("blur", () => monde.touches.clear());
document.addEventListener("visibilitychange", () => son.pause(document.hidden)); addEventListener("resize", () => { monde.taille(innerWidth, innerHeight, devicePixelRatio); cadrer(); reserver(); });

// ─── Démarrage ───
let avant = 0; function boucle(t: number): void { requestAnimationFrame(boucle); const dt = Math.min(.1, (t - avant) / 1000 || 0); avant = t; if (pause || document.hidden) return; reglee?.tenir(); monde.image(dt); suivre(); const T = $("#turbo"), v = monde.pilote && ecran === "trajet"; if (T.hidden === v) { T.hidden = !v; T.classList.remove("on"); } }
(async () => {
  try {
    await monde.charger(__RES__, (k) => { $("#attente i").style.width = `${k * 100}%`; }); await document.fonts?.ready; monde.taille(innerWidth, innerHeight, devicePixelRatio); appliquer(); monde.port();
    // Une plongée interrompue (cours fini, onglet fermé) n'est pas perdue : son butin est rendu.
    if (P.enCours) { const e = P.enCours; P.perles += e.butin; P.record = Math.max(P.record, e.profondeur); P.plongees++; delete P.enCours; carnet.garder(); if (e.butin) setTimeout(() => annoncer(`+${e.butin} perles`, "Le butin de ta dernière plongée t'attendait au port."), 900); }
    port(); requestAnimationFrame(boucle); $("#attente").classList.add("part"); setTimeout(() => $("#attente").remove(), 700);
  } catch (e) { console.error(e); $("#attente p").textContent = "Le jeu n'a pas pu s'ouvrir. Recharge la page. Si ça continue, essaie un autre navigateur."; }
})();
/** Essais automatiques : répond à la question posée, juste ou faux, quelle que soit la façon de jouer. */
function auto(juste: boolean): void {
  const c = poseCourante(); if (!c) return; const q = c.question, ok = () => $("#b-valider").click(); if (c.propositions) { choisirProposition(c.propositions.findIndex((x) => x.juste === juste)); return; } if (c.mode === "regle") { const v = entierVise(q)!; for (let i = 0; i < 50 && c.lire!() !== v; i++) c.bouger!(Math.sign(v - c.lire!())); if (!juste) c.bouger!(c.lire!() % 2 ? 1 : -1); ok(); return; }
  if (c.mode === "pince") { const e = [...document.querySelectorAll<HTMLElement>(".morceau")], b = morceler(q)!.bons; for (const x of juste ? b : b.slice(0, 1)) { const m = e.find((y) => y.getAttribute("aria-label") === x && !y.dataset.p)!; m.dataset.p = "1"; m.click(); } ok(); return; }
  if (c.mode === "courant") { const v = (monde as unknown as { flot: { valeurs: string[] } }).flot.valeurs; for (const x of juste ? q.rep![0]!.replace(".", ",") : "0") monde.onAttrape(Math.max(0, v.indexOf(x))); ok(); return; }
  ecrire(juste ? q.rep![0]! : "99999"); ok();
}
if (__ESSAI__) (globalThis as Record<string, unknown>).__jeu = { isCorrect, kit: morceler, pose: poseCourante, monde, carnet, P, son, choisis, get p() { return p; }, get ecran() { return ecran; }, plonger, repondre: (i: number) => reponseChoix?.(i), ids: () => NIVEAU.starters.flatMap((s) => s.questions.map((q) => q.id)), auto, faux: () => { if (poseCourante()?.mode === "qcm" || poseCourante()?.mode === "photo") choisirProposition(0); else { document.querySelector<HTMLElement>(".morceau")?.click(); ecrire("99"); $("#b-valider").click(); } }, ecrire, texte: texteLu, juste: () => forme(poseCourante()!.question)?.juste, idFrac: NIVEAU.starters.flatMap((s) => s.questions).find((q) => !q.qcm && /^-?\d+\/\d+$/.test(q.rep?.[0] ?? ""))?.id, async poserId(id: string, graine = 0) { const s = NIVEAU.starters.find((x) => x.questions.some((q) => q.id === id))!, b = s.questions.find((q) => q.id === id)!, q = preparer(b, s.n, NIVEAU, new Hasard(graine || 1), graine > 0); ecran = "question"; const r = await poser({ question: q, valeur: 10, aides: 3, mode: q.qcm ? "qcm" : "saisie", ...(q.qcm ? { propositions: q.qcm.map((c) => ({ html: c.text, juste: !!c.correct })) } : {}), prendreAide: () => true }); void corriger(q, r, { titre: r.juste ? "Juste !" : "Pas cette fois", note: "Tu retrouveras cette question pendant la remontée." }); return r; } };
