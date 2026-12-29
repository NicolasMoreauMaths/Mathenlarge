// Effets du parcours : touffes, poussière, éclats, ondes, traînée. Images du Particle Pack de Kenney (CC0), sur une planche de 4 × 2.
import * as T3 from 'three';
const RANG = { nuage: 0, miettes: 1, eclat: 2, halo: 3, onde: 4, magie: 5, etincelle: 6, brume: 7 }, V = (x, y, h = 0) => new T3.Vector3(x, h, -y), entre = (a, b) => a + Math.random() * (b - a);
export const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
// touffe : ce que le club et la balle soulèvent ; trait : la traînée de la balle
const THEME = { '6e': { touffe: 0x5fb04e, trait: 0xffffff, vif: 0xffd84a }, '5e': { touffe: 0xffffff, trait: 0xffffff, vif: 0x8fd6ff }, '4e': { touffe: 0xe9cf95, trait: 0xfff3d0, vif: 0xffb03a }, '3e': { touffe: 0x59d8ff, trait: 0x6df0ff, vif: 0xff7ad9 } };
export class Effets {
  constructor(s) { this.s = s; this.t = {}; this.V = []; const base = new T3.TextureLoader().load('images/effets.webp'); base.colorSpace = T3.SRGBColorSpace;
    for (const n in RANG) { const t = this.t[n] = base.clone(); t.repeat.set(.25, .5); t.offset.set(RANG[n] % 4 / 4, RANG[n] < 4 ? .5 : 0); }
    new T3.TextureLoader().load('images/effets.webp', b => { for (const n in RANG) { this.t[n].image = b.image; this.t[n].needsUpdate = true; } }); }
  theme(c) { this.c = THEME[c]; this.nuit = c === '3e'; }
  vider() { this.V.forEach(o => { this.s.remove(o.m); o.m.material.dispose(); }); this.V = []; }
  /** n grains lancés du point p (terrain), à la hauteur h */
  jaillir(nom, p, { n = 1, h = .15, c = 0xffffff, t = [.3, .5], v = 1, haut = 1, g = 0, vie = .6, op = 1, add = false, grandit = 1, dir = null }) {
    for (let i = 0; i < n && this.V.length < 220; i++) { const m = new T3.Sprite(new T3.SpriteMaterial({ map: this.t[nom], color: c, transparent: true, depthWrite: false, blending: add ? T3.AdditiveBlending : T3.NormalBlending, rotation: Math.random() * 6.28, toneMapped: false })), a = dir == null ? Math.random() * 6.28 : dir + entre(-.6, .6), k = entre(.3, 1) * v; m.position.copy(V(...p, h)); this.s.add(m); this.V.push({ m, t: 0, vie: vie * entre(.75, 1.2), e: entre(...t), v: [Math.cos(a) * k, haut * entre(.4, 1), -Math.sin(a) * k], g, op, grandit, r: entre(-1.5, 1.5) }); }
  }
  /** Un cercle qui s'agrandit, posé au sol */
  onde(p, c, L = 1.4, vie = .6, nom = 'onde') { const m = new T3.Mesh(this.plan ??= new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ map: this.t[nom], color: c, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.copy(V(...p, .07)); m.renderOrder = 3; this.s.add(m); this.V.push({ m, sol: true, t: 0, vie, e: L, op: 1 }); }
  image(dt) { this.V = this.V.filter(o => { o.t += dt; const k = o.t / o.vie; if (k >= 1) { this.s.remove(o.m); o.m.material.dispose(); return false; } o.m.material.opacity = o.op * (1 - k) * (o.sol ? 1 : Math.min(1, k * 8)); if (o.sol) o.m.scale.setScalar(Math.max(.01, o.e * (1 - (1 - k) ** 3))); else { o.v[1] -= o.g * dt; o.m.position.x += o.v[0] * dt; o.m.position.y = Math.max(.04, o.m.position.y + o.v[1] * dt); o.m.position.z += o.v[2] * dt; o.m.material.rotation += o.r * dt; o.m.scale.setScalar(o.e * (1 + (o.grandit - 1) * k)); } return true; }); }

  frappe(p, a) { const c = this.c; this.jaillir('miettes', p, { n: 5, c: c.touffe, t: [.35, .7], v: 1.9, haut: 1.7, g: 5, vie: .6, dir: a, add: this.nuit }); this.jaillir('nuage', p, { n: 3, c: c.touffe, t: [.4, .7], v: .7, haut: .5, vie: .55, op: .5, grandit: 1.9 }); this.onde(p, c.vif, 1.3, .4); }
  /** La traînée de la balle : celle choisie au vestiaire (this.trace), ou un simple sillage */
  roule(p, vite, sable, h = .17) {
    if (sable) this.jaillir('nuage', p, { c: 0xe3c98d, t: [.3, .5], v: .3, haut: .6, vie: .5, op: .6, grandit: 1.8 }); const k = this.trace, o = { h, v: .25, haut: .5, vie: .9, op: 1 };
    if (k === 'etoiles') this.jaillir('etincelle', p, { ...o, n: 2, c: Math.random() < .3 ? 0xffffff : 0xffcf33, t: [.3, .55] });
    else if (k === 'neige') this.jaillir('nuage', p, { ...o, n: 2, c: 0xffffff, t: [.16, .3], v: .4, haut: .9, g: 1.6, op: .95 });
    else if (k === 'confettis') this.jaillir('miettes', p, { ...o, n: 2, c: [0xff5a4e, 0xffd23f, 0x3bb273, 0x3f8efc, 0xb56cff][Math.random() * 5 | 0], t: [.3, .5], v: .6, haut: 1.4, g: 3 });
    else if (k === 'neon') { this.teinte = ((this.teinte || 0) + .045) % 1; this.jaillir('halo', p, { h, c: new T3.Color().setHSL(this.teinte, 1, .6), t: [.55, .62], v: 0, haut: 0, vie: 1, op: 1, grandit: .5 }); }
    else if (k === 'magie') this.jaillir(Math.random() < .4 ? 'magie' : 'halo', p, { ...o, c: Math.random() < .5 ? 0xb18cff : 0x7fe3ff, t: [.3, .6], add: this.nuit });
    else if (!sable) this.jaillir('halo', p, { h, c: this.c.trait, t: [.3, .34], v: 0, haut: 0, vie: .28 + Math.min(.4, vite * .05), op: this.nuit ? .8 : .42, grandit: .3, add: this.nuit });
  }
  mur(p, f) { this.jaillir('eclat', p, { c: this.c.vif, h: .25, t: [.7 + f * .5, 1.1 + f * .5], v: 0, haut: 0, vie: .28, grandit: 1.3, add: this.nuit }); this.jaillir('etincelle', p, { n: 4 + f * 5 | 0, c: this.c.vif, t: [.25, .45], v: 2.2, haut: 2, g: 6, vie: .5 }); }
  heurt(p) { this.jaillir('etincelle', p, { n: 8, c: 0xffd84a, h: .4, t: [.35, .6], v: 1.7, haut: 2.6, g: 5, vie: .75 }); this.jaillir('nuage', p, { n: 5, c: 0xffffff, t: [.45, .8], v: 1, haut: .6, vie: .6, op: .7, grandit: 1.9 }); }
  passage(p) { this.onde(p, 0x9a7bff, 2.2, .7, 'magie'); this.jaillir('etincelle', p, { n: 9, c: 0xcdb8ff, t: [.25, .5], v: 1.1, haut: 2.2, vie: .7 }); }
  eau(p) { for (const [l, d] of [[1.6, .6], [2.4, .9]]) this.onde(p, 0xe6f7ff, l, d); this.jaillir('miettes', p, { n: 7, c: 0xd6f2ff, t: [.4, .8], v: 1.3, haut: 4, g: 9, vie: .8 }); }
  dedans(p) { this.onde(p, this.c.vif, 3.4, .9); this.onde(p, 0xffffff, 2, .55); this.jaillir('eclat', p, { c: 0xffffff, h: .5, t: [2.4, 2.6], v: 0, haut: .4, vie: .45, grandit: 1.4, add: this.nuit }); this.jaillir('etincelle', p, { n: 22, c: this.c.vif, t: [.35, .8], v: 2.6, haut: 5, g: 7, vie: 1.2 }); }
}
