// Écriture mathématique : fractions posées, racines avec leur barre, et rien qui se coupe mal en fin de ligne.

import { escapeHtml } from "./dom.ts";

const NB = "\u00A0";
const UNIT = "%|°C|mm|cm|dm|m|km|mg|g|kg|t|s|min|h|mL|cL|L|cm²|dm²|m²|cm³|dm³|m³|km/h|m/s|Go|Mo|ko";

const POWERS = "⁰¹²³⁴⁵⁶⁷⁸⁹⁻", PLAIN = "0123456789−";
const plain = (s: string) => [...s].map((c) => PLAIN[POWERS.indexOf(c)] ?? c).join("");

export function mathHtml(text: string): string {
  return escapeHtml(text)
    // Une somme d'argent s'écrit avec ses deux chiffres de centimes.
    .replace(/(?<![\d,])\d+,\d(?=[ \u00A0]€)/g, (m) => `${m}0`)
    .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NB}`)
    .replace(new RegExp(`(\\d) (?=(?:${UNIT})(?![\\wÀ-ÿ²³/]))`, "g"), `$1${NB}`)
    .replace(/(?<=[\d)x²³]) ([+−]) (?=[\d(x−])/g, `${NB}$1${NB}`)
    .replace(/(?<![A-Za-zÀ-ÿ])x(?![A-Za-zÀ-ÿ])/g, "<var>x</var>")
    .replace(/ (?=[?!:;=×÷<>])|(?<=[=×÷]) /g, NB)
    .replace(/(\d+)\/(\d+)/g, '<span class="frac" role="img" aria-label="$1 sur $2"><span>$1</span><span>$2</span></span>')
    // Un point ou une virgule ne part jamais seul à la ligne après une fraction.
    .replace(/(<span class="frac"[^>]*><span>\d+<\/span><span>\d+<\/span><\/span>)([.,…])/g, '<span class="stuck">$1$2</span>')
    .replace(/√(?:(\d+)|\(([^()]+)\))/g, (_, n: string | undefined, sum: string | undefined) => `<span class="root" role="img" aria-label="racine carrée de ${n ?? sum}"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M1 12l3-1.5 3 8L11.5 1" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg><span>${n ?? sum}</span></span>`)
    // Les exposants : mêmes chiffres que le reste, en petit, même à deux signes (10⁻³).
    .replace(/[⁰¹²³⁴-⁹⁻]+(?![^<]*>)/g, (m) => `<sup class="pow">${plain(m)}</sup>`);
}
