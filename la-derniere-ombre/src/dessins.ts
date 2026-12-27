import type { Morceau, Symbole } from "./enigmes.ts";

/** Les dessins des énigmes, dans une case de 24 × 24 : les mêmes sur les murs, les papiers et le téléphone. */
export const TRACES: Record<Symbole, string> = {
  lune: "M15.5 2.2A10 10 0 1 0 21.8 15 8.2 8.2 0 0 1 15.5 2.2Z",
  etoile: "M12 1.5l3.1 6.9 7.4.8-5.5 5 1.5 7.4L12 17.9l-6.5 3.7L7 14.2l-5.5-5 7.4-.8Z",
  oeil: "M1 12C5 5.6 19 5.6 23 12 19 18.4 5 18.4 1 12ZM12 7.6A4.4 4.4 0 1 0 12 16.4 4.4 4.4 0 0 0 12 7.6ZM12 10.2A1.8 1.8 0 1 1 12 13.8 1.8 1.8 0 0 1 12 10.2Z",
  main: "M6 23C5 19 1.6 16 1 13.4c-.2-1.6 1.600-2 2.700-.8L6 15V4.600c0-1.900 2.500-1.900 2.600 0L8.900 11l.4-8.300c.1-1.900 2.500-1.900 2.600 0L12.200 11l.8-7.300c.2-1.800 2.600-1.600 2.500.2L15.200 11.600l1.500-4.500c.6-1.600 2.700-1 2.400.6C18.200 13 19 18 16.500 23Z",
  cle: "M7.500 5.500A6.500 6.500 0 1 0 13.700 14H16v3h3v-3h1.500v2.200H23V10H13.700A6.500 6.500 0 0 0 7.500 5.500ZM7 9.300A2.700 2.700 0 1 1 7 14.700 2.700 2.700 0 0 1 7 9.300Z",
  bougie: "M12 .8C14.600 4 15.200 5.600 15.200 7a3.200 3.200 0 0 1-6.400 0C8.800 5.600 9.400 4 12 .8ZM11.200 10.400h1.600V12H16v8h2.500v3h-13v-3H8v-8h3.200Z",
  crane: "M12 1C6 1 2 5 2 10.500c0 3 1.400 5.300 3.500 6.700V20c0 .8.500 1.300 1.300 1.300H8V23h2v-1.700h1V23h2v-1.700h1V23h2v-1.700h1.200c.8 0 1.300-.5 1.300-1.300v-2.800c2.100-1.400 3.500-3.700 3.500-6.700C22 5 18 1 12 1ZM8 8.500A2.700 2.700 0 1 1 8 13.900 2.700 2.700 0 0 1 8 8.500ZM16 8.500A2.700 2.700 0 1 1 16 13.900 2.700 2.700 0 0 1 16 8.500ZM12 14l1.500 3h-3Z",
};
export const NOMS: Record<Symbole, string> = { lune: "lune", etoile: "étoile", oeil: "œil", main: "main", cle: "clé", bougie: "bougie", crane: "crâne" };
export const picto = (s: Symbole) => `<svg class="picto" viewBox="0 0 24 24" role="img" aria-label="${NOMS[s]}"><path fill-rule="evenodd" d="${TRACES[s]}"/></svg>`;
const dessin = (x: unknown): x is Symbole => typeof x === "string" && x in TRACES;
export const calcul = (m: readonly Morceau[]) => m.map((x, i) => { const y = typeof x === "object" ? "mot" in x ? `<span class="mot">${x.mot}</span>` : `<sup>${dessin(x.exp) ? picto(x.exp) : x.exp}</sup>` : dessin(x) ? picto(x) : `<b>${x}</b>`; return (i && !(typeof x === "object" && "exp" in x) ? " " : "") + y; }).join("");

/** Écrit un calcul en dessins et en nombres sur une toile, centré. */
export function peindreCalcul(c: CanvasRenderingContext2D, m: readonly Morceau[], x: number, y: number, t: number, police: string, trait = 0): void {
  const e = (k: Morceau): number => (typeof k === "object" && "exp" in k ? .62 : typeof k === "object" ? .72 : 1), v = (k: Morceau) => (typeof k === "object" ? "exp" in k ? k.exp : k.mot : k), large = (k: Morceau) => { const w = v(k); if (dessin(w)) return t * e(k); c.font = `${t * e(k)}px ${police}`; return c.measureText(String(w)).width; };
  c.textAlign = "left"; c.textBaseline = "middle"; const l = m.map(large), esp = m.map((k, i) => (!i ? 0 : typeof k === "object" && "exp" in k ? t * .06 : t * .26)); let q = x - (l.reduce((a, b) => a + b, 0) + esp.reduce((a, b) => a + b, 0)) / 2;
  m.forEach((k, i) => { q += esp[i]!; const w = v(k), s = t * e(k), h = typeof k === "object" && "exp" in k ? y - t * .4 : y; if (dessin(w)) peindreDessin(c, w, q, h - s * .5, s, trait); else { c.font = `${s}px ${police}`; c.fillText(String(w), q, h + s * .04); } q += l[i]!; });
}
/** Une ou deux lignes de calcul, dans un cadre. */
export function peindreLignes(c: CanvasRenderingContext2D, l: readonly (readonly Morceau[])[], L: number, H: number, police: string): void { const t = H * (l.length > 1 ? .4 : .5); l.forEach((m, i) => peindreCalcul(c, m, L / 2, H * (i + .5) / l.length, t, police)); }
export function peindreDessin(c: CanvasRenderingContext2D, s: Symbole, x: number, y: number, t: number, trait = 0): void {
  c.save(); c.translate(x, y); c.scale(t / 24, t / 24); const p = new Path2D(TRACES[s]); if (trait) { c.lineWidth = trait; c.lineJoin = "round"; c.strokeStyle = c.fillStyle; c.stroke(p); } else c.fill(p, "evenodd"); c.restore();
}
