// Avant et après une étape : l'annonce, la victoire, la fin de l'ascension.
import { D, E, M, R, nb, t, tt, typo } from "./contexte.ts";
import { confettis, verifierDeblocages } from "./animations.ts";
import { ecran } from "./accueil.ts";
import { bulle, discipline, htmlCompagnon, htmlMeteo, htmlRival, medaillonRival } from "./briques.ts";
import { afficherManche, annoncerDepart, majEquipe, majPanneau, poserCalcul, viderZone } from "./etape.ts";
import { entrerRival, monter } from "./moments.ts";
import { carteParcours } from "./parcours.ts";
import { frapperTampons, htmlPas, noterDefiDuJour } from "./passeport.ts";
import { $, bouton, fermer, ouvrir, vue } from "./page.ts";
import { evenement, gagnerXp, htmlAltitude, nomClasse, puceCordee } from "./progression.ts";
import { pause } from "./rythme.ts";
import { oublierPartie, profil, sauver, sauverProfil } from "./sauvegarde.ts";
import { son } from "./sons.ts";
import { formule } from "../engine/formule.ts";
import type { Partie } from "../engine/types.ts";

const XP = M.contenu.progression.altitude;
const ligne = (nom: string, valeur: string) => `<div><span>${nom}</span><b>${valeur}</b></div>`;
const btn = (action: string, texte: string, classe = "") => `<button class="btn${classe}" type="button" data-action="${action}">${texte}</button>`;

function htmlDuel(id: string): string {
  const r = M.RIVAUX[id]!, d = discipline(id);
  return `<div class="duel"><div class="duel-portrait">${htmlRival(id, { classe: "vitrine" })}</div><div class="duel-texte"><span class="discipline">${D.icone(d.icone)} ${d.nom}</span>${bulle(id)}</div></div>` +
    `<div class="encart alerte">${D.icone("duel")} <b>${r.defi}</b> — ${typo(r.desc)}</div>`;
}

export function ouvrirIntro(): void {
  const run = E.run!, info = M.infoEtape(run.etape), rivalId = M.rivalDe(run, run.etape), r = rivalId ? M.RIVAUX[rivalId]! : null, { nb_etapes } = M.globales;
  sauver();
  ecran("jeu"); vue("jeu");
  $("main").innerHTML = ""; viderZone();
  $("explication").innerHTML = ""; $("btnTrier").hidden = true;
  $("calcNom").textContent = t("commun.rien"); poserCalcul(0, 0);
  bouton("btnJouer").disabled = true; bouton("btnEchanger").disabled = true; $("btnIndice").hidden = true;
  majPanneau(); majEquipe();
  const objectif = `<div class="objectif-intro"><span>${t("etape.objectif")}</span><div class="grand-nombre">${nb(M.objectifDe(run, run.etape))}<small>${t("jeu.points")}</small></div></div>`;
  let h = `<div class="sur-titre${r ? " rival-titre" : ""}">${info.infini ? info.nomMassif : t("etape.sur_titre", { massif: info.nomMassif, n: run.etape + 1 })}${r ? " · " + t("etape.duel") : ""}</div>`;
  if (r) {
    if (!profil.rivauxVus.includes(r.id)) { profil.rivauxVus.push(r.id); sauverProfil(); }
    h += `<h2>${t("etape.te_defie", { nom: r.nom })}</h2>${htmlDuel(r.id)}${objectif}`;
  } else {
    h += `<h2>${info.nomEtape}</h2>${info.infini ? "" : carteParcours(run.etape, run.rivaux)}${objectif}`;
    if (info.type === 0 && !info.infini) h += `<div class="encart">${typo(R.parcours.massifs[info.massif]!.intro)}</div>`;
    const met = M.meteoDe(run, run.etape), prime = met ? M.METEOS[met]!.prime : 0;
    if (met) h += `<div class="encart meteo-encart">${htmlMeteo(met)}${prime ? ` <span class="prime">${t("etape.prime", { n: prime })}</span>` : ""}</div>`;
    if (run.etape === 0 && !run.defi) h += `<div class="encart sac">${htmlSac(run)}</div>`;
  }
  if (run.defi && !info.infini && (info.type === 0 || run.code !== M.codeDuJour()))
    h += `<div class="encart sac defi-avancee">${D.icone("calendrier")} <b>${t("bilan.defi")}</b>${htmlPas(run.etape)}<small>${tt(run.code === M.codeDuJour() ? "etape.defi_but" : "bilan.defi_autre_jour")}</small></div>`;
  if (run.etape === nb_etapes) h += `<div class="encart">${tt("etape.sans_fin")}</div>`;
  ouvrir(h + `<div class="fenetre-pied">${btn("commencer", r ? t("etape.relever") : t("commun.cest_parti"))}</div>`, { fixe: true, classe: r ? "fenetre-duel" : "" });
  if (r) void entrerRival(r.id, run.compagnons.map((c) => c.id));
}
/** « Ascension · Le Classique », ou « Défi du jour de 5ᵉ · Le Classique » */
export function htmlSac(run: Partie): string {
  const d = M.DIFFICULTES[run.difficulte]!;
  if (run.defi) return `${D.icone("calendrier")} <b>${t("etape.defi_de_classe", { classe: run.classe ? nomClasse(run.classe) : "" })}</b> · ${M.PAQUETS[run.depart]!.nom}`;
  return `${D.icone(d.icone)} <b>${d.nom}</b> · ${M.PAQUETS[run.depart]!.nom}`;
}
export function commencerEtape(): void {
  fermer();
  M.demarrerEtape(E.run!);
  sauver();
  afficherManche(true);
  son("melange");
  void annoncerDepart();
}

/** Ce que l'élève a travaillé pendant la partie */
function htmlBilanMaths(run: Partie): string {
  const st = run.stats, puces = M.VRAIES_CORDEES.filter((c) => st.joues[c]).map((c) => puceCordee(c, st.joues[c]!)).join("");
  const lignes = (st.cordees ? ligne(t("bilan.parfaites"), t("progres.sur", { n: st.parfaites || 0, total: st.cordees })) : "") +
    (st.questions ? ligne(t("bilan.questions"), t("progres.sur", { n: st.bonnes, total: st.questions })) : "") + (st.indices ? ligne(t("bilan.indices"), String(st.indices)) : "");
  if (!puces && !lignes) return "";
  return `<h3>${t("bilan.travaille")}</h3>${puces ? `<div class="bilan-puces">${puces}</div>` : ""}${lignes ? `<div class="lignes">${lignes}</div>` : ""}`;
}
function ligneMeilleure(run: Partie): string {
  const m = run.stats.meilleure;
  return m ? ligne(t("bilan.meilleure", m), nb(m.total)) : "";
}

/** Un compagnon à compteur a grandi : « Euler progresse ! Actuellement : ×1,5 coef. » */
function htmlGrandi(run: Partie, i: number): string {
  const c = run.compagnons[i]!;
  return `<div class="encart progres-comp">${htmlCompagnon(c.id, { classe: "vitrine", fin: c.fin })}<span>${tt("compagnon.progresse", { nom: M.COMPAGNONS[c.id]!.nom })} ${typo(M.effetDynamique(c))}</span></div>`;
}
export async function etapeGagnee(): Promise<void> {
  const run = E.run!, info = M.infoEtape(run.etape), m = run.manche!, dernier = run.etape === M.NB_ETAPES - 1, r = m.rival ? M.RIVAUX[m.rival]! : null;
  son("victoire");
  const rec = M.terminerEtape(run);
  sauver();
  profil.record.etape = Math.max(profil.record.etape, run.etape + 1);
  if (r) profil.rivaux[r.id] = (profil.rivaux[r.id] || 0) + 1;
  if (m.meteo && !profil.meteos.includes(m.meteo)) profil.meteos.push(m.meteo);
  if (dernier) {
    profil.record.victoires = (profil.record.victoires || 0) + 1;
    profil.succes[run.depart + "|" + run.difficulte] = true;
  }
  sauverProfil();
  verifierDeblocages();
  E.dernierGain = XP.etape[run.difficulte]! + (r ? XP.rival : 0) + (dernier ? XP.victoire : 0);
  gagnerXp(E.dernierGain);
  // avant les succès : ceux du passeport tombent le jour même
  const defi = noterDefiDuJour(run);
  evenement({ t: "etape", indices: m.indicesPris || 0 });
  if (r) evenement({ t: "rival" });
  if (dernier) evenement({ t: "victoire", difficulte: run.difficulte, indices: run.stats.indices });
  await pause(R.animations.finEtape);
  const rang = run.etape % R.parcours.etapes.length, nombre = R.parcours.etapes.length;
  await monter({ decor: info.decor, de: rang / nombre, a: (rang + 1) / nombre, equipe: run.compagnons.map((c) => c.id), rival: m.rival, sommet: info.sommet, fete: dernier ? R.confettis.victoire : R.confettis.sommet });
  E.occupe = false;
  const histoire = r ? `<div class="histoire-rival">${medaillonRival(r.id)}<div class="encart histoire">${typo(r.histoire)}</div></div>` : "";
  if (dernier) {
    ouvrir(`<div class="sur-titre">${t("bilan.victoire_sur_titre", { niveau: run.defi ? t("bilan.defi") : M.DIFFICULTES[run.difficulte]!.nom })}</div><h2>${t("bilan.victoire_titre")}</h2>${carteParcours(M.NB_ETAPES, run.rivaux)}` +
      `<p>${tt("bilan.victoire_texte")}</p>${defi.html}${histoire}<div class="lignes">${ligne(t("bilan.dernier_score"), nb(m.score) + " / " + nb(m.objectif))}${ligneMeilleure(run)}</div>` +
      htmlBilanMaths(run) + htmlAltitude(E.dernierGain) + `<div class="fenetre-pied">${btn("titre", t("commun.retour_titre"), " fantome")}${btn("refuge", t("bilan.continuer"))}</div>`, { fixe: true });
    if (defi.frapper) frapperTampons();
    return;
  }
  const lignes = rec.lignes.map((l) => ligne(typo(l.label), t("refuge.gain", { n: l.pieces }))).join("") + `<div class="total"><span>${t("bilan.pieces")}</span><b>${t("refuge.gain", { n: rec.total })}</b></div>`;
  ouvrir(`<div class="sur-titre">${info.nomMassif}</div><h2>${r ? t(r.femme ? "bilan.battue" : "bilan.battu", { nom: r.nom }) : t("bilan.franchi", { etape: info.etape.franchi })}</h2>` +
    `<p>${t("bilan.score", { score: m.score, objectif: m.objectif })}</p>${defi.html}${histoire}<div class="lignes">${lignes}</div>` +
    rec.notes.map((n) => `<div class="encart">${typo(n)}</div>`).join("") + rec.grandis.map((i) => htmlGrandi(run, i)).join("") + htmlAltitude(E.dernierGain) + `<div class="fenetre-pied">${btn("refuge", t("bilan.entrer_refuge"))}</div>`, { fixe: true });
  if (defi.frapper) frapperTampons();
}

export function finDePartie(): void {
  const run = E.run!, info = M.infoEtape(run.etape), m = run.manche!, r = m.rival ? M.RIVAUX[m.rival]! : null;
  son("defaite");
  E.dernierGain = 0;
  profil.record.etape = Math.max(profil.record.etape, run.etape);
  sauverProfil();
  // le défi du jour se gravit jusqu'au sommet : une chute ramène au dernier camp, et la partie y est gardée
  const camp = run.defi && run.code === M.codeDuJour() ? M.retourAuCamp(run) : null, defi = noterDefiDuJour(run, camp);
  if (camp) { E.run = camp; sauver(); } else oublierPartie();
  ouvrir(`<div class="sur-titre">${t(camp ? "bilan.retour_camp" : "bilan.fin_sur_titre")}</div><h2>${t("bilan.fin_titre")}</h2>` +
    `<p>${tt("bilan.fin_texte", { n: m.objectif - m.score, lieu: r ? t("bilan.face_a", { nom: r.nom }) : info.etape.lieu, massif: info.nomMassif })}</p>` +
    `<div class="lignes">${ligne(t("bilan.etapes"), info.infini ? String(run.etape) : t("progres.sur", { n: run.etape, total: M.NB_ETAPES }))}${ligneMeilleure(run)}</div>${defi.html}` +
    htmlBilanMaths(run) + htmlAltitude(0) + `<div class="encart">${typo(conseilDeFin(run))}</div>` +
    `<div class="fenetre-pied">${btn("titre", t("commun.retour_titre"), " fantome")}${camp ? btn("repartir", t("bilan.repartir_camp")) : run.defi && run.code === M.codeDuJour() ? btn("lancer-defi", t("bilan.reessayer_defi")) : btn("nouvelle", t("bilan.nouvelle"))}</div>`, { fixe: true });
}
function conseilDeFin(run: Partie): string {
  const { cordees, parfaites } = run.stats, env = { cordees, parfaites: parfaites || 0, indices_prevus: M.DIFFICULTES[run.difficulte]!.indices, compagnons: run.compagnons.length, etapes: run.etape };
  return R.conseilsDeFin.find((c) => formule(c.si)(env))?.texte ?? "";
}
