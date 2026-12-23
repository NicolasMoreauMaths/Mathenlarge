// Les briques d'affichage : carte, compagnon, rival, et leurs fiches détaillées.
import { D, E, M, R, t, tt, typo } from "./contexte.ts";
import { famille } from "./habillage.ts";
import { ouvrirFiche } from "./page.ts";
import { nomClasse } from "./progression.ts";
import { profil } from "./sauvegarde.ts";
import { son } from "./sons.ts";
import type { Carte } from "../engine/types.ts";

/** Les conseils après chaque cordée sont-ils actifs ? */
export function guideActif(): boolean { return !!E.run && profil.guide && M.DIFFICULTES[E.run.difficulte]!.guide; }
/** Écrit-on « premier », « carré » sur les cartes ? */
export function cartesAnnotees(): boolean {
  const { run } = E;
  return !!run && M.DIFFICULTES[run.difficulte]!.annote && !(run.manche && run.phase === "jeu" && M.rivalActif(run).aveugle);
}

export function htmlCarte(c: { n: number; bonus?: string | null; uid?: number }, classes = "", balise = "button", annote = false): string {
  const b = c.bonus ? M.BONUS_CARTE[c.bonus] : null, e = annote ? M.reperes(c.n)[0] : null;
  return `<${balise}${balise === "button" ? ' type="button"' : ""} class="carte fam-${famille(c.n)}${c.n > 99 ? " long" : ""}${c.bonus ? " b-" + c.bonus : ""}${classes ? " " + classes : ""}"${c.uid ? ` data-uid="${c.uid}"` : ""} data-n="${c.n}"` +
    ` aria-label="${t("carte.aide", { n: c.n })}${b ? ", " + b.nom.toLowerCase() : ""}${e ? ", " + e.nom : ""}">` +
    `<span class="num">${c.n}</span>` +
    (b ? `<span class="gemme">${D.icone(b.icone)}</span>` : "") + (e ? `<span class="etiq e-${e.style}">${e.texte}</span>` : "") + `</${balise}>`;
}

export function htmlCompagnon(id: string, o: { classe?: string; fin?: string | null | undefined; slot?: number; offre?: number } = {}): string {
  const d = M.COMPAGNONS[id]!, fin = o.fin ? M.FINITIONS[o.fin] : null;
  return `<button type="button" class="compagnon r-${d.rarete}${fin ? " f-" + fin.id : ""}${o.classe ? " " + o.classe : ""}" data-comp="${id}"` +
    (o.slot != null ? ` data-slot="${o.slot}"` : "") + (o.offre != null ? ` data-offre="${o.offre}"` : "") +
    ` aria-label="${d.nom}${fin ? ", " + M.nomFinition(id, fin.id).toLowerCase() : ""}">${D.portrait(id)}<span class="cnom">${d.nomCourt ?? d.nom}</span>` +
    (fin ? `<span class="finition">${D.icone(fin.icone)}</span>` : "") + "</button>";
}
export function htmlFinition(id: string, fin: string): string {
  const d = M.FINITIONS[fin];
  return d ? `<span class="puce-fin f-${fin}">${D.icone(d.icone)} ${M.nomFinition(id, fin)}</span> ${typo(d.effet)}.` : "";
}

export function htmlRival(id: string, o: { classe?: string; battu?: number | undefined } = {}): string {
  const r = M.RIVAUX[id]!;
  return `<button type="button" class="compagnon rival${o.classe ? " " + o.classe : ""}" data-rival="${id}" aria-label="${r.nom}">${D.portrait(id)}<span class="cnom">${r.nomCourt ?? r.nom}</span>` +
    (o.battu ? `<i class="battu" title="${t("rival.deja_battu")}">${D.icone("drapeau")}</i>` : "") + "</button>";
}
export function medaillonRival(id: string): string { return `<span class="medaillon rival">${D.portrait(id)}</span>`; }
export function discipline(id: string) { return M.contenu.disciplines.find((x) => x.id === M.RIVAUX[id]!.discipline)!; }
export function bulle(id: string): string { return `<div class="bulle">${tt("commun.replique", { texte: M.RIVAUX[id]!.replique })}</div>`; }
/** La météo d'une étape à venir : « Météo : Verglas — … » */
export function htmlMeteo(id: string): string {
  const w = M.METEOS[id]!;
  return `${D.icone(w.icone)} <b>${t("commun.meteo", { nom: w.nom })}</b> — ${typo(w.desc)}`;
}

/** La loupe : fiche d'identité d'un nombre */
export function ouvrirLoupe(n: number, uid?: number): void {
  const id = M.identite(n), c: Pick<Carte, "n" | "bonus"> = (uid && E.run && M.carte(E.run, uid)) || { n, bonus: null };
  const b = c.bonus ? M.BONUS_CARTE[c.bonus] : null, def = (nom: string, valeur: string) => `<dt>${nom}</dt><dd>${valeur}</dd>`;
  ouvrirFiche(`<div class="sur-titre">${t("carte.fiche")}</div><h2>${t("carte.titre", { n })}</h2><div class="identite">${htmlCarte({ n, bonus: c.bonus }, "", "div")}<dl>` +
    def(t("carte.nature"), id.proprietes.join(" · ")) + def(t("carte.decomposition"), id.decomposition) +
    def(t("carte.diviseurs", { n: id.diviseurs.length }), id.diviseurs.join(", ")) +
    def(t("carte.tables"), id.tables.length ? t("carte.dans_tables", { tables: id.tables }) : t("carte.sans_table")) +
    (b ? def(t("carte.bonus", { nom: b.nom.toLowerCase() }), b.effet) : "") + "</dl></div>" +
    (n === 1 ? `<div class="encart">${tt("carte.un")}</div>` : ""));
  son("clic");
}

/** slot : sa place dans l'équipe ; offre : sa place dans la boutique */
export function ouvrirCompagnon(id: string, o: { slot?: number | null; offre?: number | null } = {}): void {
  const run = E.run!, d = M.COMPAGNONS[id]!, { slot, offre } = o, engage = slot != null ? run.compagnons[slot]! : null;
  const fin = engage ? engage.fin : offre != null ? run.refuge?.fins?.[offre] : null;
  let h = `<div class="sur-titre" style="color:var(--${d.rarete})">${t("compagnon.sur_titre", { rarete: M.RARETES[d.rarete]!.nom })}</div><h2>${d.nom}</h2>` +
    `<div class="identite grand-portrait">${htmlCompagnon(id, { classe: "vitrine", fin })}<dl><dt>${t("compagnon.effet")}</dt><dd>${typo(d.effet)}</dd>`;
  if (fin) h += `<dt>${t("compagnon.finition")}</dt><dd>${htmlFinition(id, fin)}</dd>`;
  if (slot === 0 && run.phase === "jeu" && run.manche && M.rivalActif(run).endort) h += `<dd class="alerte-ligne" style="margin-top:4px">${t("compagnon.endormi")}</dd>`;
  if (engage && d.compteur) h += `<dd style="margin-top:4px">${typo(M.effetDynamique(engage))}</dd>`;
  if (engage && d.copie) {
    const e = M.effectif(run.compagnons, slot!);
    h += `<dd style="margin-top:4px">${e ? t("compagnon.copie", { nom: e.def.nom }) : t("compagnon.copie_personne")}</dd>`;
  }
  if (d.notion) h += `<dt>${t("compagnon.cote_maths")}</dt><dd>${tt("compagnon.notion", { notion: d.notion, classes: d.classes.map(nomClasse) })}</dd>`;
  h += `</dl></div><div class="encart histoire">${typo(d.histoire)}</div><div class="fenetre-pied">`;
  if (engage && !E.occupe) {
    const action = (nom: string, classe: string, texte: string, inactif = false) => `<button class="btn fin ${classe}" type="button" data-action="${nom}" data-slot="${slot}"${inactif ? " disabled" : ""}>${texte}</button>`;
    h += action("gauche", "fantome", t("compagnon.deplacer_gauche"), slot === 0) + action("droite", "fantome", t("compagnon.deplacer_droite"), slot! >= run.compagnons.length - 1) +
      action("vendre", "second", t("compagnon.se_separer", { prix: M.prixRevente(id, fin) }));
  }
  if (offre != null) h += boutonRecruter(offre, fin);
  if (engage && !E.occupe && run.compagnons.length > 1) h += `<p class="astuce-ligne" style="flex-basis:100%;text-align:center;margin:0">${t("compagnon.glisser")}</p>`;
  ouvrirFiche(h + "</div>");
  son("clic");
}
export function boutonRecruter(offre: number, fin?: string | null): string {
  const run = E.run!, prix = M.prixCompagnon(run, offre), plein = !(fin && M.FINITIONS[fin]?.sansPlace) && M.placesPrises(run) >= R.partie.maxCompagnons;
  return `<button class="btn fin" type="button" data-action="recruter" data-idx="${offre}"${plein || run.pieces < prix ? " disabled" : ""}>` +
    `${plein ? t("commun.equipe_complete") : t("commun.recruter", { prix })}</button>`;
}

export function ouvrirRival(id: string): void {
  const r = M.RIVAUX[id]!, n = profil.rivaux[id] || 0;
  ouvrirFiche(`<div class="sur-titre rival-titre">${t("rival.sur_titre", { discipline: discipline(id).nom })}</div><h2>${r.nom}</h2>` +
    `<div class="identite grand-portrait">${htmlRival(id, { classe: "vitrine" })}<dl><dt>${t("rival.defi")}</dt><dd><b>${r.defi}</b></dd><dd>${typo(r.desc)}</dd>` +
    `<dt>${t("rival.duels")}</dt><dd>${n ? t(r.femme ? "rival.battue" : "rival.battu", { n }) : t(r.femme ? "rival.pas_battue" : "rival.pas_battu")}</dd></dl></div>` +
    bulle(id) + `<div class="encart histoire">${n ? typo(r.histoire) : tt("rival.a_decouvrir")}</div>`);
  son("clic");
}
