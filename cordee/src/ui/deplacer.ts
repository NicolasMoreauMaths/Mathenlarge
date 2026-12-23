// Glisser-déposer (souris, doigt, stylet) : les compagnons agissent et les cartes marquent de
// gauche à droite, on les range en les faisant glisser. Un simple clic garde son rôle habituel.
import { E, M } from "./contexte.ts";
import { majApercu, majEquipe, redessinerMain } from "./etape.ts";
import { $ } from "./page.ts";
import { sauver } from "./sauvegarde.ts";
import { son } from "./sons.ts";
import { ouvrirCompagnon } from "./briques.ts";
import { oublierAppuiLong } from "./commandes.ts";

type Prise = { el: HTMLElement; zone: HTMLElement; type: "comp" | "carte" };
type Glisse = Prise & { id: number; x0: number; y0: number; tactile: boolean; actif: boolean; depart: number; fantome: HTMLElement | null };
let glisse: Glisse | null = null;

/** Rafraîchit l'aperçu quand l'ordre des compagnons a changé */
function apercuSiJeu(): void { const { run } = E; if (run!.phase === "jeu" && run!.manche && !E.occupe) majApercu(); }
function rangDe(zone: HTMLElement, el: HTMLElement): number { return [...zone.children].indexOf(el); }

function saisir(e: PointerEvent): Prise | null {
  const { run } = E, cible = e.target as Element;
  if (!run || E.occupe || e.button || !$("modale").hidden || !$("loupe").hidden) return null;
  const comp = cible.closest<HTMLElement>("#equipe .compagnon[data-slot]");
  if (comp && run.compagnons.length > 1 && (run.phase === "jeu" || run.phase === "refuge")) return { el: comp, zone: $("equipe"), type: "comp" };
  const carte = cible.closest<HTMLElement>("#main .carte");
  if (carte && run.phase === "jeu" && run.manche && !E.loupeActive && run.manche.main.length > 1) return { el: carte, zone: $("main"), type: "carte" };
  return null;
}
function commencer(g: Glisse, e: PointerEvent): void {
  const { el } = g, r = el.getBoundingClientRect(), st = getComputedStyle(el), f = el.cloneNode(true) as HTMLElement;
  oublierAppuiLong();
  g.actif = true;
  g.depart = rangDe(g.zone, el);
  f.classList.remove("sel", "arrive", "hors-cordee"); f.classList.add("fantome-glisse");
  f.removeAttribute("data-slot"); f.removeAttribute("data-uid");
  for (const v of ["--cw", "--ch", "--kw", "--kh"]) f.style.setProperty(v, st.getPropertyValue(v));
  Object.assign(f.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
  document.body.appendChild(f);
  g.fantome = f;
  el.classList.add("en-glisse");
  document.body.classList.add("glisse-en-cours");
  try { el.setPointerCapture(e.pointerId); } catch { /* le pointeur a déjà disparu */ }
  son("select");
}
/** Déplace la place vide là où pointe le doigt ; les voisines s'écartent en douceur */
function replacer(g: Glisse, x: number): void {
  const { el } = g, freres = ([...g.zone.children] as HTMLElement[]).filter((c) => c !== el && (g.type === "carte" || c.dataset.slot != null));
  const origine = el.getBoundingClientRect().left - el.offsetLeft, gauches = freres.map((c) => origine + c.offsetLeft);
  let avantQui: Element | null = freres.find((c, i) => {
    const bord = gauches[i]! + c.offsetWidth, fin = i + 1 < freres.length ? Math.min(gauches[i + 1]!, bord) : bord;
    return x < (gauches[i]! + fin) / 2;
  }) ?? null;
  if (!avantQui && g.type === "comp") avantQui = g.zone.querySelector(".compagnon.vide");
  if (el.nextElementSibling === avantQui) return;
  g.zone.insertBefore(el, avantQui);
  const origine2 = el.getBoundingClientRect().left - el.offsetLeft;
  freres.forEach((c, k) => {
    const d = gauches[k]! - (origine2 + c.offsetLeft);
    if (Math.abs(d) < 1) return;
    c.style.transition = "none";
    c.style.transform = `translate(${d}px${c.classList.contains("sel") ? ",-24px" : ",0"})`;
    void c.offsetWidth;
    c.style.transition = "transform .2s cubic-bezier(.2,.8,.2,1)";
    c.style.transform = "";
    setTimeout(() => { c.style.transition = ""; }, 220);
  });
}
function finir(annule: boolean): void {
  const g = glisse, { run } = E;
  glisse = null;
  if (!g?.actif) return;
  g.fantome!.remove();
  g.el.classList.remove("en-glisse");
  document.body.classList.remove("glisse-en-cours");
  E.vientDeGlisser = true;
  setTimeout(() => { E.vientDeGlisser = false; }, 320);
  if (!run) return;
  const arrivee = annule ? g.depart : rangDe(g.zone, g.el), bouge = arrivee !== g.depart;
  if (g.type === "comp") {
    if (bouge && M.placerCompagnon(run, g.depart, arrivee)) { son("pose"); sauver(); }
    majEquipe();
    apercuSiJeu();
  } else if (run.manche && !E.occupe) {
    if (bouge && M.placerCarte(run, g.depart, arrivee)) { son("pose"); sauver(); }
    redessinerMain(); majApercu();
  }
}
export function installerGlisser(): void {
  document.addEventListener("pointerdown", (e) => {
    const prise = glisse ? null : saisir(e);
    if (prise) glisse = { ...prise, id: e.pointerId, x0: e.clientX, y0: e.clientY, tactile: e.pointerType === "touch", actif: false, depart: 0, fantome: null };
  });
  document.addEventListener("pointermove", (e) => {
    const g = glisse;
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
    if (!g.actif) {
      if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return;
      if (E.occupe || (g.tactile && Math.abs(dy) > Math.abs(dx) * 1.5)) { glisse = null; return; } // geste vertical : la page défile
      commencer(g, e);
    }
    e.preventDefault();
    g.fantome!.style.transform = `translate(${dx}px,${dy}px) scale(1.07) rotate(${Math.max(-7, Math.min(7, dx / 16))}deg)`;
    replacer(g, e.clientX);
  }, { passive: false });
  document.addEventListener("pointerup", (e) => { if (glisse && e.pointerId === glisse.id) finir(false); });
  document.addEventListener("pointercancel", (e) => { if (glisse && e.pointerId === glisse.id) finir(true); });
  window.addEventListener("blur", () => { if (glisse) finir(true); });
}

/* ── Sans glisser : boutons de la fiche, clavier ── */
export function deplacerCompagnon(slot: number, sens: number): void {
  const run = E.run!;
  if (!M.deplacerCompagnon(run, slot, sens)) return;
  son("clic"); sauver(); majEquipe();
  ouvrirCompagnon(run.compagnons[slot + sens]!.id, { slot: slot + sens });
  apercuSiJeu();
}
/** Maj + flèche sur une carte ou un compagnon ; vrai si le raccourci a servi */
export function deplacerAuClavier(cible: Element, sens: number): boolean {
  const run = E.run!, carte = cible.closest<HTMLElement>("#main .carte"), comp = cible.closest<HTMLElement>("#equipe .compagnon[data-slot]");
  if (carte && run.manche && run.phase === "jeu") {
    const place = rangDe($("main"), carte);
    if (M.placerCarte(run, place, place + sens)) { sauver(); redessinerMain(); majApercu(); ($("main").children[place + sens] as HTMLElement).focus(); }
    return true;
  }
  if (!comp) return false;
  const slot = +comp.dataset.slot!;
  if (M.placerCompagnon(run, slot, slot + sens)) { sauver(); majEquipe(); if (run.phase === "jeu" && run.manche) majApercu(); ($("equipe").children[slot + sens] as HTMLElement).focus(); }
  return true;
}
