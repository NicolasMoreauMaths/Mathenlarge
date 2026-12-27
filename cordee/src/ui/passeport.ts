// Le passeport des refuges : un tampon par jour où le défi du jour est gravi jusqu'au sommet. L'élève l'ouvre pour montrer
// qu'il relève ses défis. Les règles (séries, tampons spéciaux) sont dans ../engine/passeport.ts.
import { D, M, R, t, tt, typo } from "./contexte.ts";
import { adresse } from "./habillage.ts";
import { $, ouvrir, rejouerAnim } from "./page.ts";
import { gerbe, poussiere } from "./particules.ts";
import { allure, calme } from "./rythme.ts";
import { partieGardee, profil, sauverProfil } from "./sauvegarde.ts";
import { son } from "./sons.ts";
import { lireJour } from "../engine/passeport.ts";
import type { Passeport, Tampon } from "../engine/passeport.ts";
import type { Partie } from "../engine/types.ts";

const { tampons: SORTES, anciens: ANCIENS, paliers: PALIERS, mentions: MENTIONS } = M.contenu.progression.passeport, PREFIXE = R.defiDuJour.prefixe;
const image = (nom: string) => adresse("tampons/" + nom);

export function passeport(): Passeport { return M.passeport(profil.jour, M.codeDuJour()); }
/** « 27 décembre 2026 » */
function date(jour: string, annee = true): string {
  const d = lireJour(jour)!;
  return t(annee ? "passeport.date" : "passeport.date_courte", { jour: d.jour, mois: M.listeTextes("passeport.mois")[d.mois - 1]!.toLowerCase(), annee: d.annee });
}
/** Chaque tampon est posé un peu de travers, toujours pareil pour un même jour */
function penche(cle: string): number { return (M.hacher("tampon" + cle) % 19) - 9; }

function sorte(id: string): { id: string; nom: string; encre: string } { return [...SORTES, ...ANCIENS].find((y) => y.id === id)!; }
export function nomTampon(x: Tampon): string { return sorte(x.sorte).nom; }
function htmlTampon(x: Tampon, grand = false): string {
  const s = sorte(x.sorte);
  return `<span class="tampon${grand ? " grand" : ""}" style="--encre:${s.encre};--penche:${penche(x.jour)}deg" role="img" aria-label="${t("passeport.tampon_aide", { date: date(x.jour), nom: s.nom, etapes: x.etapes, mentions: x.mentions?.length ?? null })}">` +
    `<img src="${image("jour-" + s.id + (grand ? "-grand" : ""))}" alt=""><b>${lireJour(x.jour)!.jour}</b></span>`;
}
function htmlPalier(id: string, jour: string | undefined, classe = ""): string {
  const s = M.SUCCES.find((x) => x.id === id)!;
  return `<div class="palier${jour ? " obtenu" : ""}${classe}"><span class="tampon special" style="--penche:${penche(id)}deg"><img src="${image("palier-" + id)}" alt=""></span>` +
    `<b>${s.nom}</b><small>${jour ? t("passeport.obtenu", { date: date(jour) }) : typo(s.desc)}</small></div>`;
}
function htmlCompteurs(p: Passeport, moisCourant: number): string {
  const un = (n: number, cle: string, classe = "") => `<div class="compteur${classe}"><b>${n}</b><span>${t(cle, { n })}</span></div>`;
  return `<div class="pass-compteurs">${un(p.tampons.length, "passeport.total", " fort")}${un(p.serie, "passeport.serie")}${un(p.record, "passeport.record")}${un(moisCourant, "passeport.ce_mois")}</div>`;
}

/* ── La fenêtre ── */
/** Le mois montré : 12 × année + mois (de 0 à 11) */
let page: number | null = null;
const rangMois = (jour: string) => { const d = lireJour(jour)!; return d.annee * 12 + d.mois - 1; };

export function ouvrirPasseport(vers?: number, garde = false): void {
  const code = M.codeDuJour(), ici = code.slice(PREFIXE.length), p = passeport(), courant = rangMois(ici);
  const premier = Math.min(courant, p.tampons.length ? rangMois(p.tampons[0]!.jour) : courant), dernier = Math.max(courant, p.tampons.length ? rangMois(p.tampons[p.tampons.length - 1]!.jour) : courant);
  page = Math.max(premier, Math.min(dernier, vers ?? courant));
  const annee = Math.floor(page / 12), mois = page % 12 + 1, cases = M.pageDuMois(p, annee, mois, code), fait = !!p.parJour[ici], surLeTitre = $("ecranJeu").hidden;
  const fleche = (sens: number, icone: string, aide: string) =>
    `<button class="pastille-btn" type="button" data-action="passeport-mois" data-n="${page! + sens}" aria-label="${t(aide)}"${page! + sens < premier || page! + sens > dernier ? " disabled" : ""}>${D.icone(icone)}</button>`;
  const grille = M.listeTextes("passeport.jours").map((j) => `<i class="pass-jour">${j}</i>`).join("") + cases.map((c) => {
    if (!c) return "<span></span>";
    if (c.tampon) return `<span class="pass-case${c.aujourdhui ? " aujourdhui" : ""}">${htmlTampon(c.tampon)}</span>`;
    return `<span class="pass-case vide${c.weekend ? " weekend" : ""}${c.aujourdhui ? " aujourdhui" : ""}"${c.aujourdhui ? ` title="${t("passeport.aujourdhui")}"` : ""}><i>${c.numero}</i></span>`;
  }).join("");
  const nMois = M.tamponsDuMois(p, annee, mois), nCourant = M.tamponsDuMois(p, Math.floor(courant / 12), courant % 12 + 1);
  const legende = (x: { id: string; nom: string; encre: string }, texte: string) =>
    `<div class="pass-sorte"><span class="tampon" style="--encre:${x.encre};--penche:${penche(x.id)}deg"><img src="${image("jour-" + x.id)}" alt=""></span><span><b>${x.nom}</b><small>${texte}</small></span></div>`;
  const sortes = SORTES.map((s) => legende(s, t("passeport.sorte", { n: s.mentions }))).join("");
  // les tampons d'avant la règle de l'ascension complète : seulement pour les élèves qui en ont
  const anciens = ANCIENS.filter((s) => p.tampons.some((x) => x.sorte === s.id)).map((s) => legende(s, t("passeport.sorte_ancienne", { n: s.etapes }))).join("");
  const mentions = MENTIONS.map((m) => `<li>${D.icone("etoile")}<span><b>${m.nom}</b> : ${typo(M.gabarit(m.desc))}</span></li>`).join("");
  const reste = resteAGravir(), parti = !fait && !!(profil.jour[code]?.etapes || defiEnCours());
  ouvrir(`<div class="sur-titre">${t("passeport.sur_titre")}</div><h2>${D.icone("tampon")} ${t("passeport.titre")}</h2>` +
    `<div class="pass-corps">${htmlCompteurs(p, nCourant)}<div class="pass-gauche"><div class="feuille pass-page"><div class="pass-mois">${fleche(-1, "retour", "passeport.precedent")}<h3>${t("passeport.mois_annee", { mois: M.listeTextes("passeport.mois")[mois - 1]!, annee })}</h3>${fleche(1, "fleche", "passeport.suivant")}</div>` +
    `<div class="pass-grille">${grille}</div><div class="pass-pied">${t("passeport.dans_le_mois", { n: nMois })}</div></div>` +
    (fait ? `<p class="pass-du-jour">${tt("passeport.fait")}</p>` : `<p class="pass-du-jour">${parti ? tt("passeport.en_route", { n: reste }) : tt("passeport.a_faire")}${surLeTitre ? ` <button class="btn fin" type="button" data-action="passeport-defi">${D.icone("calendrier")} ${t(defiEnCours() ? "defi.reprendre_court" : "defi.relever")}</button>` : ""}</p>`) +
    `</div><div class="pass-droite"><p>${tt("passeport.regle")}</p><p class="pass-weekend">${tt("passeport.weekend")}</p>` +
    `<h3>${t("passeport.speciaux")}</h3><div class="feuille pass-paliers">${PALIERS.map((x) => htmlPalier(x.id, p.paliers[x.id])).join("")}</div></div>` +
    `<div class="pass-legende"><h3>${t("passeport.sortes")}</h3><p>${tt("passeport.sortes_texte")}</p><ul class="mentions-liste">${mentions}</ul><div class="feuille pass-sortes">${sortes}</div>` +
    (anciens ? `<p>${tt("passeport.anciens")}</p><div class="feuille pass-sortes">${anciens}</div>` : "") + `</div></div>`, { large: true, classe: "fenetre-passeport", garde });
}
/** Le bouton de l'écran titre : le compteur est écrit dessus */
export function htmlBoutonPasseport(): string {
  const p = passeport();
  return `<span>${D.icone("tampon")} ${t("accueil.passeport")}</span><small>${t("accueil.passeport_info", { n: p.tampons.length, serie: p.serie })}</small>`;
}

/* ── Le défi du jour ── */
/** Le défi d'aujourd'hui, s'il est commencé et enregistré (à reprendre) */
export function defiEnCours(): Partie | null {
  const s = partieGardee();
  return s?.defi && s.code === M.codeDuJour() && !s.victoire ? s : null;
}
/** Étapes franchies dans cette partie */
export function etapesFranchies(run: Partie): number { return run.etape + (run.phase === "bilan" || run.phase === "refuge" ? 1 : 0); }
/** Étapes qui restent avant le sommet : depuis la partie en cours, sinon depuis le meilleur essai du jour */
export function resteAGravir(): number { const s = defiEnCours(); return M.NB_ETAPES - (s ? etapesFranchies(s) : profil.jour[M.codeDuJour()]?.etapes ?? 0); }
/** Douze pas jusqu'au sommet, un camp tous les trois */
export function htmlPas(n: number): string {
  const parMassif = R.parcours.etapes.length;
  return `<div class="defi-pas" role="img" aria-label="${t("bilan.defi_pas", { n })}">` +
    Array.from({ length: M.NB_ETAPES }, (_, i) => `<i class="${i < n ? "fait" : ""}${i === M.NB_ETAPES - 1 ? " haut" : (i + 1) % parMassif === 0 ? " camp" : ""}">${i === M.NB_ETAPES - 1 ? D.icone("tampon") : ""}</i>`).join("") + "</div>";
}
function htmlMentions(run: Partie): string {
  return `<ul class="mentions-bilan">${M.mentionsDe(run).map((m) => `<li class="${m.gagnee ? "gagnee" : ""}">${D.icone("etoile")}<span><b>${m.nom}</b> · ${m.valeur}${m.gagnee ? "" : `<small>${typo(M.gabarit(m.desc))}</small>`}</span></li>`).join("")}</ul>`;
}
type Pose = { html: string; frapper: boolean };
/** Note le résultat du défi et prépare ce que le bilan en dit. Un défi d'un autre jour ne donne rien. camp : après une chute, on peut repartir du dernier camp */
export function noterDefiDuJour(run: Partie, camp: Partie | null = null): Pose {
  if (!run.defi) return { html: "", frapper: false };
  const tete = `${D.icone("calendrier")} <b>${t("bilan.defi")}</b>`, n = etapesFranchies(run), code = M.codeDuJour();
  if (run.code !== code) return { html: `<div class="encart sac">${tete}<br>${tt("bilan.defi_autre_jour")}</div>`, frapper: false };
  const sommet = run.phase === "bilan" && n === M.NB_ETAPES, avant = passeport(), deja = profil.jour[code];
  profil.jour[code] = M.meilleurDefi(deja, n, sommet ? M.mentionsDe(run).filter((m) => m.gagnee).map((m) => m.id) : null);
  sauverProfil();
  const apres = passeport(), ici = code.slice(PREFIXE.length), tampon = apres.parJour[ici];
  if (!sommet) {
    // au-delà du sommet (mode sans fin), le défi est fini : rien à dire de plus
    if (n > M.NB_ETAPES) return { html: "", frapper: false };
    const chute = run.phase !== "bilan", texte = t("bilan.defi_reste", { n, reste: M.NB_ETAPES - n });
    return {
      frapper: false,
      html: `<div class="encart sac defi-avancee">${tete}${htmlPas(n)}<span>${texte}</span>` +
        `<small>${chute ? tt(camp ? "bilan.defi_camp" : "bilan.defi_debut", { n: camp ? camp.etape + 1 : 0 }) : tampon ? tt("bilan.defi_deja") : run.camp && M.infoEtape(run.etape).sommet ? tt("bilan.camp_pose") : tt("bilan.defi_pause")}</small></div>`,
    };
  }
  const ancien = avant.parJour[ici], neuf = !ancien || ancien.sorte !== tampon!.sorte, speciaux = PALIERS.filter((x) => apres.paliers[x.id] && !avant.paliers[x.id]);
  const texte = neuf ? t(ancien ? "bilan.tampon_mieux" : "bilan.tampon_pose", { date: date(ici, false), nom: nomTampon(tampon!) }) : t("bilan.tampon_garde");
  return {
    frapper: neuf || speciaux.length > 0,
    html: `<div class="feuille tampon-pose${neuf ? " neuf" : ""}">${htmlTampon(tampon!, true)}<div class="tampon-texte"><span class="tampon-tete">${tete}</span><b>${typo(texte)}</b>` +
      `<span>${t("bilan.tampon_compte", { n: apres.tampons.length, serie: apres.serie })}</span></div>` +
      speciaux.map((x) => htmlPalier(x.id, apres.paliers[x.id], " neuf")).join("") +
      `<div class="mentions-bloc"><h4>${t("bilan.mentions")}</h4>${htmlMentions(run)}<small>${tt(M.mentionsDe(run).every((m) => m.gagnee) ? "bilan.mentions_toutes" : "bilan.mentions_mieux")}</small></div></div>`,
  };
}
/** Le coup de tampon : à appeler une fois le bilan affiché */
export function frapperTampons(): void {
  const { attente, frappe, entre } = R.animations.tampon, neufs = [...$("fenetre").querySelectorAll<HTMLElement>(".tampon-pose.neuf > .tampon, .tampon-pose .palier.neuf .tampon")];
  neufs.forEach((el, i) => {
    const depart = (attente + i * entre) * allure();
    el.style.animationDelay = depart + "ms"; el.style.animationDuration = frappe / 0.55 + "ms";
    el.classList.add("frappe");
    if (!i) el.scrollIntoView({ block: "nearest" });
    setTimeout(() => {
      if (!el.isConnected) return;
      son("tampon");
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      gerbe("tampon", x, y, i ? 1.3 : 1);
      if (!calme) for (let k = 0; k < 5; k++) poussiere(x + (Math.random() - 0.5) * r.width, y + r.height * 0.35);
      rejouerAnim(el.closest(".feuille"), "secouee");
    }, depart + frappe);
  });
}
