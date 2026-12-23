// Assemble les dessins décrits dans src/data/dessins/ (aucune image).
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
/** Une couleur plutôt rouge ou orange */
function chaud(hex: string): boolean {
  const v = parseInt(hex.slice(1), 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255;
  return r > g + 45 && r > b + 60;
}

export function creerDessins(d: Dessins, options: { paquetParDefaut: string; duels: boolean[]; legendeCarte: string }) {
  const base: Env = { fonce, clair, grimpeur };
  function tracer(t: Trace | undefined, env: Env): string {
    if (!t) return "";
    if (typeof t === "string") return remplir(t, env);
    return t.map((m) => (typeof m === "string" ? remplir(m, env) : tracer(formule(m.si)(env) ? m.alors : m.sinon, env))).join("");
  }

  /* ── Personnages ── */
  const { palettes, personnages, gardien: GARDIEN } = d.personnages;
  /** Le dessin d'un personnage, sans la balise <svg> (repère 0 3 100 98) */
  function dessinPerso(p: Personnage): string {
    const peau = palettes.peaux[p.peau]!, poil = palettes.poils[p.poil]!, chapeau = p.chapeau ? d.chapeaux[p.chapeau] : null;
    const coiffure = d.coiffures[p.coiffure], tenue = d.tenues[p.tenue], barbe = p.barbe ? d.barbes[p.barbe] : null;
    const env: Env = {
      ...base, ...p, peau: peau.teinte, poil: poil.teinte, sourcil: palettes.poils[poil.sourcils ?? p.poil]!.teinte, levres: p.femme ? palettes.levresFemme : peau.levres,
      barbe_teinte: palettes.poils[p.poilBarbe ?? p.poil]!.teinte, chapeau_teinte: p.couleurChapeau ?? chapeau?.teinte,
    };
    const t = (x: Trace | undefined) => tracer(x, env), bouche = t(d.visage.bouche), poils = t(barbe?.trace);
    return t(coiffure?.dos) + t(chapeau?.dos) + t(tenue?.dos) + t(d.visage.cou) + t(tenue?.devant) + t(d.visage.tete) + t(d.visage.visage) +
      (barbe?.surLaBouche ? bouche + poils : poils + bouche) + t(coiffure?.devant) + t(chapeau?.devant) + (p.accessoire ? t(d.accessoires[p.accessoire]) : "") +
      (p.objet ? `<g transform="translate(77 84)">${t(d.objets[p.objet])}</g>` : "");
  }
  function portraitDe(p: Personnage): string { return `<svg class="portrait" viewBox="0 3 100 98" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${dessinPerso(p)}</svg>`; }
  function portrait(id: string): string { return personnages[id] ? portraitDe(personnages[id]) : ""; }
  function gardien(): string { return portraitDe(GARDIEN); }

  /* ── Pictogrammes ── */
  function icone(nom: string, classe?: string): string {
    const i = d.icones[nom], plus = classe ? " " + classe : "";
    if (!i) return "";
    if (i.enCouleurs) return `<svg class="ico ico-${nom}${plus}" viewBox="0 0 24 24" aria-hidden="true">${i.trace}</svg>`;
    return `<svg class="ico${plus}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${i.trace}</svg>`;
  }

  /* ── Grimpeurs : (0, 0) est le sol sous leurs pieds ── */
  function grimpeur(teinte: string, x: number, y: number, echelle: number, pose: string): string {
    const g = d.grimpeurs, env = { ...base, teinte, echarpe: chaud(teinte) ? g.echarpes.surTeinteChaude : g.echarpes.sinon };
    return `<g class="grimpeur" transform="translate(${x} ${y}) scale(${echelle})">${remplir(g.poses[pose] ?? "", env)}</g>`;
  }
  function decorCordee(): string { return remplir(d.scenes.decorCordee, base); }
  function refuge(): string {
    const { viewBox, trace } = d.scenes.refuge;
    return `<svg class="vignette-refuge" viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${remplir(trace, base)}</svg>`;
  }

  /* ── Dos des paquets ── */
  function paquetArt(id: string): string {
    const a = d.paquets.emblemes[id] ?? d.paquets.emblemes[options.paquetParDefaut]!, env = { ...base, teinte: a.teinte };
    return `<svg class="paquet-art" viewBox="0 0 80 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${remplir(d.paquets.dos, { ...env, embleme: a.embleme })}</svg>`;
  }

  /* ── Carte du parcours ── */
  let numeroCarte = 0;
  /** rivaux (facultatif) : ceux qui attendent aux sommets, un par massif */
  function carteParcours(etape: number, rivaux?: string[] | null): string {
    const c = d.carte, { teintes, sol } = c, id = "cp" + ++numeroCarte, pts: { x: number; y: number; massif: number; sommet: boolean }[] = [];
    let s = `<svg class="carte-parcours" viewBox="0 -${c.ciel} ${c.largeur} ${c.hauteur + c.ciel}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${options.legendeCarte}">` +
      `<defs><clipPath id="${id}"><circle r="10.500"/></clipPath></defs>${c.fond}`;
    c.montagnes.forEach(({ x, y, teinte, demiLargeur: l, neige: { hauteur: n, demiLargeur: e } }, massif) => {
      const h = sol - y;
      s += `<path d="M${x - l} ${sol}L${x} ${y}L${x + l} ${sol}Z" fill="${teinte}"/>` +
        `<path d="M${x} ${y}L${x + l} ${sol}H${x + l * 0.16}L${x + l * 0.07} ${y + h * 0.5}Z" fill="#141127" opacity=".22"/>` + // face à l'ombre
        `<path d="M${x - l * 0.56} ${sol}L${x - l * 0.34} ${sol - h * 0.34}L${x - l * 0.2} ${sol}Z" fill="#fff" opacity=".06"/>` + // relief
        `<path d="M${x} ${y}L${x - e} ${y + n}l${e * 0.38}-${n * 0.22} ${e * 0.36} ${n * 0.36} ${e * 0.42}-${n * 0.34} ${e * 0.4} ${n * 0.4} ${e * 0.42}-${n * 0.2}Z" fill="#fff" opacity=".92"/>` +
        `<path d="M${x} ${y}L${x + e * 0.96} ${y + n}l-${e * 0.42}-${n * 0.2}-${e * 0.4} ${n * 0.4}Z" fill="#c9d3f0" opacity=".9"/>`;
      c.etapes.forEach((p, i) => pts.push({ x: x - l * p.x, y: sol - h * p.y, massif, sommet: !!options.duels[i] }));
    });
    s += c.premierPlan;
    /** Le sentier jusqu'à l'étape a ; il redescend dans la vallée après chaque sommet */
    const sentier = (a: number) => {
      let t = `M${c.depart[0].toFixed(1)} ${c.depart[1].toFixed(1)}`;
      for (let k = 0; k <= a; k++) {
        const q = pts[k]!;
        t += ` L${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
        if (q.sommet && k < a) t += ` L${((q.x + pts[k + 1]!.x) / 2).toFixed(1)} ${sol - 6}`;
      }
      return t;
    };
    const ici = Math.min(etape, pts.length - 1);
    s += `<path d="${sentier(pts.length - 1)}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2.200" stroke-dasharray=".1 5.500" stroke-linecap="round"/>`;
    if (ici >= 0) s += `<path d="${sentier(ici)}" fill="none" stroke="${teintes.enCours}" stroke-opacity=".8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    pts.forEach(({ x, y, massif, sommet }, k) => {
      const fait = k < etape, la = k === etape, drapeau = fait ? teintes.franchie : la ? teintes.enCours : teintes.drapeau, rival = rivaux?.[massif];
      if (sommet) {
        s += `<path d="M${x} ${y - 1}v-14" stroke="#f6efe4" stroke-width="1.600" stroke-linecap="round"/><path d="M${x} ${y - 15}q5 -1.500 9.500 1.500q-4.500 3-9.500 4.500Z" fill="${drapeau}"/>`;
        if (rival && personnages[rival]) {
          s += `<g transform="translate(${x + 23} ${y - 3})">${la ? `<circle r="15" fill="${teintes.enCours}" opacity=".2"/>` : ""}` +
            `<circle r="11.500" fill="${teintes.trait}"/><circle r="10.500" fill="${fait ? teintes.aVenir : teintes.medaillon}"/>` +
            `<g clip-path="url(#${id})"${fait ? ' opacity=".45"' : ""}><svg x="-10.500" y="-10.500" width="21" height="21" viewBox="0 3 100 98">${dessinPerso(personnages[rival])}</svg></g>` +
            `<circle r="10.900" fill="none" stroke="${drapeau}" stroke-width="${la ? 2 : 1.5}"/>` +
            (fait ? `<circle cx="8" cy="8" r="4.300" fill="${teintes.franchie}" stroke="${teintes.trait}" stroke-width="1"/><path d="M6 8l1.500 1.500 2.800-3" fill="none" stroke="${teintes.trait}" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round"/>` : "") + "</g>";
        }
      }
      if (la) s += `<circle cx="${x}" cy="${y}" r="9.500" fill="${teintes.enCours}" opacity=".22"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${la ? 5.6 : 4.3}" fill="${fait ? teintes.franchie : la ? teintes.enCours : teintes.aVenir}" stroke="${teintes.trait}" stroke-width="1.800"/>`;
      if (fait) s += `<path d="M${x - 1.9} ${y}l1.400 1.400 2.500-2.800" fill="none" stroke="${teintes.trait}" stroke-width="1.200" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    // le grimpeur ; au sommet, il se tient sur l'arête, juste à gauche du drapeau
    const q = pts[ici]!, g = c.grimpeur, m = c.montagnes[q.massif]!;
    s += q.sommet ? grimpeur(g.teinte, q.x - 15, q.y - 5 + 15 * ((sol - m.y) / m.demiLargeur), g.echelle, etape >= pts.length ? "victoire" : "grimpe") : grimpeur(g.teinte, q.x - 1, q.y - 6, g.echelle, "grimpe");
    return s + "</svg>";
  }

  return { portrait, gardien, icone, grimpeur, decorCordee, carteParcours, refuge, paquetArt };
}
export type Dessinateur = ReturnType<typeof creerDessins>;
