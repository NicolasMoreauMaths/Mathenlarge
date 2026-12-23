// L'écran de jeu pendant une étape : panneau, équipe, main, aperçu, cordée jouée.
import { D, E, M, R, nb, t, typo, remplirTexte } from "./contexte.ts";
import { calme, compter, flotter, glisser, pause, rects, verifierDeblocages } from "./animations.ts";
import { cartesAnnotees, guideActif, htmlCarte, htmlCompagnon, medaillonRival } from "./briques.ts";
import { etapeGagnee, finDePartie } from "./bilan.ts";
import { $, bouton, rejouerAnim, tous, vue } from "./page.ts";
import { evenement } from "./progression.ts";
import { profil, sauver, sauverProfil } from "./sauvegarde.ts";
import { son } from "./sons.ts";
import type { Meilleure } from "../engine/types.ts";

const { animations: A } = R, NB_MASSIFS = R.parcours.massifs.length, PAR_MASSIF = R.parcours.etapes.length;
const LA_MAIN = "#main .carte", LES_JOUEES = "#jouees .carte";

/* ── Panneau de gauche ── */
export function majCompteurs(): void {
  const run = E.run!, m = run.manche;
  $("nbCordees").textContent = m ? String(m.cordees) : t("commun.non_compte");
  $("nbEchanges").textContent = m ? String(m.echanges) : t("commun.non_compte");
  $("nbPieces").textContent = String(E.piecesVues);
  $("nbPioche").textContent = String((m ? m.pioche : run.paquet).length);
}
function majScore(v: number): void {
  const run = E.run!, obj = run.manche ? run.manche.objectif : M.objectifDe(run, run.etape);
  $("scoreVal").textContent = nb(v);
  $("objectifVal").textContent = nb(obj);
  ($("jauge").firstElementChild as HTMLElement).style.width = Math.min(100, (100 * v) / obj) + "%";
  $("jauge").classList.toggle("plein", v >= obj);
}
/** Le rival du sommet : son défi pendant le duel, un simple rappel avant. Sur une paroi, la météo. */
function majRival(): void {
  const run = E.run!, m = run.manche, info = M.infoEtape(run.etape), el = $("etapeRival");
  let id = m ? m.rival : M.rivalDe(run, run.etape), avenir = false;
  const meteo = id ? null : m ? m.meteo : M.meteoDe(run, run.etape);
  const texte = (petit: string, nom: string, desc: string, note = "") => `<span class="rival-texte"><small>${petit}</small><b>${nom}</b><span class="rival-desc">${typo(desc)}</span>${note ? `<span class="rival-note">${typo(note)}</span>` : ""}</span>`;
  if (meteo) {
    const w = M.METEOS[meteo]!;
    el.hidden = false;
    el.className = "etape-rival meteo";
    el.dataset.rival = "";
    el.setAttribute("aria-label", t("jeu.meteo_aide", { nom: w.nom }));
    el.innerHTML = `<span class="medaillon meteo">${D.icone(w.icone)}</span>` + texte(t("jeu.meteo_titre"), w.nom, w.desc);
    return;
  }
  if (!id && !info.infini) { id = run.rivaux[info.massif]!; avenir = true; }
  el.hidden = !id;
  if (!id) return;
  const r = M.RIVAUX[id]!, note = avenir ? "" : M.noteRival(run);
  el.className = "etape-rival" + (avenir ? " apercu" : "") + (note ? " avec-note" : "");
  el.dataset.rival = id;
  el.setAttribute("aria-label", t("jeu.rival_aide", { nom: r.nom }));
  el.innerHTML = medaillonRival(id) + texte(avenir ? t("jeu.au_sommet") : t("jeu.duel", { defi: r.defi }), r.nom, r.desc, note);
}
export function majPanneau(): void {
  const run = E.run!, info = M.infoEtape(run.etape);
  document.body.dataset.massif = String(Math.min(NB_MASSIFS, info.massif));
  document.body.classList.toggle("duel-en-cours", info.sommet && run.phase !== "refuge" && run.phase !== "bilan");
  $("etapeMassif").textContent = info.nomMassif;
  $("etapeNom").textContent = t(info.infini ? "jeu.etape_sans_fin" : "jeu.etape", { nom: info.nomEtape, n: run.etape + 1 });
  majRival();
  $("parcours").innerHTML = info.infini ? "" : R.parcours.massifs.map((_, g) => `<span class="grp">${R.parcours.etapes.map((e, k) => {
    const i = g * PAR_MASSIF + k;
    return `<i class="${e.duel ? "som " : ""}${i < run.etape ? "fait" : i === run.etape ? "ici" : ""}"></i>`;
  }).join("")}</span>`).join("");
  majScore(run.manche ? run.manche.score : 0);
  E.piecesVues = run.pieces;
  majCompteurs();
}
export function majEquipe(): void {
  const run = E.run!, max = R.partie.maxCompagnons, n = Math.max(max, run.compagnons.length);
  const dort = run.phase === "jeu" && run.manche && M.rivalActif(run).endort;
  $("equipe").innerHTML = Array.from({ length: n }, (_, i) => {
    const c = run.compagnons[i];
    return c ? htmlCompagnon(c.id, { slot: i, fin: c.fin, classe: dort && i === 0 ? "endormi" : "" }) : `<div class="compagnon vide">${D.icone("sommet")}</div>`;
  }).join("");
  $("equipe").classList.toggle("six", n > max);
}
export function poserCalcul(points: number, coef: number, bougePts = false, bougeCoef = false): void {
  $("calcPts").textContent = nb(points);
  $("calcCoef").textContent = M.fr(coef);
  if (bougePts) rejouerAnim($("calcPts").parentElement, "pulse");
  if (bougeCoef) rejouerAnim($("calcCoef").parentElement, "pulse");
}

/* ── La main ── */
export function ajusterMain(): void {
  const z = $("main"), n = z.children.length;
  if (!n) return;
  const cw = (z.children[0] as HTMLElement).offsetWidth, largeur = z.parentElement!.clientWidth - 6;
  const pas = n > 1 ? Math.min(cw + 8, (largeur - cw) / (n - 1)) : cw;
  z.style.setProperty("--chev", cw - pas + "px");
  z.style.setProperty("--vis", Math.min(cw, pas) + "px");
  z.classList.toggle("serree", pas < cw - 4);
}
/** nouvelles : les cartes qui viennent d'être piochées */
export function dessinerMain(nouvelles?: number[] | null): void {
  const run = E.run!, m = run.manche, annote = cartesAnnotees(), ordre = $("ordre");
  let k = 0;
  $("main").innerHTML = E.mainAffichee.map((u) => {
    const c = M.carte(run, u)!;
    const h = htmlCarte(c, [E.sel.includes(u) && "sel", M.estNeutralisee(run, c) && "neutre"].filter(Boolean).join(" "), "button", annote);
    return nouvelles?.includes(u) ? h.replace('class="carte', `style="animation-delay:${k++ * A.distribution}ms" class="carte arrive`) : h;
  }).join("");
  $("legende").hidden = !annote;
  ordre.hidden = !m || run.phase !== "jeu" || E.mainAffichee.length < 2;
  if (!ordre.hidden) {
    ordre.innerHTML = `<span>${D.icone("echange")} ${t("jeu.ordre")}</span>` +
      (m!.tri === false ? `<button class="btn-trier" type="button" data-action="trier">${t("jeu.trier")}</button>` : "");
  }
  ajusterMain();
}
/** Montre la main telle qu'elle est maintenant rangée */
export function redessinerMain(): void { E.mainAffichee = E.run!.manche!.main.slice(); dessinerMain(); }
/** Les cartes choisies, dans l'ordre de la main : c'est l'ordre dans lequel elles marqueront */
function selOrdonnee(): number[] { return E.mainAffichee.filter((u) => E.sel.includes(u)); }

/* ── Aperçu de la cordée ── */
function majIndice(): void {
  const { indices } = E.run!.manche!, b = bouton("btnIndice");
  b.hidden = M.DIFFICULTES[E.run!.difficulte]!.indices === 0;
  if (b.hidden) return;
  b.disabled = E.occupe || indices <= 0;
  b.innerHTML = `${D.icone("indice")} <span>${t("jeu.indice")}</span>${indices >= R.partie.indicesIllimites ? "" : ` <small>${indices}</small>`}`;
}
function raisonRefus(refus: string | null): string {
  const a = M.rivalActif(E.run!);
  if (refus === "parite") return t("apercu.refus_" + a.parite);
  if (refus === "peu") return t("apercu.refus_peu", { n: a.minCartes });
  return refus === "trop" ? t("apercu.refus_trop") : "";
}
function consigne(): string {
  const a = M.rivalActif(E.run!);
  if (a.minCartes) return t("apercu.consigne_exacte", { n: a.minCartes });
  return a.parite ? t("apercu.consigne_" + a.parite) : t("apercu.consigne", { n: E.run!.manche!.maxCartes });
}
const astuce = (texte: string, classe = "") => `<span class="astuce${classe}">${texte}</span>`;
function conseilDeDepart(): string {
  const run = E.run!, m = run.manche!, { astuces } = M.contenu.aide;
  return run.etape < R.astucesJusquaEtape && !m.rival ? remplirTexte(astuces[(run.etape * 2 + m.numero) % astuces.length]!) : consigne();
}
function nomEtNiveau(best: Meilleure): string { return `${best.nom} <small>${t("jeu.niveau_cordee", { n: best.niveau })}</small>`; }
const nombres = (cartes: { n: number }[]) => cartes.map((c) => c.n);

export function majApercu(message?: string | null): void {
  const run = E.run!, m = run.manche!, noir = !!M.rivalActif(run).aveugle, ordre = selOrdonnee();
  const best = ordre.length ? M.meilleure(run, ordre) : null, refus = M.refusDeJouer(run, ordre), raison = raisonRefus(refus);
  const dans = best && !noir ? best.cand.cartes.map((c) => c.uid) : ordre;
  for (const el of tous(LA_MAIN)) {
    const u = +el.dataset.uid!, choisie = E.sel.includes(u);
    el.classList.toggle("sel", choisie);
    el.classList.toggle("hors-cordee", choisie && !dans.includes(u));
    el.classList.remove("indique");
    el.setAttribute("aria-pressed", String(choisie));
  }
  let texte: string;
  if (!best) {
    $("calcNom").textContent = t("commun.rien");
    poserCalcul(0, 0);
    texte = astuce(conseilDeDepart());
  } else if (noir) {
    $("calcNom").textContent = t("apercu.inconnu");
    poserCalcul(0, 0);
    texte = astuce(D.icone("loupe") + " " + t("apercu.aveugle"));
  } else {
    const { cand, res } = best;
    $("calcNom").innerHTML = nomEtNiveau(best);
    poserCalcul(res.base.points, res.base.coef);
    const hors = nombres(E.sel.filter((u) => !dans.includes(u)).map((u) => M.carte(run, u)!)).sort((a, b) => a - b);
    if (cand.combo === M.REPLI && E.sel.length > 1) texte = t("apercu.seule", { n: cand.cartes[0]!.n });
    else texte = t("apercu.cordee", { nom: best.nom, explication: best.explication }) + (hors.length ? " " + astuce(t("apercu.hors", { cartes: hors })) : "");
    if (run.compagnons.some((c) => M.COMPAGNONS[c.id]!.montreSomme)) texte += " " + astuce(t("apercu.somme", { n: nombres(cand.cartes).reduce((s, n) => s + n, 0) }));
    if (cand.cartes.length > 1 && guideActif() && M.meilleure(run, ordre, null, {})!.res.total > res.total) texte += " " + astuce(D.icone("echange") + " " + t("apercu.autre_ordre"), " ordre-astuce");
  }
  if (best && raison) texte += ` <span class="alerte-ligne">${raison}</span>`;
  $("explication").innerHTML = typo(message || texte);
  bouton("btnJouer").disabled = E.occupe || !!refus;
  bouton("btnEchanger").disabled = E.occupe || !E.sel.length || m.echanges <= 0;
  $("btnEchanger").innerHTML = D.icone("echange") + " " + (m.echanges > 0 ? t("jeu.echanger_reste", { n: m.echanges }) : t("jeu.plus_echange"));
  majIndice();
}
export function direAstuce(cle: string, env?: Record<string, unknown>): string { return astuce(t(cle, env)); }

export function refuser(b: Element): void { son("erreur"); rejouerAnim(b, "secoue"); }

/** L'indice : montre la meilleure cordée de la main et la sélectionne */
export function donnerIndice(): void {
  const { run } = E;
  if (E.occupe || !run || run.phase !== "jeu" || !run.manche) return;
  const top = M.utiliserIndice(run);
  if (!top) { refuser($("btnIndice")); return; }
  const { best } = top, avant = rects(LA_MAIN), range = M.rangerMain(run, top.uids);
  sauver();
  if (range) { redessinerMain(); glisser(avant, LA_MAIN); }
  E.sel = top.uids.slice();
  E.indiceMain = true;
  son("indice");
  majApercu(`<span class="guide">${D.icone("indice")} ${t("indice.titre")}</span> ` + t("indice.texte", { nom: best.nom, cartes: nombres(best.cand.ordre!), explication: best.explication }) +
    (range ? " " + t("indice.range") : "") + (best.res.total ? " " + astuce(t("indice.environ", { points: best.res.total })) : ""));
  for (const el of tous(LA_MAIN + ".sel")) rejouerAnim(el, "indique");
  $("btnJouer").focus({ preventScroll: true }); // Entrée joue la cordée proposée
}

const CORDE = '<div class="corde" id="corde"></div>';
export function viderZone(): void { $("jouees").innerHTML = `${CORDE}<div class="repere">${D.icone("corde")}<span>${t("jeu.zone_vide")}</span></div>`; }
export function afficherManche(nouvelles = false): void {
  vue("jeu");
  E.sel = [];
  E.mainAffichee = E.run!.manche!.main.slice();
  viderZone();
  $("calcTotal").classList.remove("vu");
  majPanneau(); majEquipe();
  dessinerMain(nouvelles ? E.mainAffichee : null);
  majApercu();
}

/* ── Jouer une cordée ── */
function gagnerPieces(n: number): void {
  E.piecesVues += n;
  $("nbPieces").textContent = String(E.piecesVues);
  rejouerAnim($("nbPieces"), "pulse");
}
async function animerCalcul(best: Meilleure): Promise<void> {
  const { etapes } = best.res, duree = A.calcul.find((x) => etapes.length > x.plusDe)!.ms;
  let ton = 0, avant = { points: 0, coef: 0 };
  for (const e of etapes) {
    const elCarte = e.uid != null ? document.querySelector(`${e.t === "main" ? LA_MAIN : LES_JOUEES}[data-uid="${e.uid}"]`) : null;
    /** Les gains de cette étape du calcul s'envolent l'un au-dessus de l'autre */
    const gains = (el: Element | null, tousLesPoints: boolean) => {
      let rang = 0;
      if (tousLesPoints || e.dp) flotter(el, t("jeu.marque_points", { n: e.dp }), "pts", rang++);
      if (e.dc) flotter(el, t("jeu.marque_coef", { n: e.dc }), "coef", rang++);
      if (e.xc) flotter(el, t("jeu.marque_fois", { n: e.xc }), "fois", rang++);
      if (e.pieces) { flotter(el, t("jeu.marque_pieces", { n: e.pieces }), "pieces", rang++); gagnerPieces(e.pieces); }
    };
    if (e.t === "base") {
      poserCalcul(e.points, e.coef, true, true); son("base");
    } else if (e.t === "neutre") {
      rejouerAnim(elCarte, "secoue"); son("neutre");
    } else if (e.t === "carte") {
      rejouerAnim(elCarte, "marque-coup");
      gains(elCarte, true);
      son("carte", ton++);
    } else {
      const elC = $("equipe").children[e.i!]!;
      if (e.fin) rejouerAnim(elC.querySelector(".finition"), "pulse");
      rejouerAnim(elC, "agit");
      rejouerAnim(elCarte, "pulse");
      gains(elC, false);
      son(e.xc ? "fois" : e.pieces && !e.dc && !e.dp ? "piece" : "coef", ton++);
    }
    if (e.t !== "base") poserCalcul(e.points, e.coef, e.points !== avant.points, e.coef !== avant.coef);
    avant = e;
    await pause(e.t === "neutre" ? duree * A.partCarteNeutre : duree);
  }
}
function tendreCorde(): void {
  const marque = tous(LES_JOUEES + ".encordee"), corde = $("corde");
  if (marque.length < 2 || !corde) return;
  const z = $("jouees").getBoundingClientRect(), a = marque[0]!.getBoundingClientRect(), b = marque[marque.length - 1]!.getBoundingClientRect();
  corde.style.left = a.left - z.left + a.width / 2 + "px";
  corde.style.right = z.right - b.right + b.width / 2 + "px";
  corde.classList.add("tendue");
}

export async function jouerSelection(): Promise<void> {
  const run = E.run!;
  if (E.occupe || !E.sel.length || M.refusDeJouer(run, E.sel)) return;
  E.occupe = true; E.accelere = false;
  const uids = selOrdonnee(), m = run.manche!, scoreAvant = m.score;
  const top = M.meilleureMain(run); // ce que la main permettait de mieux (pour le guide)
  E.sel = [];
  const avant = rects(LA_MAIN);
  E.piecesVues = run.pieces;
  const best = M.jouer(run, uids);
  if (!best) { E.occupe = false; majApercu(); return; }
  const { cand, res } = best, vraie = cand.combo !== M.REPLI, parfaite = !top || res.total >= top.best.res.total, sansAide = parfaite && !E.indiceMain && vraie;
  profil.combos[cand.combo] = (profil.combos[cand.combo] || 0) + 1;
  if (parfaite) run.stats.parfaites = (run.stats.parfaites || 0) + 1;
  if (sansAide) profil.parfaites = (profil.parfaites || 0) + 1;
  evenement({ t: "cordee", cordee: cand.combo, total: res.total, parfaite: sansAide, cartes: nombres(cand.cartes), diviseur: cand.info.n ?? 0, gain_ordre: best.gainOrdre ?? 0 });
  E.indiceMain = false;
  sauver();

  // Les cartes de la cordée d'abord (reliées par la corde), les autres à l'écart
  const dans = cand.cartes.map((c) => c.uid), neutres = res.etapes.filter((e) => e.t === "neutre").map((e) => e.uid);
  const hors = uids.filter((u) => !dans.includes(u)).map((u) => M.carte(run, u)!).sort((a, b) => a.n - b.n || a.uid - b.uid);
  $("jouees").innerHTML = CORDE + [...cand.ordre!, ...hors].map((c, i) =>
    htmlCarte(c, (dans.includes(c.uid) ? "encordee" : "hors" + (i === dans.length ? " premiere-hors" : "")) + (neutres.includes(c.uid) ? " neutre" : ""), "div")).join("");
  E.mainAffichee = E.mainAffichee.filter((u) => !uids.includes(u));
  dessinerMain();
  glisser(avant, LES_JOUEES); glisser(avant, LA_MAIN);
  son("pose");
  $("calcNom").innerHTML = nomEtNiveau(best);
  $("explication").innerHTML = typo(t("apercu.cordee", { nom: best.nom, explication: best.explication }));
  for (const id of ["btnJouer", "btnEchanger", "btnIndice"]) bouton(id).disabled = true;
  $("nbCordees").textContent = String(m.cordees);
  $("nbPioche").textContent = String(m.pioche.length);
  poserCalcul(0, 0);
  await pause(A.avantCorde);
  tendreCorde();
  await animerCalcul(best);
  await pause(A.avantTotal);
  const gros = res.total >= m.objectif * R.grosseCordee.partObjectif && res.total >= R.grosseCordee.points;
  $("calcTotal").textContent = t("jeu.total", { total: res.total });
  $("calcTotal").classList.add("vu");
  $("calcTotal").classList.toggle("gros", gros);
  if (gros && !calme) rejouerAnim($("zoneJeu"), "tremble");
  son(gros ? "gros" : "total");
  await pause(A.apresTotal);
  await compter($("scoreVal"), scoreAvant, m.score, calme ? A.compteurCalme : A.compteur);
  majScore(m.score);
  await pause(A.apresCompteur);
  for (const el of tous(LES_JOUEES)) el.classList.add("sort");
  await pause(A.sortie);
  viderZone();
  $("calcTotal").classList.remove("vu");
  E.accelere = false;
  if (res.total > (profil.record.meilleure || 0)) { profil.record.meilleure = res.total; sauverProfil(); }
  verifierDeblocages();

  const etat = M.etatManche(run);
  if (etat === "gagne") { await etapeGagnee(); return; }
  if (etat === "perdu") { E.occupe = false; finDePartie(); return; }
  const nouvelles = m.main.filter((u) => !E.mainAffichee.includes(u));
  E.mainAffichee = m.main.slice();
  E.occupe = false;
  E.piecesVues = run.pieces;
  majCompteurs();
  majRival();
  dessinerMain(nouvelles);
  majApercu(motDuGuide(best, top?.best ?? null, parfaite && vraie));
}
/** Le guide signale une occasion manquée (sans donner tort : on apprend en regardant) */
function motDuGuide(joue: Meilleure, mieux: Meilleure | null, bravo: boolean): string | null {
  if (!guideActif()) return null;
  const dire = (texte: string) => `<span class="guide">${D.icone("boussole")} ${t("guide.titre")}</span> ${texte}`;
  const points = mieux?.res.total ?? 0, total = joue.res.total, a = joue.cand.cartes, b = mieux?.cand.cartes ?? [];
  const memesCartes = mieux?.cand.combo === joue.cand.combo && b.length === a.length && b.every((c, i) => c.uid === a[i]!.uid);
  if (mieux && memesCartes && points > total) return dire(t("guide.ordre", { cartes: nombres(mieux.cand.ordre!), points }));
  if (mieux && points >= total * R.guide.rapport && points - total >= R.guide.ecart) return dire(t("guide.mieux", { nom: mieux.nom, cartes: nombres(b), points, explication: mieux.explication }));
  if (!bravo) return null;
  return dire(t("guide.bravo") + ((joue.gainOrdre ?? 0) > 0 ? " " + t("guide.bravo_ordre", { points: joue.gainOrdre }) : ""));
}

export async function echangerSelection(): Promise<void> {
  const run = E.run!, m = run.manche!;
  if (E.occupe || !E.sel.length || m.echanges <= 0) return;
  E.occupe = true;
  const uids = E.sel.slice();
  E.sel = [];
  for (const el of tous(LA_MAIN)) if (uids.includes(+el.dataset.uid!)) el.classList.add("part");
  son("echange");
  M.echanger(run, uids);
  sauver();
  await pause(A.echange);
  const gardees = E.mainAffichee.filter((u) => !uids.includes(u)), avant = rects(LA_MAIN);
  E.mainAffichee = m.main.slice();
  dessinerMain(E.mainAffichee.filter((u) => !gardees.includes(u)));
  glisser(avant, LA_MAIN + ":not(.arrive)");
  E.occupe = false;
  majCompteurs();
  majApercu();
  if (M.etatManche(run) === "perdu") finDePartie();
}
/** Touche une carte de la main : la choisir ou la reposer */
export function toucherCarte(el: HTMLElement): void {
  const uid = +el.dataset.uid!, i = E.sel.indexOf(uid), max = E.run!.manche!.maxCartes;
  if (i >= 0) { E.sel.splice(i, 1); son("deselect"); majApercu(); return; }
  if (E.sel.length >= max) {
    refuser(el);
    majApercu(direAstuce("apercu.trop_de_cartes", { n: max }));
    return;
  }
  E.sel.push(uid);
  son("select");
  majApercu();
}
export function trierMain(): void {
  const { run } = E;
  if (E.occupe || !run?.manche) return;
  const avant = rects(LA_MAIN);
  M.trierMain(run); sauver(); son("echange");
  redessinerMain(); glisser(avant, LA_MAIN); majApercu();
}
