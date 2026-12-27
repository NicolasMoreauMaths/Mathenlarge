// Altitude, quêtes du jour, succès, étoiles : ce qui dure d'une partie à l'autre.
import { D, E, M, R, t, tt, typo } from "./contexte.ts";
import { annoncer, resumePaquets } from "./animations.ts";
import { passeport } from "./passeport.ts";
import { profil, sauverProfil } from "./sauvegarde.ts";
import { son } from "./sons.ts";
import { crediterSucces, surLeSite } from "./site.ts";
import type { Evenement, ResumeSucces } from "../engine/types.ts";

const { altitude: XP, etoiles: ETOILES, categoriesSucces } = M.contenu.progression;
const MAX_ETOILES = Math.max(...ETOILES.map((e) => e.etoiles));

/** precise : il faut choisir une vraie classe (défi du jour) */
export function htmlChoixClasse(actuelle: string | null, action: string, precise = false): string {
  const { toutesClasses } = M.contenu.programme;
  return `<div class="rayon-titre">${t("preparation.classe")}</div><div class="choix-classes">` + (precise ? M.ORDRE_CLASSES : [...M.ORDRE_CLASSES, null]).map((c) => {
    const actif = c === (actuelle || null);
    return `<button type="button" class="choix-classe${actif ? " actif" : ""}" data-action="${action}" data-id="${c || ""}" aria-pressed="${actif}">${c ? M.CLASSES[c]!.nom : toutesClasses.nom}</button>`;
  }).join("") + `</div><p class="choix-desc court">${precise ? tt(actuelle ? "defi.classe" : "defi.classe_vide", { classe: actuelle ? nomClasse(actuelle) : "" }) : typo(actuelle ? M.CLASSES[actuelle]!.desc : toutesClasses.desc)}</p>`;
}
export function nomClasse(id: string): string { return M.CLASSES[id]!.nom; }

/* ── Le jour, sous la forme 20261231 ── */
function jourCle(): string { return M.codeDuJour().slice(R.defiDuJour.prefixe.length); }
function veille(cle: string): string {
  return M.codeDuJour(new Date(+cle.slice(0, 4), +cle.slice(4, 6) - 1, +cle.slice(6, 8) - 1)).slice(R.defiDuJour.prefixe.length);
}
/** Les quêtes du jour (créées à la première visite de la journée) */
export function quetes(): NonNullable<typeof profil.quetes> {
  const jour = jourCle(), cl = profil.classe || "", q = profil.quetes;
  const entamees = q && q.jour === jour && q.liste.some((x) => x.n > 0);
  if (!q || q.jour !== jour || (q.classe !== cl && !entamees)) {
    profil.quetes = { jour, classe: cl, liste: M.quetesDuJour(jour, profil.classe), trio: false };
    sauverProfil();
  }
  return profil.quetes!;
}
function serieEnCours(): number {
  const s = profil.serie, jour = jourCle();
  return s.n && (s.jour === jour || s.jour === veille(jour)) ? s.n : 0;
}

export function gagnerXp(n: number): void {
  if (!n) return;
  const avant = M.rangDe(profil.xp);
  profil.xp += n;
  const apres = M.rangDe(profil.xp);
  sauverProfil();
  if (apres.index > avant.index) setTimeout(() => { annoncer(D.icone("trophee") + " " + t("annonces.rang", { nom: apres.nom })); son("debloque"); }, R.delais.rang);
}
/** Renvoie le nombre d'étoiles gagnées */
export function noterNotion(theme: string, juste: boolean): number {
  const s = (profil.notions[theme] ??= { vues: 0, justes: 0 }), avant = M.etoilesNotion(s.vues, s.justes);
  s.vues++;
  if (juste) s.justes++;
  sauverProfil();
  return M.etoilesNotion(s.vues, s.justes) - avant;
}
/** Tout ce qui se passe d'intéressant passe par ici : les quêtes et les succès avancent */
export function evenement(ev: Evenement) {
  const q = quetes(), finies = M.avancerQuetes(q.liste, ev), { quete, entreAnnonces } = R.delais;
  finies.forEach((x, k) => {
    gagnerXp(XP.quete);
    setTimeout(() => {
      annoncer(D.icone("etoile") + " " + t("annonces.quete", { texte: M.texteQuete(x).replace(/<\/?b>/g, ""), gain: XP.quete }));
      son("debloque");
    }, quete + k * entreAnnonces);
  });
  if (finies.length) {
    profil.nbQuetes = (profil.nbQuetes || 0) + finies.length;
    const jour = jourCle(), s = profil.serie;
    if (s.jour !== jour) { s.n = s.jour === veille(jour) ? s.n + 1 : 1; s.jour = jour; }
    if (!q.trio && q.liste.every((x) => x.fait)) {
      q.trio = true;
      profil.trios = (profil.trios || 0) + 1;
      gagnerXp(XP.trio);
      setTimeout(() => { annoncer(D.icone("trophee") + " " + t("annonces.trio", { gain: XP.trio })); }, quete + finies.length * entreAnnonces);
    }
  }
  sauverProfil();
  verifierSucces(ev, quete + (finies.length + 1) * entreAnnonces);
  return finies;
}

/* ── Succès ── */
function resumeSucces(): ResumeSucces {
  const paquets = resumePaquets(), notes = M.NOTIONS.map((n) => { const s = profil.notions[n.id]; return s ? M.etoilesNotion(s.vues, s.justes) : 0; });
  const total = (l: number[]) => l.reduce((s, x) => s + x, 0), gagnes = Object.keys(profil.succes).map((k) => k.split("|")), defis = passeport();
  return {
    types: M.VRAIES_CORDEES.filter((c) => profil.combos[c]).length, cordees: total(Object.values(profil.combos)), parfaites: profil.parfaites || 0,
    rivaux: Object.keys(profil.rivaux), victoires: profil.record.victoires || 0, niveaux_gagnes: gagnes.map((g) => g[1]!),
    etape_max: profil.record.etape || 0, paquets_gagnes: new Set(gagnes.map((g) => g[0])).size, pieces: E.run ? E.run.pieces : 0,
    bonnes: total(M.NOTIONS.map((n) => profil.notions[n.id]?.justes ?? 0)), etoiles_max: Math.max(...notes), notions_etoilees: notes.filter((n) => n > 0).length,
    recrues: profil.recrutes, raretes: profil.recrutes.flatMap((id) => M.COMPAGNONS[id]?.rarete ?? []), meteos: profil.meteos.length,
    paquets: M.contenu.paquets.filter((x) => M.paquetDebloque(x.id, paquets)).length,
    quetes: profil.nbQuetes || 0, trios: profil.trios || 0, serie: serieEnCours(),
    defis: defis.tampons.length, defis_entames: defis.entames, semaines_defi: defis.semaines, mois_defi: defis.mois, sommets_defi: defis.sommets, rang: M.rangDe(profil.xp).index,
  };
}
function verifierSucces(ev: Evenement, delai: number): void {
  donnerSucces(M.nouveauxSucces(resumeSucces(), ev, profil.trophees), delai);
}
/** Au lancement : les tampons spéciaux mérités par des défis d'avant le passeport donnent tout de suite leur succès */
export function rattraperPasseport(): void {
  const { paliers } = passeport();
  donnerSucces(M.PALIERS.map((p) => p.id).filter((id) => paliers[id] && !profil.trophees[id]), R.delais.quete);
}
function donnerSucces(neufs: string[], delai: number): void {
  if (!neufs.length) return;
  neufs.forEach((id, k) => {
    profil.trophees[id] = jourCle();
    gagnerXp(XP.succes);
    const { nom } = M.SUCCES.find((x) => x.id === id)!, xp = crediterSucces([id]);
    setTimeout(() => { annoncer(D.icone("trophee") + " " + t("annonces.succes", { nom, gain: XP.succes, xp })); son("debloque"); }, delai + k * R.delais.entreAnnonces);
  });
  sauverProfil();
}
export function htmlSucces(): string {
  const n = M.SUCCES.filter((s) => profil.trophees[s.id]).length;
  return `<p>${tt("succes.intro", { n, gain: XP.succes })}${surLeSite() ? " " + tt("succes.intro_xp") : ""}</p>` + categoriesSucces.map((cat) =>
    `<div class="progres-classe">${cat.nom}</div><div class="succes-grille">` + M.SUCCES.filter((s) => s.categorie === cat.id).map((s) => {
      const ok = !!profil.trophees[s.id];
      return `<div class="succes${ok ? " obtenu" : ""}"><i class="medaille">${D.icone(ok ? cat.icone : "cadenas")}</i><div><b>${s.nom}</b><small>${typo(s.desc)}</small></div>${surLeSite() ? `<span class="xp-site">${t("succes.xp", { xp: s.xpSite })}</span>` : ""}</div>`;
    }).join("") + "</div>").join("");
}

/* ── Affichage ── */
export function htmlEtoiles(n: number): string {
  return `<span class="etoiles" role="img" aria-label="${t("progres.etoiles_aide", { n, max: MAX_ETOILES })}">` +
    Array.from({ length: MAX_ETOILES }, (_, i) => `<i${i < n ? ' class="pleine"' : ""}>${D.icone("etoile")}</i>`).join("") + "</span>";
}
export function htmlRang(): string {
  const r = M.rangDe(profil.xp);
  return `<span class="rang-nom">${D.icone("sommet")} ${r.nom}</span><span class="rang-barre"><i style="width:${Math.max(3, Math.round(r.part * 100))}%"></i></span>` +
    `<span class="rang-alt">${r.suivant ? t("progres.rang", { xp: r.xp, suivant: r.suivant.nom, seuil: r.suivant.xp }) : t("progres.rang_max", { xp: r.xp })}</span>`;
}
export function htmlAltitude(gain: number): string {
  return `<div class="altitude">${gain ? `<b class="gain-alt">${t("commun.altitude_gagnee", { n: gain })}</b>` : ""}<div class="rang">${htmlRang()}</div></div>`;
}
export function htmlQuetes(): string {
  const q = quetes(), faites = q.liste.filter((x) => x.fait).length;
  return `<div class="quetes-tete"><span>${D.icone("etoile")} ${t("quetes.titre")}</span><small>${t("quetes.compte", { n: faites, total: q.liste.length, serie: serieEnCours() })}</small></div>` +
    q.liste.map((x) => `<div class="quete${x.fait ? " faite" : ""}"><i class="coche" aria-hidden="true">${x.fait ? t("quetes.coche") : ""}</i><span>${typo(M.texteQuete(x))}</span><b>${x.fait ? t("quetes.reussie") : t("quetes.avancee", x)}</b></div>`).join("") +
    `<div class="quetes-pied">${q.trio ? tt("quetes.toutes") : t("quetes.gains", XP)}</div>`;
}
/** Onglet « Mes progrès » du carnet */
export function htmlProgres(): string {
  const r = profil.record, ligne = (nom: string, valeur: string) => `<div><span>${t(nom)}</span><b>${valeur}</b></div>`;
  let h = `<div class="progres-rang"><div class="rang grand">${htmlRang()}</div><p>${tt("progres.altitude")}</p></div><div class="quetes dans-carnet">${htmlQuetes()}</div>` +
    `<h3>${t("progres.notions")}</h3><p>${tt("progres.etoiles")}</p><div class="progres-notions">`;
  for (const cl of M.ORDRE_CLASSES) {
    const notions = M.NOTIONS.filter((n) => n.classe === cl);
    if (!notions.length) continue;
    h += `<div class="progres-classe">${nomClasse(cl)}</div>` + notions.map((n) => {
      const s = profil.notions[n.id] ?? { vues: 0, justes: 0 };
      return `<div class="progres-notion"><span class="pn-nom">${n.notion}</span>${htmlEtoiles(M.etoilesNotion(s.vues, s.justes))}` +
        `<span class="pn-score">${s.vues ? t("progres.sur", { n: s.justes, total: s.vues }) : t("progres.pas_vue")}</span>` +
        `<button class="btn fin second" type="button" data-action="entr-lancer" data-theme="${n.id}">${t("progres.s_entrainer")}</button></div>`;
    }).join("");
  }
  h += "</div>";
  const jouees = M.VRAIES_CORDEES.filter((c) => profil.combos[c]);
  if (jouees.length) h += `<h3>${t("progres.cordees")}</h3><div class="bilan-puces">${jouees.map((c) => puceCordee(c, profil.combos[c]!)).join("")}</div>`;
  return h + `<h3>${t("progres.records")}</h3><div class="lignes">` +
    ligne("progres.ascension", r.parties ? t("progres.ascension_etape", { etape: r.etape }) : t("commun.rien")) +
    ligne("progres.toit", t("progres.fois", { n: r.victoires || 0 })) +
    ligne("progres.cordee", r.meilleure ? t("progres.points", { n: r.meilleure }) : t("commun.rien")) +
    ligne("progres.rivaux", t("progres.sur", { n: Object.keys(profil.rivaux).length, total: M.contenu.rivaux.length })) +
    ligne("progres.recrutes", t("progres.sur", { n: profil.recrutes.length, total: M.contenu.compagnons.length })) +
    ligne("progres.succes", t("progres.sur", { n: Object.keys(profil.trophees).length, total: M.SUCCES.length })) + "</div>";
}
export function puceCordee(id: string, n: number): string { return `<span class="puce">${t("bilan.cordee_jouee", { nom: M.CORDEES[id]!.nom, n })}</span>`; }
