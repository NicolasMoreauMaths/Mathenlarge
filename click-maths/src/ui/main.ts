// Point de départ : on reprend la partie, on branche les boutons, puis le temps passe.
import { brancherBulletin, ouvrirBulletin, ouvrirConseil } from "./bulletin.ts";
import { afficherCarnet, afficherErreurs, brancherCarnet, surveillerSucces } from "./carnet.ts";
import { $, P, R, contenu, defis, deuxFois, message, nomClasse, t } from "./contexte.ts";
import { abandonner, annoncerPassage, brancherDefi, enCours, lancer, lancerStyloDore } from "./defi.ts";
import { fermer, garderCurseur, ouverte, ouvrir } from "./fenetres.ts";
import { note } from "./sons.ts";
import { charger, enregistrer } from "./stockage.ts";
import { brancherClic, construireBoutique, rafraichir } from "./tableau.ts";

let { migree } = charger();

/* ── Classes ── */
function choisirClasse(): void {
  $("lvb").innerHTML = contenu.classes.map((c, l) => `<button class="btn p" data-l="${l}">${c.nom}</button>`).join("");
  $("lvx").hidden = P.s.lvl == null;
  $("lvx").textContent = migree ? t("carnet.garder_partie", { classe: nomClasse(P.s.lvl) }) : t("page.annuler");
  ouvrir("lvl");
  $("lvb").querySelector("button")?.focus();
}
function toutAfficher(): void { afficherCarnet(); rafraichir(); }
function conseil(): void {
  ouvrirConseil({
    passer() {
      const { classe, etoiles } = P.passer();
      enregistrer(); toutAfficher(); annoncerPassage(classe, etoiles);
      if (classe == null) ouvrirBulletin(); // le diplôme
    },
    redoubler() { P.redoubler(); enregistrer(); toutAfficher(); message(t("message.redoublement", { classe: nomClasse(P.s.lvl) })); },
  });
}
$("lvb").onclick = (e) => {
  const b = (e.target as Element).closest<HTMLElement>("[data-l]");
  if (!b) return;
  migree = false; P.choisirClasse(+b.dataset.l!); fermer("lvl"); enregistrer(); rafraichir();
  message(t("message.classe", { classe: nomClasse(P.s.lvl) }));
};
$("lvx").onclick = () => { migree = false; fermer("lvl"); };
$("lvbtn").onclick = choisirClasse;

/* ── Boutons ── */
construireBoutique((place, maitrise) => lancer(maitrise ? "maitrise" : "achat", place));
brancherClic();
brancherDefi({ erreur: afficherErreurs, conseil });
brancherBulletin();
brancherCarnet({ importee() { toutAfficher(); if (P.s.lvl == null) choisirClasse(); } });
$("daily").onclick = () => lancer("jour");
$("chest").onclick = () => lancer("coffre");
$("pre").onclick = () => { if (P.s.cons) conseil(); else lancer("brevet"); };
$("bbtn").onclick = () => { if (P.s.lvl == null) choisirClasse(); else ouvrirBulletin(); };
$("toast").onclick = () => $("toast").classList.remove("on");
const afficherSon = () => { $("snd").textContent = t(P.s.snd ? "carnet.son_oui" : "carnet.son_non"); };
$("snd").onclick = () => { P.s.snd = !P.s.snd; afficherSon(); note("reglage"); enregistrer(); };
deuxFois($("rst"), $("rst"), t("carnet.effacer"), t("carnet.effacer_confirmer"), () => { P.recommencer(); enregistrer(); afficherSon(); toutAfficher(); choisirClasse(); });
document.onkeydown = (e) => {
  if (e.key === "Escape") { if (ouverte("bul")) fermer("bul"); else if (enCours()) abandonner(); }
  garderCurseur(e);
};

/* ── Le temps passe ── */
let prochainStylo = Date.now() + R.styloDore.premier * 1000;
function passerStylo(): void {
  if (document.getElementById("gold") || enCours() || ouverte("bul") || ouverte("lvl") || Date.now() <= prochainStylo) return;
  const b = document.createElement("button");
  b.id = "gold"; b.textContent = t("defi.stylo");
  b.style.left = 5 + Math.random() * 55 + "%"; b.style.top = 15 + Math.random() * 60 + "%";
  b.onclick = () => { b.remove(); lancerStyloDore(); };
  document.body.appendChild(b);
  setTimeout(() => b.remove(), R.styloDore.visible * 1000);
  prochainStylo = Date.now() + defis.attenteStylo();
}
let avant = Date.now();
setInterval(() => { const n = Date.now(); P.avancer((n - avant) / 1000); avant = n; surveillerSucces(); rafraichir(); }, 200);
setInterval(passerStylo, 1000);
setInterval(enregistrer, 5000);

afficherSon(); toutAfficher();
if (P.s.lvl == null || migree) choisirClasse();
