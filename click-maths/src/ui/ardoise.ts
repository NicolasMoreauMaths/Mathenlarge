// Le tableau et le clavier : la caméra s'approche du tableau accroché au mur, la question s'y écrit, et la réponse se compose touche par touche.
import type { Reponses } from "../schemas/jeu.ts";
import { rapport } from "../engine/ecriture.ts";
import { VIDE, deplacer, ecrireSaisie, effacer, signeTape, taper } from "../engine/saisie.ts";
import type { Saisie } from "../engine/saisie.ts";
import { $, contenu, t } from "./contexte.ts";
import { cadreDuMur } from "./scene.ts";
import { bruit } from "./sons.ts";

const { claviers, nomsDesTouches } = contenu.reponses, COUCHE = matchMedia("(max-width:899px) and (max-height:480px)"), LISIBLE = 20;
let saisie: Saisie = VIDE, rangees: string[] = [], ecrit = false; // ecrit : l'élève peut écrire
let retour: HTMLElement | null = null, depart = 0 /* change à chaque ouverture et fermeture */, approche = false, largeur = 0, hauteur = 0;
let hautClavier = 0, bordDuBureau = 0; // la hauteur du clavier avec toutes ses touches ; à l'écran, le bord du bureau contre le mur

export const reponseTapee = () => saisie.texte;

/* ── Ouvrir, fermer : la caméra s'approche du tableau accroché au mur, le clavier monte du bas de l'écran ; puis tout recule ── */
/** La question est là : on ne touche plus à la page derrière */
function bloquerDerriere(oui: boolean): void { document.body.classList.toggle("question", oui); document.querySelector("main")!.inert = oui; }
export function ouvrirArdoise(): void {
  const q = $("question"), page = document.body;
  depart++; q.classList.remove("part"); // il était peut-être en train de s'en aller
  if (page.classList.contains("question")) return;
  retour = document.activeElement as HTMLElement | null;
  if (q.hidden) { page.style.paddingRight = innerWidth - document.documentElement.clientWidth + "px"; q.hidden = false; q.classList.add("loin", "pret"); } // la barre de défilement disparaît : la page ne doit pas bouger
  page.classList.add("zoom"); bloquerDerriere(true);
  approche = true; bruit("tableau");
}
export function fermerArdoise(): void {
  const q = $("question");
  if (q.hidden || q.classList.contains("part")) return;
  ecrit = false; bloquerDerriere(false); bruit("tableau_part");
  if (retour?.isConnected) retour.focus({ preventScroll: true });
  cadrer(); q.classList.add("part", "loin");
  $("camera").style.transform = "";
  const n = ++depart;
  void Promise.allSettled($("camera").getAnimations().map((x) => x.finished)).then(() => {
    if (n !== depart) return; // une autre question s'est ouverte entre-temps
    q.hidden = true; q.classList.remove("part"); document.body.classList.remove("zoom"); document.body.style.paddingRight = "";
  });
}
/** Prépare le mouvement : où va la caméra pour que le tableau du mur vienne se poser exactement sous le grand, et d'où part le grand. */
function cadrer(): string {
  const q = $("question"), a = $("ardoise"), r = document.querySelector(".bureau")!.getBoundingClientRect(), m = cadreDuMur();
  const x = (m.x * r.width) / 100, y = (m.y * r.height) / 100, l = (m.l * r.width) / 100, h = (m.h * r.height) / 100, table = (contenu.scenes.bureau.haut * r.height) / 100;
  a.style.setProperty("--depart", `translate(${r.left + x - a.offsetLeft}px,${r.top + y - a.offsetTop}px) scale(${l / a.offsetWidth},${h / a.offsetHeight})`);
  // le tableau en haut, le bord du bureau juste au-dessus du clavier, et jamais de vide autour de la pièce
  const k = Math.max((bordDuBureau - a.offsetTop) / (table - y), q.clientWidth / r.width, bordDuBureau / table, (q.clientHeight - bordDuBureau) / (r.height - table));
  const gauche = Math.min(0, Math.max(q.clientWidth - k * r.width, a.offsetLeft + a.offsetWidth / 2 - k * (x + l / 2)));
  return `translate(${gauche - r.left}px,${bordDuBureau - k * table - r.top}px) scale(${k})`;
}
const tient = () => $("ecran").scrollHeight <= $("ecran").clientHeight + 1 && $("ecran").scrollWidth <= $("ecran").clientWidth + 1, ecrireEn = (taille: number) => { $("ecran").style.fontSize = taille + "px"; };
/** Le tableau en haut, le clavier en bas ; entre les deux on voit le bureau, sauf si le texte a vraiment besoin de la place. */
export function mesurer(): void {
  const q = $("question"), a = $("ardoise"), clavier = $("clavier"), couche = COUCHE.matches, corr = q.classList.contains("corr");
  if (q.hidden || q.classList.contains("part")) return;
  const L = q.clientWidth, H = q.clientHeight, HAUT = 10;
  const large = couche ? (corr ? L - 206 : L * 0.55) : Math.min(L - 12, Math.max(660, Math.min(940, H * 1.05)));
  a.style.width = large + "px"; a.style.left = (couche ? 6 : (L - large) / 2) + "px"; a.style.top = HAUT + "px";
  clavier.style.width = (couche ? L - large - 14 : Math.min(L, corr ? 560 : 820)) + "px";
  const plein = corr ? hautClavier : (hautClavier = clavier.offsetHeight);
  bordDuBureau = couche ? H * 0.8 : H - plein - Math.min(120, Math.max(50, H * 0.13));
  const plusHaut = (couche ? H : H - clavier.offsetHeight) - HAUT - 6;
  q.classList.remove("coupe"); ecrireEn(LISIBLE);
  for (let h = couche ? plusHaut : Math.min(plusHaut, bordDuBureau - HAUT - 10, large * 0.8); ; h += 14) { a.style.height = Math.min(h, plusHaut) + "px"; if (h >= plusHaut || tient()) break; }
  for (let taille = 30; taille >= 15; taille--) { ecrireEn(taille); if (tient()) break; } // l'écriture la plus grande qui tient
  if ($("ecran").scrollWidth > $("ecran").clientWidth + 1) q.classList.add("coupe"); // vraiment trop long pour cet écran : on accepte de couper le calcul
  $("ecran").scrollTop = 0;
  if (approche || largeur !== L || hauteur !== H) { // on arrive, ou la fenêtre a changé de taille
    const camera = cadrer();
    void a.offsetWidth; // le départ est dessiné avant de bouger
    q.classList.remove("loin", "pret"); $("camera").style.transform = camera;
    approche = false; largeur = L; hauteur = H;
  }
}

/* ── Le clavier ── */
const dessin = (signe: string) => (signe === "fraction" ? rapport(`<i class="trou"></i>`, `<i class="trou"></i>`) : signe === "exposant" ? `a<sup><i class="trou"></i></sup>` : signe);
export function preparerSaisie(type: keyof Reponses["claviers"]): void {
  if (rangees !== claviers[type]) {
    rangees = claviers[type];
    $("rangs").innerHTML = rangees.map((r) => `<div>${[...r].map((k) => { const n = nomsDesTouches[k]; return `<button type="button" class="touche${n ? " signe" : ""}" data-k="${k}"${n ? ` aria-label="${n.nom}"` : ""}>${n ? dessin(n.signe) : k}</button>`; }).join("")}</div>`).join("");
  }
  saisie = VIDE; ecrit = true;
  $("clavier").classList.remove("fini");
  afficherSaisie();
}
/** La réponse est donnée : elle reste au tableau, le clavier se met en pause */
export function figerSaisie(): void { ecrit = false; $("clavier").classList.add("fini"); afficherSaisie(); }
function afficherSaisie(): void {
  $("ans").innerHTML = `<span>${ecrireSaisie(saisie, ecrit)}</span>`;
  $("dit").textContent = saisie.texte ? t("defi.ta_reponse", { reponse: saisie.texte }) : "";
  $<HTMLButtonElement>("go").disabled = ecrit && !/\d|x/.test(saisie.texte);
}
function changer(suivante: Saisie, son: "craie" | "effacer"): void {
  if (!ecrit || (suivante.texte === saisie.texte && suivante.ici === saisie.ici)) return;
  saisie = suivante; bruit(son);
  $("fb").textContent = ""; // une remarque s'efface dès que l'élève corrige
  afficherSaisie();
  if (!tient()) mesurer(); // une fraction prend plus de hauteur
}
export function brancherArdoise(valider: () => void): void {
  $("clavier").onmousedown = (e) => e.preventDefault(); // le curseur du clavier ne se pose pas sur les touches : Entrée valide toujours
  $("rangs").onclick = (e) => { const b = (e.target as Element).closest<HTMLElement>("[data-k]"); if (b) changer(taper(saisie, b.dataset.k!), "craie"); };
  $("bk").onclick = () => changer(effacer(saisie), "effacer");
  $("go").onclick = valider;
  addEventListener("resize", mesurer);
  void document.fonts?.ready.then(mesurer);
}
/** Le vrai clavier marche aussi. Répond vrai si la touche a servi. */
export function toucheTapee(e: KeyboardEvent): boolean {
  if ((e.ctrlKey || e.metaKey || e.altKey) && !e.getModifierState("AltGraph")) return false;
  const surBouton = document.activeElement instanceof HTMLButtonElement && $("question").contains(document.activeElement);
  if (e.key === "Enter") { if (surBouton) return false; if (!e.repeat && !$<HTMLButtonElement>("go").disabled) $("go").click(); return true; }
  if (e.key === "Backspace") { changer(effacer(saisie), "effacer"); return true; }
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") { changer(deplacer(saisie, e.key === "ArrowLeft" ? -1 : 1), "craie"); return true; }
  if (e.key === "²" && rangees.join("").includes("^")) { changer(taper(taper(saisie, "^"), "2"), "craie"); return true; }
  const signe = signeTape(e.key, rangees);
  if (signe) changer(taper(saisie, signe), "craie");
  return signe != null;
}
