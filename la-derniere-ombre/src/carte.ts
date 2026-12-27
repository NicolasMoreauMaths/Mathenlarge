import { PIECES, PORTES } from "./plan.ts";
import type { Dessin, Etape } from "./enigmes.ts";
import { picto } from "./dessins.ts";
import type { NomPapier } from "./textes.ts";

/** Le plan d'évacuation du collège : où l'on est, où sont les pièces, et les dessins déjà trouvés. Téléphone couché, le fond du collège est à droite ; debout, il est en haut. */
export function dessinerPlan(q: { debout: boolean; x: number; z: number; cap: number; etape: Etape; trouves: readonly NomPapier[] }): string {
  const u = (x: number, z: number): [number, number] => (q.debout ? [(x + 18.4) * 10, (z + 73) * 10] : [(8 - z) * 10, (x + 18.4) * 10]), s: string[] = [];
  const rect = (x0: number, x1: number, z0: number, z1: number, c: string) => { const [a, b] = u(x0, z0), [d, e] = u(x1, z1); s.push(`<rect x="${Math.min(a, d)}" y="${Math.min(b, e)}" width="${Math.abs(a - d)}" height="${Math.abs(b - e)}" class="${c}"/>`); }, mot = (x: number, z: number, t: string, c = "", dy = 6) => { const [a, b] = u(x, z); s.push(`<text x="${a}" y="${b + dy}" class="${c}">${t}</text>`); };
  for (const p of Object.values(PIECES)) rect(p.x0, p.x1, p.z0, p.z1, `piece${q.x >= p.x0 - .2 && q.x <= p.x1 + .2 && q.z <= p.z0 + .2 && q.z >= p.z1 - .2 ? " ici" : ""}`);
  for (const p of Object.values(PORTES)) if (p.axe === "x") rect(p.x - .4, p.x + .4, p.z + p.demi, p.z - p.demi, "porte"); else rect(p.x - p.demi, p.x + p.demi, p.z + .4, p.z - .4, "porte");
  const L = q.debout ? { classe: [-7.7, 1, "Classe"], hall: [0, -31.2, "Hall"], labo: [-12.4, -31.3, "Labo de SVT"], cdi: [13.4, -31.3, "CDI"], local: [11.6, -19, "Local électrique"], couloir: [6.6, -8, "Couloir"], fond: [-.6, -63, "Passage de sortie"] } as const : { classe: [-7.7, 1, "Classe"], hall: [0, -31.2, "Hall"], labo: [-12.4, -31.3, "Labo de SVT"], cdi: [13.4, -31.3, "CDI"], local: [8.6, -17, "Local électrique"], couloir: [0, -8, "Couloir"], fond: [11.4, -61, "Passage de sortie"] } as const; for (const [x, z, t] of Object.values(L)) mot(x, z, t);
  const D: Record<Dessin, readonly [number, number]> = q.debout ? { main: [-12.4, -34.4], cle: [13.4, -34.4], bougie: [0, -21], crane: [-7.7, -2] } : { main: [-15.4, -31.3], cle: [16.6, -31.3], bougie: [0, -21], crane: [-10.8, 1] }; const cherche = q.etape === "symboles";
  if (cherche) for (const d of Object.keys(D) as Dessin[]) { const [x, z] = D[d]; if (q.trouves.includes(d)) { const [a, b] = u(x, z); s.push(`<foreignObject x="${a - 14}" y="${b - 14}" width="28" height="28"><span xmlns="http://www.w3.org/1999/xhtml" class="trouve">${picto(d)}</span></foreignObject>`); } else mot(x, z, "?", "reste", 10); }
  const [mx, my] = u(q.x, q.z); s.push(`<g transform="translate(${mx} ${my}) rotate(${-q.cap * 180 / Math.PI - (q.debout ? 90 : 0)})"><circle r="15" class="halo"/><path d="M15 0 L-10 -10 L-5 0 L-10 10 Z" class="moi"/></g>`);
  const reste = cherche && (Object.keys(D) as Dessin[]).some((d) => !q.trouves.includes(d)); return `<svg class="plan${q.debout ? " debout" : ""}" viewBox="${q.debout ? "0 0 385 810" : "0 0 810 385"}" role="img" aria-label="Plan du collège">${s.join("")}</svg><p class="legende">La flèche, c'est toi.${reste ? " Un point d'interrogation : un dessin à trouver avec la lampe violette." : ""}</p>`;
}
