// Les images qui racontent l'ascension : la carte des massifs et les paquets de départ.
import { D, M, R, t } from "./contexte.ts";
import { htmlCarte } from "./briques.ts";
import { tracer } from "./chemin.ts";
import { adresse } from "./habillage.ts";
import { imagePose, MENEUR, poseDe } from "./personnages.ts";
import type { Paquet } from "../schemas/cartes.ts";

const H = M.contenu.decors, V = H.vignettes, { massifs, etapes } = R.parcours;

/** Les massifs côte à côte, vus dans les vrais paysages. rivaux : ceux qui attendent aux sommets, un par massif */
export function carteParcours(etape: number, rivaux: string[]): string {
  const pourcent = (v: number) => (v * 100).toFixed(1) + "%", tout = etape >= massifs.length * etapes.length;
  return `<div class="carte-parcours" role="img" aria-label="${t("jeu.carte_parcours")}">` + massifs.map((m, massif) => {
    const sentier = tracer(H.scenes.find((s) => s.id === m.decor)!), rang = etape - massif * etapes.length, etat = rang >= etapes.length ? "franchi" : rang >= 0 ? "ici" : "a-venir";
    const lieu = (avancee: number) => { const { x, y } = sentier.lieu(sentier.distance(avancee)); return `left:${pourcent((x - V.x) / V.largeur)};top:${pourcent((y - V.y) / V.hauteur)}`; };
    const camps = etapes.map((_, i) => `<i class="camp${i < rang ? " fait" : i === rang ? " en-cours" : ""}" style="${lieu((i + 1) / etapes.length)}"></i>`).join("");
    const meneur = etat === "ici" ? `<span class="ou" style="${lieu(rang / etapes.length)}">${imagePose(MENEUR, poseDe("marche", 0))}</span>` : tout && massif === massifs.length - 1 ? `<span class="ou" style="${lieu(1)}">${imagePose(MENEUR, poseDe("joie", 0))}</span>` : "";
    return `<div class="massif ${etat}" style="aspect-ratio:${V.largeur}/${V.hauteur};background-image:url('${adresse(`decors/${m.decor}/vignette`)}')">${camps}${meneur}` +
      `<span class="medaillon rival">${D.portrait(rivaux[massif]!)}</span>${etat === "franchi" ? `<i class="conquis" style="${lieu(1)}"></i>` : ""}</div>`;
  }).join("") + "</div>";
}

/** Un paquet de départ : quelques-unes de ses vraies cartes, en éventail */
export function eventail({ vitrine: { cartes, icone } }: Paquet): string {
  const milieu = (cartes.length - 1) / 2;
  return `<span class="eventail" style="--ecart:${(R.accueil.eventail / cartes.length).toFixed(1)}px">${cartes.map((c, i) => `<span style="--r:${i - milieu}">${htmlCarte(typeof c === "number" ? { n: c } : c, "", "span")}</span>`).join("")}${icone ? `<i class="embleme">${D.icone(icone)}</i>` : ""}</span>`;
}
export function vignetteRefuge(): string { return `<img class="vignette-refuge" src="${adresse("objets/" + H.objets.refuge)}" alt="">`; }
