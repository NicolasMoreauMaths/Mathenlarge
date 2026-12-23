// L'entraînement du gardien : des séries de questions, avec la correction à chaque fois.
import { D, E, M, R, t, tt, typo } from "./contexte.ts";
import { majTitre } from "./accueil.ts";
import { confettis } from "./animations.ts";
import { ouvrir } from "./page.ts";
import { evenement, gagnerXp, htmlAltitude, htmlChoixClasse, htmlEtoiles, nomClasse, noterNotion } from "./progression.ts";
import { htmlCorrection, htmlReponses, verdict } from "./refuge.ts";
import { profil } from "./sauvegarde.ts";
import { son } from "./sons.ts";
import type { QuestionPosee } from "../engine/types.ts";

const REGLES = R.entrainement, GAIN = M.contenu.progression.altitude.entrainement;
const btn = (action: string, texte: string, classe = "", plus = "") => `<button class="btn${classe}" type="button" data-action="${action}"${plus}>${texte}</button>`;
const etoiles = (s: { vues: number; justes: number }) => htmlEtoiles(M.etoilesNotion(s.vues, s.justes));

export function ouvrirEntrainement(): void {
  E.entr = null;
  const notions = M.notionsDe(profil.classe).map((n) => {
    const s = profil.notions[n.id] ?? { vues: 0, justes: 0 };
    return `<button type="button" class="entr-notion" data-action="entr-lancer" data-theme="${n.id}"><b>${n.notion}</b><small>${t("entrainement.justes", { classe: nomClasse(n.classe), ...s })}</small>${etoiles(s)}</button>`;
  }).join("");
  ouvrir(`<div class="sur-titre">${t("entrainement.sur_titre")}</div><h2>${t("entrainement.titre")}</h2><div class="entr-intro"><div class="question-gardien">${D.gardien()}</div><p>${tt("entrainement.intro", { gain: GAIN })}</p></div>` +
    htmlChoixClasse(profil.classe, "entr-classe") + `<div class="rayon-titre">${t("entrainement.choisir")}</div><div class="entr-notions">` +
    `<button type="button" class="entr-notion melange" data-action="entr-lancer" data-theme=""><b>${t("entrainement.melange")}</b><small>${t("entrainement.melange_info")}</small></button>${notions}</div>` +
    `<div class="fenetre-pied">${btn("fermer", t("commun.fermer"), " fantome")}</div>`, { large: true, garde: true });
}
export function lancerEntrainement(theme: string | null): void {
  E.entr = { theme, i: 0, total: REGLES.questions, justes: 0, gain: 0, etoiles: 0, vus: {}, q: null, rng: M.generateur((Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0) };
  questionSuivante();
}
function questionSuivante(): void {
  const e = E.entr!;
  let q: QuestionPosee, essais = 0;
  do { q = M.questionLibre(e.theme, e.rng, profil.classe); essais++; } while (e.vus[q.enonce] && essais < REGLES.essaisSansRepetition);
  e.vus[q.enonce] = 1;
  e.q = q;
  afficher();
}
function afficher(): void {
  const e = E.entr!, q = e.q!, repondu = q.reponse != null;
  ouvrir(`<div class="sur-titre">${t("entrainement.question_sur_titre", { notion: q.notion })}</div><h2>${t("entrainement.question_titre", { n: e.i + 1, total: e.total })}</h2>` +
    `<div class="entr-barre"><i style="width:${Math.round((100 * (e.i + (repondu ? 1 : 0))) / e.total)}%"></i></div>` +
    `<div class="question entr${verdict(q)}"><div class="question-corps"><div class="question-enonce">${typo(q.enonce)}</div><div class="reponses">${htmlReponses(q, "entr-repondre")}</div>${htmlCorrection(q, t("commun.bravo"))}</div></div>` +
    `<div class="fenetre-pied"><span class="entr-score">${t("entrainement.score", { n: e.justes })}</span>${btn("entrainement", t("entrainement.arreter"), " fantome")}` +
    (repondu ? btn("entr-suite", t(e.i + 1 >= e.total ? "entrainement.voir_resultat" : "entrainement.question_suivante")) : "") + "</div>", { fixe: true });
}
export function repondreEntrainement(i: number): void {
  const e = E.entr, q = e?.q;
  if (!e || !q || q.reponse != null || !(i >= 0 && i < q.choix.length)) return;
  q.reponse = i;
  const juste = i === q.bonne;
  e.etoiles += Math.max(0, noterNotion(q.theme, juste));
  if (juste) { e.justes++; e.gain += GAIN; gagnerXp(GAIN); }
  son(juste ? "bonne" : "mauvaise");
  evenement({ t: "question", juste });
  afficher();
}
export function continuerEntrainement(): void {
  const e = E.entr;
  if (!e?.q || e.q.reponse == null) return;
  e.i++;
  if (e.i >= e.total) finir(); else questionSuivante();
}
function finir(): void {
  const e = E.entr!, n = e.justes, notion = e.theme ? M.NOTIONS.find((x) => x.id === e.theme) : null, s = notion ? profil.notions[notion.id] : null, sansFaute = n === e.total;
  evenement({ t: "entrainement", note: n });
  const palier = n >= REGLES.tresBien ? "tres_bien" : n >= REGLES.bien ? "bien" : "a_reprendre";
  if (palier === "tres_bien") { confettis(sansFaute ? R.confettis.sansFaute : R.confettis.entrainement); son("victoire"); }
  const h = `<div class="sur-titre">${t("entrainement.question_sur_titre", { notion: notion ? notion.notion : t("entrainement.melange") })}</div><h2>${t("entrainement." + (sansFaute ? "sans_faute" : palier))}</h2>` +
    `<div class="entr-note"><b>${n}</b><span>${t("entrainement.note_sur", { total: e.total })}</span></div><p>${tt(`entrainement.${palier}_texte`)}</p>` +
    (s ? `<div class="lignes"><div><span>${t("entrainement.maitrise", s)}</span>${etoiles(s)}</div></div>` : "") +
    (e.etoiles ? `<div class="encart sac">${D.icone("etoile")} ${tt(e.etoiles > 1 ? "entrainement.etoiles_gagnees" : "entrainement.etoile_gagnee", { n: e.etoiles })}</div>` : "") + htmlAltitude(e.gain) +
    `<div class="fenetre-pied">${btn("fermer", t("commun.fermer"), " fantome")}${btn("entrainement", t("entrainement.autre_notion"), " second")}${btn("entr-lancer", t("entrainement.recommencer"), "", ` data-theme="${e.theme || ""}"`)}</div>`;
  e.q = null;
  ouvrir(h, { fixe: true });
  majTitre();
}
