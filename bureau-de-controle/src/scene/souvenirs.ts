// Les objets posés sur le guichet.

import type { Souvenir } from "../schemas/visitors.ts";
import { h } from "../ui/dom.ts";

const L = `stroke="#1f2421" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const ART: Record<Souvenir["kind"], string> = {
  mug: `<path d="M66 58 Q88 56 86 74 Q84 88 64 84" fill="none" stroke="#1f2421" stroke-width="11"/><path d="M66 58 Q88 56 86 74 Q84 88 64 84" fill="none" stroke="#a63d32" stroke-width="5"/><path d="M22 48 H68 L64 98 H26Z" fill="#a63d32" ${L}/><path d="M22 48 H68 L67 56 H23Z" fill="#5a3522" ${L}/><g class="steam" fill="none" stroke="#f4edd8" stroke-width="4" stroke-linecap="round" opacity=".7"><path d="M36 38 Q30 30 36 22 Q42 14 36 6"/><path d="M54 38 Q48 30 54 22 Q60 14 54 6"/></g>`,
  plant: `<path d="M50 66 Q18 62 14 28 Q44 30 50 66Z" fill="#3f8157" ${L}/><path d="M50 66 Q82 60 88 24 Q56 28 50 66Z" fill="#4f9466" ${L}/><path d="M50 68 Q36 34 52 6 Q66 36 50 68Z" fill="#5fa877" ${L}/><path d="M26 64 H74 L68 98 H32Z" fill="#b3653a" ${L}/><path d="M22 60 H78 V70 H22Z" fill="#c97a4b" ${L}/>`,
  radio: `<path d="M28 42 L72 8" ${L}/><rect x="6" y="40" width="88" height="58" rx="6" fill="#7a4f2d" ${L}/><circle cx="32" cy="69" r="19" fill="#d9c79b" ${L}/><path d="M20 63 H44 M18 70 H46 M21 77 H43" stroke="#1f2421" stroke-width="2.5"/><rect x="58" y="50" width="28" height="14" fill="#f3e36b" ${L}/><circle cx="65" cy="82" r="6.5" fill="#f4edd8" ${L}/><circle cx="82" cy="82" r="6.5" fill="#f4edd8" ${L}/>`,
  globe: `<path d="M24 98 H76 L68 88 H32Z" fill="#7a4f2d" ${L}/><path d="M50 88 V78" ${L}/><circle cx="50" cy="44" r="33" fill="#5e93a5" ${L}/><path d="M30 26 Q46 16 52 28 Q48 40 38 42 Q28 40 30 26Z M54 44 Q72 38 76 52 Q68 68 58 64 Q50 54 54 44Z M34 56 Q42 54 42 64 Q36 68 34 56Z" fill="#7fa65a" stroke="#1f2421" stroke-width="1.5"/><path d="M20 14 Q2 46 26 76" fill="none" ${L}/>`,
  fish: `<path d="M22 24 H78 Q100 52 80 90 Q76 98 68 98 H32 Q24 98 20 90 Q0 52 22 24Z" fill="#dbe9ea" fill-opacity=".45" ${L}/><path d="M12 48 H88 Q94 66 80 90 Q76 98 68 98 H32 Q24 98 20 90 Q6 66 12 48Z" fill="#7fb4c4" fill-opacity=".75"/><g class="swim"><path d="M34 70 Q48 54 64 68 L76 58 V82 L64 73 Q48 86 34 70Z" fill="#d9772e" ${L}/><circle cx="43" cy="68" r="2.6" fill="#1f2421"/></g>`,
};

export function souvenirArt(kind: Souvenir["kind"]): HTMLElement {
  const el = h("span", { class: `souvenir ${kind}`, "aria-hidden": "true" });
  el.innerHTML = `<svg viewBox="0 0 100 100">${ART[kind]}</svg>`;
  return el;
}
