// L'écran principal : les points, le bouton « Écrire », la boutique d'améliorations.
import { $, P, R, contenu, ecrire, nomClasse, points, t } from "./contexte.ts";
import { clic } from "./sons.ts";

export function construireBoutique(relever: (place: number, maitrise: boolean) => void): void {
  $("shop").innerHTML = P.ordre.map((i) => {
    const a = P.A[i]!;
    return `<div class="it" id="it${i}"><div class="ic">${a.emoji}</div><div class="tx"><span class="n" id="n${i}"></span><b>${a.nom}</b> <span class="m" id="m${i}"></span><small><span class="chap">${a.notion}</span> ${a.production ? t("boutique.production", { n: a.production }) : t("boutique.clic")}</small><div class="bar"><i id="bar${i}"></i></div></div><button class="btn p" data-i="${i}"></button><button class="btn" data-m="${i}" hidden></button></div>`;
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
  ecrire(n, String(s.own[i]));
  n.dataset.z = s.own[i]! >= R.brevet.exemplaires ? "ok" : s.own[i] ? "" : "0";
  ecrire($("m" + i), "★".repeat(s.mas[i]!));
  $("bar" + i).style.width = Math.min(100, (100 * s.pts) / prix) + "%";
  fiche.classList.toggle("off", !possible);
  acheter!.disabled = !possible;
  ecrire(acheter!, t(possible ? "boutique.acheter" : "boutique.trop_cher", { prix: points(prix) }));
  maitriser!.hidden = !P.maitrisable(i);
  if (!maitriser!.hidden) { const m = P.prixMaitrise(i); ecrire(maitriser!, t("boutique.maitrise", { prix: points(m) })); maitriser!.disabled = s.pts < m; }
}
function rafraichirBoutons(): void {
  const s = P.s, coffre = $("chest"), jour = $<HTMLButtonElement>("daily"), brevet = $("pre"), suivante = P.classeSuivante();
  coffre.hidden = !(s.chest >= 1);
  if (!coffre.hidden) ecrire(coffre, t("tableau.coffre", { points: points(s.chest) }));
  jour.disabled = s.day === P.aujourdhui();
  ecrire(jour, t(jour.disabled ? "tableau.defi_fait" : P.joursDeSuite() ? "tableau.defi_serie" : "tableau.defi", { jours: s.streak }));
  brevet.hidden = !P.brevetOuvert();
  ecrire(brevet, s.cons ? t("tableau.conseil") : suivante != null ? t("tableau.brevet", { classe: nomClasse(suivante) }) : t("tableau.brevet_final"));
}
export function rafraichir(): void {
  const s = P.s, production = P.production(), total = s.ok + s.ko;
  ecrire($("pts"), points(s.pts));
  ecrire($("cps"), t("tableau.production", { clic: points(P.valeurClic()), production: points(production), pluriel: production >= 2 })
    + (P.bonusActif() ? t("tableau.bonus", { fois: P.bonus.fois, secondes: Math.ceil((P.bonus.fin - P.maintenant()) / 1000) }) : ""));
  for (const i of P.ordre) rafraichirFiche(i);
  rafraichirBoutons();
  ecrire($("cl"), s.rd ? t("tableau.redoublement", { classe: nomClasse(s.lvl) }) : nomClasse(s.lvl));
  const pire = s.err.reduce((w, e, i) => (e > 0 && (w < 0 || e > s.err[w]!) ? i : w), -1);
  ecrire($("stats"), (s.stars ? t("tableau.etoiles", { n: s.stars }) : "")
    + (total ? t("tableau.reponses", { bonnes: s.ok, total, pourcent: Math.round((100 * s.ok) / total) }) + (pire >= 0 ? t("tableau.a_revoir", { notion: contenu.ameliorations.find((a) => a.place === pire)!.notion }) : "") : t("tableau.aucune_reponse")));
}

export function brancherClic(): void {
  const gros = $("big");
  gros.onclick = (e) => {
    const gain = P.cliquer(), bulle = document.createElement("span"), cadre = gros.getBoundingClientRect();
    clic();
    bulle.className = "fl"; bulle.textContent = t("tableau.gain", { n: points(gain) });
    bulle.style.rotate = (Math.random() * 16 - 8).toFixed(1) + "deg";
    bulle.style.left = (e.clientX - cadre.left || 100) + "px"; bulle.style.top = (e.clientY - cadre.top || 100) + "px";
    gros.appendChild(bulle);
    setTimeout(() => bulle.remove(), 800);
    rafraichir();
  };
}
