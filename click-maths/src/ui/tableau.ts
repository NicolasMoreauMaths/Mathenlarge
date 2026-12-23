// L'écran principal : les points, le bouton « Écrire », la boutique d'améliorations.
import { $, P, R, contenu, image, nomClasse, points, poser, t } from "./contexte.ts";
import { afficherScene, ecrireAuCahier, pointeDuCrayon } from "./scene.ts";
import { bruit } from "./sons.ts";

export function construireBoutique(relever: (place: number, maitrise: boolean) => void): void {
  $("shop").innerHTML = P.ordre.map((i) => {
    const a = P.A[i]!;
    return `<div class="it" id="it${i}"><div class="ic"><img src="${image(a.id)}" alt="" loading="lazy" width="320" height="320"></div><div class="tx"><b>${a.nom}</b> <span class="m" id="m${i}"></span><span class="chap">${a.notion}</span><small>${a.production ? t("boutique.production", { n: a.production }) : t("boutique.clic")}</small></div><span class="n" id="n${i}"></span><div class="bar"><i id="bar${i}"></i></div><button class="btn p" data-i="${i}"></button><button class="btn m-btn" data-m="${i}" hidden></button></div>`;
  }).join("");
  $("shop").onclick = (e) => {
    const b = (e.target as Element).closest<HTMLElement>("button");
    if (b) relever(+(b.dataset.m ?? b.dataset.i!), b.dataset.m != null);
  };
}

function rafraichirFiche(i: number): void {
  const s = P.s, prix = P.prix(i), possible = s.pts >= prix, fiche = $("it" + i), [acheter, maitriser] = fiche.querySelectorAll("button"), n = $("n" + i);
  fiche.style.display = P.deLaClasse(i) ? "" : "none";
  if (!P.deLaClasse(i)) return;
  poser(n, String(s.own[i]));
  n.dataset.z = s.own[i]! >= R.brevet.exemplaires ? "ok" : s.own[i] ? "" : "0";
  poser($("m" + i), "★".repeat(s.mas[i]!));
  $("bar" + i).style.width = Math.min(100, (100 * s.pts) / prix) + "%";
  fiche.classList.toggle("off", !possible);
  acheter!.disabled = !possible;
  poser(acheter!, t(possible ? "boutique.acheter" : "boutique.trop_cher", { prix: points(prix) }));
  maitriser!.hidden = !P.maitrisable(i);
  if (!maitriser!.hidden) { const m = P.prixMaitrise(i); poser(maitriser!, t("boutique.maitrise", { prix: points(m) })); maitriser!.disabled = s.pts < m; }
}
function rafraichirBoutons(): void {
  const s = P.s, coffre = $("chest"), jour = $<HTMLButtonElement>("daily"), brevet = $("pre"), suivante = P.classeSuivante();
  coffre.hidden = !(s.chest >= 1);
  if (!coffre.hidden) poser(coffre, t("tableau.coffre", { points: points(s.chest) }));
  jour.disabled = s.day === P.aujourdhui();
  poser(jour, t(jour.disabled ? "tableau.defi_fait" : P.joursDeSuite() ? "tableau.defi_serie" : "tableau.defi", { jours: s.streak }));
  brevet.hidden = !P.brevetOuvert();
  poser(brevet, s.cons ? t("tableau.conseil") : suivante != null ? t("tableau.brevet", { classe: nomClasse(suivante) }) : t("tableau.brevet_final"));
}
export function rafraichir(): void {
  const s = P.s, production = P.production(), total = s.ok + s.ko;
  afficherScene();
  poser($("pts"), points(s.pts));
  poser($("gain"), t("tableau.gain", { n: points(P.valeurClic()) }));
  poser($("cps"), t("tableau.production", { production: points(production), pluriel: production >= 2 })
    + (P.bonusActif() ? t("tableau.bonus", { fois: P.bonus.fois, secondes: Math.ceil((P.bonus.fin - P.maintenant()) / 1000) }) : ""));
  for (const i of P.ordre) rafraichirFiche(i);
  rafraichirBoutons();
  poser($("cl"), s.rd ? t("tableau.redoublement", { classe: nomClasse(s.lvl) }) : nomClasse(s.lvl));
  const pire = s.err.reduce((w, e, i) => (e > 0 && (w < 0 || e > s.err[w]!) ? i : w), -1);
  poser($("stats"), (s.stars ? t("tableau.etoiles", { n: s.stars }) : "")
    + (total ? t("tableau.reponses", { bonnes: s.ok, total, pourcent: Math.round((100 * s.ok) / total) }) + (pire >= 0 ? t("tableau.a_revoir", { notion: contenu.ameliorations.find((a) => a.place === pire)!.notion }) : "") : t("tableau.aucune_reponse")));
}

const ENCRES = ["#ffcd30", "#ff5a66", "#3f72e8", "#62d6a6"];
/** Écrire : le gain s'envole de la mine du crayon, avec quelques éclats de couleur */
export function brancherClic(): void {
  const gros = $("big");
  gros.onclick = () => {
    const gain = P.cliquer();
    bruit("ecrire"); ecrireAuCahier();
    const [x, y] = pointeDuCrayon(), bulle = document.createElement("span");
    bulle.className = "fl"; poser(bulle, t("tableau.gain", { n: points(gain) }));
    bulle.style.cssText = `left:${x}px;top:${y}px;rotate:${(Math.random() * 16 - 8).toFixed(1)}deg`;
    const morceaux: HTMLElement[] = [bulle];
    if (gros.querySelectorAll(".fl").length > 6) gros.querySelector(".fl")!.remove();
    if (gros.querySelectorAll(".eclat").length < 24) for (let i = 0; i < 4; i++) {
      const e = document.createElement("i"), a = Math.PI * (1.1 + 0.8 * Math.random()), d = 30 + 40 * Math.random();
      e.className = "eclat"; e.style.cssText = `left:${x}px;top:${y}px;--x:${(d * Math.cos(a)).toFixed(0)}px;--y:${(d * Math.sin(a)).toFixed(0)}px;background:${ENCRES[i]}`;
      morceaux.push(e);
    }
    gros.append(...morceaux);
    setTimeout(() => morceaux.forEach((m) => m.remove()), 800);
    rafraichir();
  };
}
