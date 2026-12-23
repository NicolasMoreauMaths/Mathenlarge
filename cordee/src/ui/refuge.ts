// Le refuge : question du gardien, compagnons, fiches, outils.
import { D, E, M, R, P, t, tt, typo } from "./contexte.ts";
import { ecran } from "./accueil.ts";
import { confettis, verifierDeblocages } from "./animations.ts";
import { boutonRecruter, htmlCarte, htmlCompagnon, htmlFinition, htmlMeteo, medaillonRival } from "./briques.ts";
import { majEquipe, majPanneau, poserCalcul, refuser } from "./etape.ts";
import { vignetteRefuge } from "./parcours.ts";
import { $, bouton, fermer, fermerFiche, ouvrir, rejouerAnim, tous, vue } from "./page.ts";
import { evenement, gagnerXp, nomClasse, noterNotion } from "./progression.ts";
import { profil, sauver, sauverProfil } from "./sauvegarde.ts";
import { son } from "./sons.ts";
import type { QuestionPosee } from "../engine/types.ts";

/** Les quatre réponses ; une fois répondu, la bonne est montrée. */
export function htmlReponses(q: QuestionPosee, action: string): string {
  const repondu = q.reponse != null;
  return q.choix.map((c, i) => {
    const cl = !repondu ? "" : i === q.bonne ? " bonne" : i === q.reponse ? " erreur" : " eteinte";
    return `<button class="reponse${cl}" type="button" data-action="${action}" data-i="${i}"${repondu ? " disabled" : ""}>${c}</button>`;
  }).join("");
}
export function verdict(q: QuestionPosee): "" | " juste" | " faux" { return q.reponse == null ? "" : q.reponse === q.bonne ? " juste" : " faux"; }
export function htmlCorrection(q: QuestionPosee, bravo: string): string {
  return q.reponse == null ? "" : `<div class="question-suite">${q.reponse === q.bonne ? `<b class="ok">${bravo}</b> ` : `<b class="ko">${t("commun.rate")}</b> `}${typo(q.explication)}</div>`;
}
function htmlQuestion(q: QuestionPosee | null | undefined): string {
  if (!q) return "";
  const n = R.gains.question;
  return `<div class="question${verdict(q)}"><div class="question-gardien">${D.gardien()}</div><div class="question-corps"><div class="rayon-titre">${t("refuge.question", { notion: q.notion })}</div>` +
    `<div class="question-enonce">${typo(q.enonce)}${q.reponse == null ? ` <span class="gain">${t("refuge.gain", { n })}</span>` : ""}</div>` +
    `<div class="reponses">${htmlReponses(q, "repondre")}</div>${htmlCorrection(q, t("refuge.bravo", { n }))}</div></div>`;
}

const vendu = (texte: string) => `<div class="offre vendu"><div class="offre-effet">${texte}</div></div>`;
export function afficherRefuge(): void {
  const run = E.run!, r = run.refuge!, fins = r.fins ?? [];
  ecran("jeu"); vue("refuge");
  majPanneau(); majEquipe();
  $("calcNom").textContent = t("commun.rien"); poserCalcul(0, 0);
  const suivante = M.infoEtape(run.etape + 1), rivalId = M.rivalDe(run, run.etape + 1), rival = rivalId ? M.RIVAUX[rivalId]! : null;
  const meteo = rival ? null : M.meteoDe(run, run.etape + 1), relance = M.prixRelance(run), prixFiche = M.prixFiche(run);
  for (const id of r.compagnons) if (id && !profil.vus.includes(id)) profil.vus.push(id);
  sauverProfil();

  const achat = (action: string, idx: number, prix: number, texte: string) => `<button class="btn fin" type="button" data-action="${action}" data-idx="${idx}"${run.pieces < prix ? " disabled" : ""}>${t(texte, { prix })}</button>`;
  const recrues = r.compagnons.map((id, i) => {
    if (!id) return vendu(t("refuge.recrute"));
    const d = M.COMPAGNONS[id]!, fin = fins[i] || null;
    return `<div class="offre${fin ? " offre-fin" : ""}"><div class="offre-tete">${htmlCompagnon(id, { offre: i, fin })}<div><div class="offre-nom">${d.nom}</div><div class="offre-genre r-${d.rarete}">${M.RARETES[d.rarete]!.nom}</div>` +
      (run.classe && M.conseille(id, run.classe) ? `<div class="conseil">${D.icone("etoile")} ${t("refuge.conseille", { classe: nomClasse(run.classe) })}</div>` : "") + "</div></div>" +
      `<div class="offre-effet">${typo(d.effet)}${fin ? `<small class="offre-finition">${htmlFinition(id, fin)}</small>` : ""}${d.notion ? `<small class="offre-notion">${t("refuge.notion", { notion: d.notion })}</small>` : ""}</div>` +
      boutonRecruter(i, fin) + "</div>";
  });
  const fiches = r.fiches.map((combo, i) => {
    if (!combo) return vendu(t("refuge.revisee"));
    const c = M.CORDEES[combo]!;
    return `<div class="offre"><div class="offre-tete"><div class="offre-icone fiche">${D.icone("fiche")}</div><div><div class="offre-nom">${tt("refuge.fiche", { nom: c.nom })}</div>` +
      `<div class="offre-genre">${t("refuge.fiche_niveau", { n: run.niveaux[combo] })}</div></div></div><div class="offre-effet">${tt("refuge.fiche_effet", { nom: c.nom, ...c.parNiveau })}</div>` +
      achat("fiche", i, prixFiche, "refuge.reviser") + "</div>";
  });
  const outils = r.outils.map((id, i) => {
    if (!id) return vendu(t("refuge.utilise"));
    const o = M.OUTILS[id]!;
    return `<div class="offre"><div class="offre-tete"><div class="offre-icone outil">${D.icone(id)}</div><div><div class="offre-nom">${o.nom}</div><div class="offre-genre">${t("refuge.outil")}</div></div></div>` +
      `<div class="offre-effet">${typo(o.effet)}${o.effetCompagnon ? `<small class="offre-notion">${typo(o.effetCompagnon)}</small>` : ""}</div>` + achat("outil", i, o.prix, "refuge.utiliser") + "</div>";
  });
  $("vueRefuge").innerHTML = `<div class="refuge-tete">${vignetteRefuge()}<div class="refuge-titre"><h2>${t("refuge.titre")}</h2><p>${tt("refuge.intro")}</p></div><div class="bourse">${P} ${run.pieces}</div></div>` +
    htmlQuestion(r.question) +
    `<div class="rayon-titre">${t("refuge.compagnons", { n: M.placesPrises(run) })}</div><div class="rayon">${recrues.join("")}</div>` +
    `<div class="rayon-titre">${t("refuge.rayon_outils")}</div><div class="rayon deux">${fiches.join("")}${outils.join("")}</div>` +
    `<div class="refuge-pied"><div class="suite-info">${rival ? medaillonRival(rival.id) : ""}<span>` +
    t("refuge.ensuite", { etape: rival ? t("refuge.ensuite_duel", { nom: rival.nom }) : suivante.nomEtape, massif: suivante.nomMassif, objectif: M.objectifDe(run, run.etape + 1) }) +
    (rival ? `<br><b>${rival.defi}</b> — ${typo(rival.desc)}` : "") + (meteo ? "<br>" + htmlMeteo(meteo) : "") + "</span></div>" +
    `<div class="refuge-boutons"><button class="btn second" type="button" data-action="relancer"${run.pieces < relance ? " disabled" : ""}>${D.icone("de")} ${relance ? t("refuge.relancer", { prix: relance }) : t("refuge.relancer_offert")}</button>` +
    `<button class="btn" type="button" data-action="suivant">${t("refuge.reprendre")} ${D.icone("fleche")}</button></div></div>`;
}
export function entrerRefuge(): void {
  fermer();
  E.run!.phase = "refuge";
  afficherRefuge();
  window.scrollTo(0, 0);
  son("refuge");
  sauver();
}

export function repondre(i: number): void {
  const run = E.run!, res = M.repondreQuestion(run, i);
  if (!res) return;
  noterNotion(run.refuge!.question.theme, res.juste);
  if (res.juste) gagnerXp(M.contenu.progression.altitude.question);
  evenement({ t: "question", juste: res.juste });
  son(res.juste ? "bonne" : "mauvaise"); sauver(); afficherRefuge();
  if (res.juste) { confettis(R.confettis.bonneReponse); son("piece"); rejouerAnim(document.querySelector(".bourse"), "pulse"); }
}

/* ── Achats ── */
export function recruter(b: HTMLElement): void {
  const run = E.run!;
  if (M.acheterCompagnon(run, +b.dataset.idx!) !== "ok") { refuser(b); return; }
  const recrue = run.compagnons[run.compagnons.length - 1]!.id;
  if (!profil.recrutes.includes(recrue)) { profil.recrutes.push(recrue); sauverProfil(); verifierDeblocages(); }
  evenement({ t: "recrue" });
  son("achat"); fermerFiche(); sauver(); afficherRefuge();
  rejouerAnim($("equipe").children[run.compagnons.length - 1], "agit");
}
export function acheterFiche(b: HTMLElement): void {
  if (M.acheterFiche(E.run!, +b.dataset.idx!) !== "ok") { refuser(b); return; }
  son("achat"); sauver(); afficherRefuge();
}
export function relancer(b: HTMLElement): void {
  if (!M.relancer(E.run!)) { refuser(b); return; }
  son("echange"); sauver(); afficherRefuge();
}

/* ── Outils : choisir la carte ou le compagnon visé ── */
export function parValeur(a: { n: number; uid: number }, b: { n: number; uid: number }): number { return a.n - b.n || a.uid - b.uid; }
export function ouvrirChoixCarte(idx: number): void {
  const run = E.run!, id = run.refuge!.outils[idx]!, o = M.OUTILS[id]!, { prix } = o, prixCompagnon = M.prixOutil(id, true);
  E.choix = { idx, uid: null, slot: null };
  const cibles = !o.surCompagnon ? "" : run.compagnons.map((c, i) => {
    const ok = !(c.fin && M.FINITIONS[c.fin]?.sansPlace) && c.fin !== o.bonus && run.pieces >= prixCompagnon;
    return htmlCompagnon(c.id, { fin: c.fin, classe: "cible-comp" + (ok ? "" : " exclue") }).replace(`data-comp="${c.id}"`, `data-cible="${i}"${ok ? "" : " disabled"}`);
  }).join("");
  ouvrir(`<div class="sur-titre">${t("refuge.outil_sur_titre", { prix })}</div><h2>${D.icone(id)} ${o.nom}</h2><p>${typo(o.effet)}${cibles ? " " + typo(o.effetCompagnon!) : ""}</p>` +
    (cibles ? `<div class="rayon-titre">${t("refuge.sur_compagnon", { prix: prixCompagnon })}</div><div class="cibles-comp">${cibles}</div><div class="rayon-titre">${t("refuge.sur_carte", { prix })}</div>` : `<p class="astuce-ligne">${t("refuge.choisis_carte")}</p>`) +
    `<div class="grille-paquet">${run.paquet.slice().sort(parValeur).map((c) => htmlCarte(c)).join("")}</div>` +
    `<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="fermer">${t("commun.annuler")}</button>` +
    `<button class="btn" type="button" id="btnAppliquer" data-action="appliquer" disabled>${t(cibles ? "refuge.choisis_carte_ou_compagnon" : "refuge.choisis_une_carte")}</button></div>`, { large: true });
}
export function viser(el: HTMLElement, cible: { uid: number } | { slot: number }): void {
  const run = E.run!, choix = E.choix!, id = run.refuge!.outils[choix.idx]!, outil = M.OUTILS[id]!.nom, b = bouton("btnAppliquer");
  choix.uid = "uid" in cible ? cible.uid : null;
  choix.slot = "slot" in cible ? cible.slot : null;
  for (const x of tous(".choisie", $("fenetre"))) x.classList.remove("choisie");
  el.classList.add("choisie");
  b.disabled = false;
  b.innerHTML = "slot" in cible
    ? t("refuge.appliquer_compagnon", { outil, nom: M.COMPAGNONS[run.compagnons[cible.slot]!.id]!.nom, prix: M.prixOutil(id, true) })
    : t("refuge.appliquer_carte", { outil, n: el.dataset.n, prix: M.prixOutil(id) });
  son("select");
}
export function appliquerOutil(b: HTMLElement): void {
  const { choix } = E;
  if (!choix || (choix.uid == null && choix.slot == null)) return;
  const { slot } = choix, res = M.acheterOutil(E.run!, choix.idx, choix.uid, slot);
  if (res === "minimum") b.textContent = t("refuge.minimum");
  if (res !== "ok") { refuser(b); return; }
  if (slot != null) evenement({ t: "finition" });
  son("achat"); fermer(); sauver(); afficherRefuge();
  if (slot != null) rejouerAnim($("equipe").children[slot], "agit");
}
