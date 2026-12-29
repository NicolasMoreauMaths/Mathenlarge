/* outils.js — fabriquer un élément, dessiner une icône */
import { ICONES } from './icones.js';
export function h(nom, attrs, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs || {})) { if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k in e && typeof v === 'boolean') e[k] = v; else e.setAttribute(k, v); }
  e.append(...enfants.flat(9).filter(x => x !== undefined && x !== null && x !== false)); return e;
}
export const ico = n => { const s = h('span', { class: 'ico' }); s.innerHTML = ICONES[n] || ''; return s; };
/* « B2:B9 » et « $E$1 » ressortent dans une phrase ; une formule aussi */
export const phrase = t => String(t).replace(/ ([?!:;»€%])/g, '\u00a0$1').replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/« /g, '«\u00a0').split(/(=(?:"[^"]*"|[A-Z$\d(.,)+\-*/;:^<>=])*(?:[A-Z\d)]|"[^"]*")|\$?\b[A-H]\$?\d{1,3}\b(?::\$?[A-H]\$?\d{1,3})?)/g).map((m, i) => i % 2 ? h('b', { class: 'ref' }, m) : m);
