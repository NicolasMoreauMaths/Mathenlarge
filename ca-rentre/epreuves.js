// Trois épreuves qui ne se jouent pas comme un tir : le mur (contrer), la craie (tracer l'intervalle), la panne (viser sans voir).
import { NOMBRES, UNI, NOMS, pourquoi, dedans } from './donnees.js';
const I_ = Infinity, alea = l => l[Math.random() * l.length | 0], ent = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const ecrit = v => v === I_ ? '+∞' : v === -I_ ? '−∞' : String(v).replace('.', ',').replace('-', '−');
export const texteIv = i => `${i.fa ? '[' : ']'}${ecrit(i.a)} ; ${ecrit(i.b)}${i.fb ? ']' : '['}`;
const iv = (a, b, fa, fb) => { const i = { a, b, fa: fa && a > -I_, fb: fb && b < I_ }; i.texte = texteIv(i); return i; };
const GRILLE = Array.from({ length: 21 }, (_, i) => (i - 10) / 2);

export function epreuves(K) {
  const { $, S, V, son, pop, mots, ecran, dire, P } = K, PAS = S.PAS, ailleurs = [];
  const rouge = '#ff6b7a', vert = '#3dff8a';

  // ---------- LE MUR : on défend, on ne contre que les ballons qui n'ont rien à faire dans le panier
  let c = null, ens = -1, reste = 0, dernierVu = '';
  const mur = {
    entree() { ens = -1; reste = 0; const q = this.places(); K.J.o.position.copy(q.j); K.cap = K.vers(q.j, q.o.x, q.o.z); K.capNet(); },
    places() { const k = Math.max(0, Math.min(1, (K.L / K.H - .46) / 1.1)), o = V(-1 - 1.35 * k, 0, 3.4 - .3 * k), b = V(.35 + .2 * k, 3.02, 0), j = o.clone().lerp(b, .42).setY(0); return { o, b, j: j.add(V(.16, 0, -.1)) }; },
    tour() {
      if (reste-- <= 0) { let e; do e = ent(0, 3); while (e === ens); ens = e; reste = 3; K.paniers.forEach(p => p.retirer()); const p = S.mobile(ens, 3.02); p.o.position.x = this.places().b.x; K.paniers = [p]; const [x, y] = ecran(p.o.position); pop(mots(`Panier ${UNI[ens]}`), x, y + 150, '#ffd23f', 'grand'); }
      const dehors = Math.random() < .55, l = NOMBRES.filter(n => n.t !== dernierVu && (dehors ? n.ens > ens && n.ens <= ens + 2 : n.ens <= ens && n.ens >= ens - 1)); const n = K.n = alea(l); dernierVu = n.t;
      const o = K.adversaire(); o.jouer('dribble', { fondu: .25 }); K.tenir = K.ballon(n.t); K.tenir.o.position.copy(o.o.position).setY(1); K.lisser(0); K.montrer(n.t); K.jet = 'garde'; if (K.J.nom !== 'attente') K.J.jouer('attente', { fondu: .35, debut: 1 });
      c = { n, t: 0, d: Math.max(1.55, 2.9 - K.serie * .12), e: 'montre', veut: false, ok: n.ens <= ens, garde: K.garde }; $('bContre').disabled = false;
    },
    contrer() { if (!c || c.veut || K.parle || K.pause || !(c.e === 'montre' && c.t > .25 || c.e === 'vol' && c.b.s < .3)) return; c.veut = true; $('bContre').disabled = true; son.jouer('clic', .5); if (c.e === 'montre') c.t = Math.max(c.t, c.d - .1); },
    maj(dt) {
      if (!c || c.garde !== K.garde) return; const o = K.adversaire(), J = K.J; if (K.parle && c.e !== 'fin') return;
      if (c.e === 'montre') { if (!K.attend) c.t += dt; if (c.t >= c.d) { c.e = 'arme'; o.jouer('tir', { fondu: .15, vitesse: 1.15 }); } }
      else if (c.e === 'arme' && o.t >= .58) { const b = c.b = K.tenir, q = this.places(); K.tenir = null; Object.assign(b, { a: b.o.position.clone(), b: q.b.clone(), h: .5, s: 0, phase: 'vol', age: 0, n: c.n, fin: () => this.passe(b) }); b.rot.set(9, 0, 0); K.volants.push(b); son.jouer('tir', .55); c.e = 'vol'; }
      else if (c.e === 'vol' && c.veut) { const r = .42 - c.b.s; if (!c.saut && r < .36) { c.saut = 1; J.jouer('tir', { fondu: .09, debut: Math.max(.1, .6 - r * 1.15), vitesse: 1.15 }); } const s = Math.min(1, Math.max(0, 1 - Math.abs(r) / .36)); J.o.position.y = .42 * s; if (c.b.s >= .42) this.bloque(); }
      else if (c.e === 'fin' && J.o.position.y > 0) J.o.position.y = Math.max(0, J.o.position.y - dt * 2.2);
    },
    bloque() { const b = c.b; c.e = 'fin'; b.phase = 'libre'; b.v.set(-1.2, 1.6, 4.4); son.jouer('arceau', .9, .6); K.secouer(.3); K.jet = 'attend'; const [x, y] = ecran(b.o.position); if (!c.ok) { K.marquer(100, true, false, x, y); pop('Contré !', x, y - 46, vert, 'grand'); K.compter('contres', 10, 'mur10'); K.suite(.9); } else this.rate(`{${c.n.t}} ${c.n.e ? `= ${c.n.e}, il ` : ''}est bien dans ${UNI[ens]} : ce tir était bon. Le contrer, c’est faire faute.`); },
    passe(b) { const p = K.paniers[0]; c.e = 'fin'; b.phase = 'chute'; b.v.set(0, -2.6, 0); b.suit = p; p.touche(); son.jouer('filet', .7); const [x, y] = ecran(p.o.position); if (c.ok) { K.marquer(100, true, false, x, y); pop('Bien vu, il était bon', x, y + 50, '#fff'); K.suite(.8); } else { p.refus.material.opacity = .85; this.rate(`${pourquoi(c.n, ens)} Il fallait le contrer.`); } },
    rate(txt) { const n = c.n; K.punir(n); K.attendre(.7, async () => { await K.video.ensemble(n, ens, c.ok); if (c.garde !== K.garde) return; K.suite(.1); }); }
  };

  // ---------- LA CRAIE : on traduit une phrase ou une inégalité en intervalle
  let z = null, dem = [];
  const phrase = {
    double: i => `${ecrit(i.a)} ${i.fa ? '≤' : '<'} <i>x</i> ${i.fb ? '≤' : '<'} ${ecrit(i.b)}`,
    envers: i => `${ecrit(i.b)} ${i.fb ? '≥' : '>'} <i>x</i> ${i.fa ? '≥' : '>'} ${ecrit(i.a)}`,
    demi: i => i.b === I_ ? `<i>x</i> ${i.fa ? '≥' : '>'} ${ecrit(i.a)}` : `<i>x</i> ${i.fb ? '≤' : '<'} ${ecrit(i.b)}`,
    demi2: i => i.b === I_ ? `${ecrit(i.a)} ${i.fa ? '≤' : '<'} <i>x</i>` : `${ecrit(i.b)} ${i.fb ? '≥' : '>'} <i>x</i>`,
    motsDemi: i => i.b === I_ ? `les nombres ${i.fa ? 'supérieurs ou égaux' : 'strictement supérieurs'} à ${ecrit(i.a)}` : `les nombres ${i.fb ? 'inférieurs ou égaux' : 'strictement inférieurs'} à ${ecrit(i.b)}`,
    motsDeux: i => `les nombres entre ${ecrit(i.a)} et ${ecrit(i.b)}, ${i.fa ? `${ecrit(i.a)} compris` : `sans ${ecrit(i.a)}`}, ${i.fb ? `${ecrit(i.b)} compris` : `sans ${ecrit(i.b)}`}`
  };
  const vrai = (v, i) => { const l = []; if (isFinite(i.a)) l.push(`{${ecrit(i.a)}} ${i.fa ? '≤' : '<'} {${ecrit(v)}}`); if (isFinite(i.b)) l.push(`{${ecrit(v)}} ${i.fb ? '≤' : '<'} {${ecrit(i.b)}}`); return l.join(' et '); };
  // « Attrape ces ballons, laisse les autres dehors » : plusieurs intervalles conviennent
  function attrape() {
    for (;;) { const a = ent(-4, 1), b = Math.min(5, a + ent(2, 5)), i = iv(a, b, Math.random() < .5, Math.random() < .5), dans = [i.fa ? a : a + .5, i.fb ? b : b - .5], hors = [i.fa ? a - .5 : a, i.fb ? b + .5 : b]; if (Math.abs(hors[0]) > 5 || hors[1] > 5) continue; const m = Math.round((a + b) / 2); if (!dans.includes(m) && dedans(m, i)) dans.splice(1, 0, m); return { cible: i, dans, hors }; }
  }
  const doit = v => z.dans ? z.dans.includes(v) : dedans(v, z.cible);
  const craie = {
    entree() { dem = []; },
    tour() {
      if (!dem.length) dem = K.tuto ? ['double', 'motsDeux', 'attrape', 'demi', 'attrape', 'envers', 'motsDemi', 'attrape'] : ['motsDeux', 'attrape', 'demi', 'attrape', 'envers', 'motsDemi', 'attrape']; const g = dem.shift(), a = ent(-4, 1), b = Math.min(5, a + ent(2, 5)), f = () => Math.random() < .5; let i = iv(a, b, f(), f()); if (g === 'double' || g === 'envers') i = Math.random() < .7 ? (x => iv(a, b, x, !x))(f()) : i; const at = g === 'attrape' ? attrape() : null; if (at) i = at.cible; if (/emi/.test(g)) i = f() ? iv(a, I_, f(), false) : iv(-I_, b, false, f());
      z = { cible: i, cur: iv(-1, 1, true, true), txt: at ? `Attrape ${at.dans.map(ecrit).join(' ; ')}` : phrase[g](i), dans: at?.dans, hors: at?.hors, essai: 1, e: 'trace', garde: K.garde }; $('enonce').innerHTML = at ? `<div class="deux"><span style="--c:#3dff8a">Attrape ${at.dans.map(ecrit).join(' ; ')}</span><span style="--c:#ff3d62">Évite ${at.hors.map(ecrit).join(' ; ')}</span></div><small>Trace un seul panier. Plusieurs réponses sont possibles.</small>` : `<small>Trace le panier pour</small><b>${z.txt}</b>`; $('enonce').hidden = false; $('craie').hidden = false; this.dessine(); this.balle();
    },
    balle() { K.recevoirVide(); },
    dessine() { K.paniers.forEach(p => p.retirer()); const p = S.couloir(z.cur, 3.05, '#ffd23f'); p.pan.visible = false; K.paniers = [p]; $('vA').textContent = ecrit(z.cur.a); $('vB').textContent = ecrit(z.cur.b); for (const [id, f, o, x] of [['cA', z.cur.fa, '[', ']'], ['cB', z.cur.fb, ']', '[']]) { $(id).textContent = f ? o : x; $(id).disabled = !isFinite(id === 'cA' ? z.cur.a : z.cur.b); $(id).setAttribute('aria-label', `Crochet ${id === 'cA' ? 'de gauche' : 'de droite'}, ${f ? 'borne comprise' : 'borne exclue'}. Tourner le crochet`); } },
    peut() { return z && z.e === 'trace' && z.garde === K.garde && !K.parle && !K.pause; },
    borne(q, v) { if (!this.peut()) return; const d = { ...z.cur }; v = v > 5 ? I_ : v < -5 ? -I_ : v; if (q === 'a') { if (v === I_ || v >= d.b) return; if (!isFinite(d.a) && isFinite(v)) d.fa = true; d.a = v; } else { if (v === -I_ || v <= d.a) return; if (!isFinite(d.b) && isFinite(v)) d.fb = true; d.b = v; } const n = iv(d.a, d.b, d.fa, d.fb); if (n.texte === z.cur.texte) return; z.cur = n; son.jouer('clic', .25, 1.3); this.dessine(); },
    pas(q, s) { const v = z.cur[q]; this.borne(q, isFinite(v) ? v + s : v > 0 ? (s < 0 ? 5 : v) : s > 0 ? -5 : v); },
    tourner(q) { if (!this.peut() || !isFinite(z.cur[q])) return; const d = { ...z.cur }; d['f' + q] = !d['f' + q]; z.cur = iv(d.a, d.b, d.fa, d.fb); son.jouer('clic', .5); this.dessine(); K.paniers[0].bornes[q === 'a' ? 0 : 1].choc = .6; },
    // les cinq ballons qui vérifient le tracé : les bornes, un voisin de chaque côté, et un nombre qui trahit l'erreur s'il y en a une
    rafale() {
      if (!this.peut()) return; const { cible: q, cur: u } = z, faux = (z.dans ? [...z.dans, ...z.hors] : GRILLE).filter(v => doit(v) !== dedans(v, u)), l = z.dans ? [...z.dans, ...z.hors] : []; const met = v => isFinite(v) && Math.abs(v) <= 5 && !l.includes(v) && l.push(v);
      if (!z.dans) { if (faux.length) met(faux.find(v => v === q.a || v === q.b) ?? faux[faux.length >> 1]); met(q.a); met(q.b); met(isFinite(q.a) ? q.a - .5 : q.b - 1); met(isFinite(q.b) ? q.b + .5 : q.a + 1.5); met(isFinite(q.a) && isFinite(q.b) ? (q.a + q.b) / 2 : isFinite(q.a) ? 5 : -5); met(-5); met(5); }
      z.l = l.slice(0, 5).sort((a, b) => a - b); z.faux = faux; z.e = 'rafale'; z.i = 0; z.t = .5; K.jeterTenu(); $('craie').hidden = true;
    },
    maj(dt) {
      if (!z || z.garde !== K.garde || z.e !== 'rafale') return; z.t += dt; if (z.t < .56) return; z.t = 0; if (z.i >= z.l.length) { z.e = 'fin'; return K.attendre(1.0, () => this.verdict()); }
      const v = z.l[z.i++], b = K.tenir = K.ballon(ecrit(v)); b.o.position.set(K.P0.x, 1.4, K.P0.z - .3); b.cible = V(v * PAS, 3.05, 0); b.tv = .8; b.fin = () => this.tombe(b, v); K.jet = 'tir'; K.J.jouer('tir', { fondu: .09, debut: .3, vitesse: 1.25 });
    },
    tombe(b, v) { const p = K.paniers[0], dans = dedans(v, z.cur), juste = dans === doit(v), [x, y] = ecran(p.o.position.clone().setX(v * PAS)); b.phase = 'chute'; if (dans) { b.v.set(0, -2.6, 0); p.touche(); son.jouer('filet', .7); son.note(z.i); } else { const k = v === z.cur.a ? 0 : v === z.cur.b ? 1 : -1; b.phase = 'libre'; if (k >= 0) { p.bornes[k].choc = 1; son.jouer('arceau', .8); b.v.set(k ? 1.4 : -1.4, 2.2, .9); } else b.v.set(0, -3, .4); } pop(`${ecrit(v)} ${dans ? 'rentre' : 'dehors'}`, x, y - [26, 78, 52][z.i % 3], juste ? vert : rouge, 'maths petit'); },
    async verdict() {
      const g = K.garde, [x, y] = ecran(V(0, 3.2, 0)); $('enonce').classList.remove('non');
      if (!z.faux.length) { K.marquer(300, z.essai === 1, false, x, y); pop(`<i>x</i> ∈ ${z.cur.texte}`, x, y + 62, '#fff', 'maths'); if (z.essai === 1) K.compter('traces', 5, 'craie5'); $('enonce').hidden = true; return K.suite(1.1); }
      const v = z.l.find(v => z.faux.includes(v)), t = ecrit(v), dit = z.dans ? null : vrai(v, z.cible), oui = doit(v);
      K.punir({ t, txt: `${z.txt}${z.hors ? `, évite ${z.hors.map(ecrit).join(' ; ')}` : ''} : ${z.cible.texte}`, cle: z.txt }, true); await K.pause_(600); if (g !== K.garde) return;
      const etape = z.dans ? { q: `Relis la consigne. {${t}} fait-il partie des ballons à attraper ?`, vue: `<p class="rappel">Attrape ${z.dans.map(ecrit).join(' ; ')}<br>Évite ${z.hors.map(ecrit).join(' ; ')}</p>`, rep: [['Oui, à attraper', 'Il est dans la liste des ballons à éviter.'], ['Non, à éviter', 'Il est dans la liste des ballons à attraper.']], bon: oui ? 0 : 1, apres: 'Oui.' } : { q: `Remplace x par {${t}}. Est-ce que c’est vrai : ${dit} ?`, vue: `<p class="rappel">${z.txt}</p>`, rep: [['Vrai', `Regarde chaque signe. « ≤ » accepte l’égalité, « < » la refuse.`], ['Faux', `Regarde chaque signe. « ≤ » accepte l’égalité, « < » la refuse.`]], bon: oui ? 0 : 1, apres: oui ? `Vrai : {${t}} doit rentrer.` : `Faux : {${t}} doit rester dehors.` };
      await K.video.craie(t, v, z.cur, etape, oui, z.essai === 1 ? 'Je corrige mon panier' : 'Suite'); if (g !== K.garde) return;
      if (z.essai === 1) { z.essai = 2; z.e = 'trace'; $('craie').hidden = false; this.balle(); }
      else { await dire(`Regarde : ${z.dans ? 'un panier qui convient, c’est' : `${z.txt}, cela s’écrit`} ${z.cible.texte}.`, 'Suivant', 'neutre', K.guide()); if (g !== K.garde) return; $('enonce').hidden = true; K.suite(.1); }
    },
    // glisser une borne sur le terrain, ou la toucher pour tourner son crochet
    appui(x, y) { if (!this.peut()) return false; const p = K.paniers[0], d = p.bornes.map(b => { const [u, w] = ecran(b.position.clone().add(p.o.position)); return Math.hypot((u - x), (w - y) * .6); }), k = d[0] < d[1] ? 0 : 1; if (d[k] > 60) return false; z.prise = k ? 'b' : 'a'; z.x0 = x; z.bouge = false; return true; },
    glisse(x) { if (!z?.prise) return; if (Math.abs(x - z.x0) > 9) z.bouge = true; if (z.bouge) this.borne(z.prise, Math.round(K.valeur(x))); },
    lache() { if (z?.prise) { if (!z.bouge) this.tourner(z.prise); z.prise = null; } }
  };

  // ---------- LA PANNE : deux paniers éteints ; il faut savoir où ils sont pour viser
  let d = null, file = [], marque = null; const cartes = [];
  const DEM = {
    et: ['un nombre qui est dans I <b>et</b> dans J', (v, a, b) => a && b], inter: ['un nombre de I ∩ J', (v, a, b) => a && b], entier: ['un nombre <b>entier</b> de I ∩ J', (v, a, b) => a && b && Number.isInteger(v)],
    max: ['le plus grand entier de I ∩ J'], min: ['le plus petit entier de I ∩ J'], ou: ['un nombre de I ∪ J qui n’est pas dans I', (v, a, b) => b && !a], hors: ['un nombre qui n’est pas dans I ∪ J', (v, a, b) => !a && !b]
  };
  const bons = q => { const l = GRILLE.filter(v => (DEM[q.g][1] || DEM.entier[1])(v, dedans(v, q.I), dedans(v, q.J))); return q.g === 'max' ? l.slice(-1) : q.g === 'min' ? l.slice(0, 1) : l; };
  const panne = {
    entree() { file = []; marque = S.marqueur(); },
    sortie() { if (marque) marque.fin(); marque = null; },
    tour() {
      if (!file.length) file = [...(K.tuto ? ['et'] : []), 'inter', 'entier', 'max', 'ou', 'min', 'entier', 'hors', 'max']; const g = file.shift(), f = () => Math.random() < .5; let q, k = 0; do { const a = ent(-5, 1), b = a + ent(2, 5), a2 = ent(a + 1, b - 1), b2 = a2 + ent(2, 5); let i = iv(a, Math.min(5, b), f(), f()), j = b2 > 5 || Math.random() < .2 ? iv(a2, I_, f(), false) : iv(a2, b2, f(), f()); if (f() && g !== 'ou') [i, j] = [j, i]; q = { g, I: i, J: j }; k = bons(q).length; } while (k < 1 || k > (g === 'hors' || g === 'ou' ? 9 : 6) || q.I.texte === q.J.texte);
      d = { ...q, bons: bons(q), v: 0, essai: 1, e: 'vise', garde: K.garde }; K.paniers.forEach(p => p.retirer()); K.paniers = []; $('enonce').innerHTML = `<div class="deux"><span style="--c:#ffd23f">I = ${d.I.texte}</span><span style="--c:#ff4d8d">J = ${d.J.texte}</span></div><small>Vise</small><b>${DEM[g][0]}</b>`; $('enonce').hidden = false; this.arme();
    },
    arme() { d.e = 'vise'; $('viseur').hidden = false; this.regle(d.v); K.recevoirVide(); },
    peut() { return d && d.e === 'vise' && d.garde === K.garde && !K.parle && !K.pause; },
    regle(v) { if (!d) return; d.v = Math.max(-5, Math.min(5, Math.round(v * 2) / 2)); $('vV').textContent = ecrit(d.v); if (marque) marque.o.position.x = d.v * PAS; },
    appui(x) { if (!this.peut()) return false; d.prise = 1; this.regle(K.valeur(x)); return true; }, glisse(x) { if (d?.prise && this.peut()) this.regle(K.valeur(x)); }, lache() { if (d) d.prise = 0; },
    tire() {
      if (!this.peut() || !K.tenir) return; d.e = 'vol'; $('viseur').hidden = true; if (!K.paniers.length) { K.paniers = [S.couloir(d.I, 3.72, '#ffd23f'), S.couloir(d.J, 2.92, '#ff4d8d')]; K.paniers.forEach(p => p.eclat = 1); son.jouer('feu', .5, 1.4); }
      const v = d.v; K.tirerVers(V(v * PAS, 4.02, 0), b => { b.phase = 'chute'; b.v.set(0, -2.4, 0); b.croise = [[d.I, 'I', '#ffd23f'], [d.J, 'J', '#ff4d8d']].map(([i, nom], k) => ({ y: K.paniers[k].o.position.y, fn: () => { const p = K.paniers[k], oui = dedans(v, i), [x, y] = ecran(p.o.position.clone().setX(v * PAS)); if (oui) { p.touche(); son.jouer('filet', .75); son.note(k * 2); } else { const w = v === i.a ? 0 : v === i.b ? 1 : -1; if (w >= 0) { p.bornes[w].choc = 1; son.jouer('arceau', .6); } } pop(`${oui ? '∈' : '∉'} ${nom}`, x + 60, y + 14, oui ? '#3dff8a' : '#ff6b7a', 'maths'); } })); K.attendre(1.0, () => this.verdict(b)); });
    },
    async verdict(b) {
      const g = K.garde, v = d.v, a = dedans(v, d.I), j = dedans(v, d.J), e = ecrit(v), [x, y] = ecran(V(v * PAS, 3.3, 0));
      if (d.bons.includes(v)) { K.marquer(200, d.essai === 1, b.parfait, x, y); if (d.essai === 1) K.compter('inters', 5, 'inter5'); $('enonce').hidden = true; return K.suite(.9); }
      let t; const ou = a && !j ? 'I, mais pas dans J' : j && !a ? 'J, mais pas dans I' : a ? 'I et dans J' : ''; if (d.g === 'hors') t = `${e} est dans ${a && j ? 'I et dans J' : a ? 'I' : 'J'}. I ∪ J réunit tous les nombres de I et tous ceux de J.`; else if (d.g === 'ou') t = a ? `${e} est dans I. Il faut un nombre de J seulement.` : `${e} n’est ni dans I, ni dans J.`; else if (!(a && j)) { t = ou ? `${e} est dans ${ou}. Il doit traverser les deux paniers.` : `${e} n’est ni dans I, ni dans J.`; const w = [d.I, d.J].find(i => (v === i.a && !i.fa) || (v === i.b && !i.fb)); if (w) t = `${e} est une borne de ${w === d.I ? 'I' : 'J'}. Regarde le sens de son crochet.`; } else if (!Number.isInteger(v)) t = `${e} est bien dans les deux, mais ce n’est pas un entier.`; else t = `${e} est bien dans les deux, mais il existe un entier ${d.g === 'max' ? 'plus grand' : 'plus petit'} qui convient.`;
      K.punir({ t: e, txt: `I = ${d.I.texte} et J = ${d.J.texte} ; ${DEM[d.g][0]} : ${d.bons.length > 3 ? `par exemple ${ecrit(d.bons[d.bons.length >> 1])}` : d.bons.map(ecrit).join(' ou ')}`, cle: d.I.texte + d.J.texte }, true); await K.pause_(500); if (g !== K.garde) return; await K.video.deux(e, v, d.I, d.J, t, d.essai === 1 ? 'Je retente' : 'Suivant'); if (g !== K.garde) return; if (d.essai === 1) { d.essai = 2; this.arme(); } else { $('enonce').hidden = true; K.suite(.1); }
    }
  };
  return { 3: mur, 4: craie, 5: panne, etat: () => ({ c, z, d }) };
}

// Paniers sur la droite : des intervalles tirés au sort, dont un seul contient le nombre
export function ligneAuSort() {
  const VAL = [...Array(9).keys()].map(i => [ecrit(i - 4), i - 4]), DEC = [['2,9', 2.9], ['3,1', 3.1], ['−2,5', -2.5], ['0,5', .5], ['−0,1', -.1], ['1,5', 1.5], ['√2', Math.SQRT2], ['√3', Math.sqrt(3)], ['π', Math.PI], ['1/2', .5], ['−1/2', -.5], ['7/2', 3.5]];
  for (;;) {
    const e = Math.random() < .62, [t, v] = alea(e ? VAL : DEC), f = () => Math.random() < .5, bas = Math.floor(v), haut = Math.ceil(v); let bon, piege;
    if (e) { const g = f(), l = ent(2, 4); bon = Math.random() < .65 ? (g ? iv(v, v + l, true, f()) : iv(v - l, v, f(), true)) : iv(v - ent(1, 2), v + ent(1, 2), f(), f()); piege = f() ? iv(v, v + ent(2, 4), false, f()) : iv(v - ent(2, 4), v, f(), false); }
    else { bon = f() ? iv(bas, bas + ent(1, 3), f(), f()) : iv(haut - ent(1, 3), haut, f(), f()); piege = f() ? iv(haut, haut + ent(1, 3), true, f()) : iv(bas - ent(1, 3), bas, f(), true); }
    let a = ent(-5, 2), autre = iv(a, a + ent(2, 4), f(), f()); if (Math.random() < .2) piege = piege.a >= v ? iv(piege.a, I_, piege.fa, false) : iv(-I_, piege.b, false, piege.fb);
    const l = [bon, piege, autre]; if (l.some(i => (isFinite(i.a) && i.a < -5) || (isFinite(i.b) && i.b > 5)) || l.filter(i => dedans(v, i)).length !== 1 || new Set(l.map(i => i.a + '/' + i.b)).size < 3) continue; return { t, v, paniers: l.sort(() => Math.random() - .5) };
  }
}
