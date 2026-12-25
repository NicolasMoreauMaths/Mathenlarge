// La fiche de question : énoncé, réponse au clavier ou au pavé, propositions, règle graduée, coup de pouce, correction.
import { estJuste } from "../moteur/correction.ts";
import { entierVise, type Question } from "../moteur/questions.ts";
import { coller, enMots, mathiser, saisieEnLatex, touches } from "./ecriture.ts";
import { Formule } from "./formule.ts";
import { icone } from "./icones.ts";
import { loupes } from "./loupe.ts";

export const $ = <E extends HTMLElement = HTMLElement>(s: string): E => document.querySelector<E>(s)!;
declare const renderMathInElement: ((e: HTMLElement, o: object) => void) | undefined; declare const katex: { render(t: string, e: Element, o: object): void } | undefined;
export function maths(e: HTMLElement): void {
  if (typeof katex !== "undefined") e.querySelectorAll<HTMLElement>(".katex-hat").forEach((x) => katex!.render(x.dataset.tex!, x, { throwOnError: false }));
  if (typeof renderMathInElement === "function") renderMathInElement(e, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false });
  // Un calcul plus large que la fiche a le droit de passer à la ligne.
  const l = e.clientWidth; if (l) e.querySelectorAll<HTMLElement>(".katex").forEach((x) => { if (x.getBoundingClientRect().width > l) { x.style.whiteSpace = "normal"; const c = x.closest<HTMLElement>(".colle"); if (c) c.style.whiteSpace = "normal"; } });
}
/** Réduit la figure d'une correction pour qu'elle tienne dans la fiche, sans devenir illisible. */
function ajusterCorrection(): void { const f = $("#q-suite .fiche"), g = f.querySelector<HTMLElement>("svg:not(svg svg),img"); if (!g || g.closest(".katex")) return; g.style.maxHeight = ""; const trop = f.scrollHeight - f.clientHeight, h = g.getBoundingClientRect().height; if (trop > 0 && h > 120) g.style.maxHeight = `${Math.max(120, h - trop - 2)}px`; if (g instanceof HTMLImageElement && !g.complete) g.onload = ajusterCorrection; }
/** Pas de « ? » ou de « : » tout seul au début d'une ligne. */
function insecables(e: HTMLElement): void { const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode as Text; if (!n.parentElement?.closest(".katex,svg,style")) n.data = n.data.replace(/ ([?!:;»%€])/g, "\u00a0$1"); } }
export interface Reponse { juste: boolean; donnee: string; choix: number }
export interface Roue { v: number | null; etat: "" | "bon" | "faux" }
export interface Pose { question: Question; valeur: number; entete?: string; aides: number; roues?: Roue[]; mode: "saisie" | "qcm" | "regle" | "pince" | "courant" | "photo"; pris?(): string; relacher?(): void; propositions?: { html: string; juste: boolean }[]; prendreAide(): boolean; lire?(): number; bouger?(d: number): void }
const petit = () => matchMedia("(pointer:coarse)").matches;
/** Ce qui est dessiné sur chaque touche. */
const DESSIN: Record<string, string> = { "/": "\\dfrac{\\square}{\\square}", "^": "\\square^{\\square}", "²": "\\square^{2}", "-": "-", "*": "*", "×": "\\times", ",": "{,}", ";": ";", h: "\\text{h}" }, NOMS: Record<string, string> = { "/": "Fraction", "^": "Exposant", "²": "Au carré", "-": "Moins", "×": "Fois", ",": "Virgule", effacer: "Effacer" };
const tableur = () => /formule/i.test(courant?.question.e ?? "");
let fini: ((r: Reponse) => void) | null = null, courant: Pose | null = null, mot = false;
const champ = () => $<HTMLInputElement>("#q-champ"), capte = () => $<HTMLInputElement>("#q-cap"); let formule = new Formule();

/** Le pavé : les chiffres rangés comme sur une calculatrice, et à côté seulement les signes dont cette question a besoin. */
function pave(): void {
  const p = $("#pave"), c = courant, besoin = c?.mode === "saisie" ? touches(c.question) : null; p.innerHTML = ""; mot = !besoin; formule = new Formule(tableur()); champ().hidden = !mot; $("#q-maths").hidden = mot; capte().inputMode = petit() ? "none" : "text"; if (!besoin) return;
  const touche = (t: string) => { const b = document.createElement("button"); b.type = "button"; b.className = "touche"; b.dataset.t = t; if (t === "effacer") b.innerHTML = icone("effacer"); else katex?.render(DESSIN[t] ?? t, b, { throwOnError: false }); b.setAttribute("aria-label", NOMS[t] ?? t); return b; };
  // À la souris, le clavier de l'ordinateur suffit : il ne reste que les signes difficiles à y trouver.
  if (!petit()) { const l = besoin.signes.filter((t) => /[/^²×]/.test(t)); if (!l.length) return; const g = document.createElement("div"); g.className = "signes ligne"; g.append(...l.map(touche)); p.append(g); return; }
  if (besoin.chiffres) { const g = document.createElement("div"); g.className = "chiffres"; g.append(...["7", "8", "9", "4", "5", "6", "1", "2", "3", "-", "0", ","].map(touche)); p.append(g); }
  const s = document.createElement("div"), n = besoin.signes.length + 1; s.className = `signes${besoin.chiffres ? "" : " seuls"}`; s.style.setProperty("--c", String(besoin.chiffres ? Math.max(1, Math.ceil(n / 4)) : Math.min(5, n))); const cases = besoin.signes.map(touche), col = besoin.chiffres ? Math.max(1, Math.ceil(n / 4)) : 99; cases.splice(col - 1, 0, touche("effacer")); s.append(...cases); p.append(s);
}
/** Une figure trop haute rétrécit juste assez pour que tout l'énoncé se voie d'un coup. */
function ajuster(): void { const f = $("#question>.fiche"), g = f.querySelector<HTMLElement>(".qc-fig>svg,img"), e = $("#q-enonce"); e.style.zoom = ""; if (f.scrollWidth > f.clientWidth + 1) e.style.zoom = String(Math.max(.68, (f.clientWidth - 4) / f.scrollWidth)); if (!g) return; g.style.maxHeight = ""; const trop = f.scrollHeight - f.clientHeight, h = g.getBoundingClientRect().height; if (trop > 0) g.style.maxHeight = `${Math.max(96, h - trop - 2)}px`; if (g instanceof HTMLImageElement && !g.complete) g.onload = ajuster; }
/** Redessine la réponse en vraies mathématiques, avec le curseur dans sa case. */
function dessiner(): void {
  if (mot || courant?.mode !== "saisie") return; const b = $("#q-maths"), r = b.querySelector<HTMLElement>(".ligne")!, ici = document.activeElement === capte() || petit(); b.classList.toggle("ici", ici); r.innerHTML = formule.html(ici);
  const k = r.querySelector<HTMLElement>(".cur"), B = r.getBoundingClientRect(), x = k?.getBoundingClientRect(); if (x && (x.right > B.right - 14 || x.left < B.left + 8)) r.scrollLeft += x.left - B.left - B.width / 2;
  const f = r.querySelector(".fr"), m = $("#q-mode"), dit = f && !petit() ? "Passe d'une case à l'autre avec <kbd>↑</kbd> <kbd>↓</kbd> ou en cliquant dedans." : ""; if (m.innerHTML !== dit) m.innerHTML = dit; m.hidden = !dit;
}
const viser = (): void => (mot ? champ() : capte()).focus({ preventScroll: true });
function taper(t: string): void { if (t === "effacer") formule.effacer(); else formule.taper(t); viser(); dessiner(); }
/** Écrit une réponse entière (essais automatiques). */
export function ecrire(t: string): void { if (mot) champ().value = t; else { formule = new Formule(tableur()); formule.taper(t); dessiner(); } }
export const lue = (): string => (mot ? champ().value : formule.texte());
/** Un clic dans la réponse : on descend de case en case jusqu'à l'endroit touché. */
function placer(x: number, y: number): void {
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
  if (p.mode === "qcm") { const g = $("#q-qcm"); g.innerHTML = p.propositions!.map((x, i) => `<button type="button" data-i="${i}"><i>${"ABCD"[i]}</i><span>${coller(mathiser(x.html))}</span></button>`).join(""); g.classList.toggle("long", p.propositions!.some((x) => x.html.replace(/\\[a-z]+|<[^>]+>/g, "").length > 34)); maths(g); }
  $("#q-aide").hidden = true; majAide(); pave(); dessiner(); boite.hidden = false; boite.style.animation = "none"; void boite.offsetWidth; boite.style.animation = ""; $("#question>.fiche").scrollTop = 0; loupes($("#question>.fiche")); ajuster(); if (p.mode === "saisie" && !petit()) setTimeout(viser, 60);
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
  const recevoir = () => { const v = k.value; k.value = ""; if (v) { formule.taper(v); dessiner(); } }; k.addEventListener("input", (e) => { if (!(e as InputEvent).isComposing) recevoir(); }); k.addEventListener("compositionend", () => setTimeout(recevoir));
  k.addEventListener("keydown", (e) => { if (e.isComposing || e.ctrlKey || e.metaKey) return; const f = formule, a: Record<string, () => unknown> = { ArrowLeft: () => f.gauche(), ArrowRight: () => f.droite(), ArrowUp: () => f.vertical(false), ArrowDown: () => f.vertical(true), Home: () => f.debut(), End: () => f.fin(), Backspace: () => f.effacer(), Delete: () => f.supprimer() }, g = e.key === "Tab" && !e.shiftKey ? () => f.sortir() : a[e.key]; if (!g) return; if (g() === false && e.key === "Tab") return; e.preventDefault(); dessiner(); });
  $("#q-maths").addEventListener("pointerdown", (e) => { e.preventDefault(); placer(e.clientX, e.clientY); });
  $("#q-qcm").addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-i]"); if (b) choisirProposition(Number(b.dataset.i)); });
  $("#q-regle").addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-pas]"); if (b) courant?.bouger?.(Number(b.dataset.pas)); });
  $("#b-relacher").addEventListener("click", () => { courant?.relacher?.(); });
  $("#b-aide").addEventListener("click", () => { const p = courant; if (!p || !p.question.aide || !p.prendreAide()) return; p.aides--; const a = $("#q-aide"); a.innerHTML = p.question.aide.replace(/(?<![\w\u00c0-\u00ff'’-])x(?![\w\u00c0-\u00ff-])/g, "$$x$$"); maths(a); a.hidden = false; majAide(); $<HTMLButtonElement>("#b-aide").hidden = true; });
  $("#q-form").addEventListener("submit", (e) => { e.preventDefault(); const p = courant; if (!p || !fini) return; if (p.mode === "regle") { const v = p.lire!(); rendre({ juste: v === entierVise(p.question), donnee: String(v).replace("-", "−"), choix: -1 }); return; } if (p.mode === "qcm" || p.mode === "photo") return;
    if (p.mode === "pince" || p.mode === "courant") { const t = p.pris!(); if (!t) { const b = $("#q-pince .plateau"); b.classList.remove("secoue"); void b.offsetWidth; b.classList.add("secoue"); return; } rendre({ juste: estJuste(p.question, t), donnee: t, choix: -1 }); return; }
    const c = mot ? champ() : $("#q-maths"), v = mot ? champ().value.trim() : formule.texte(); if (!v || (!mot && formule.incomplete)) { c.classList.remove("secoue"); void c.offsetWidth; c.classList.add("secoue"); viser(); return; } rendre({ juste: estJuste(p.question, v), donnee: v, choix: -1 }); });
}
/** Affiche la correction. Après une bonne réponse, elle se ferme toute seule ; après une erreur, l'élève la ferme. */
export function corriger(q: Question, r: Reponse, o: { titre: string; note?: string; bouton?: string; seule?: Promise<unknown> }): Promise<void> {
  const s = $("#q-suite"); s.hidden = false; $("#question").classList.add("corrige"); s.classList.toggle("juste", r.juste); $("#q-form").hidden = true; $("#question>.fiche").hidden = r.juste; s.querySelector("h2")!.textContent = o.titre;
  const toi = s.querySelector<HTMLElement>(".toi")!; toi.hidden = r.juste; toi.innerHTML = "Ta réponse : "; const b = document.createElement("b"); if (r.choix >= 0) b.innerHTML = coller(mathiser(r.donnee)); else if (enMots(r.donnee) || typeof katex === "undefined") b.textContent = r.donnee; else katex.render(saisieEnLatex(r.donnee, -1, tableur()), b, { throwOnError: false, strict: false, trust: true }); toi.append(b); maths(toi);
  const c = $("#q-correction"); c.innerHTML = coller(mathiser(q.a)) + (q.d ? `<div style="margin-top:.4em;font-size:.94em;color:var(--muted)">${coller(mathiser(q.d))}</div>` : ""); maths(c); insecables(c); const n = s.querySelector<HTMLElement>(".note")!; n.textContent = o.note ?? ""; n.hidden = !o.note; s.querySelector(".fiche")!.scrollTop = 0; loupes(s.querySelector<HTMLElement>(".fiche")!); ajuster(); ajusterCorrection();
  const bt = $<HTMLButtonElement>("#b-suite"); bt.hidden = !!o.seule; bt.querySelector("span")!.textContent = o.bouton ?? "Compris"; if (o.seule) return o.seule.then(() => {}); bt.focus({ preventScroll: true });
  return new Promise((ok) => { bt.onclick = () => { bt.onclick = null; ok(); }; });
}
export function ranger(): void { $("#question").hidden = true; courant = null; }
export const poseCourante = (): Pose | null => (fini ? courant : null);
