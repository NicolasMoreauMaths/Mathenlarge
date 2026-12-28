/** Pourquoi une prévision est fausse : on cherche l'erreur classique qui y mène et le robot l'explique. Et les indices, qui montrent la méthode sans donner la réponse. */
import { type Frac, type P, AXES, ROTS, appliquer, egal, frac, fracEgal, fracTexte, homothetie, image, moins, nb, plus, surDroite } from "./geo.ts";
import { type Action, type Etat, type Unite, MACHINES, type Machine, imageDe, trouverRobot, unite } from "./regles.ts";

export const NOM_AXE = { v: "vertical", h: "horizontal", d: "en diagonale montante", a: "en diagonale descendante" } as const;
const pl = (n: number, mot = "case"): string => `${n} ${mot}${n > 1 ? "s" : ""}`;
/** « 3 cases vers la droite et 1 vers le haut » */
export function trajet(v: P): string { const l: string[] = []; if (v.x) l.push(`${pl(Math.abs(v.x))} vers la ${v.x > 0 ? "droite" : "gauche"}`); if (v.y) l.push(`${l.length ? Math.abs(v.y) : pl(Math.abs(v.y))} vers le ${v.y > 0 ? "haut" : "bas"}`); return l.join(" et ") || "aucun déplacement"; }
export const nomMachine = (u: Unite): string => (u.genre === "machine" ? MACHINES[u.type as Machine].nom : u.type);

/** « prevu » vaut null quand l'élève a répondu « hors du plan ». */
export function expliquer(e: Etat, a: Action, prevu: P | null): string {
  if (!("cible" in a)) return ""; const u = trouverRobot(e, a.robot)!, m = unite(e, a.cible)!, vrai = imageDe(e, a)!, nom = nomMachine(m), c = { x: u.x, y: u.y }, v = moins(m, c), dehors = Math.abs(vrai.x) > e.r || Math.abs(vrai.y) > e.r;
  if (!prevu) return `Elle restait sur le plan. Refais le trajet case par case : son image était dessus.`;
  const est = (q: P): boolean => egal(q, prevu); const fin = dehors ? " Ici, l'image sortait même du plan." : "";
  if (est(m) && !egal(vrai, m)) return a.robot === "miro" ? `Seuls les points posés sur l'axe ne bougent pas. Le ${nom} n'était pas dessus.${fin}` : `Tu as laissé le ${nom} sur place. Il n'y a que le centre qui ne bouge pas.${fin}`;
  switch (a.robot) {
    case "vecto": {
      const t = moins(a.vers, c), w = moins(prevu, m);
      if (est(a.vers)) return `Ça, c'est la case où moi j'atterris ! Le ${nom} part de sa case à lui et fait le même trajet : ${trajet(t)}.${fin}`;
      if (w.x === -t.x && w.y === -t.y) return `Bonne longueur, mais dans l'autre sens. J'avance de ${trajet(t)}, lui aussi.${fin}`;
      if (w.x === t.x) return `À l'horizontale, c'est bon. C'est à la verticale que ça coince : le trajet, c'est ${trajet(t)}.${fin}`;
      if (w.y === t.y) return `À la verticale, c'est bon. C'est à l'horizontale que ça coince : le trajet, c'est ${trajet(t)}.${fin}`;
      return `Compte mon trajet : ${trajet(t)}. Le ${nom} fait exactement le même, depuis sa case.${fin}`;
    }
    case "miro": {
      if (egal(vrai, m)) return `Le ${nom} était posé pile sur l'axe : il est sa propre image. Il ne bouge pas, seule son attaque se retourne.`;
      if (est(image(ROTS["180"]!, c, m))) return `Ça, c'est un demi-tour autour de moi. Dans une symétrie axiale, on traverse l'axe tout droit, à angle droit.${fin}`;
      for (const k of ["v", "h", "d", "a"] as const) if (k !== a.axe && est(image(AXES[k], c, m))) return `Ça marcherait avec un axe ${NOM_AXE[k]}. Le mien était ${NOM_AXE[a.axe]}.${fin}`;
      const w = moins(vrai, m), x = moins(prevu, m), aligne = w.x * x.y === w.y * x.x && (w.x * x.x + w.y * x.y) > 0;
      if (aligne) return `Bonne direction, mais pas la bonne distance. L'image est aussi loin de l'axe que le ${nom}, de l'autre côté.${fin}`;
      return `Va du ${nom} à l'axe, à angle droit, en comptant. Puis continue tout droit d'autant de l'autre côté.${fin}`;
    }
    case "pivo": {
      if (a.angle !== 180 && est(image(ROTS[String(-a.angle)]!, c, m))) return `Bon angle, mauvais sens ! ${a.angle > 0 ? "Le sens antihoraire, c'est le contraire des aiguilles d'une montre." : "Le sens horaire, c'est celui des aiguilles d'une montre."}${fin}`;
      if (a.angle !== 180 && est(image(ROTS["180"]!, c, m))) return `Ça, c'est un demi-tour, donc 180°. Un quart de tour, c'est 90° : un angle droit.${fin}`;
      if (a.angle === 180 && (est(image(ROTS["90"]!, c, m)) || est(image(ROTS["-90"]!, c, m)))) return `Ça, c'est un quart de tour. À 180°, l'image est pile en face, de l'autre côté de moi.${fin}`;
      const w = moins(prevu, c); if (w.x * w.x + w.y * w.y !== v.x * v.x + v.y * v.y) return `En tournant, on ne s'approche pas et on ne s'éloigne pas du centre. Le ${nom} est à ${trajet(v)} de moi. ${a.angle === 180 ? "Au bout d'un demi-tour, les deux sens s'inversent" : "Au bout d'un quart de tour, l'horizontal devient vertical, et l'inverse"}.${fin}`;
      return `Bonne distance, mais pas le bon angle. Imagine un ${a.angle === 180 ? "trait qui passe par moi" : "angle droit dont je suis le coin"}.${fin}`;
    }
    case "zoom": {
      const k = a.k, K = k === .5 ? "1/2" : k === -.5 ? "−1/2" : nb(k);
      if (est(plus(m, appliquer(homothetie(k), v))) && k > 1) return `Tu as compté à partir du ${nom}. On part toujours du CENTRE, donc de moi : ${K} fois la distance entre lui et moi.${fin}`;
      if (est(plus(c, appliquer(homothetie(-k), v)))) return k > 0 ? `Bonne distance, mais du mauvais côté. Avec un rapport positif, l'image reste du même côté que le ${nom}.${fin}` : `Bonne distance, mais un rapport NÉGATIF envoie l'image de l'autre côté de moi !${fin}`;
      if (est(plus(c, appliquer(homothetie(1 / k), v)))) return `Tu as fait le rapport ${k === 2 ? "1/2" : nb(1 / k)} ! Avec ${K}, ${Math.abs(k) > 1 ? "on s'éloigne du centre" : "on se rapproche du centre"}.${fin}`;
      const w = moins(prevu, c); if (w.x * v.y !== w.y * v.x) return `Moi, le ${nom} et son image, on est toujours ALIGNÉS. Multiplie les deux écarts, l'horizontal et le vertical, par ${K}.${fin}`;
      return `On est bien alignés, mais la distance n'est pas la bonne. Le ${nom} est à ${trajet(v)} de moi : multiplie tout par ${K}.${fin}`;
    }
  }
}
export function expliquerCompa(e: Etat, m: Unite, r2: number): string {
  const u = trouverRobot(e, "compa")!, x = Math.abs(m.x - u.x), y = Math.abs(m.y - u.y), d = x * x + y * y;
  if (x && y) {
    if (r2 === (x + y) ** 2 || r2 === x + y) return `Tu as additionné ${x} et ${y} directement. En ligne droite, c'est plus court que ça. On additionne les carrés : ${x}² + ${y}².`;
    if (r2 === 2 * x + 2 * y) return `Attention, ${x}² veut dire ${x} × ${x}, pas ${x} × 2.`;
    if (r2 === Math.abs(x * x - y * y)) return "Tu as soustrait. On cherche l'hypoténuse, le plus long côté : on additionne les deux carrés.";
    if (r2 === x * x || r2 === y * y) return `Il manque un côté du triangle. Il y a ${x} à l'horizontale ET ${y} à la verticale.`;
  } else if (r2 === x + y) return `Tu as écrit la distance. Sous la racine, il faut son carré : ${x + y} × ${x + y}.`;
  if (r2 * r2 === d) return `Tu as écrit la longueur elle-même. Sous la racine, il faut son carré.`;
  return `Compte les cases entre nous : ${x} à l'horizontale, ${y} à la verticale. ${x && y ? "Ce sont les deux côtés de l'angle droit. Le carré de l'hypoténuse, c'est la somme de leurs carrés." : "La distance se lit directement. Mets-la au carré."}`;
}
export function expliquerRayo(e: Etat, m: Unite, a: Frac, b: Frac): string {
  const u = trouverRobot(e, "rayo")!, va = frac(m.y - u.y, m.x - u.x), vb = frac(u.y * va.d - va.n * u.x, va.d), sens = va.n > 0 ? "monte" : "descend", lireA = "Pars de l'axe vertical, avance de 1 vers la droite, et compte de combien tu montes ou tu descends : c'est a.";
  if (fracEgal(a, vb) && fracEgal(b, va)) return "Tu as échangé les deux nombres. b est la hauteur où la droite coupe l'axe vertical. a est ce dont on monte quand on avance de 1.";
  if (fracEgal(a, va)) return fracEgal(b, frac(-vb.n, vb.d)) ? "a est bon. b a le mauvais signe : regarde si la droite coupe l'axe vertical au-dessus ou en dessous de 0." : b.n === u.y * b.d ? "a est bon. Mais b n'est pas ma hauteur à moi : c'est celle où la droite coupe l'axe vertical." : "a est bon. Pour b, lis la hauteur où la droite coupe l'axe vertical.";
  if (va.n && fracEgal(a, frac(-va.n, va.d))) return `${fracEgal(b, vb) ? "b est bon. " : ""}Regarde de gauche à droite : la droite ${sens}, donc a est ${va.n > 0 ? "positif" : "négatif"}.`;
  if (fracEgal(b, vb)) return Math.abs(m.x - u.x) > 1 && a.d === 1 && Math.abs(a.n) === Math.abs(m.y - u.y) ? "b est bon. Pour a, tu as compté jusqu'à la machine. Arrête-toi dès que tu as avancé de 1." : `b est bon. ${lireA}`;
  return `Commence par b : c'est la hauteur où la droite coupe l'axe vertical. Ensuite, de ce point, avance de 1 vers la droite : tu montes ou tu descends de a.`;
}
/** L'indice : la méthode, jamais la réponse. */
export function indice(robot: Action["robot"], reglage: { axe?: string; angle?: number; k?: number }): string {
  switch (robot) {
    case "vecto": return "La flèche bleue est mon trajet. Repars de la machine et recopie la même flèche : même direction, même sens, même longueur.";
    case "miro": return reglage.axe ? "Le trait en pointillé va de la machine à l'axe, à angle droit. Prolonge-le d'autant de l'autre côté." : "Choisis un axe. Il passera par moi.";
    case "pivo": return !reglage.angle ? "Choisis d'abord un angle. La machine tournera autour de moi, sans s'approcher ni s'éloigner." : reglage.angle === 180 ? "Un demi-tour : l'image est à l'opposé de la machine, à la même distance de moi." : "Le L en pointillé va de moi à la machine. Fais tourner ce L d'un quart de tour, en gardant son coin attaché à moi.";
    case "zoom": return reglage.k ? "L'image est sur la ligne en pointillé. Compte l'écart horizontal et l'écart vertical entre la machine et moi, puis multiplie les deux par le rapport." : "Choisis un rapport : plus grand que 1, ça éloigne ; plus petit que 1, ça rapproche.";
    case "compa": return "Voilà le triangle rectangle. Compte les cases de ses deux petits côtés. Le carré de l'hypoténuse est la somme de leurs carrés.";
    case "rayo": return "D'abord b : le point vert, là où la droite coupe l'axe vertical. Puis a : de ce point, on avance de 1 vers la droite, et on compte de combien on monte (a positif) ou on descend (a négatif).";
  }
}
