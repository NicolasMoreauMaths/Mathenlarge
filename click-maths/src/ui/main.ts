// Point de départ : on reprend la partie, on branche les boutons, puis le temps passe.
import { brancherBulletin, ouvrirBulletin, ouvrirConseil } from "./bulletin.ts";
import { afficherCarnet, afficherErreurs, brancherCarnet, surveillerSucces } from "./carnet.ts";
import { $, P, R, contenu, defis, deuxFois, image, imageDecor, message, nomClasse, poser, t } from "./contexte.ts";
import { abandonner, annoncerPassage, brancherDefi, enCours, lancer, lancerStyloDore } from "./defi.ts";
import { fermer, garderCurseur, ouverte, ouvrir } from "./fenetres.ts";
import { confettis } from "./fete.ts";
import { brancherPerso, fermerPerso, ouvrirPerso, persoOuvert, surveillerOffres } from "./perso.ts";
import { brancherScene } from "./scene.ts";
import { note } from "./sons.ts";
import { charger, enregistrer } from "./stockage.ts";
import { brancherClic, construireBoutique, rafraichir } from "./tableau.ts";

let { migree } = charger();

/* ── Classes ── */
function choisirClasse(): void {
  $("lvb").innerHTML = contenu.classes.map((c, l) => `<button data-l="${l}"><img src="${imageDecor(c.id, "vignette")}" alt="" width="512" height="429"><b>${c.nom}</b></button>`).join("");
  $("lvx").hidden = P.s.lvl == null;
  const annuler = migree ? t("carnet.garder_partie", { classe: nomClasse(P.s.lvl) }) : t("page.annuler");
  poser($("lvx"), annuler);
  ouvrir("lvl");
  $("lvb").querySelector("button")?.focus();
}
function toutAfficher(): void { afficherCarnet(); rafraichir(); }
function conseil(): void {
  ouvrirConseil({
    passer() {
      const { classe, etoiles } = P.passer();
      enregistrer(); toutAfficher(); annoncerPassage(classe, etoiles); confettis();
      if (classe == null) ouvrirBulletin(); else ouvrirPerso("souvenir"); // le diplôme, ou un souvenir à garder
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
poser($("bbtn"), t("page.bulletin")); poser($("lvbtn"), t("page.changer_classe")); poser($("rst"), t("carnet.effacer"));
construireBoutique((place, maitrise) => lancer(maitrise ? "maitrise" : "achat", place));
brancherClic(); brancherScene(); brancherPerso();
brancherDefi({ erreur: afficherErreurs, conseil });
brancherBulletin();
brancherCarnet({ refaire: (rang) => lancer("revoir", rang), importee() { toutAfficher(); if (P.s.lvl == null) choisirClasse(); } });
$("refaire").onclick = () => lancer("revoir", defis.aRefaire()[0]);
$("daily").onclick = () => lancer("jour");
$("chest").onclick = () => lancer("coffre");
$("pre").onclick = () => { if (P.s.cons) conseil(); else lancer("brevet"); };
$("bbtn").onclick = () => { if (P.s.lvl == null) choisirClasse(); else ouvrirBulletin(); };
$("toast").onclick = () => $("toast").classList.remove("on");
const afficherSon = () => { poser($("snd-t"), t(P.s.snd ? "carnet.son_oui" : "carnet.son_non")); $("snd").classList.toggle("muet", !P.s.snd); };
$("snd").onclick = () => { P.s.snd = !P.s.snd; afficherSon(); note("reglage"); enregistrer(); };
deuxFois($("rst"), $("rst"), t("carnet.effacer"), t("carnet.effacer_confirmer"), () => { P.recommencer(); enregistrer(); afficherSon(); toutAfficher(); choisirClasse(); });
document.onkeydown = (e) => {
  if (e.key === "Escape") { if (ouverte("bul")) fermer("bul"); else if (enCours()) abandonner(); else if (persoOuvert()) fermerPerso(); }
  garderCurseur(e);
};

/* ── Le temps passe ── */
let prochainStylo = Date.now() + R.styloDore.premier * 1000;
function passerStylo(): void {
  if (document.getElementById("gold") || persoOuvert() || enCours() || ouverte("bul") || ouverte("lvl") || Date.now() <= prochainStylo) return;
  const b = document.createElement("button");
  b.id = "gold"; b.innerHTML = `<img src="${image("stylo-dore")}" alt=""><b></b>`; poser(b.querySelector("b")!, t("defi.stylo"));
  b.style.left = 5 + Math.random() * 55 + "%"; b.style.top = 15 + Math.random() * 60 + "%";
  b.onclick = () => { b.remove(); lancerStyloDore(); };
  document.body.appendChild(b);
  setTimeout(() => b.remove(), R.styloDore.visible * 1000);
  prochainStylo = Date.now() + defis.attenteStylo();
}
let avant = Date.now();
setInterval(() => { const n = Date.now(); P.avancer((n - avant) / 1000); avant = n; surveillerSucces(); surveillerOffres(); rafraichir(); }, 200);
setInterval(passerStylo, 1000);
setInterval(enregistrer, 5000);

afficherSon(); toutAfficher();
if (P.s.lvl == null || migree) choisirClasse();
