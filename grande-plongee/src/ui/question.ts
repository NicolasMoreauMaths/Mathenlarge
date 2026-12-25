// La fiche de question : énoncé, réponse au clavier ou au pavé, propositions, règle graduée, coup de pouce, correction.
import { estJuste } from "../moteur/correction.ts";
import { forme, Remplissage } from "../moteur/forme.ts";
import { entierVise, type Question } from "../moteur/questions.ts";
import { coller, enMots, mathiser, saisieEnLatex, touches } from "./ecriture.ts";
import { Formule } from "./formule.ts";
import { grille, rempli as remplissageEnHtml, touchesForme } from "./cases.ts";
import { icone } from "./icones.ts";
import { loupes, placerLoupe } from "./loupe.ts";

export const $ = <E extends HTMLElement = HTMLElement>(s: string): E => document.querySelector<E>(s)!;
declare const renderMathInElement: ((e: HTMLElement, o: object) => void) | undefined; declare const katex: { render(t: string, e: Element, o: object): void } | undefined;
export function maths(e: HTMLElement): void {
  if (typeof katex !== "undefined") e.querySelectorAll<HTMLElement>(".katex-hat").forEach((x) => katex!.render(x.dataset.tex!, x, { throwOnError: false }));
  if (typeof renderMathInElement === "function") renderMathInElement(e, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false });
  // Un calcul plus large que la fiche a le droit de passer à la ligne.
  const l = e.clientWidth; if (l) e.querySelectorAll<HTMLElement>(".katex").forEach((x) => { if (x.getBoundingClientRect().width > l) { x.style.whiteSpace = "normal"; const c = x.closest<HTMLElement>(".colle"); if (c) c.style.whiteSpace = "normal"; } });
}
/** Réduit la figure d'une correction pour qu'elle tienne dans la fiche, sans devenir illisible. */
function ajusterCorrection(): void { const f = $("#q-suite .fiche"), g = f.querySelector<HTMLElement>("svg:not(svg svg),img"); if (!g || g.closest(".katex,.comparer")) return; g.style.maxHeight = ""; const trop = f.scrollHeight - f.clientHeight, h = g.getBoundingClientRect().height; if (trop > 0 && h > 120) g.style.maxHeight = `${Math.max(120, h - trop - 2)}px`; if (g instanceof HTMLImageElement && !g.complete) g.onload = ajusterCorrection; placerLoupe(f); }
/** Pas de « ? » ni de « : » tout seul au début d'une ligne, ni de coupure dans « lui-même ». */
function insecables(e: HTMLElement): void { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode as Text; if (!n.parentElement?.closest(".katex,svg,style")) n.data = n.data.replace(/ ([?!:;»%€])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(?<=[a-zà-ÿ])-(?=[a-zà-ÿ])/gi, "\u2060-\u2060"); } }
export interface Reponse { juste: boolean; donnee: string; choix: number; /** La réponse déjà mise en forme. */ dessin?: string }
export interface Roue { v: number | null; etat: "" | "bon" | "faux" }
export interface Pose { question: Question; valeur: number; entete?: string; aides: number; roues?: Roue[]; mode: "saisie" | "qcm" | "regle" | "pince" | "courant" | "photo"; pris?(): string; relacher?(): void; propositions?: { html: string; juste: boolean }[]; prendreAide(): boolean; lire?(): number; bouger?(d: number): void }
const petit = () => matchMedia("(pointer:coarse)").matches;
/** Ce qui est dessiné sur chaque touche. */
const DESSIN: Record<string, string> = { "/": "\\dfrac{\\square}{\\square}", "^": "\\square^{\\square}", "( )²": "(\\ \\ )^{2}", "-": "-", "*": "*", "×": "\\times", ",": "{,}", ";": ";", h: "\\text{h}" }, NOMS: Record<string, string> = { "/": "Fraction", "^": "Exposant", "( )²": "Une parenthèse au carré", suivante: "Case suivante", "-": "Moins", "×": "Fois", ",": "Virgule", effacer: "Effacer" };
const tableur = () => /formule/i.test(courant?.question.e ?? "");
let fini: ((r: Reponse) => void) | null = null, courant: Pose | null = null, mot = false, cases: Remplissage | null = null, fixes = ["", ""];
const champ = () => $<HTMLInputElement>("#q-champ"), capte = () => $<HTMLInputElement>("#q-cap"); let formule = new Formule();

/** Le pavé : les chiffres rangés comme sur une calculatrice, et à côté seulement les signes dont cette question a besoin. */
function pave(): void {
  const p = $("#pave"), c = courant, f = c?.mode === "saisie" ? forme(c.question) : null, besoin = c?.mode === "saisie" && !f ? touches(c.question) : null; p.innerHTML = ""; p.className = ""; mot = !besoin && !f; cases = f && new Remplissage(f);
  const s1 = $("#q-saisie"); s1.classList.toggle("forme", !!f); if (f?.t === "coche") s1.hidden = true; fixes = [c?.question.avant ?? "", c?.question.apres ?? ""].map((x) => { if (!x || f) return ""; const e = document.createElement("span"); e.className = "fixe"; e.textContent = x; maths(e); return e.outerHTML; });
  formule = new Formule(tableur()); champ().hidden = !mot; $("#q-maths").hidden = mot; capte().inputMode = petit() ? "none" : "text"; if (f) { touchesForme(p, f, petit()); maths(p); return; } if (!besoin) return;
  const touche = (t: string) => { const b = document.createElement("button"); b.type = "button"; b.className = "touche"; b.dataset.t = t; if (t === "effacer") b.innerHTML = icone("effacer"); else katex?.render(DESSIN[t] ?? t.replace("²", "^{2}"), b, { throwOnError: false }); b.setAttribute("aria-label", NOMS[t] ?? t); return b; };
  // À la souris, le clavier de l'ordinateur suffit : il ne reste que les signes difficiles à y trouver.
  if (!petit()) { const l = besoin.signes.filter((t) => /[/^²×]/.test(t)); if (!l.length) return; const g = document.createElement("div"); g.className = "signes ligne"; g.append(...l.map(touche)); p.append(g); return; }
  if (besoin.chiffres) { const g = document.createElement("div"); g.className = "chiffres"; g.append(...["7", "8", "9", "4", "5", "6", "1", "2", "3", "-", "0", ","].map((t) => (t === "-" && c!.question.id.startsWith("6e") ? document.createElement("i") : touche(t)))); p.append(g); }
  const s = document.createElement("div"), n = besoin.signes.length + 1; s.className = `signes${besoin.chiffres ? "" : " seuls"}`; s.style.setProperty("--c", String(besoin.chiffres ? Math.max(1, Math.ceil(n / 4)) : Math.min(5, n))); const rang = besoin.signes.map(touche), col = besoin.chiffres ? Math.max(1, Math.ceil(n / 4)) : 99; rang.splice(col - 1, 0, touche("effacer")); s.append(...rang); p.append(s);
}
/** Une figure trop haute rétrécit juste assez pour que tout l'énoncé se voie d'un coup. Avec le coup de pouce ou la correction, il reste moins de place : elle peut rétrécir davantage (la loupe est là), sauf si cela ne suffit pas : la fiche défile alors. */
function ajuster(): void { const f = $("#question>.fiche"), g = f.querySelector<HTMLElement>(".qc-fig>svg,img"), e = $("#q-enonce"), Q = $("#q-qcm"), bloc = f.querySelector<HTMLElement>(".scratch,.scratch-wrap,table"), z = f.querySelector<HTMLElement>(".agrandir"), reste = !$("#q-aide").hidden || $("#question").classList.contains("corrige"); e.style.zoom = "";
  // La loupe de la question d'avant ne compte pas dans la place prise.
  if (z) { z.style.cssText = "display:none"; z.parentElement!.style.paddingRight = ""; }
  // Des propositions trop larges ou coupées en trois lignes passent l'une sous l'autre.
  if (!Q.hidden) { Q.classList.remove("serre"); Q.classList.toggle("serre", !Q.matches(".dessins") && [...Q.querySelectorAll("button")].some((b) => b.scrollWidth > b.clientWidth + 1 || b.querySelector("span")!.getBoundingClientRect().right > b.getBoundingClientRect().right - 9 || b.querySelector("span")!.getClientRects().length > 2)); }
  // Une longue écriture sans coupure possible est réduite pour tenir dans son bouton.
  if (!Q.hidden) { const l = [...Q.querySelectorAll<HTMLElement>("button>span")]; for (const s of l) s.style.fontSize = ""; const r = Math.min(1, ...l.filter((s) => s.querySelector(".katex-html")).map((s) => { const b = s.parentElement!.getBoundingClientRect(), g = b.left + 44, w = Math.max(...[...s.querySelectorAll(".katex-html")].map((k) => k.getBoundingClientRect().right)) - Math.min(...[...s.querySelectorAll(".katex-html")].map((k) => k.getBoundingClientRect().left)); return (Math.min(b.right, Q.getBoundingClientRect().left + Q.clientWidth) - 8 - g) / w; })); if (r < 1) for (const s of l) s.style.fontSize = `${Math.max(.6, r)}em`; }
  if (bloc) { bloc.style.zoom = ""; const trop = f.scrollHeight - f.clientHeight, h = bloc.getBoundingClientRect().height; if (trop > 0) bloc.style.zoom = String(Math.max(bloc.matches(".scratch-wrap") ? .66 : .8, (h - trop - 2) / h)); }
  if (f.scrollWidth > f.clientWidth + 1) e.style.zoom = String(Math.max(.68, (f.clientWidth - 4) / f.scrollWidth)); if (!g) { reduire(f, e); placerLoupe(f); return; } g.style.maxHeight = ""; g.style.minHeight = reste ? "0" : ""; for (let i = 0; i < 6; i++) { const trop = f.scrollHeight - f.clientHeight, h = g.getBoundingClientRect().height, min = reste ? 40 : innerHeight < 700 ? 72 : 96; if (trop <= 0 || h <= min) break; g.style.maxHeight = `${Math.max(min, h - trop - 2)}px`; } if (g instanceof HTMLImageElement && !g.complete) g.onload = ajuster; reduire(f, e); if (reste && f.scrollHeight - f.clientHeight > 3) { g.style.minHeight = ""; g.style.maxHeight = `${innerHeight < 700 ? 72 : 96}px`; } placerLoupe(f); }
/** En dernier recours, sur un petit écran, l'énoncé est écrit un peu plus petit. */
function reduire(f: HTMLElement, e: HTMLElement): void { if (e.style.zoom || !f.querySelector(".qc-fig,.scratch,.scratch-wrap,table")) return; for (const z of [.94, .88, .82]) { if (f.scrollHeight - f.clientHeight <= 3) return; e.style.zoom = String(z); } }
/** Redessine la réponse en vraies mathématiques, avec le curseur dans sa case. */
function dessiner(): void {
  if (mot || courant?.mode !== "saisie") return; if (cases) { dessinerCases(cases); return; } const b = $("#q-maths"), r = b.querySelector<HTMLElement>(".ligne")!, ici = document.activeElement === capte() || petit(); b.classList.toggle("ici", ici); r.innerHTML = fixes[0] + formule.html(ici) + fixes[1];
  const k = r.querySelector<HTMLElement>(".cur"), B = r.getBoundingClientRect(), x = k?.getBoundingClientRect(); if (x && (x.right > B.right - 14 || x.left < B.left + 8)) r.scrollLeft += x.left - B.left - B.width / 2;
  const f = r.querySelector(".fr"), m = $("#q-mode"), dit = f && !petit() ? "Passe d'une case à l'autre avec <kbd>↑</kbd> <kbd>↓</kbd> ou en cliquant dedans." : ""; if (m.innerHTML !== dit) m.innerHTML = dit; m.hidden = !dit;
}
/** Redessine les cases, les étiquettes et les nombres cochés. */
function dessinerCases(c: Remplissage): void {
  const b = $("#q-maths"), r = b.querySelector<HTMLElement>(".ligne")!, ici = document.activeElement === capte() || petit(), f = c.f; b.classList.toggle("ici", ici && f.t === "facteurs"); grille($("#pave"), c); if (f.t !== "coche") { r.innerHTML = remplissageEnHtml(c, true); maths(r); }
  const m = $("#q-mode"), dit = f.t === "coche" ? `${petit() ? "Touche" : "Clique sur"} ${f.quoi}, puis valide.` : f.t === "facteurs" ? `${petit() ? "Touche" : "Clique sur"} les facteurs un par un : les signes × se mettent tout seuls.` : f.tuiles ? `${petit() ? "Touche" : "Clique sur"} une étiquette pour la poser ou la reprendre.` : f.n > 1 && !petit() ? "Passe à la case suivante avec <kbd class=\"long\">Tab</kbd> ou en cliquant dedans." : ""; if (m.innerHTML !== dit) m.innerHTML = dit; m.hidden = !dit;
}
const viser = (): void => (mot ? champ() : capte()).focus({ preventScroll: true });
function taper(t: string): void { const c = cases; if (c) { if (t === "effacer") c.effacer(); else if (t === "suivante") { if (!c.suivant()) c.viser(0); } else if (c.f.t === "coche") c.cocher(t); else if (c.f.t === "cases" && c.f.tuiles) c.poser(t); else if (c.f.t === "facteurs") for (const x of t) c.taper(x); else c.taper(t); } else if (t === "effacer") formule.effacer(); else formule.touche(t); if (!$("#q-saisie").hidden) viser(); dessiner(); }
/** Écrit une réponse entière (essais automatiques). */
export function ecrire(t: string): void { if (cases) { const f = cases.f; cases = new Remplissage(f); cases.remplir(t.includes("|") ? t.split("|") : t === courant?.question.rep?.[0] ? f.juste : f.t === "coche" ? [String(f.valeurs.find((x) => !f.juste.includes(String(x))))] : f.t === "facteurs" ? ["11"] : f.tuiles ? [...f.juste.slice(1), f.juste[0]!] : f.juste.map(() => "77")); dessiner(); } else if (mot) champ().value = t; else { formule = new Formule(tableur()); formule.taper(t); dessiner(); } }
export const lue = (): string => (cases ? cases.texte() : mot ? champ().value : formule.texte());
/** Un clic dans la réponse : on descend de case en case jusqu'à l'endroit touché. */
function placer(x: number, y: number): void {
  if (cases) { const t = document.elementsFromPoint(x, y).map((e) => (e as HTMLElement).closest<HTMLElement>("[data-case]")).find(Boolean); if (t) cases.viser(Number(t.dataset.case)); viser(); dessiner(); return; }
  const chemin: (number | string)[] = []; let l = $("#q-maths .li"), i = 0;
  boucle: for (;;) { const enfants = [...l.children].filter((e): e is HTMLElement => e instanceof HTMLElement && e.dataset.k !== undefined); i = enfants.length;
    for (const [k, e] of enfants.entries()) { const r = e.getBoundingClientRect(); if (x > r.right) continue; if (x < r.left) { i = k; break; }
      if (e.matches(".fr")) { const u = e.querySelector(":scope>u")!.getBoundingClientRect(), bas = y > u.top; chemin.push(k, bas ? "d" : "n"); l = e.querySelector<HTMLElement>(bas ? ":scope>.d" : ":scope>.n")!; continue boucle; }
      if (e.matches(".ex") && y < r.bottom) { chemin.push(k, "e"); l = e.querySelector<HTMLElement>(":scope>.e")!; continue boucle; } i = x < r.left + r.width / 2 ? k : k + 1; break; }
    break; }
  formule.placer(chemin, i); viser(); dessiner();
}
export function poser(p: Pose): Promise<Reponse> {
  courant = p; const q = p.question, boite = $("#question"); $("#q-suite").hidden = true; boite.classList.remove("corrige"); $("#q-form").hidden = false; $("#question>.fiche").hidden = false;
  $("#q-theme").innerHTML = `${icone(q.famille)}${p.entete ?? q.theme}`; $("#q-valeur").innerHTML = `<img src="images/perle.webp" alt="">${p.valeur} perles`;
  const e = $("#q-enonce"); e.innerHTML = coller(mathiser(q.e)).replace(/(?:<br\s*\/?>\s*){2,}/g, '<div class="saut"></div>') + (q.f ? `<div class="qc-fig${q.fc ? ` ${q.fc}` : ""}">${q.f}</div>` : ""); maths(e); insecables(e);
  const r = $("#roues"); r.hidden = !p.roues; if (p.roues) r.innerHTML = p.roues.map((x, i, l) => `<span class="${x.etat}${x.v === null && (i === 0 || l[i - 1]!.v !== null) ? " ici" : ""}">${x.v ?? "?"}</span>`).join("");
  const c = champ(); c.value = ""; $("#q-saisie").hidden = p.mode !== "saisie"; $("#q-regle").hidden = p.mode !== "regle"; $("#q-qcm").hidden = p.mode !== "qcm"; $("#b-valider").hidden = p.mode === "qcm" || p.mode === "photo"; $("#q-photo").hidden = p.mode !== "photo"; $("#q-pince").hidden = p.mode !== "pince" && p.mode !== "courant"; if (!$("#q-pince").hidden) assembler(""); $("#q-mode").hidden = true;
  $("#q-photo span").innerHTML = `${petit() ? "Touche" : "Clique sur"} le poisson qui porte la bonne réponse.<br><small>Il ne reste qu'une photo dans l'appareil : calcule avant de viser.</small>`;
  $("#q-regle small").textContent = petit() ? "Fais glisser ton doigt sur la règle." : "Clique sur la règle, ou touches ↑ et ↓.";
  if (p.mode === "qcm") { const g = $("#q-qcm"); g.dataset.n = String(p.propositions!.length); g.innerHTML = p.propositions!.map((x, i) => `<button type="button" data-i="${i}"><i>${"ABCD"[i]}</i><span>${coller(mathiser(x.html))}</span></button>`).join(""); g.classList.toggle("court", p.propositions!.every((x) => x.html.replace(/<[^>]+>|\\|\$/g, "").length < 7)); g.classList.toggle("formules", p.propositions!.some((x) => x.html.includes("SOMME"))); g.classList.toggle("dessins", p.propositions!.some((x) => x.html.includes("<svg"))); g.classList.toggle("long", p.propositions!.some((x) => !x.html.includes("<svg") && x.html.replace(/\\[a-z]+|<[^>]+>/g, "").length > 34)); maths(g); }
  $("#q-aide").hidden = true; majAide(); pave(); dessiner(); boite.hidden = false; boite.style.animation = "none"; void boite.offsetWidth; boite.style.animation = ""; $("#question>.fiche").scrollTop = 0; loupes($("#question>.fiche")); ajuster(); void document.fonts?.ready.then(() => { if (courant === p && fini) ajuster(); }); if (p.mode === "saisie" && !petit()) setTimeout(viser, 60);
  return new Promise((ok) => { fini = ok; });
}
/** Montre la réponse que la pince est en train de construire. */
export function assembler(t: string): void { const r = $("#q-assemble"), s = $("#q-pince small"); $<HTMLButtonElement>("#b-relacher").disabled = !t; s.hidden = !!t; s.innerHTML = courant?.mode === "courant" ? `Attrape les bulles dans l'ordre pour écrire ta réponse. ${petit() ? "Fais glisser ton doigt, ou touche une bulle." : "Bouge la souris ou prends les flèches."}` : `${petit() ? "Touche" : "Clique sur"} les morceaux dans l'ordre pour écrire ta réponse. Il y en a en trop.`; if (typeof katex !== "undefined") katex.render(t ? saisieEnLatex(t) : "", r, { throwOnError: false, strict: false, trust: true }); $("#q-pince .plateau").classList.remove("secoue"); }
function majAide(): void { const b = $<HTMLButtonElement>("#b-aide"), p = courant!; b.hidden = !p.question.aide; b.disabled = p.aides <= 0; b.querySelector("span")!.textContent = `${innerWidth < 520 || innerHeight <= 480 ? "Aide" : "Coup de pouce"} (${p.aides})`; }
function rendre(r: Reponse): void { const f = fini; if (!f) return; fini = null; (document.activeElement as HTMLElement | null)?.blur(); f(r); }
export function choisirProposition(i: number): void { const p = courant?.propositions?.[i]; if (p && fini && (courant?.mode === "qcm" || courant?.mode === "photo")) rendre({ juste: p.juste, donnee: p.html, choix: i }); }
export const enAttente = (): boolean => !!fini;
export function brancher(clic: () => void): void {
  $("#pave").addEventListener("pointerdown", (e) => { const t = (e.target as HTMLElement).closest<HTMLElement>("[data-t]"); if (t) { e.preventDefault(); clic(); taper(t.dataset.t!); } });
  $("#pave").addEventListener("click", (e) => { if ((e as MouseEvent).detail === 0) { const t = (e.target as HTMLElement).closest<HTMLElement>("[data-t]"); if (t) taper(t.dataset.t!); } });
  const k = capte(); for (const n of ["focus", "blur"]) k.addEventListener(n, () => dessiner());
  // Le champ invisible ne garde rien : chaque signe reçu part dans l'éditeur (cela marche aussi avec les accents « ^ » en deux temps).
  const recevoir = () => { const v = k.value; k.value = ""; if (v) { if (cases) for (const c of v) cases.taper(c); else formule.taper(v); dessiner(); } }; k.addEventListener("input", (e) => { if (!(e as InputEvent).isComposing) recevoir(); }); k.addEventListener("compositionend", () => setTimeout(recevoir));
  k.addEventListener("keydown", (e) => { if (e.isComposing || e.ctrlKey || e.metaKey) return;
    if (cases) { const c = cases, g: Record<string, () => unknown> = { ArrowLeft: () => c.precedent(), ArrowRight: () => c.suivant(), ArrowUp: () => c.precedent(), ArrowDown: () => c.suivant(), Backspace: () => c.effacer(), Delete: () => c.effacer() }, h = e.key === "Tab" && !e.shiftKey ? () => c.suivant() : g[e.key]; if (!h || (h() === false && e.key === "Tab")) return; e.preventDefault(); dessiner(); return; }
    const f = formule, a: Record<string, () => unknown> = { ArrowLeft: () => f.gauche(), ArrowRight: () => f.droite(), ArrowUp: () => f.vertical(false), ArrowDown: () => f.vertical(true), Home: () => f.debut(), End: () => f.fin(), Backspace: () => f.effacer(), Delete: () => f.supprimer() }, g = e.key === "Tab" && !e.shiftKey ? () => f.sortir() : a[e.key]; if (!g) return; if (g() === false && e.key === "Tab") return; e.preventDefault(); dessiner(); });
  $("#q-maths").addEventListener("pointerdown", (e) => { e.preventDefault(); placer(e.clientX, e.clientY); });
  $("#q-qcm").addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-i]"); if (b) choisirProposition(Number(b.dataset.i)); });
  $("#q-regle").addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-pas]"); if (b) courant?.bouger?.(Number(b.dataset.pas)); });
  $("#b-relacher").addEventListener("click", () => { courant?.relacher?.(); });
  $("#b-aide").addEventListener("click", () => { const p = courant; if (!p || !p.question.aide || !p.prendreAide()) return; p.aides--; const a = $("#q-aide"); a.innerHTML = p.question.aide.replace(/(?<![\w\u00c0-\u00ff'’-])x(?![\w\u00c0-\u00ff-])/g, "$$x$$"); maths(a); a.hidden = false; majAide(); $<HTMLButtonElement>("#b-aide").hidden = true; ajuster(); });
  $("#q-form").addEventListener("submit", (e) => { e.preventDefault(); const p = courant; if (!p || !fini) return; if (p.mode === "regle") { const v = p.lire!(); rendre({ juste: v === entierVise(p.question), donnee: String(v).replace("-", "−"), choix: -1 }); return; } if (p.mode === "qcm" || p.mode === "photo") return;
    if (p.mode === "pince" || p.mode === "courant") { const t = p.pris!(); if (!t) { const b = $("#q-pince .plateau"); b.classList.remove("secoue"); void b.offsetWidth; b.classList.add("secoue"); return; } rendre({ juste: estJuste(p.question, t), donnee: t, choix: -1 }); return; }
    if (cases) { const c = cases; if (!c.complet) { const x = c.f.t === "coche" ? $("#pave") : $("#q-maths"); if (c.f.t === "cases") c.aRemplir(); x.classList.remove("secoue"); void x.offsetWidth; x.classList.add("secoue"); if (c.f.t !== "coche") viser(); dessiner(); return; } rendre({ juste: c.bon(p.question), donnee: c.texte(), choix: -1, dessin: remplissageEnHtml(c, false) }); return; }
    const c = mot ? champ() : $("#q-maths"), v = mot ? champ().value.trim() : formule.texte(); if (!v || (!mot && formule.incomplete)) { c.classList.remove("secoue"); void c.offsetWidth; c.classList.add("secoue"); viser(); return; } rendre({ juste: estJuste(p.question, v), donnee: v, choix: -1 }); });
}
/** Affiche la correction. Après une bonne réponse, elle se ferme toute seule ; après une erreur, l'élève la ferme. */
export function corriger(q: Question, r: Reponse, o: { titre: string; note?: string; bouton?: string; seule?: Promise<unknown> }): Promise<void> {
  const s = $("#q-suite"); s.hidden = false; $("#question").classList.add("corrige"); s.classList.toggle("juste", r.juste); $("#q-form").hidden = true; $("#question>.fiche").hidden = r.juste; s.querySelector("h2")!.textContent = o.titre;
  const toi = s.querySelector<HTMLElement>(".toi")!; toi.hidden = r.juste; toi.innerHTML = "Ta réponse : "; const b = document.createElement("b"); if (r.dessin) b.innerHTML = r.dessin; else if (r.choix >= 0) b.innerHTML = coller(mathiser(r.donnee)); else if (enMots(r.donnee) || typeof katex === "undefined") b.textContent = r.donnee; else katex.render(saisieEnLatex(r.donnee, -1, tableur()), b, { throwOnError: false, strict: false, trust: true }); const av = r.choix < 0 && !r.dessin && !r.donnee.includes("="); if (av && q.avant) toi.append(`${q.avant} `); toi.append(b); if (av && q.apres) toi.append(`${/[%°]/.test(q.apres) && q.apres === "°" ? "" : "\u00a0"}${q.apres}`); maths(toi);
  // Des dessins à choisir : le sien et le bon, côte à côte.
  const bon = q.qcm?.find((x) => x.correct)?.text; if (!r.juste && bon?.includes("<svg") && r.donnee.includes("<svg")) toi.innerHTML = `<div class="comparer"><span>Ta réponse${r.donnee}</span><span>Bonne réponse${bon}</span></div>`;
  const c = $("#q-correction"); c.innerHTML = coller(mathiser(q.a)) + (q.d ? `<div style="margin-top:.4em;font-size:.94em;color:var(--muted)">${coller(mathiser(q.d))}</div>` : ""); maths(c); insecables(c); const n = s.querySelector<HTMLElement>(".note")!; n.textContent = o.note ?? ""; n.hidden = !o.note; s.querySelector(".fiche")!.scrollTop = 0; loupes(s.querySelector<HTMLElement>(".fiche")!); ajuster(); ajusterCorrection(); requestAnimationFrame(() => { ajuster(); ajusterCorrection(); }); // les roues et la note changent encore la place disponible
  const bt = $<HTMLButtonElement>("#b-suite"); bt.hidden = !!o.seule; bt.querySelector("span")!.textContent = o.bouton ?? "Compris"; if (o.seule) return o.seule.then(() => {}); bt.focus({ preventScroll: true });
  return new Promise((ok) => { bt.onclick = () => { bt.onclick = null; ok(); }; });
}
export function ranger(): void { $("#question").hidden = true; courant = null; }
export const poseCourante = (): Pose | null => (fini ? courant : null);
