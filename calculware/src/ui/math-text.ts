// Écriture mathématique : fractions posées, racines avec leur barre, et rien qui se coupe mal en fin de ligne.

import { escapeHtml } from "./dom.ts";

const NB = "\u00A0";
const UNIT = "%|°C|mm|cm|dm|m|km|mg|g|kg|t|s|min|h|mL|cL|L|cm²|dm²|m²";

export function mathHtml(text: string): string {
  return escapeHtml(text)
    .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NB}`)
    .replace(new RegExp(`(\\d) (?=(?:${UNIT})(?![\\wÀ-ÿ]))`, "g"), `$1${NB}`)
    .replace(/ (?=[?!:;=×÷<>])|(?<=[=×÷]) /g, NB)
    .replace(/(\d+)\/(\d+)/g, '<span class="frac" role="img" aria-label="$1 sur $2"><span>$1</span><span>$2</span></span>')
    .replace(/√(\d+)/g, '<span class="root" role="img" aria-label="racine carrée de $1"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M1 12l3-1.5 3 8L11.5 1" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg><span>$1</span></span>');
}
