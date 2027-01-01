// Les couleurs de chaque direction artistique : une couleur du jeu entre, celle de la DA sort.
// role : "fond", "texte", "trait", "ombre" ou "autre" (couleur citée dans le code ou les données).
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gam = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("").toUpperCase();
export function lab(h) {
  const [r, g, b] = rgb(h).map((v) => lin(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
export const lch = (h) => { const [L, a, b] = lab(h); return [L, Math.hypot(a, b), Math.atan2(b, a)]; };
export function fromLch(L, C, H) {
  for (let c = C; ; c -= 0.005) {
    const a = c * Math.cos(H), b = c * Math.sin(H), l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const o = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c <= 0 || o.every((v) => v > -0.002 && v < 1.002)) return hex(o.map((v) => gam(Math.max(0, v)) * 255));
  }
}
export const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
export const isInk = (h) => { const [r, g, b] = rgb(h); return Math.max(r, g, b) < 48; };
const nearest = (list) => { const L = list.map((h) => [h, lch(h)]), memo = {}; return (h) => (memo[h] ??= (() => {
  const [l, c, a] = lch(h); let best, d = 9;
  for (const [x, [l2, c2, a2]] of L) { const dh = Math.sqrt(Math.max(0, 2 * c * c2 * (1 - Math.cos(a - a2)))), e = 0.8 * (l - l2) ** 2 + (c - c2) ** 2 + 2.6 * dh ** 2; if (e < d) { d = e; best = x; } } return best; })()); };

export const RISO = ["#F7F1E3", "#FFFFFF", "#1E2C7A", "#FF4B45", "#FFB3A8", "#FFD21F", "#FFEB99", "#00A79B", "#9FE0D6", "#FF9226", "#FFCB94", "#2FA35B", "#B7DD8C", "#3E63DD", "#A9BDF5", "#7B3FA0", "#CDB2E6", "#8E4636", "#C98362", "#D9D6DB", "#8C90B3", "#E0338A", "#FFA9CF", "#FFD9D3"];
export const ENDESGA = "be4a2f d77643 ead4aa e4a672 b86f50 733e39 3e2731 a22633 e43b44 f77622 feae34 fee761 63c74d 3e8948 265c42 193c3e 124e89 0099db 2ce8f5 ffffff c0cbdc 8b9bb4 5a6988 3a4466 262b44 181425 ff0044 68386c b55088 f6757a e8b796 c28569".split(" ").map((x) => "#" + x.toUpperCase());
const riso = nearest(RISO), pix = nearest(ENDESGA);
const NUIT = 4.95;

export const THEMES = {
  original: { nom: "Aujourd'hui", ink: "#14101C", map: (h) => h },
  papier: { nom: "Papier découpé", ink: "#35264A", map: (h) => { if (isInk(h)) return "#35264A"; const [L, C, H] = lch(h); return L > 0.97 ? "#FFFBF1" : fromLch(L * 0.99, C * 0.97, H); } },
  serigraphie: { nom: "Atelier de sérigraphie", ink: "#1E2C7A", map: (h) => (isInk(h) ? "#1E2C7A" : riso(h)) },
  neon: { nom: "La foire, la nuit", ink: "#F1ECFF", map: (h, role) => {
    let [L, C, H] = lch(h); const neutral = C < 0.03;
    if (!neutral && H > 1.5 && H < 2 && role !== "texte" && role !== "trait") H -= 0.32; // un jaune assombri vire au kaki : on le tire vers l'ambre
    if (isInk(h)) return role === "fond" || role === "ombre" ? "#090616" : "#F1ECFF";
    if (role === "texte" || role === "trait") return L < 0.62 ? fromLch(0.74, Math.max(C, 0.06), H) : h;
    if (neutral) return fromLch(Math.max(0.19, 0.2 + (1 - L) * 0.3), 0.045, NUIT);
    if (L > 0.8 && C < 0.1) return mix(fromLch(0.27, 0.055, H), "#1B1040", 0.45);
    if (L > 0.68) return fromLch(0.42, Math.min(C, 0.13), H);
    return fromLch(Math.min(L, 0.56) * 0.9, C, H);
  } },
  cahier: { nom: "Cahier de brouillon", ink: "#23388F", map: (h) => { if (isInk(h)) return "#23388F"; const [L, C, H] = lch(h); return L > 0.97 ? "#FFFFFF" : fromLch(Math.min(0.95, L * 1.03), C * 0.88, H); } },
  pixel: { nom: "La cartouche", ink: "#181425", map: (h) => (isInk(h) ? "#181425" : pix(h)) },
};
