// Les temps forts : gains qui jaillissent, nom de la cordée, total, entrée du rival, montée vers le sommet.
// Les durées sont dans reglages.json, les étincelles dans effets.json, les mots dans textes.json.
import { D, M, R, t } from "./contexte.ts";
import { confettis, flotter, suspendreAnnonces } from "./animations.ts";
import { avancer, conquerir, montrerMontagne, peupler, prechargerPaysage, sommet } from "./montagne.ts";
import { imagePose, MENEUR, poseDe } from "./personnages.ts";
import { $, rejouerAnim, tous } from "./page.ts";
import { comete, enGrand, gerbe, hasard } from "./particules.ts";
import type { Point } from "./particules.ts";
import { calme, pause } from "./rythme.ts";
import { profil } from "./sauvegarde.ts";
import { son } from "./sons.ts";

const { animations: A } = R, F = M.contenu.effets, ELAN = F.elan;
/** Durée d'une scène plein écran : on doit avoir le temps de lire, même sans animations */
const duree = (ms: number) => ms * (profil.vite ? A.rapide : 1);
function milieu(el: Element): Point { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
/** Ajoute un effet par-dessus la page ; il s'enlève tout seul */
function poser(classe: string, html = "", ms?: number): HTMLElement {
  const d = document.createElement("div");
  d.className = classe;
  d.innerHTML = html;
  document.body.append(d);
  if (ms) setTimeout(() => { d.remove(); }, ms);
  return d;
}
function secouer(): void { if (!calme) rejouerAnim(document.querySelector(".app"), "secousse"); }

/* ── Les points qui s'accumulent ── */
let elan = 0;
/** La table rougeoie de plus en plus */
function chauffer(n: number): void { elan = n; $("table").style.setProperty("--chaud", String(Math.min(ELAN.chaleurMax, elan * ELAN.chaleur))); }
/** La cordée en cours rapporte déjà cette part de l'objectif : les flammes montent d'un palier à l'autre (effets.json) */
export function attiser(part: number): void {
  const n = F.paliers.filter((p) => part >= p).length;
  $("table").dataset.niveau = String(n);
  enGrand((g) => { g.niveau(n); });
}
/** Le choc bouscule tout ce qui est posé sur la table, de proche en proche */
function bousculer(x: number, y: number, force: number): void {
  if (calme || !("composite" in KeyframeEffect.prototype)) return;
  for (const el of tous("#main .carte, #jouees .carte, #equipe > *")) {
    const [a, b] = milieu(el), dx = a - x, dy = b - y, d = Math.hypot(dx, dy) || 1, k = (force * 30) / (1 + d / 320);
    el.animate([{ transform: "translate(0,0) rotate(0deg)" }, { transform: `translate(${(dx / d) * k}px,${(dy / d) * k}px) rotate(${(dx / d) * k * 0.3}deg)`, offset: 0.25, easing: "ease-out" }, { transform: "translate(0,0) rotate(0deg)" }],
      { duration: 420, delay: d / 2.4, composite: "add", easing: "cubic-bezier(.2,.8,.3,1)" });
  }
}
export type Gain = "pts" | "coef" | "fois" | "pieces";
/** Un gain jaillit d'une carte, puis vole jusqu'au calcul en « vol » millisecondes */
export function jaillir(el: Element | null, texte: string, genre: Gain, rang: number, vol: number, nul = false): void {
  const p = flotter(el, texte, genre, rang, Math.min(ELAN.max, 1 + elan * ELAN.parGain));
  if (!p) return;
  chauffer(elan + 1);
  const force = Math.min(ELAN.max, 1 + elan * ELAN.parGain), [x, y] = p;
  gerbe("gain_" + genre, x, y, force);
  if (genre === "fois") secouer();
  if (genre === "pieces" || nul) return;
  const but = $(genre === "pts" ? "calcPts" : "calcCoef").parentElement!;
  if (genre === "fois") enGrand((g) => { g.foudroyer(x, y, ...milieu(but)); });
  comete(genre, () => [x, y], () => milieu(but), { force, duree: vol / 1000, arrivee: (q, i) => { if (!i) gerbe("arrivee_" + genre, ...q); } });
}
/** L'étincelle qui court sur la corde vers la carte suivante */
export function courirSurLaCorde(carte: Element): void {
  const suivante = carte.nextElementSibling;
  carte.classList.add("allumee");
  if (suivante?.classList.contains("encordee")) comete("corde", () => milieu(carte), () => milieu(suivante));
}
export function annoncerCordee(nom: string, cartes: HTMLElement[]): void {
  chauffer(0);
  if (cartes.length < 2) return;
  const a = poser("annonce-cordee", `<span>${t("jeu.annonce_cordee", { nom })}</span>`, duree(A.nomCordee)), [, y] = milieu(cartes[0]!), h = cartes[0]!.offsetHeight;
  a.style.setProperty("--lettres", String(nom.length + 2)); // un nom long rapetisse pour tenir sur une ligne
  a.style.animationDuration = duree(A.nomCordee) + "ms";
  a.style.top = Math.max(60, y - h / 2 - a.offsetHeight * 0.8) + "px";
  if (!enGrand((g) => { g.encorder(cartes); })) for (const c of cartes) gerbe("encordee", ...milieu(c));
}
/** Le deuxième type d'une double cordée : un second cri, et ses points s'envolent vers le calcul */
export function annoncerDouble(nom: string, cartes: HTMLElement[]): HTMLElement {
  const a = poser("annonce-cordee annonce-double", `<span>${t("jeu.annonce_double")}</span><small>${t("jeu.deuxieme_nom", { nom })}</small>`, duree(A.doubleCordee)), [, y] = milieu(cartes[0]!), h = cartes[0]!.offsetHeight;
  a.style.animationDuration = duree(A.doubleCordee) + "ms";
  a.style.top = Math.max(60, y - h / 2 - a.offsetHeight * 0.8) + "px";
  const grand = enGrand((g) => { g.encorder(cartes, true); });
  for (const c of cartes) { if (!grand) gerbe("encordee", ...milieu(c)); rejouerAnim(c, "marque-coup"); }
  secouer();
  return a;
}
/** Les points et le coef se percutent : le total éclate, puis pleut sur la jauge */
export async function frapperTotal(texte: string, gros: boolean, part: number): Promise<void> {
  const total = $("calcTotal"), x = innerWidth / 2, [, y] = milieu($("jouees"));
  total.textContent = texte;
  total.classList.toggle("gros", gros);
  total.style.top = y - total.offsetHeight / 2 + "px";
  if (!calme) {
    for (const [id, sens] of [["calcPts", -1], ["calcCoef", 1]] as const) {
      const b = $(id).parentElement!, r = b.getBoundingClientRect(), c = b.cloneNode(true) as HTMLElement, dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2;
      c.classList.remove("pulse"); c.classList.add("jumeau");
      Object.assign(c.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
      document.body.append(c);
      const recul = `translate(${dx + sens * innerWidth * 0.3}px,${dy}px) scale(1.35) rotate(${sens * 9}deg)`;
      const vol = c.animate?.([{ transform: "none" }, { transform: recul, offset: 0.6, easing: "cubic-bezier(.7,0,1,.6)" }, { transform: `translate(${dx + sens * 20}px,${dy}px) scale(1.5)` }], { duration: duree(A.collision), fill: "forwards" });
      if (vol) vol.onfinish = () => { c.remove(); }; else c.remove();
    }
    await new Promise((r) => { setTimeout(r, duree(A.collision)); });
  }
  total.classList.add("vu");
  son("choc"); son(gros ? "gros" : "total");
  const grand = enGrand((g) => { g.impact(x, y); });
  gerbe(gros ? "total_gros" : "total", x, y);
  bousculer(x, y, gros ? 1 : 0.5);
  if (gros && !calme) {
    if (!grand) {
      poser("eclat-blanc", "", 340);
      const e = poser("rayons", "", 1100);
      e.style.left = x + "px"; e.style.top = y + "px";
    }
    secouer();
  }
  await pause(A.pluie);
  chauffer(0); attiser(0);
  const jauge = $("jauge");
  comete(gros ? "jauge_gros" : "jauge", () => [x + hasard(-90, 90), y + hasard(-14, 14)], () => { const j = jauge.getBoundingClientRect(); return [j.left + j.width * Math.min(1, Math.max(0.03, Math.random() * part)), j.top + j.height / 2]; },
    { arrivee: (p, i) => { gerbe("arrivee_jauge", ...p); if (i) return; rejouerAnim(jauge, "recoit"); if (part >= 1) enGrand((g) => { g.embraser(jauge, 1.3); }); } });
  total.classList.remove("vu");
  await pause(F.cometes[gros ? "jauge_gros" : "jauge"]!.duree * 1000);
}

/* ── Scènes plein écran : un toucher ou une touche du clavier les passe ── */
function attendre(el: HTMLElement, ms: number): Promise<void> {
  return new Promise((fin) => {
    const finir = (): void => { clearTimeout(minuterie); document.removeEventListener("keydown", clavier, true); fin(); };
    const clavier = (e: KeyboardEvent): void => { if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); finir(); };
    const minuterie = setTimeout(finir, ms);
    document.addEventListener("keydown", clavier, true);
    el.addEventListener("click", finir);
  });
}
/** L'entrée du rival */
export async function entrerRival(id: string, equipe: string[]): Promise<void> {
  const nous = equipe.slice(0, 3).map(D.portrait).join("") || imagePose(MENEUR, poseDe("joie", 0));
  suspendreAnnonces(true);
  const v = poser("versus", `<div class="bande eux"></div><div class="bande nous"></div><div class="adversaire">${D.portrait(id)}</div><div class="equipiers">${nous}</div>` +
    `<b class="nom-rival">${M.RIVAUX[id]!.nom}</b><b class="nom-nous">${t("duel.nous")}</b><b class="vs">${t("duel.contre")}</b><i class="eclair"></i>`);
  son("rival");
  const choc = setTimeout(() => { gerbe("duel", innerWidth / 2, innerHeight / 2); son("choc"); }, A.duel.choc);
  await attendre(v, duree(A.duel.duree));
  clearTimeout(choc);
  v.classList.add("part");
  suspendreAnnonces(false);
  setTimeout(() => { v.remove(); }, 350);
}
/** Étape réussie : la cordée monte. de, a : sa place sur le sentier, avant et après ; rival : battu au sommet */
export async function monter(o: { decor: string; de: number; a: number; equipe: string[]; rival: string | null; sommet: boolean; fete: number }): Promise<void> {
  const B = document.body, ms = A.montee, longue = duree(o.sommet ? ms.dureeSommet : ms.duree);
  suspendreAnnonces(true);
  // si le paysage tarde à arriver, on n'attend pas plus d'une seconde
  await Promise.race([prechargerPaysage(o.decor), new Promise((r) => { setTimeout(r, 1000); })]);
  B.classList.add("en-montee");
  enGrand((g) => { g.vider(); }); // aucune flamme de la table ne traîne devant la montagne
  montrerMontagne(o.decor, o.de, true);
  peupler(o.equipe, o.sommet ? o.rival : null);
  const m = poser("montee", `<h2>${t(o.sommet ? "montee.sommet" : "montee.etape")}</h2><p>${t("montee.continuer")}</p>`);
  son("montee");
  let plante = false;
  const pas = (): void => son("pas"), planter = (): void => { if (plante) return; plante = true; conquerir(); B.classList.remove("duel-en-cours"); };
  const suite = [setTimeout(() => { avancer(o.a, duree(ms.marche), pas); }, duree(ms.depart))];
  // le rival cède la place : le meneur finit de grimper
  if (o.sommet) suite.push(setTimeout(() => { planter(); avancer(o.a, duree(ms.conquete), pas); gerbe("sommet", ...sommet()); son("drapeau"); son("sommet"); confettis(o.fete); }, duree(ms.depart + ms.marche + ms.drapeau)));
  await attendre(m, longue);
  suite.forEach(clearTimeout);
  if (o.sommet && !plante) { planter(); avancer(o.a, duree(ms.conquete), pas); }
  m.remove();
  B.classList.remove("en-montee");
  suspendreAnnonces(false);
}
