// Foot : la ligne de but est une droite graduée. Le gardien et le mur couvrent des intervalles ; on tire là où il n'y a personne, puis on passe dans les buts.
import { inter, dedans, inegalite, distance, hasard, brasser, ecr } from './donnees.js';

export function foot(K) {
  const { T, V, son, $ } = K, B = K.TR.BUT, X = x => x * B.pas, POINT = V(0, .17, 5.6), DEP = [.9, 7.75, 0]; let effet = -.16, feu = 0, bonus = []; let ballon = null, pan = [], rep = null, etiq = null, but = { x: 0, y: 1 };
  const ecrire = (i, niv) => { const f = [i.texte]; if (niv > 1) f.push(inegalite(i)); if (niv > 2 && isFinite(i.a) && isFinite(i.b) && i.fa === i.fb) f.push(distance(i), distance(i)); return hasard(f); };
  // --- panneaux de couleur dans le but : les intervalles couverts, révélés après le tir
  function montrer(i, coul, h = B.h, bas = 0, op = .38) {
    const a = Math.max(i.a, -B.bout), b = Math.min(i.b, B.bout), g = new T.Group(), m = new T.Mesh(new T.PlaneGeometry(Math.max(.05, X(b - a)), h), new T.MeshBasicMaterial({ color: coul, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide })); g.add(m); const cm = new T.MeshBasicMaterial({ color: '#fff' });
    for (const [v, f, s] of [[i.a, i.fa, 1], [i.b, i.fb, -1]]) { if (!isFinite(v)) continue; const k = new T.Group(), x = X(v) - X((a + b) / 2); k.position.set(x, 0, .02); const p = new T.Mesh(new T.BoxGeometry(.05, h * .96, .05), cm); k.add(p); for (const u of [-1, 1]) { const q = new T.Mesh(new T.BoxGeometry(.2, .05, .05), cm); q.position.set((f ? s : -s) * .1, u * h * .47, 0); k.add(q); } g.add(k); }
    g.position.set(X((a + b) / 2), bas + h / 2, .1); K.ajouter(g); pan.push(g); return g;
  }
  const ranger = () => { pan.forEach(p => { K.jeter(p); }); pan = []; };
  const oter = o => { if (o) K.jeter(o); };
  function etiquette(t, coul = '#3dff8a') { if (etiq?.t === t + coul) return; const p = etiq?.m.position.clone(); if (etiq) K.jeter(etiq.m); const tx = K.C.etiquette(t, coul), m = new T.Mesh(new T.PlaneGeometry(2.1, .493), new T.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false })); m.renderOrder = 10; if (p) m.position.copy(p); K.ajouter(m); etiq = { m, t: t + coul }; }
  const effacerRep = () => { if (rep) K.jeter(rep); if (etiq) K.jeter(etiq.m); rep = etiq = null; K.trait(null); };
  const vueG = () => { const p = K.po(); K.cadre({ c: [0, p ? 1.6 : 1.45, 0], dir: [0, .1, 1], l: 8.4, h: p ? 5.4 : 3.7, haut: p ? 210 : K.bas() ? 122 : 188, bas: p ? 210 : K.bas() ? 30 : 170 }); };
  const vue = net => { const p = K.po(); K.cadre({ c: [0, 1.72, 0], dir: [0, p ? .24 : .16, 1], l: p ? 7.9 : 8.6, h: p ? 6.2 : K.bas() ? 5.4 : 6.1, haut: p ? 190 : K.bas() ? 92 : 206, bas: p ? 190 : K.bas() ? 46 : 110, net }); };
  // le modèle contient deux ballons côte à côte : on garde le mieux gonflé
  const moitie = g => { const p = g.attributes.position, ix = g.index.array; g.computeBoundingBox(); const c = (g.boundingBox.min.x + g.boundingBox.max.x) / 2, l = []; for (let i = 0; i < ix.length; i += 3) if (p.getX(ix[i]) + p.getX(ix[i + 1]) + p.getX(ix[i + 2]) > 3 * c) l.push(ix[i], ix[i + 1], ix[i + 2]); const vus = new Map(), n = new T.BufferGeometry(); for (const i of l) if (!vus.has(i)) vus.set(i, vus.size); for (const k in g.attributes) { const a = g.attributes[k], v = new Float32Array(vus.size * a.itemSize); for (const [i, j] of vus) for (let q = 0; q < a.itemSize; q++) v[j * a.itemSize + q] = a.getComponent(i, q); n.setAttribute(k, new T.BufferAttribute(v, a.itemSize)); } n.setIndex(l.map(i => vus.get(i))); return n; };
  async function poserBallon() { if (!ballon) { const b = (await K.TR.modele('balle_foot')).clone(true), m = []; b.traverse(o => o.isMesh && m.push(o)); for (const o of m) o.geometry = moitie(o.geometry); const bb = new T.Box3().setFromObject(b), k = .36 / (bb.max.y - bb.min.y), c = bb.getCenter(V()); b.scale.multiplyScalar(k); b.position.copy(c).multiplyScalar(-k); ballon = new T.Group(); const r = new T.Group(); r.add(b); ballon.add(r); r.position.y = .18; ballon.r = r; K.ajouter(ballon); } ballon.position.set(POINT.x, 0, POINT.z); ballon.r.rotation.set(0, 0, 0); ballon.visible = true; }
  const pose = () => { K.personne(K.J, ...DEP, 'attente'); K.personne(K.lui, 0, .35, Math.PI, 'attente'); K.J.regard = null; };

  // --- je tire au doigt : l'arrivée du trait donne x, sa courbure donne l'effet. Renvoie { x, y }
  function viser() {
    return new Promise(ok => {
      but = { x: 0, y: .9 }; effet = -.16; const ann = new T.Mesh(new T.TorusGeometry(.22, .04, 10, 32), new T.MeshBasicMaterial({ color: '#3dff8a', depthTest: false })); ann.renderOrder = 10; rep = K.ajouter(ann); let bas = null, tire = false, trace = [], vu = false; ann.visible = false;
      const maj = (x, y) => { vu = ann.visible = true; but.x = Math.max(-5, Math.min(5, Math.round(x / B.pas * 2) / 2)); but.y = Math.max(.25, Math.min(2.25, y)); ann.position.set(X(but.x), but.y, .12); etiquette(ecr(but.x), Math.abs(but.x) === 5 ? '#ffd23f' : '#3dff8a'); etiq.m.position.set(X(but.x), but.y + (but.y > 1.7 ? -.55 : .5), .14); const pts = [], b = X(but.x); for (let i = 1; i < 20; i++) { const s = i / 20; pts.push(V(b * s + Math.sin(s * Math.PI) * effet * 2.4, .17 + (but.y - .17) * s + Math.sin(s * Math.PI) * .5, POINT.z * (1 - s))); } K.trait(pts, feu ? '#ff9a4c' : '#fff'); };
      const fin = () => { if (tire || !vu) return; tire = true; K.geste(null); K.consigne(''); ok({ ...but }); }, suivre = (x, y) => { const p = K.mur(x, y, .12); if (p) maj(p.x, p.y); };
      const courbe = () => { if (trace.length < 5) return; const [x0, y0] = trace[0], [x1, y1] = trace[trace.length - 1], l = Math.hypot(x1 - x0, y1 - y0); if (l < 60) return; let m = 0; for (const [x, y] of trace) { const d = ((y1 - y0) * (x - x0) - (x1 - x0) * (y - y0)) / l; if (Math.abs(d) > Math.abs(m)) m = d; } effet = Math.max(-.9, Math.min(.9, -m / l * 3)); };
      K.geste({ debut(x, y) { bas = [x, y]; trace = [[x, y]]; const p = K.mur(x, y, .12), pres = vu && p && Math.hypot(p.x - X(but.x), p.y - but.y) < .4; bas.pres = pres; if (p && p.y > .1) suivre(x, y); }, glisse(x, y, souris) { if (!bas) { if (souris) { const p = K.mur(x, y, .12); if (p && p.y > .1) suivre(x, y); } return; } trace.push([x, y]); const p = K.mur(x, y, .12); if (p && p.y > .05) { courbe(); suivre(x, y); } }, fin(x, y) { if (!bas) return; const d = Math.hypot(x - bas[0], y - bas[1]), p = bas.pres; bas = null; if (d > 45 ? vu : p) fin(); }, touche(c) { if (c === 'ArrowLeft') maj(X(but.x - .5), but.y); if (c === 'ArrowRight') maj(X(but.x + .5), but.y); if (c === 'ArrowUp') maj(X(but.x), but.y + .3); if (c === 'ArrowDown') maj(X(but.x), but.y - .3); if (c === 'Space') vu ? fin() : maj(0, .9); } });
    });
  }
  // anneaux d'or : un but qui passe dedans compte double. Certains sont un piège : la place est couverte
  function anneaux(L) {
    bonus = []; const l = libres(L), p = valeurs.filter(x => !l.includes(x)), v = brasser([hasard(p), ...(Math.random() < .75 ? [hasard(l)] : [hasard(p)])]).filter((x, i, a) => a.findIndex(y => Math.abs(x - y) < 1) === i); for (const x of v) { const y = 1.95 - Math.random() * .3, m = K.ajouter(new T.Mesh(new T.TorusGeometry(.3, .05, 12, 36), new T.MeshStandardMaterial({ color: '#ffd23f', emissive: '#ffb21f', emissiveIntensity: .9, metalness: .5, roughness: .3 }))); m.position.set(X(x), y, .18); bonus.push({ x, y, m }); } let t = 0; const moi = bonus; K.tousLes(dt => { t += dt; moi.forEach((b, i) => { b.m.rotation.y = Math.sin(t * 2 + i) * .5; }); });
  }
  const oterBonus = () => { bonus.forEach(b => K.jeter(b.m)); bonus = []; };
  async function frappe(p, x, y, sauve, dx) {   // p : qui tire
    p.jouer('frappe', { fondu: .12, vitesse: 1.15 }); await K.anime(.7); son.jouer('frappe', .9); const b = X(x), but_ = V(b, y, sauve ? .5 : -.7); let fait = false;
    await K.anime(.62, (s, t) => { const k = Math.min(1, s); ballon.position.set(b * k + Math.sin(k * Math.PI) * effet * 2.4, (y - .17) * k + Math.sin(k * Math.PI) * .5, POINT.z + (but_.z - POINT.z) * k); ballon.r.rotation.x -= .5; ballon.r.rotation.y += effet * .3; if (feu) K.C.flamme(ballon.position.clone().setY(ballon.position.y + .18), '#ff7a1f', 1.5); if (!fait && s > .3) { fait = true; plonger(dx, y, sauve); } });
    if (sauve) { son.jouer('raquette', .6, .6); const q = ballon.position.clone(), s_ = x >= 0 ? 1 : -1; K.anime(.9, (s, t) => { ballon.position.set(q.x + s_ * t * 1.6, Math.max(0, q.y + 2 * t - 5.5 * t * t), q.z + t * 3.4); }); } else { son.jouer('filet', 1); const f = K.terrain.filet; K.anime(.5, s => { f.position.z = -1.05 - Math.sin(s * 3.14) * .28; }); const q = ballon.position.clone(); K.anime(.7, (s, t) => { ballon.position.set(q.x, Math.max(0, q.y - 4.9 * t * t), q.z - .1 * s); }); }
  }
  let plonge = null;
  function plonger(x, y, touche) {   // le gardien : la main va sur le ballon s'il l'arrête
    const p = plonge, d = p.o.position.x, but_ = X(x), s_ = Math.sign(but_ - d) || 1, loin = Math.abs(but_ - d); const cible = V(but_, y, .5); p.jouer('attente', { fondu: .05 }); p.apres = q => { const k = q.kp || 0; q.tendre(0, A.set(but_ - .12, cible.y, .55), V(-s_ * .3, 1, .4), k); q.tendre(1, B2.set(but_ + .12, cible.y, .55), V(-s_ * .3, 1, .4), k); };
    K.anime(.32, s => { const k = K.lisse(s); p.kp = k; p.o.position.x = d + (but_ - s_ * Math.min(.5, loin * .4) - d) * k; p.o.position.y = Math.max(0, Math.sin(s * 2.2)) * .25; p.o.rotation.z = (p === K.J ? 1 : 1) * -s_ * Math.min(1.15, loin * .55) * k * (y < 1.3 ? 1 : .6); }).then(() => K.anime(.7)).then(() => K.anime(.4, s => { p.kp = 1 - s; p.o.rotation.z *= 1 - s; p.o.position.y = Math.max(0, p.o.position.y * (1 - s)); })).then(() => { p.apres = null; p.o.rotation.z = 0; p.o.position.y = 0; });
  }
  const A = V(), B2 = V(), A3 = { };

  // --- tirages : I (gardien) et J (mur). Il reste toujours au moins une place libre
  const valeurs = Array.from({ length: 21 }, (_, i) => i / 2 - 5), libres = l => valeurs.filter(x => !l.some(i => dedans(x, i)));
  function couverture(niv, etroit) {
    for (; ;) {
      const r = () => Math.random() < .5; let I, J = null;
      if (etroit) { const c = Math.floor(Math.random() * 7) - 3, k = Math.random(); if (k < .4) { I = inter(-5, c, true, false); J = inter(c, 5, false, true); } else if (k < .7) { I = inter(-5, c, true, r()); J = inter(c + 1, 5, r(), true); } else { I = inter(-Infinity, c, false, false); J = inter(c, 6, false, true); if (r()) J = inter(c, Infinity, false); } const l = libres([I, J]); if (l.length && l.length < 4) return [I, J]; continue; }
      const a = -5 + (Math.random() * 6 | 0), b = a + 3 + (Math.random() * 4 | 0); if (b > 5) continue; I = niv > 2 && r() ? inter(a, b, true, true) : inter(a, b, r(), r()); if (niv > 1 || r()) { const c = -5 + (Math.random() * 9 | 0), d = c + 2 + (Math.random() * 4 | 0); if (d > 5) continue; J = inter(c, d, r(), r()); if (niv > 2 && Math.random() < .3) J = r() ? inter(-Infinity, d, false, r()) : inter(c, Infinity, r()); }
      const l = libres(J ? [I, J] : [I]), n = l.length; if (n >= 2 && n <= (niv > 1 ? 7 : 9) && !(I.a <= J?.a && I.b >= J?.b)) return J ? [I, J] : [I];
    }
  }
  const cadreE = (t, l) => K.enonce(`<p>${t}</p><div class="deux">${l.map(([n, x, c]) => `<span style="--c:${c}"><small>${n}</small> ${x}</span>`).join('')}</div>`);

  async function monTir(niv, num, etroit) {
    await poserBallon(); plonge = K.lui; pose(); ranger(); vue(); const L = K.opt.L = couverture(niv, etroit); K.opt.I = null; const nomG = K.C.nom(K.qui), mur = K.C.nomMur(K.qui); cadreE('Tire là où personne ne couvre.', L.map((i, k) => [k ? mur : nomG, ecrire(i, etroit ? 2 : niv), k ? '#ffb84d' : '#ff4d8d'])); anneaux(L); K.consigne(feu ? 'Tir en feu : ce but compte double !' : num === 0 ? 'Glisse le doigt du ballon jusqu’au but' : 'Dans un anneau d’or, le but compte double'); if (feu) son.jouer('feu', .7);
    const t = await viser(); const pris = L.find(i => dedans(t.x, i)), l = libres(L), pres = L[0], dx = pris ? t.x : Math.abs(t.x - pres.a) < Math.abs(t.x - pres.b) ? Math.max(-5, pres.a) : Math.min(5, pres.b); K.barre(''); etiq && (etiq.m.visible = false); K.trait(null); rep.visible = false;
    const or = !pris && bonus.find(b => b.x === t.x && Math.abs(b.y - t.y) < .5); if (or) { but.y = t.y = or.y; } K.camera([X(t.x) * .2, K.po() ? 1.9 : 1.6, K.po() ? 14 : 10.2], [X(t.x) * .35, K.po() ? 1.5 : 2.3, 0]); await frappe(K.J, t.x, t.y, !!pris, dx); const vaut = (or ? 2 : 1) * (feu ? 2 : 1); feu = 0; if (or) for (let i = 0; i < 14; i++) K.C.flamme(or.m.position, '#ffd23f', 1.6); oterBonus(); const h = L.length > 1 ? B.h / 2 : B.h; L.forEach((i, k) => montrer(i, k ? '#ffb84d' : '#ff4d8d', h, L.length > 1 ? (k ? 0 : h) : 0)); effacerRep();
    const v = { t: ecr(t.x), v: t.x, txt: `${K.nb(ecr(t.x))} : ${L.map(i => i.texte).join(' et ')}` };
    if (!pris) { K.juste('buts'); K.fete(); if (l.length === 1) K.succes('souris'); K.secouer(.2); K.pop(vaut > 3 ? 'But quadruple !' : vaut > 1 ? 'But double !' : 'But !', K.L / 2, K.H * .5, vaut > 1 ? '#ffd23f' : '#3dff8a', 'grand'); K.visage('surpris'); K.personne(K.J, (t.x > 0 ? -1 : 1) * (K.po() ? 1.2 : 2.3), 3.6, Math.PI, 'danse'); await K.pause(1.7); }
    else { K.visage('joie'); K.pop('Arrêté !', K.L / 2, K.H * .5, '#ff8fb6', 'grand'); K.faute(v); await K.pause(1.2); await K.ralenti(() => L.length > 1 ? K.video.deux(v.t, v.v, L[0], L[1], `{${v.t}} est ${dedans(v.v, L[0]) && dedans(v.v, L[1]) ? 'dans I et dans J' : dedans(v.v, L[0]) ? 'dans I' : 'dans J'} : la place était prise. Il fallait viser hors de I ∪ J.`) : K.video.intervalle(v.t, v.v, L[0])); }
    ranger(); K.enonce(''); return pris ? 0 : vaut;
  }
  // --- je garde le but : on place ses gants (centre), ils couvrent un rayon donné
  async function monArret(niv, num) {
    await poserBallon(); plonge = K.J; K.personne(K.lui, ...DEP, 'attente'); K.personne(K.J, 0, .35, Math.PI, 'attente'); ranger(); vueG(); const r = hasard(niv > 1 ? [1, 1.5, 2, 2.5] : [1, 2]); let c; do c = niv > 1 ? Math.round(Math.random() * 14 - 7) / 2 : Math.round(Math.random() * 6 - 3); while (Math.abs(c) + r > 5 || !c); const I = K.opt.I = inter(c - r, c + r), forme = niv > 2 ? hasard([I.texte, inegalite(I), distance(I), distance(I)]) : niv > 1 ? hasard([I.texte, inegalite(I)]) : I.texte;
    cadreE(`${K.C.nom(K.qui)} tire dans cet intervalle. Tes gants couvrent ${ecr(r)} de chaque côté.`, [['Tir', forme, '#ff4d8d']]); K.consigne('Glisse pour placer tes gants');
    const x = await new Promise(ok => {
      let v = 0, tenu = false, z = null; const maj = p => { v = Math.max(-5, Math.min(5, Math.round(p * 2) / 2)); if (z) { K.jeter(z); pan = pan.filter(q => q !== z); } z = montrer(inter(v - r, v + r), '#3dff8a', 1.9, .1, .3); K.J.o.position.x = X(v); etiquette(`centre ${ecr(v)}`); etiq.m.position.set(Math.max(-2.7, Math.min(2.7, X(v))), 2.24, .3); const s = $('sVal'); if (s) s.textContent = ecr(v); }, fin = () => { if (v === null) return; const x = v; v = null; K.geste(null); K.barre(''); K.consigne(''); ok(x); };
      const b = K.barre('<button id="sTir" class="action">Je suis prêt</button>'); b.querySelector('#sTir').onclick = b.querySelector('#sTir').onpointerup = fin; const suivre = (x, y) => { const p = K.mur(x, y, .3); if (p) maj(p.x / B.pas); };
      K.geste({ debut(x, y) { tenu = true; suivre(x, y); }, glisse(x, y) { if (tenu) suivre(x, y); }, fin() { tenu = false; }, touche(c) { if (c === 'ArrowLeft') maj(v - .5); if (c === 'ArrowRight') maj(v + .5); if (c === 'Space') fin(); } }); maj(0);
    });
    const ok = x === c, t = ok ? c + (Math.random() * 2 - 1) * r : x < c ? c + r : c - r, tir = Math.round(t * 2) / 2, y = .5 + Math.random() * 1.4; if (etiq) etiq.m.visible = false; let capte = false; if (ok) { K.consigne('Il s’élance… attrape-la quand le cercle se ferme !'); K.frapper(V(X(tir), y, .4), 1.32).then(e => { capte = Math.abs(e) < .12; }); } effet = (Math.random() - .5) * .9; await frappe(K.lui, tir, y, ok, ok ? tir : x + Math.sign(tir - x) * r * .6); montrer(I, '#ff4d8d', .5, 0, .6); effacerRep();
    if (ok) { K.consigne(''); K.juste('arrets'); K.fete(); if (capte) { feu = 1; K.C.pile(); K.secouer(.15); } K.pop(capte ? 'Captée ! Ton prochain tir est en feu' : 'Repoussée !', K.L / 2, K.H * .5, capte ? '#ff9a4c' : '#3dff8a', capte ? 'phrase' : 'grand'); K.visage('surpris'); await K.pause(1.6); } else { K.visage('joie'); K.pop('But encaissé', K.L / 2, K.H * .5, '#ff8fb6', 'grand'); K.faute({ t: ecr(c), v: c, txt: `centre de ${I.texte} : ${K.nb(ecr(c))}` }); await K.pause(1); await K.ralenti(() => K.video.centre(I, x, r)); }
    ranger(); K.enonce(''); return ok;
  }

  return async o => {
    ballon = null; pan = []; rep = etiq = null; feu = 0; bonus = []; plonge = K.lui; await poserBallon(); pose(); if (!K.po()) { K.personne(K.C.pnj.nadia, -5, 3.4, -Math.PI / 2 - .6, 'fier'); } vue(true); K.opt.retailler = () => vue(true); const P = K.P(), m = o.defi; await K.pause(.5);
    if (m) {
      let n = 0, k = 0, f = 0; if (m.k === 'f1') { K.score(0, null, 'Tir', '1/8'); if (!P.tuto.f1) { P.tuto.f1 = 1; await K.dire('Ils couvrent presque toute la ligne. Cherche bien : parfois, il ne reste qu’un seul nombre de libre. Tout se joue sur les crochets.', 'Je regarde'); } while (k < 8) { K.score(n, null, 'Tir', `${k + 1}/8`); if (await monTir(2, k, true)) n++; feu = 0; k++; } }
      else { while (f < 3) { K.score(n, null, 'Vies', 3 - f); (await monArret(1 + Math.floor(n / 3), k++)) ? n++ : f++; } } K.score(n, null, 'Fini', '–'); return { valeur: n };
    }
    const tours = o.court ? 2 : 4; let a = 0, b = 0, i = 0; K.score(0, 0, 'Tir', `1/${tours}`);
    if (!P.tuto.foot) { P.tuto.foot = 1; await K.dire('La ligne de but est une droite graduée, de −5 à 5. Chaque joueur couvre un intervalle : si ton tir tombe dedans, il est arrêté.', 'D’accord'); await K.dire('Lis ce qu’ils couvrent, puis trouve un nombre qui n’est dans aucun intervalle. Ensuite, on échange : tu passes dans les buts !', 'À moi'); }
    for (; i < tours || (a === b && i < tours + 4); i++) { K.score(a, b, i < tours ? 'Tir' : 'Mort subite', i < tours ? `${i + 1}/${tours}` : '!'); if (i === tours) K.pop('Mort subite !', K.L / 2, K.H * .35, '#ffd23f', 'grand'); const niv = K.niv + (i > 1 ? 1 : 0); K.pop('À toi de tirer', K.L / 2, K.H * .3, '#fff', 'phrase'); await K.pause(.5); a += await monTir(niv, i); K.score(a, b, 'Tir', `${i + 1}/${tours}`); K.coupe(); await K.pause(.3); if (i === 0 && !P.tuto.foot2) { P.tuto.foot2 = 1; await poserBallon(); K.personne(K.J, 0, .35, Math.PI, 'attente'); await K.dire('Maintenant, tu gardes le but. Pour couvrir tout l’intervalle, place tes gants bien au milieu : le milieu de [1 ; 5], c’est 3.', 'Je suis prêt'); } K.pop('À toi d’arrêter', K.L / 2, K.H * .3, '#fff', 'phrase'); if (!await monArret(niv, i)) b++; K.score(a, b, 'Tir', `${i + 1}/${tours}`); K.coupe(); await K.pause(.3); }
    K.C.garder(); son.jouer('sifflet', .4); return { gagne: a > b, moi: a, lui: b, net: b === 0 };
  };
}
