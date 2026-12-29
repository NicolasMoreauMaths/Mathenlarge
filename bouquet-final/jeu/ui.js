// L'interface : pupitre de tir, molettes, paroles des personnages, poignées posées dans la scène.
import { icone } from './icones.js';
export const $ = s => document.querySelector(s);
export const tex = s => window.katex.renderToString(s, { throwOnError: false });
/** Texte avec formules entre $…$ */
export const riche = s => s.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/(\d\$?) m\b/g, '$1\u00a0m').replace(/\$([^$]+)\$/g, (_, f) => tex(f));
export const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; };
export const bouton = (html, cls, clic) => { const b = el('button', 'bouton ' + (cls || ''), html); b.onclick = clic; return b; };

/** Une molette : on la fait tourner au doigt, à la souris, ou avec ses deux flèches. Le texte de la formule est écrit dessus. */
export class Molette {
  constructor({ L, tex: ecrit, v, nom = 'réglage', aise, role = '', change = () => {} }) {
    this.L = L; this.ecrit = ecrit; this.change = change; this.i = Math.max(0, L.indexOf(v)); this.p = this.i; const e = this.el = el('div', 'molette' + (aise ? ' aise' : '') + (role ? ' ' + role : '')); e.tabIndex = 0; e.setAttribute('role', 'spinbutton'); e.setAttribute('aria-label', nom);
    const long = L.reduce((m, x) => ecrit(x).length > ecrit(m).length ? x : m, L[0]); e.innerHTML = `<span class="fen"><span class="val jauge0">${tex(ecrit(long))}</span><span class="bande"></span></span><button type="button" class="ch plus" tabindex="-1" aria-label="Augmenter">${icone('haut')}</button><button type="button" class="ch moins" tabindex="-1" aria-label="Diminuer">${icone('bas')}</button>`;
    this.bande = e.querySelector('.bande'); this.vals = [-1, 0, 1].map(() => { const s = el('span', 'val'); s.style.position = 'absolute'; s.style.inset = '0 0 auto'; this.bande.append(s); return s; }); this.textes = []; this.dessiner();
    let y0 = null, p0 = 0, bouge = false; const pas = 26;
    e.addEventListener('pointerdown', ev => { y0 = ev.clientY; p0 = this.i; bouge = false; e.setPointerCapture(ev.pointerId); this.cible = ev.target.closest('.ch'); e.focus({ preventScroll: true }); });
    e.addEventListener('pointermove', ev => { if (y0 === null) return; const d = (ev.clientY - y0) / pas; if (Math.abs(d) > .22) bouge = true; if (bouge) this.viser(p0 + d); });
    const fin = () => { if (y0 === null) return; y0 = null; if (!bouge) { const k = this.cible?.classList.contains('plus') ? 1 : this.cible?.classList.contains('moins') ? -1 : 0; if (k) this.aller(this.i + k); } else this.aller(Math.round(this.p)); };
    e.addEventListener('pointerup', fin); e.addEventListener('pointercancel', fin);
    e.addEventListener('wheel', ev => { ev.preventDefault(); this.aller(this.i + (ev.deltaY < 0 ? 1 : -1)); }, { passive: false });
    e.addEventListener('keydown', ev => { const k = { ArrowUp: 1, ArrowDown: -1 }[ev.key]; if (k) { ev.preventDefault(); this.aller(this.i + k); } });
  }
  get v() { return this.L[this.i]; } set v(x) { this.aller(this.L.indexOf(x)); }
  borne(i) { return Math.max(0, Math.min(this.L.length - 1, i)); }
  viser(p) { this.p = this.borne(p); const i = Math.round(this.p); if (i !== this.i) this.poser(i); this.dessiner(); }
  aller(i) { i = this.borne(i); if (i !== this.i) this.poser(i); cancelAnimationFrame(this.r); const f = () => { this.p += (this.i - this.p) * .35; if (Math.abs(this.p - this.i) < .01) this.p = this.i; else this.r = requestAnimationFrame(f); this.dessiner(); }; f(); }
  poser(i) { this.i = i; Molette.son?.(); navigator.vibrate?.(6); this.change(this.v); }
  dessiner() { const c = Math.round(this.p); this.vals.forEach((s, k) => { const j = c + k - 1, x = this.L[j]; if (this.textes[k] !== x) { this.textes[k] = x; s.innerHTML = x === undefined ? '' : tex(this.ecrit(x)); } const d = this.p - j; s.style.transform = `translateY(${d * 33}px) scale(${1 - Math.min(.45, Math.abs(d) * .4)})`; s.style.opacity = Math.max(0, 1 - Math.abs(d) * .95); }); this.el.setAttribute('aria-valuenow', this.i); this.el.setAttribute('aria-valuetext', this.ecrit(this.v)); }
}

/** Une poignée qu'on fait glisser dans la scène (axe x ou y du repère). */
export class Poignee {
  constructor(monde, { axe = 'x', v, fixe = 0, min = -20, max = 20, etiquette, change = () => {} }) {
    Object.assign(this, { monde, axe, v, fixe, min, max, change }); const e = this.el = axe === 'xy' ? el('div', 'poignee deux', '<b></b><span></span>') : el('div', 'poignee' + (axe === 'y' ? ' v' : ''), `<img src="images/ui/pince.webp" alt=""><span></span>`); e.tabIndex = 0; e.setAttribute('role', 'slider'); this.etiq = etiquette; $('#calque').append(e); let pris = false;
    e.addEventListener('pointerdown', ev => { pris = true; e.setPointerCapture(ev.pointerId); e.focus({ preventScroll: true }); ev.preventDefault(); });
    e.addEventListener('pointermove', ev => { if (pris) this.mettre(axe === 'xy' ? { x: Math.round(monde.mondeX(ev.clientX)), y: Math.round(monde.mondeY(ev.clientY)) } : Math.round(axe === 'x' ? monde.mondeX(ev.clientX) : monde.mondeY(ev.clientY))); });
    e.addEventListener('pointerup', () => { pris = false; }); e.addEventListener('pointercancel', () => { pris = false; });
    e.addEventListener('keydown', ev => { const k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key]; if (k) { ev.preventDefault(); this.mettre(axe === 'xy' ? (/Left|Right/.test(ev.key) ? { ...this.v, x: this.v.x + k } : { ...this.v, y: this.v.y + k }) : this.v + k); } }); this.placer();
  }
  mettre(v) { if (this.axe === 'xy') { v = { x: Math.max(this.min, Math.min(this.max, v.x)), y: Math.max(1, Math.min(38, v.y)) }; if (v.x !== this.v.x || v.y !== this.v.y) { this.v = v; Molette.son?.(); this.change(v); } this.placer(); return; } v = Math.max(this.min, Math.min(this.max, v)); if (v !== this.v) { this.v = v; Molette.son?.(); this.change(v); } this.placer(); }
  placer() { const m = this.monde, x = this.axe === 'x'; if (this.axe === 'xy') { this.el.style.left = m.ecranX(this.v.x) + 'px'; this.el.style.top = m.ecranY(this.v.y) + 'px'; const h = riche(this.etiq(this.v)); if (h !== this.dit) this.el.lastChild.innerHTML = this.dit = h; return; } this.el.style.left = m.ecranX(x ? this.v : this.fixe) + 'px'; this.el.style.top = m.ecranY(x ? this.fixe : this.v) + 'px'; this.el.lastChild.innerHTML = riche(this.etiq(this.v)); }
  oter() { this.el.remove(); }
}
