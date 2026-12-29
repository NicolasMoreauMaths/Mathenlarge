/* blocs.js — Guide le robot : dessine les programmes avec l'aspect et les mots de Scratch. */
import { ICONES } from './icones.js';

export const h = (balise, props, ...enfants) => {
  const e = document.createElement(balise);
  for (const k in props || {}) { if (props[k] == null || props[k] === false) continue; if (k === 'class') e.className = props[k]; else if (k === 'html') e.innerHTML = props[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), props[k]); else e.setAttribute(k, props[k] === true ? '' : props[k]); }
  enfants.flat(9).forEach(x => { if (x != null && x !== false) e.append(x); });
  return e;
};
export const ico = n => h('i', { class: 'ico', html: ICONES[n] });

export const COULEUR = { av: 'mvt', avn: 'mvt', ga: 'mvt', dr: 'mvt', saut: 'mvt', rep: 'ctl', jusqu: 'ctl', si: 'ctl', sinon: 'ctl', met: 'var', aj: 'var', dire: 'app', sol: 'cap', '+': 'ope', '-': 'ope', '*': 'ope', '<': 'ope', '>': 'ope', '=': 'ope', non: 'ope' };
export const CONDITIONS = { devant: 'case devant ?', gauche: 'case à gauche ?', droite: 'case à droite ?', arrivee: 'sur le drapeau ?', neige: 'sur la neige ?', caisse: 'caisse devant ?', piece: 'pièce ramassée ?' };
export const INSTRUCTIONS = ['av', 'avn', 'saut', 'ga', 'dr', 'rep', 'jusqu', 'si', 'sinon', 'met', 'aj', 'dire'];
export const estCondition = x => !!x && typeof x === 'object' && (x.t in CONDITIONS || x.t === '<' || x.t === '>' || x.t === '=' || x.t === 'non');
export const estInstruction = t => INSTRUCTIONS.includes(t);
const SIGNES = { '+': '+', '-': '−', '*': '×', '<': '<', '>': '>', '=': '=' };
export const nombre = n => String(n).replace('-', '−');

/* o : { fixe : lecture seule, caseLibre(porteur, clé) : peut-on la toucher ? } */
export function dessinerValeur(x, o) {
  let e;
  if (x.t === 'var') e = h('span', { class: 'rond c-var' }, x.v);
  else if (x.t === 'sol') e = h('span', { class: 'rond c-cap' }, 'nombre au sol');
  else if (x.t in CONDITIONS) e = h('span', { class: 'hexa c-cap' }, CONDITIONS[x.t]);
  else if (x.t === 'non') e = h('span', { class: 'hexa c-ope' }, 'non', dessinerCase(x, 'a', o, true));
  else e = h('span', { class: ('<>='.includes(x.t) ? 'hexa' : 'rond') + ' c-ope' }, dessinerCase(x, 'a', o), h('b', null, SIGNES[x.t]), dessinerCase(x, 'b', o));
  e._valeur = x; return e;
}
export function dessinerCase(porteur, cle, o, cond) {
  const x = porteur[cle], libre = !o.fixe && (!o.caseLibre || o.caseLibre(porteur, cle));
  const e = h('span', { class: 'case' + (cond ? ' hex' : '') + (x == null ? ' vide' : typeof x === 'object' ? ' pleine' : '') + (libre ? ' libre' : ''), role: libre ? 'button' : null, tabindex: libre ? 0 : null, 'aria-label': libre ? (x == null ? 'case à remplir' : 'changer cette case') : null });
  if (x == null) e.append(cond ? '' : ' '); else if (typeof x === 'object') e.append(dessinerValeur(x, o)); else e.append(nombre(x));
  Object.assign(e, { _porteur: porteur, _cle: cle, _cond: !!cond, _libre: libre });
  return e;
}
function entete(b, o) {
  const V = () => h('span', { class: 'rond c-boite' }, b.v);
  switch (b.t) {
    case 'av': return ['avancer d\'une case'];
    case 'avn': return ['avancer de', dessinerCase(b, 'n', o), 'cases'];
    case 'saut': return ['sauter la caisse'];
    case 'ga': return ['tourner', ico('gauche'), 'à gauche'];
    case 'dr': return ['tourner', ico('droite'), 'à droite'];
    case 'rep': return ['répéter', dessinerCase(b, 'n', o), 'fois'];
    case 'jusqu': return ['répéter jusqu\'à ce que', dessinerCase(b, 'c', o, true)];
    case 'si': case 'sinon': return ['si', dessinerCase(b, 'c', o, true), 'alors'];
    case 'met': return ['mettre', V(), 'à', dessinerCase(b, 'x', o)];
    case 'aj': return ['ajouter', dessinerCase(b, 'x', o), 'à', V()];
    case 'dire': return ['dire', dessinerCase(b, 'x', o)];
  }
}
export function dessinerBloc(b, o) {
  const pile = L => { const p = h('div', { class: 'pile bouche' }, L.map(x => dessinerBloc(x, o))); p._liste = L; p._bloc = b; return p; };
  let e;
  if (b.t === 'trou') e = h('div', { class: 'bloc trou', role: 'button', tabindex: 0, 'aria-label': 'bloc à compléter' }, 'bloc manquant');
  else if (b.body) e = h('div', { class: 'bloc enc c-ctl' }, h('div', { class: 'tete' }, entete(b, o)), pile(b.body), b.sinon && [h('div', { class: 'milieu' }, 'sinon'), pile(b.sinon)], h('div', { class: 'pied' }));
  else e = h('div', { class: 'bloc c-' + COULEUR[b.t] + (b.pris ? ' rempli' : '') }, h('div', { class: 'tete' }, entete(b, o)));
  e._bloc = b; if (b.id) e.dataset.id = b.id;
  return e;
}
export function dessinerProgramme(P, o = {}) {
  const pile = h('div', { class: 'pile racine' }, P.map(b => dessinerBloc(b, o))); pile._liste = P;
  return h('div', { class: 'programme' + (o.petit ? ' petit' : '') }, h('div', { class: 'chapeau' }, 'quand', ico('lance'), 'est cliqué'), pile);
}
