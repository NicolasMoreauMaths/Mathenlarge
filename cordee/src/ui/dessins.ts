// Assemble les visages et les pictogrammes décrits dans src/data/dessins/.
import type { Dessins, Personnage, Trace } from "../schemas/dessins.ts";
import { formule, remplir } from "../engine/formule.ts";
import type { Env } from "../engine/formule.ts";

function melange(hex: string, vers: number, k: number): string {
  const a = parseInt(hex.slice(1), 16);
  const c = (d: number) => { const x = (a >> d) & 255, y = (vers >> d) & 255; return Math.round(x + (y - x) * k); };
  return "#" + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
}
const NUIT = 0x1a1230, BLANC = 0xffffff;
const fonce = (hex: string, k: number) => melange(hex, NUIT, k);
const clair = (hex: string, k: number) => melange(hex, BLANC, k);
/** La place du visage seul dans le repère des portraits : coiffures et chapeaux compris */
const CADRE_TETE = { x: -10, y: -14, l: 120, h: 114 };

/** adresse : où trouver une image du jeu */
export function creerDessins(d: Dessins, adresse: (chemin: string) => string) {
  const base: Env = { fonce, clair };
  function tracer(t: Trace | undefined, env: Env): string {
    if (!t) return "";
    if (typeof t === "string") return remplir(t, env);
    return t.map((m) => (typeof m === "string" ? remplir(m, env) : tracer(formule(m.si)(env) ? m.alors : m.sinon, env))).join("");
  }

  /* ── Personnages ── */
  const { palettes, personnages, gardien: GARDIEN } = d.personnages;
  /** Le dessin d'un personnage, sans la balise <svg> (repère 0 3 100 98) ; visageSeul : sans le buste, pour les grimpeurs */
  function dessinPerso(p: Personnage, visageSeul = false): string {
    const peau = palettes.peaux[p.peau]!, poil = palettes.poils[p.poil]!, chapeau = p.chapeau ? d.chapeaux[p.chapeau] : null;
    const coiffure = d.coiffures[p.coiffure], tenue = visageSeul ? null : d.tenues[p.tenue], barbe = p.barbe ? d.barbes[p.barbe] : null;
    const env: Env = {
      ...base, ...p, peau: peau.teinte, poil: poil.teinte, sourcil: palettes.poils[poil.sourcils ?? p.poil]!.teinte, levres: p.femme ? palettes.levresFemme : peau.levres,
      barbe_teinte: palettes.poils[p.poilBarbe ?? p.poil]!.teinte, chapeau_teinte: p.couleurChapeau ?? chapeau?.teinte,
    };
    const t = (x: Trace | undefined) => tracer(x, env), bouche = t(d.visage.bouche), poils = t(barbe?.trace);
    return t(coiffure?.dos) + t(chapeau?.dos) + t(tenue?.dos) + (visageSeul ? "" : t(d.visage.cou)) + t(tenue?.devant) + t(d.visage.tete) + t(d.visage.visage) +
      (barbe?.surLaBouche ? bouche + poils : poils + bouche) + t(coiffure?.devant) + t(chapeau?.devant) + (p.accessoire ? t(d.accessoires[p.accessoire]) : "") +
      (p.objet && !visageSeul ? `<g transform="translate(77 84)">${t(d.objets[p.objet])}</g>` : "");
  }
  function portraitDe(p: Personnage): string { return `<svg class="portrait" viewBox="0 3 100 98" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${dessinPerso(p)}</svg>`; }
  function portrait(id: string): string { return personnages[id] ? portraitDe(personnages[id]) : ""; }
  /** Un visage seul, comme image à part entière */
  function tete(id: string): string { const { x, y, l, h } = CADRE_TETE; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${l} ${h}" width="${l * 3}" height="${h * 3}">${dessinPerso(personnages[id]!, true)}</svg>`; }
  function couleurs(id: string): { peau: string; habit: string; femme: boolean } { const p = personnages[id]!; return { peau: palettes.peaux[p.peau]!.teinte, habit: p.teinte, femme: !!p.femme }; }
  function gardien(): string { return portraitDe(GARDIEN); }

  /* ── Pictogrammes ── */
  function icone(nom: string, classe?: string): string {
    const i = d.icones[nom], plus = classe ? " " + classe : "";
    if (!i) return "";
    if ("image" in i) return `<img class="ico ico-${nom}${plus}" src="${adresse("objets/" + i.image)}" alt="" aria-hidden="true">`;
    return `<svg class="ico${plus}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${i.trace}</svg>`;
  }

  return { portrait, gardien, icone, tete, couleurs, CADRE_TETE };
}
export type Dessinateur = ReturnType<typeof creerDessins>;
