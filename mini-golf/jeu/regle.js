// La jauge du club : une règle graduée que l'on fait défiler sous le repère. Un cran = un dixième (ou un degré).
// L'élève lit et règle lui-même la valeur ; rien n'indique où la balle s'arrêtera.
const CRAN = 9, arrondi = (v, p) => Math.round(Math.round(v / p) * p * 10) / 10;
export class Regle {
  constructor(hote, { pas, max, unite, nom, v, change, son }) {
    Object.assign(this, { pas, max, unite, change, son, v, x: v / pas });
    hote.innerHTML = `<output></output><div class="defile" tabindex="0" role="slider" aria-label="${nom}" aria-valuemin="0" aria-valuemax="${max}"><canvas></canvas><i></i></div><button type="button" class="cran" data-d="-1" aria-label="Un cran de moins">−</button><button type="button" class="cran" data-d="1" aria-label="Un cran de plus">+</button>`;
    this.o = hote.querySelector('output'); this.z = hote.querySelector('.defile'); this.c = hote.querySelector('canvas');
    const z = this.z; let px = 0, x0 = 0, vit = 0, t0 = 0, der = 0;
    z.onpointerdown = e => { cancelAnimationFrame(this.k); z.setPointerCapture(e.pointerId); this.tenu = true; px = der = e.clientX; x0 = this.x; vit = 0; t0 = performance.now(); };
    z.onpointermove = e => { if (!this.tenu) return; const t = performance.now(), dt = Math.max(8, t - t0); vit = vit * .6 - (e.clientX - der) / dt * .4; der = e.clientX; t0 = t; this.aller(x0 - (e.clientX - px) / CRAN); };
    const fin = () => { if (!this.tenu) return; this.tenu = false; if (performance.now() - t0 > 90) vit = 0; let der2 = performance.now(); const suite = t => { const dt = Math.min(40, t - der2); der2 = t; vit *= Math.exp(-dt / 170); if (Math.abs(vit) < .05) { this.x = Math.round(this.x); return this.peindre(); } this.aller(this.x + vit * dt / CRAN); this.k = requestAnimationFrame(suite); }; this.k = requestAnimationFrame(suite); };
    z.onpointerup = z.onpointercancel = fin;
    z.onkeydown = e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: 10, PageDown: -10 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); this.plus(d); } };
    z.addEventListener('wheel', e => { e.preventDefault(); this.plus(Math.sign(e.deltaY || e.deltaX)); }, { passive: false });
    hote.querySelectorAll('.cran').forEach(b => { let r; const d = +b.dataset.d, stop = () => { clearTimeout(r); clearInterval(r); }; b.onpointerdown = () => { this.plus(d); r = setTimeout(() => { r = setInterval(() => this.plus(d), 60); }, 380); }; b.onpointerup = b.onpointerleave = b.onpointercancel = stop; b.onclick = e => { if (!e.detail) this.plus(d); }; });
    new ResizeObserver(() => this.peindre()).observe(z); this.peindre(); document.fonts?.ready.then(() => this.peindre());
  }
  plus(d) { cancelAnimationFrame(this.k); this.aller(Math.round(this.x) + d); }
  poser(v) { cancelAnimationFrame(this.k); this.aller(v / this.pas); }
  aller(x) { this.x = Math.max(0, Math.min(this.max / this.pas, x)); const v = arrondi(this.x * this.pas, this.pas); if (v !== this.v) { const gros = Math.floor(v) !== Math.floor(this.v); this.v = v; this.son?.(gros); this.change(v); } this.peindre(); }
  texte() { return String(this.v).replace('.', ','); }
  peindre() {
    this.o.innerHTML = `${this.texte()}<small>${this.unite}</small>`; this.z.setAttribute('aria-valuenow', this.v); this.z.setAttribute('aria-valuetext', this.texte() + ' ' + this.unite);
    const l = this.z.clientWidth, h = this.z.clientHeight, r = Math.min(3, devicePixelRatio || 1), c = this.c, g = c.getContext('2d'); if (!l) return; if (c.width !== Math.round(l * r) || c.height !== Math.round(h * r)) { c.width = Math.round(l * r); c.height = Math.round(h * r); } g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, l, h); g.textAlign = 'center'; g.font = "19px 'Lilita One'";
    const n = Math.ceil(l / 2 / CRAN) + 2, m = Math.round(this.x); for (let i = Math.max(0, m - n); i <= Math.min(this.max / this.pas, m + n); i++) { const x = l / 2 + (i - this.x) * CRAN, gros = i % 10 === 0, mi = i % 5 === 0; g.fillStyle = gros ? '#17382b' : '#7c9184'; g.fillRect(x - (gros ? 1.5 : .75), 0, gros ? 3 : 1.5, gros ? 26 : mi ? 19 : 12); if (gros) g.fillText(String(i * this.pas).replace('.', ','), x, h - 7); }
  }
}
