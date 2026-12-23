/** Les touches du clavier, montrées par de vrais pictogrammes (habillage/touches.webp) ; le mot reste lisible par un lecteur d'écran. */
const RANGS = ["E", "T", "F", "Z", "Q", "S", "D", "", "Échap", "Entrée", "", "", "C"];
export const touche = (t: string) => { const n = RANGS.indexOf(t); return n < 0 ? `<kbd>${t}</kbd>` : `<kbd class="k" style="--n:${n}"><span>${t}</span></kbd>`; };
export const avecTouches = (html: string) => html.replace(/<kbd>([^<]+)<\/kbd>/g, (_, t: string) => touche(t));
