// Mouvements et effets. Les durées sont dans reglages.json.
import { D, M, R, nb, t } from "./contexte.ts";
import { $, tous } from "./page.ts";
import { calme } from "./rythme.ts";
import { profil, sauverProfil } from "./sauvegarde.ts";
import { son } from "./sons.ts";

const A = R.animations;

/* ── Bandeaux d'annonce : quelques-uns à l'écran, les suivants attendent leur tour ── */
const file: string[] = [];
let suspendues = false;
/** Pendant une scène plein écran, les annonces attendent la fin */
export function suspendreAnnonces(oui: boolean): void { suspendues = oui; if (!oui) for (const a of file.splice(0)) annoncer(a); }
export function annoncer(html: string): void {
  const zone = $("annonces");
  if (suspendues || zone.children.length >= A.annoncesMax) { file.push(html); return; }
  const el = document.createElement("div");
  el.className = "annonce";
  el.innerHTML = html;
  zone.appendChild(el);
  setTimeout(() => { el.classList.add("part"); }, A.annonce);
  setTimeout(() => { el.remove(); if (file.length) annoncer(file.shift()!); }, A.annonce + A.annonceSortie);
}
export function resumePaquets() {
  return {
    etapes: profil.record.etape || 0, victoires: profil.record.victoires || 0,
    rivaux: Object.keys(profil.rivaux).length, compagnons: profil.recrutes.length, combos: profil.combos,
  };
}
export function verifierDeblocages(): void {
  const p = resumePaquets();
  const neufs = M.contenu.paquets.filter((x) => x.deblocage && !profil.debloques.includes(x.id) && M.paquetDebloque(x.id, p));
  if (!neufs.length) return;
  for (const x of neufs) profil.debloques.push(x.id);
  sauverProfil();
  neufs.forEach((x, k) => {
    setTimeout(() => { annoncer(D.icone("etoile") + " " + t("annonces.paquet", { nom: x.nom })); son("debloque"); }, R.delais.deblocage + k * R.delais.entreDeblocages);
  });
}

/** Petit texte qui jaillit d'une carte ou d'un compagnon ; renvoie son centre à l'écran */
export function flotter(el: Element | null | undefined, texte: string, classe: string, rang = 0, force = 1, ms = A.flottant): [number, number] | null {
  if (!el) return null;
  const r = el.getBoundingClientRect(), d = document.createElement("div");
  d.className = "flot " + classe;
  d.innerHTML = texte;
  d.style.setProperty("--force", force.toFixed(2));
  $("flottants").appendChild(d);
  const bord = d.offsetWidth / 2 + 6, x = Math.min(innerWidth - bord, Math.max(bord, r.left + r.width / 2));
  const haut = el.classList.contains("compagnon") ? r.top + r.height * 0.9 : r.top + 14, y = Math.max(60, haut - rang * d.offsetHeight * 0.8);
  d.style.left = x + "px"; d.style.top = y + "px";
  if (ms !== A.flottant) d.style.animationDuration = ms + "ms";
  setTimeout(() => { d.remove(); }, ms);
  return [x, y];
}

/* ── Glissement des cartes de leur ancienne place vers la nouvelle ── */
export type Places = Record<string, DOMRect>;
export function rects(selecteur: string): Places { return Object.fromEntries(tous(selecteur).map((el) => [el.dataset.uid, el.getBoundingClientRect()])); }
export function glisser(avant: Places, selecteur: string): void {
  for (const el of tous(selecteur)) {
    const a = avant[el.dataset.uid!];
    if (!a) continue;
    const b = el.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
    el.style.transition = "none";
    el.style.transform = `translate(${dx}px,${dy}px)`;
    void el.offsetWidth;
    el.style.transition = `transform ${A.glisse / 1000}s cubic-bezier(.2,.8,.2,1)`;
    el.style.transform = "";
    setTimeout(() => { el.style.transition = ""; }, A.glisse + 20);
  }
}

export function compter(el: Element, de: number, a: number, ms: number): Promise<void> {
  return new Promise((fin) => {
    let t0: number | null = null;
    function pas(quand: number): void {
      t0 ??= quand;
      const p = Math.min(1, (quand - t0) / ms);
      el.textContent = nb(de + (a - de) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(pas); else fin();
    }
    requestAnimationFrame(pas);
  });
}

export function confettis(nombre: number): void {
  if (calme) return;
  const z = document.createElement("div"), { couleurs } = R.confettis;
  z.className = "confettis";
  for (let i = 0; i < nombre; i++) {
    const c = document.createElement("i");
    c.style.left = Math.random() * 100 + "%";
    c.style.background = couleurs[i % couleurs.length]!;
    c.style.animationDuration = 1.6 + Math.random() * 1.6 + "s";
    c.style.animationDelay = Math.random() * 0.5 + "s";
    z.appendChild(c);
  }
  document.body.appendChild(z);
  setTimeout(() => { z.remove(); }, A.confettis);
}
