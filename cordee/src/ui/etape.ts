// L'écran de jeu pendant une étape : panneau, équipe, main, aperçu, cordée jouée.
import { D, E, M, R, nb, t, typo, remplirTexte } from "./contexte.ts";
import { compter, flotter, glisser, rects, suspendreAnnonces, verifierDeblocages } from "./animations.ts";
import { cartesAnnotees, guideActif, htmlCarte, htmlCompagnon, medaillonRival } from "./briques.ts";
import { etapeGagnee, finDePartie } from "./bilan.ts";
import { chargerGrandsEffets, grandsEffets } from "./effets-plus.ts";
import { enGrand } from "./particules.ts";
import { annoncerCordee, annoncerDouble, attiser, courirSurLaCorde, frapperTotal, jaillir } from "./moments.ts";
import type { Gain } from "./moments.ts";
import { prechargerPaysage } from "./montagne.ts";
import { nomTouchable } from "./definition.ts";
import { $, bouton, rejouerAnim, tous, vue } from "./page.ts";
import { evenement } from "./progression.ts";
import { allure, calme, pause } from "./rythme.ts";
import { profil, sauver, sauverProfil } from "./sauvegarde.ts";
import { ambiance, son } from "./sons.ts";
import type { Meilleure } from "../engine/types.ts";

const { animations: A } = R;
const COMETES = M.contenu.effets.cometes, LA_MAIN = "#main .carte", LES_JOUEES = "#jouees .carte";

/* ── Le haut de l'écran ── */
export function majCompteurs(): void {
  const run = E.run!, m = run.manche;
  const reste = (id: string, n: number | undefined, cle: string) => { $(id).dataset.n = n == null ? "" : String(n); if (n != null) $(id).setAttribute("aria-label", t(cle, { n })); };
  reste("btnJouer", m?.cordees, "jeu.jouer_aide"); reste("btnEchanger", m?.echanges, "jeu.echanger_aide");
  $("nbPioche").textContent = String((m ? m.pioche : run.paquet).length);
}
function majScore(v: number): void {
  const run = E.run!, obj = run.manche ? run.manche.objectif : M.objectifDe(run, run.etape);
  $("scoreVal").textContent = nb(v);
  $("objectifVal").textContent = nb(obj);
  ($("jauge").firstElementChild as HTMLElement).style.width = Math.min(100, (100 * v) / obj) + "%";
  $("jauge").classList.toggle("plein", v >= obj);
}
/** Ce qui change les règles de l'étape : le défi du rival, ou la météo. Rien d'autre n'occupe l'écran. */
function majDefi(): void {
  const run = E.run!, m = run.manche, el = $("etapeRival"), id = m ? m.rival : M.rivalDe(run, run.etape), meteo = id ? null : m ? m.meteo : M.meteoDe(run, run.etape);
  el.hidden = !id && !meteo;
  if (el.hidden) return;
  const r = id ? M.RIVAUX[id]! : null, w = meteo ? M.METEOS[meteo]! : null, note = r ? M.noteRival(run) : "";
  el.className = "defi-etape" + (w ? " meteo" : "");
  el.dataset.rival = id ?? "";
  el.setAttribute("aria-label", r ? t("jeu.rival_aide", { nom: r.nom }) : t("jeu.meteo_aide", { nom: w!.nom }));
  el.innerHTML = (r ? medaillonRival(id!) : `<span class="medaillon meteo">${D.icone(w!.icone)}</span>`) +
    `<span class="defi-texte"><b>${r ? r.nom : w!.nom}</b><span>${typo(r ? r.desc : w!.desc)}</span>${note ? `<span class="defi-note">${typo(note)}</span>` : ""}</span>`;
}
export function majPanneau(): void {
  const run = E.run!, info = M.infoEtape(run.etape), duel = info.sommet && run.phase !== "refuge" && run.phase !== "bilan";
  document.body.dataset.decor = info.decor;
  document.body.classList.toggle("duel-en-cours", duel);
  ambiance(run.phase === "refuge" ? "refuge" : duel ? "duel" : "etape", info.decor);
  $("etapeMassif").textContent = info.nomMassif;
  $("etapeNom").textContent = run.phase === "refuge" ? t("refuge.titre") : t(info.infini ? "jeu.etape_sans_fin" : "jeu.etape", { nom: info.nomEtape, n: run.etape + 1 });
  majDefi();
  majScore(run.manche ? run.manche.score : 0);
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
  $("equipe").classList.toggle("deserte", !run.compagnons.length);
}
export function poserCalcul(points: number, coef: number, bougePts = false, bougeCoef = false): void {
  $("calcPts").textContent = nb(points);
  $("calcCoef").textContent = M.fr(coef);
  $("calcul").classList.toggle("vide", !points && !coef && !E.occupe);
  if (bougePts) rejouerAnim($("calcPts").parentElement, "pulse");
  if (bougeCoef) rejouerAnim($("calcCoef").parentElement, "pulse");
}

/* ── La main ── */
/** Donne aux styles le nombre de cartes et la place de chacune : ils choisissent leur taille et leur disposition */
export function ajusterMain(): void {
  const z = $("main"), n = z.children.length;
  z.style.setProperty("--n", String(Math.max(1, n)));
  z.style.setProperty("--cols", String(Math.max(4, Math.ceil(n / 2))));
  ([...z.children] as HTMLElement[]).forEach((c, i) => { c.style.setProperty("--i", String(i - (n - 1) / 2)); });
}
/** nouvelles : les cartes qui viennent d'être piochées */
export function dessinerMain(nouvelles?: number[] | null): void {
  const run = E.run!, m = run.manche, annote = cartesAnnotees();
  let k = 0;
  $("main").innerHTML = E.mainAffichee.map((u) => {
    const c = M.carte(run, u)!;
    return htmlCarte(c, [E.sel.includes(u) && "sel", M.estNeutralisee(run, c) && "neutre", nouvelles?.includes(u) && "arrive"].filter(Boolean).join(" "), "button", annote);
  }).join("");
  for (const el of tous(LA_MAIN + ".arrive")) { el.style.animationDelay = k++ * A.distribution + "ms"; setTimeout(() => { el.classList.remove("arrive"); }, k * A.distribution + 600); }
  $("btnTrier").hidden = !m || run.phase !== "jeu" || m.tri !== false || E.mainAffichee.length < 2;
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
  b.dataset.n = indices >= R.partie.indicesIllimites ? "" : String(indices);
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
/** Le ou les deux noms (double cordée) */
const noms = (b: Meilleure): string => (b.double ? t("jeu.deux_noms", { nom: nomTouchable(b.nom, b.cand.combo), double: nomTouchable(b.double.nom, b.double.combo) }) : nomTouchable(b.nom, b.cand.combo));
/** Pourquoi la cordée est valable, et la deuxième raison s'il y en a une */
const raisons = (b: Meilleure): string => b.explication + (b.double ? " " + t("apercu.double", { nom: nomTouchable(M.CORDEES[b.double.combo]!.nom, b.double.combo), explication: b.double.explication }) : "");
/** À côté du calcul : les noms courts quand il y en a deux */
function nomEtNiveau(best: Meilleure): string { return `${nomTouchable(best.double ? M.CORDEES[best.cand.combo]!.nom : best.nom, best.cand.combo)}${best.double ? ` <span class="deuxieme">${t("jeu.deuxieme_nom", { nom: nomTouchable(M.CORDEES[best.double.combo]!.nom, best.double.combo) })}</span>` : ""} <small>${t("jeu.niveau_cordee", { n: best.niveau })}</small>`; }
const nombres = (cartes: { n: number }[]) => cartes.map((c) => c.n);

/** Les cartes choisies et ce qu'elles donneraient : ce que regardent la bulle et la lueur des compagnons */
export function apercuCourant(): [Meilleure | null, number[]] {
  const ordre = selOrdonnee();
  return [ordre.length ? M.meilleure(E.run!, ordre) : null, ordre];
}
/** Les compagnons qui vont agir avec les cartes choisies s'allument (sans dire combien ils rapportent) */
function majLueurs(best: Meilleure | null, uids: number[]): void {
  const etats = best && !E.occupe ? M.etatsEquipe(E.run!, best, uids) : [];
  for (const el of tous("#equipe .compagnon[data-slot]")) {
    const etat = etats[+el.dataset.slot!]?.etat;
    el.classList.toggle("va-agir", etat === "agit");
    el.classList.toggle("peut-agir", etat === "peut_etre");
  }
}
/** Au début de l'étape : ce que l'équipe apporte déjà (« +1 échange ») jaillit de chaque compagnon concerné */
export async function annoncerDepart(): Promise<void> {
  const run = E.run!, m = run.manche, rangs: Record<number, number> = {};
  await pause(A.depart.attente);
  for (const { i, quoi, n } of M.bonusDeDepart(run)) {
    if (E.run !== run || run.manche !== m || E.occupe || !$("modale").hidden) return;
    const el = $("equipe").children[i];
    rejouerAnim(el, "agit");
    flotter(el, t("depart." + quoi, { n }), "depart", (rangs[i] = (rangs[i] ?? -1) + 1), 1, A.depart.duree);
    son("coef");
    await pause(A.depart.entre);
  }
}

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
  majLueurs(noir ? null : best, ordre);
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
    poserCalcul(res.base.points + (best.double?.points ?? 0), res.base.coef + (best.double?.coef ?? 0));
    const hors = nombres(E.sel.filter((u) => !dans.includes(u)).map((u) => M.carte(run, u)!)).sort((a, b) => a - b);
    if (cand.combo === M.REPLI && E.sel.length > 1) texte = t("apercu.seule", { n: cand.cartes[0]!.n });
    else texte = t("apercu.cordee", { nom: nomTouchable(best.nom, cand.combo), explication: raisons(best) }) + (hors.length ? " " + astuce(t("apercu.hors", { cartes: hors })) : "");
    if (run.compagnons.some((c) => M.COMPAGNONS[c.id]!.montreSomme)) texte += " " + astuce(t("apercu.somme", { n: nombres(cand.cartes).reduce((s, n) => s + n, 0) }));
    if (cand.cartes.length > 1 && guideActif() && M.meilleure(run, ordre, null, {})!.res.total > res.total) texte += " " + astuce(D.icone("echange") + " " + t("apercu.autre_ordre"), " ordre-astuce");
  }
  if (best && raison) texte += ` <span class="alerte-ligne">${raison}</span>`;
  $("explication").innerHTML = typo(message || texte);
  $("explication").classList.toggle("deux", !message && !noir && !!best?.double);
  bouton("btnJouer").disabled = E.occupe || !!refus;
  bouton("btnEchanger").disabled = E.occupe || !E.sel.length || m.echanges <= 0;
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
  majApercu(`<span class="guide">${D.icone("indice")} ${t("indice.titre")}</span> ` + t("indice.texte", { nom: noms(best), cartes: nombres(best.cand.ordre!), explication: raisons(best) }) +
    (range ? " " + t("indice.range") : "") + (best.res.total ? " " + astuce(t("indice.environ", { points: best.res.total })) : ""));
  for (const el of tous(LA_MAIN + ".sel")) rejouerAnim(el, "indique");
  $("btnJouer").focus({ preventScroll: true }); // Entrée joue la cordée proposée
}

const CORDE = '<div class="corde" id="corde"></div>';
export function viderZone(): void { $("jouees").innerHTML = CORDE; $("jouees").classList.add("vide"); }
export function afficherManche(nouvelles = false): void {
  vue("jeu");
  E.sel = [];
  E.mainAffichee = E.run!.manche!.main.slice();
  viderZone();
  chargerGrandsEffets();
  grandsEffets()?.vider();
  majPanneau(); majEquipe();
  void prechargerPaysage(document.body.dataset.decor!); // la montagne, pour la fin de l'étape
  dessinerMain(nouvelles ? E.mainAffichee : null);
  majApercu();
}

/* ── Jouer une cordée ── */
async function animerCalcul(best: Meilleure): Promise<void> {
  const { etapes } = best.res, { objectif } = E.run!.manche!, duree = A.calcul.find((x) => etapes.length > x.plusDe)!.ms;
  let ton = 0, avant = { points: 0, coef: 0 };
  for (const e of etapes) {
    const elCarte = e.uid != null ? document.querySelector(`${e.t === "main" ? LA_MAIN : LES_JOUEES}[data-uid="${e.uid}"]`) : null;
    /** Temps de vol des points jusqu'au calcul, qui ne change qu'à leur arrivée */
    const vol = calme || e.t === "base" || e.t === "neutre" ? 0 : Math.min(COMETES.pts!.duree * 1000, duree * 0.75);
    /** Les gains de cette étape du calcul jaillissent l'un au-dessus de l'autre */
    const gains = (el: Element | null, tousLesPoints: boolean) => {
      let rang = 0;
      const un = (genre: Gain, cle: string, n: number, nul = false) => jaillir(el, t(cle, { n }), genre, rang++, vol * allure(), nul);
      if (tousLesPoints || e.dp) un("pts", "jeu.marque_points", e.dp ?? 0, !e.dp);
      if (e.dc) un("coef", "jeu.marque_coef", e.dc);
      if (e.xc) un("fois", "jeu.marque_fois", e.xc);
      if (e.pieces) un("pieces", "jeu.marque_pieces", e.pieces);
    };
    if (e.t === "base") {
      poserCalcul(e.points, e.coef, true, true); son("base");
    } else if (e.t === "double") {
      const cri = annoncerDouble(M.CORDEES[best.double!.combo]!.nom, tous(LES_JOUEES + ".encordee"));
      son("succes");
      await pause(A.doubleCordee / 2);
      gains(cri, false);
    } else if (e.t === "neutre") {
      rejouerAnim(elCarte, "secoue"); son("neutre");
      if (elCarte) enGrand((g) => { g.fumer(elCarte); });
    } else if (e.t === "carte") {
      rejouerAnim(elCarte, "marque-coup");
      if (e.i != null) { // c'est un compagnon qui fait marquer la carte une fois de plus : on le montre
        const elC = $("equipe").children[e.i]!;
        rejouerAnim(elC, "agit"); flotter(elC, t("jeu.rejoue"), "encore");
      }
      if (elCarte) courirSurLaCorde(elCarte);
      gains(elCarte, true);
      son("carte", ton++); son("envol");
    } else {
      const elC = $("equipe").children[e.i!]!;
      if (e.fin) rejouerAnim(elC.querySelector(".finition"), "pulse");
      rejouerAnim(elC, "agit");
      rejouerAnim(elCarte, "pulse");
      gains(elC, false);
      son(e.xc ? "fois" : e.pieces && !e.dc && !e.dp ? "piece" : "coef", ton++);
    }
    await pause(vol);
    if (e.t !== "base") poserCalcul(e.points, e.coef, e.points !== avant.points, e.coef !== avant.coef);
    attiser((e.points * e.coef) / objectif);
    avant = e;
    await pause(e.t === "neutre" ? duree * A.partCarteNeutre : duree - vol);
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
  suspendreAnnonces(true);
  const uids = selOrdonnee(), m = run.manche!, scoreAvant = m.score;
  const top = M.meilleureMain(run); // ce que la main permettait de mieux (pour le guide)
  E.sel = [];
  majLueurs(null, []);
  const avant = rects(LA_MAIN);
  const best = M.jouer(run, uids);
  if (!best) { E.occupe = false; suspendreAnnonces(false); majApercu(); return; }
  const { cand, res } = best, vraie = cand.combo !== M.REPLI, parfaite = !top || res.total >= top.best.res.total, sansAide = parfaite && !E.indiceMain && vraie;
  const types = [cand.combo, ...(best.double ? [best.double.combo] : [])];
  for (const c of types) profil.combos[c] = (profil.combos[c] || 0) + 1;
  if (parfaite) run.stats.parfaites = (run.stats.parfaites || 0) + 1;
  if (sansAide) profil.parfaites = (profil.parfaites || 0) + 1;
  evenement({ t: "cordee", cordee: cand.combo, types, total: res.total, parfaite: sansAide, cartes: nombres(cand.cartes), diviseur: cand.info.n ?? cand.double?.info.n ?? 0, gain_ordre: best.gainOrdre ?? 0 });
  E.indiceMain = false;
  sauver();

  // Les cartes de la cordée d'abord (reliées par la corde), les autres à l'écart
  const dans = cand.cartes.map((c) => c.uid), neutres = res.etapes.filter((e) => e.t === "neutre").map((e) => e.uid);
  const hors = uids.filter((u) => !dans.includes(u)).map((u) => M.carte(run, u)!).sort((a, b) => a.n - b.n || a.uid - b.uid);
  $("jouees").classList.remove("vide");
  $("jouees").innerHTML = CORDE + [...cand.ordre!, ...hors].map((c, i) =>
    htmlCarte(c, (dans.includes(c.uid) ? "encordee" : "hors" + (i === dans.length ? " premiere-hors" : "")) + (neutres.includes(c.uid) ? " neutre" : ""), "div")).join("");
  E.mainAffichee = E.mainAffichee.filter((u) => !uids.includes(u));
  dessinerMain();
  glisser(avant, LES_JOUEES); glisser(avant, LA_MAIN);
  son("pose");
  $("calcNom").innerHTML = nomEtNiveau(best);
  $("explication").innerHTML = typo(t("apercu.cordee", { nom: nomTouchable(best.nom, cand.combo), explication: raisons(best) }));
  for (const id of ["btnJouer", "btnEchanger", "btnIndice"]) bouton(id).disabled = true;
  majCompteurs();
  poserCalcul(0, 0);
  await pause(A.glisse);
  annoncerCordee(best.nom, tous(LES_JOUEES + ".encordee"));
  tendreCorde();
  await pause(A.avantCorde);
  await animerCalcul(best);
  await pause(A.avantTotal);
  const gros = res.total >= m.objectif * R.grosseCordee.partObjectif && res.total >= R.grosseCordee.points;
  await frapperTotal(t("jeu.total", { total: res.total }), gros, m.score / m.objectif);
  await compter($("scoreVal"), scoreAvant, m.score, calme ? A.compteurCalme : A.compteur);
  majScore(m.score);
  for (const i of best.grandis ?? []) {
    const c = run.compagnons[i]!, el = $("equipe").children[i];
    rejouerAnim(el, "agit"); flotter(el, t("jeu.progresse", { n: M.COMPAGNONS[c.id]!.compteur!.ajoute }), "depart", 0, 1, A.depart.duree); son("coef");
  }
  await pause(best.grandis?.length ? A.depart.duree / 2 : A.apresCompteur);
  for (const el of tous(LES_JOUEES)) el.classList.add("sort");
  await pause(A.sortie);
  viderZone();
  E.accelere = false;
  if (res.total > (profil.record.meilleure || 0)) { profil.record.meilleure = res.total; sauverProfil(); }
  verifierDeblocages();

  const etat = M.etatManche(run);
  if (etat === "gagne") { await etapeGagnee(); return; }
  if (etat === "perdu") { E.occupe = false; suspendreAnnonces(false); finDePartie(); return; }
  const nouvelles = m.main.filter((u) => !E.mainAffichee.includes(u));
  E.mainAffichee = m.main.slice();
  E.occupe = false;
  suspendreAnnonces(false);
  majCompteurs();
  majDefi();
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
  if (mieux && points >= total * R.guide.rapport && points - total >= R.guide.ecart) return dire(t("guide.mieux", { nom: noms(mieux), cartes: nombres(b), points, explication: raisons(mieux) }));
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
  M.trierMain(run); sauver(); son("melange");
  redessinerMain(); glisser(avant, LA_MAIN); majApercu();
}
