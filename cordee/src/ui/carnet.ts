// Le carnet (cordées, rencontres, progrès, règles), le paquet et le menu.
import { D, E, M, P, t, tt, typo } from "./contexte.ts";
import { ecran } from "./accueil.ts";
import { htmlRegles } from "./aide.ts";
import { htmlSac } from "./bilan.ts";
import { cartesAnnotees, htmlCarte, htmlCompagnon, htmlMeteo, htmlRival, medaillonRival } from "./briques.ts";
import { carteParcours } from "./parcours.ts";
import { $, fermer, ouvrir } from "./page.ts";
import { htmlProgres, htmlSucces, nomClasse } from "./progression.ts";
import { parValeur } from "./refuge.ts";
import { oublierPartie, profil, sauverProfil } from "./sauvegarde.ts";
import { NIVEAU_MAX, actualiserSons, niveau, reglerNiveau, son } from "./sons.ts";
import type { Reglage } from "./sons.ts";

function htmlBareme(id: string, niveau: number): string {
  const c = M.CORDEES[id]!, plus = (niveau - 1) * c.parNiveau.coef;
  return `<div class="bareme">${c.bareme.map((b) => {
    // la valeur qui sert de coef (Table) dépend des cartes : on écrit son nom
    const base = M.baseCombo(id, b.cartes, niveau, c.coefDepuis ? { [c.coefDepuis]: 0 } : {});
    return `<span>${t("carnet.bareme", { cartes: b.cartes, points: base.points, coef: c.coefDepuis ? t("carnet.coef_pgcd", { plus }) : M.fr(base.coef) })}</span>`;
  }).join("")}</div>`;
}
const PAGES: Record<string, () => string> = {
  cordees() {
    const { niveaux, stats } = E.run ?? { niveaux: {} as Record<string, number>, stats: { joues: {} as Record<string, number> } };
    return `<p>${tt("carnet.cordees")}</p>` + M.contenu.cordees.slice().reverse().map((c) => {
      const niv = niveaux[c.id] || 1, classe = M.contenu.programme.cordees.find((x) => x.id === c.id)?.classe, n = stats.joues[c.id];
      return `<div class="fiche-combo"><div class="fiche-combo-tete"><h3>${c.nom}</h3><span class="puce niv">${t("carnet.niveau", { n: niv })}</span>` +
        (classe ? `<span class="puce">${t("carnet.vu_en", { classe: nomClasse(classe) })}</span>` : "") + (n ? `<span class="puce">${t("carnet.jouee", { n })}</span>` : "") + "</div>" +
        `<div class="fiche-combo-corps"><div class="mini-cartes">${c.exemple.map((x) => htmlCarte({ n: x }, "", "div")).join("")}</div><p style="flex:1;min-width:180px">${typo(c.regle)}</p></div>${htmlBareme(c.id, niv)}</div>`;
    }).join("");
  },
  compagnons() {
    const { compagnons } = M.contenu, vu = (id: string) => profil.vus.includes(id);
    return `<p>${tt("carnet.compagnons", { vus: compagnons.filter((c) => vu(c.id)).length, classe: profil.classe && nomClasse(profil.classe) })}</p><div class="collection">` +
      compagnons.map((c) => (vu(c.id) ? htmlCompagnon(c.id, { classe: M.conseille(c.id, profil.classe) ? "conseille" : "" }) : inconnu(c.id, "inconnu r-" + c.rarete))).join("") + "</div>";
  },
  rivaux() {
    const { rivaux } = M.contenu;
    return `<p>${tt("carnet.rivaux", { battus: rivaux.filter((r) => profil.rivaux[r.id]).length })}</p><div class="collection">` +
      rivaux.map((r) => (profil.rivauxVus.includes(r.id) ? htmlRival(r.id, { battu: profil.rivaux[r.id] }) : inconnu(r.id, "rival inconnu"))).join("") + "</div>";
  },
  progres: htmlProgres,
  succes: htmlSucces,
  regles: htmlRegles,
};
function inconnu(id: string, classe: string): string {
  return `<div class="compagnon ${classe}">${D.portrait(id)}<span class="cnom">${t("carnet.inconnu")}</span></div>`;
}
export function ouvrirCarnet(onglet = "cordees"): void {
  ouvrir(`<div class="sur-titre">${t("carnet.sur_titre")}</div><h2>${t("carnet.titre")}</h2><div class="onglets">` +
    Object.keys(PAGES).map((id) => `<button class="onglet${id === onglet ? " actif" : ""}" type="button" data-action="onglet" data-onglet="${id}">${t("carnet.onglets." + id)}</button>`).join("") +
    "</div>" + PAGES[onglet]!(), { large: true });
}

export function ouvrirPaquet(): void {
  const { run } = E;
  if (!run) return;
  const pioche = run.manche ? run.manche.pioche : run.paquet.map((c) => c.uid);
  ouvrir(`<div class="sur-titre">${t("paquet.sur_titre", { n: run.paquet.length })}</div><h2>${t("paquet.titre")}</h2><p>${run.manche ? tt("paquet.pioche", { n: pioche.length }) : tt("paquet.texte")}</p>` +
    `<div class="grille-paquet" data-loupe="1">${run.paquet.slice().sort(parValeur).map((c) => htmlCarte(c, pioche.includes(c.uid) ? "" : "sortie")).join("")}</div>`, { large: true });
}

/** Où en est l'ascension : la carte, le rival du sommet, les pièces */
export function ouvrirParcours(): void {
  const { run } = E;
  if (!run) return;
  const etape = run.phase === "refuge" ? run.etape + 1 : run.etape, info = M.infoEtape(etape), id = info.infini ? M.rivalDe(run, etape) : run.rivaux[info.massif]!, r = id ? M.RIVAUX[id]! : null, meteo = r && info.sommet ? null : run.manche ? run.manche.meteo : M.meteoDe(run, etape);
  ouvrir(`<div class="sur-titre">${info.infini ? info.nomMassif : t("etape.sur_titre", { massif: info.nomMassif, n: etape + 1 })}</div><h2>${t("parcours.titre")}</h2>` +
    (info.infini ? "" : carteParcours(run.etape, run.rivaux)) + `<div class="lignes"><div><span>${t("parcours.pieces")}</span><b>${run.pieces} ${P}</b></div></div>` +
    (meteo ? `<div class="encart meteo-encart">${htmlMeteo(meteo)}</div>` : "") +
    (r ? `<button class="prochain-rival" type="button" data-rival="${r.id}">${medaillonRival(r.id)}<span><small>${t("parcours.au_sommet")}</small><b>${r.nom}</b><span>${typo(r.desc)}</span></span></button>` : ""));
}

export function ouvrirMenu(): void {
  const run = $("ecranJeu").hidden ? null : E.run, enJeu = run?.phase === "jeu" && !!run.manche && !E.occupe;
  const option = (texte: string, action: string, actif: boolean) =>
    `<div class="option-ligne"><span>${texte}</span><button class="pastille-btn${actif ? " actif" : ""}" type="button" data-action="${action}" aria-pressed="${actif}">${t(actif ? "menu.oui" : "menu.non")}</button></div>`;
  const volume = (quoi: Reglage, texte: string) => {
    const n = niveau(quoi), cran = (vers: number, signe: string, aide: string) => `<button class="pastille-btn" type="button" data-action="volume" data-quoi="${quoi}" data-n="${vers}" aria-label="${t(aide, { nom: texte })}"${vers < 0 || vers > NIVEAU_MAX ? " disabled" : ""}>${signe}</button>`;
    return `<div class="option-ligne"><span>${texte}</span><span class="volume">${cran(n - 1, "−", "menu.moins_fort")}<span class="crans" role="img" aria-label="${t("menu.niveau_son", { n, max: NIVEAU_MAX })}">${Array.from({ length: NIVEAU_MAX }, (_, i) => `<i${i < n ? ' class="plein"' : ""}></i>`).join("")}</span>${cran(n + 1, "+", "menu.plus_fort")}</span></div>`;
  };
  const b = (action: string, texte: string, classe = "second") => `<button class="btn ${classe}" type="button" data-action="${action}">${texte}</button>`;
  const tuile = (action: string, icone: string, texte: string) => `<button class="tuile" type="button" data-action="${action}">${D.icone(icone)}<span>${texte}</span></button>`;
  ouvrir(`<h2>${t("menu.titre")}</h2>` +
    (run ? `<div class="tuiles">${tuile("parcours", "sommet", t("parcours.titre"))}${tuile("carnet", "carnet", t("page.carnet"))}${tuile("paquet", "paquet", t("jeu.paquet"))}${enJeu ? tuile("loupe", "loupe", t(E.loupeActive ? "jeu.loupe_quitter" : "jeu.loupe")) : ""}</div>` : "") +
    option(t("menu.son"), "son", profil.son) + (profil.son ? volume("musique", t("menu.musique")) + volume("bruitages", t("menu.bruitages")) : "") +
    option(t("menu.vitesse"), "vitesse", !!profil.vite) + option(t("menu.guide"), "guide", profil.guide) + option(t("menu.definitions"), "definitions", !!profil.definitions) +
    (enJeu && cartesAnnotees() ? `<div class="encart legende">${t("jeu.reperes")}</div>` : "") +
    (run ? `<div class="encart sac">${htmlSac(run)}${run.classe ? " · " + nomClasse(run.classe) : ""}<br>${run.defi ? t("menu.defi") : `${t("menu.code", { code: run.code })}<br><small>${tt("menu.code_aide")}</small>`}</div>` : "") +
    `<div class="fenetre-pied colonne">${b("passeport", `${D.icone("tampon")} ${t("passeport.titre")}`)}${b("regles", t("menu.regles"))}${run ? b("titre", t("menu.titre_garder")) + b("abandonner", t("menu.abandonner"), "fantome") : ""}` +
    `<button class="lien" type="button" data-action="credits">${t("credits.titre")}</button></div>`, { garde: true });
}
export function changerVolume(quoi: Reglage, n: number): void {
  if (n < 0 || n > NIVEAU_MAX) return;
  reglerNiveau(quoi, n); sauverProfil(); ouvrirMenu();
  if (quoi === "bruitages") son("select");
}
/** Les images, les musiques et les sons viennent d'artistes qui les partagent : on les cite tous */
export function ouvrirCredits(): void {
  const { sources } = M.contenu.credits, sortes = [...new Set(sources.map((s) => s.pour))];
  ouvrir(`<h2>${t("credits.titre")}</h2><p>${tt("credits.texte")}</p>` + sortes.map((pour) => `<h3>${t("credits." + pour)}</h3><ul class="credits">${sources.filter((s) => s.pour === pour).map((s) =>
    `<li><a href="${s.url}" target="_blank" rel="noopener">${s.titre}</a> — ${s.auteur} <small>${s.licence}</small></li>`).join("")}</ul>`).join("") +
    `<div class="fenetre-pied"><button class="btn second" type="button" data-action="menu">${t("menu.titre")}</button></div>`);
}
export function demanderAbandon(): void {
  ouvrir(`<h2>${t("menu.abandon_titre")}</h2><p>${tt("menu.abandon_texte")}</p><div class="fenetre-pied"><button class="btn fantome" type="button" data-action="fermer">${t("menu.abandon_non")}</button>` +
    `<button class="btn" type="button" data-action="abandonner-oui">${t("menu.abandon_oui")}</button></div>`);
}
export function abandonner(): void {
  profil.record.etape = Math.max(profil.record.etape, E.run!.etape); sauverProfil();
  oublierPartie(); E.run = null; fermer(); ecran("titre");
}
export function basculerSon(): void {
  profil.son = !profil.son; sauverProfil();
  montrerSon();
  actualiserSons();
  if (profil.son) son("clic");
}
export function montrerSon(): void { $("btnSon").innerHTML = D.icone(profil.son ? "son" : "muet"); }
