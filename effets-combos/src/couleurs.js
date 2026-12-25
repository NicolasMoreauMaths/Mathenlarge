// Les couleurs : le jeu les donne en « 62,197,255 », « rgb(…) » ou « #3ec5ff », PixiJS veut des nombres.
export const nombre = (coul) => coul.split(",").reduce((s, x) => s * 256 + (Number(x) & 255), 0);
export const css = (c) => (c[0] === "#" ? parseInt(c.slice(1), 16) : nombre(c.replace(/[^\d,]/g, "")));
/** Éclaircit une couleur ; k : de 0 (inchangée) à 1 (blanc) */
export const clair = (c, k) => [16, 8, 0].reduce((s, b) => s + (Math.round(((c >> b) & 255) + (255 - ((c >> b) & 255)) * k) << b), 0);
