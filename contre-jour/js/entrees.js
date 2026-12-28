// Clavier (positions physiques, donc ZQSD sur un clavier français), manettes et écran tactile.
import { T } from './moteur.js';
const DEP = { KeyA: T.G, KeyD: T.D, KeyW: T.H, KeyS: T.B }, G1 = { KeyF: T.P, KeyG: T.K, KeyH: T.L, KeyR: T.S, KeyT: T.X, KeyE: T.U, Space: T.GARDE }, FL = { ArrowLeft: T.G, ArrowRight: T.D, ArrowUp: T.H, ArrowDown: T.B };
const C0 = { ...DEP, ...FL, ...G1, KeyJ: T.P, KeyK: T.K, KeyL: T.L, KeyI: T.S, KeyO: T.X, KeyU: T.U }; // seul : une main se déplace, l'autre frappe
const C1 = { ...DEP, ...G1 }, C2 = { ...FL, KeyK: T.P, KeyL: T.K, Semicolon: T.L, KeyI: T.S, KeyO: T.X, KeyJ: T.U, KeyN: T.GARDE };
export class Entrees {
  constructor() {
    this.bas = new Set(); this.tactile = 0; this.frais = new Set(); this.dernier = 'clavier'; this.menu = null; this.avantM = {};
    addEventListener('keydown', e => { if (e.target.matches?.('input,select')) return; if (C0[e.code] || C2[e.code]) { if (this.enJeu) e.preventDefault(); this.dernier = 'clavier'; } if (!e.repeat) { this.bas.add(e.code); this.frais.add(e.code); this.touche?.(e); } });
    addEventListener('keyup', e => this.bas.delete(e.code)); addEventListener('blur', () => this.bas.clear());
  }
  clavier(c) { let m = 0; for (const k in c) if (this.bas.has(k) || this.frais.has(k)) m |= c[k]; return m; }
  manette(i) {
    const g = [...(navigator.getGamepads?.() || [])].filter(Boolean)[i]; if (!g) return 0; const b = n => g.buttons[n]?.pressed, [x = 0, y = 0] = g.axes; let m = 0;
    if (x < -.45 || b(14)) m |= T.G; if (x > .45 || b(15)) m |= T.D; if (y < -.55 || b(12)) m |= T.H; if (y > .5 || b(13)) m |= T.B;
    if (b(2)) m |= T.P; if (b(0)) m |= T.K; if (b(3)) m |= T.L; if (b(1)) m |= T.S; if (b(7) || b(6)) m |= T.X; if (b(5)) m |= T.GARDE; if (b(4)) m |= T.U; if (m) this.dernier = 'manette';
    const st = b(9); if (st && !this.avantM[i]) this.pause?.(); this.avantM[i] = st; return m;
  }
  lire(deux) {
    const n = [...(navigator.getGamepads?.() || [])].filter(Boolean).length, a = this.clavier(deux ? C1 : C0), b = deux ? this.clavier(C2) : 0;
    const r = deux ? [a | (n > 1 ? this.manette(0) : 0) | this.tactile, b | this.manette(n > 1 ? 1 : 0)] : [a | this.manette(0) | this.tactile, 0]; this.frais.clear(); return r;
  }
  brancherTactile(manche, boutons) {
    const nub = manche.querySelector('.nub'); let id = null;
    const bouge = e => { const r = manche.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } nub.style.transform = `translate(${x * 45}%,${y * 45}%)`; this.dir = (x < -.35 ? T.G : x > .35 ? T.D : 0) | (y < -.5 ? T.H : y > .5 ? T.B : 0); this.tactile = this.tactile & ~15 | this.dir; };
    manche.addEventListener('pointerdown', e => { id = e.pointerId; manche.setPointerCapture(id); bouge(e); }); manche.addEventListener('pointermove', e => e.pointerId === id && bouge(e));
    for (const f of ['pointerup', 'pointercancel']) manche.addEventListener(f, e => { if (e.pointerId !== id) return; id = null; this.tactile &= ~15; nub.style.transform = ''; });
    for (const b of boutons) { const v = T[b.dataset.t]; b.addEventListener('pointerdown', e => { e.preventDefault(); this.tactile |= v; b.classList.add('on'); this.dernier = 'tactile'; }); for (const f of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(f, () => { this.tactile &= ~v; b.classList.remove('on'); }); }
  }
}
