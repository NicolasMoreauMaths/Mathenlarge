/* solveur.mjs — joue une mission en passant par la feuille elle-même (pages ouvertes avec ?essai) */
import { modeleComplet } from '../controle.js';
import { plage, lire, nom, decaler } from '../formules.js';
const pause = ms => new Promise(f => setTimeout(f, ms));
const T = () => window.__tableur, bouton = t => [...document.querySelectorAll('.jeu button')].find(b => b.offsetParent && b.textContent.trim().startsWith(t));
const msg = () => (document.querySelector('.message:not([hidden])') || {}).textContent || '';
export async function ecrire(r, v) { const F = T().F(); F.choisir(r); if (!F.editer('')) return 'refus ' + r; F.champ.value = String(v).replace('.', typeof v === 'number' ? ',' : '.'); F.champ.dispatchEvent(new Event('input')); F.valider(); await pause(20); }
export async function resoudre(jusque = 99) {
  const L0 = T().etat().L; let tour = 0;
  while (tour++ < 60) {
    const { E, fini, L, ie, manche } = T().etat(); if (L !== L0) return 'mission changée'; if (fini) return ''; if (ie >= jusque) return '';
    const v = document.querySelector('.voile .gros'); if (v) { v.click(); await pause(60); continue; }
    const F = T().F(), avant = ie + '.' + manche;
    if (E.t === 'formule' && E.glisse) { F.choisir(E.source); const P = plage(Object.keys(E.en)[0]); await F.remplir(E.source, P[P.length - 1]); }
    else if (E.t === 'remplir') for (const [r, x] of Object.entries(E.en)) await ecrire(r, x);
    else if (E.t === 'tete') T().tete(E.bon);
    else if (E.t === 'nom') { document.querySelector('.rep').value = E.r.toLowerCase(); bouton('Vérifier').click(); }
    else if (E.t === 'clic' && E.confirme) { F.choisir(E.bon[0]); await pause(20); bouton('C\'est elle').click(); }
    else if (E.t === 'formule') { for (const [z, f] of Object.entries(E.en)) { const P = plage(z), p0 = P[0]; if (f && typeof f === 'object') return 'modèle inattendu'; await ecrire(p0, f); if (P.length > 1 && F.cellules()[p0] !== undefined) { const p = lire(p0), q = lire(P[P.length - 1]); if (p.c === q.c || p.l === q.l) await F.remplir(p0, P[P.length - 1]); else { await F.remplir(p0, nom(p.c, q.l)); await F.remplir({ a: p, b: { c: p.c, l: q.l } }, { c: q.c }); } } } }
    else if (E.t === 'donnee') for (const [r, x] of Object.entries(E.sol)) await ecrire(r, x);
    else if (E.t === 'clic') { for (const r of E.bon) { const td = F.td(r); td.scrollIntoView({ block: 'nearest' }); const b = td.getBoundingClientRect(), o = { bubbles: true, clientX: b.x + b.width / 2, clientY: b.y + b.height / 2, pointerType: 'mouse', button: 0 }; td.dispatchEvent(new PointerEvent('pointerdown', o)); td.dispatchEvent(new PointerEvent('pointerup', o)); await pause(30); } }
    else if (E.t === 'nombre') { const c = document.querySelector('.rep'); c.value = String(typeof E.rep === 'function' ? Math.round(E.rep(T().g) * 1e6) / 1e6 : E.rep).replace('.', ','); bouton('Vérifier').click(); }
    else if (E.t === 'choix') { const t = [].concat(E.choix[0])[0]; const b = [...document.querySelectorAll('.choix')].find(b => b.textContent.replace(/\s/g, '') === String(t).replace(/\s/g, '')); if (!b) return 'choix introuvable'; b.click(); }
    else if (E.t === 'prevoir') { const d = lire(E.de), a = lire(E.vers); document.querySelector('.rep').value = decaler(F.cellules()[E.de], a.c - d.c, a.l - d.l); bouton('Vérifier').click(); await pause(1500); }
    else if (E.t === 'plage') { const P = plage(E.bon); F.choisir(P[0]); F.choisir(P[P.length - 1], true); bouton('Vérifier').click(); }
    else if (E.t === 'graphique') { for (const [k, t] of [['noms', 'Les noms'], ['valeurs', 'Les valeurs']]) { bouton(t).click(); const P = plage(E[k]); F.choisir(P[0]); F.choisir(P[P.length - 1], true); T().zone && T().zone(P); await pause(20); } if (E.sortes) document.querySelector(`.sortes button[aria-label*="${{ barres: 'barres', circulaire: 'circulaire', courbe: 'Courbe' }[E.sorte]}"]`).click(); bouton('Tracer').click(); }
    else if (E.t === 'trous') { const f = Object.values(E.en)[0]; let reste = f; for (const x of E.trous) { if (x !== '_') { reste = reste.slice(x.length); continue; } const e = [...E.etiquettes].sort((a, b) => b.length - a.length).find(t => reste.startsWith(t)); [...document.querySelectorAll('.etiquettes button')].find(b => b.textContent === e).click(); reste = reste.slice(e.length); } }
    let w = 0; while (w++ < 60) { await pause(100); const s = T().etat(); if (s.fini || s.ie + '.' + s.manche !== avant) break; const n = document.querySelector('.message.oui:not([hidden]):not(.fin) .gros'); if (n && !s.fini) n.click(); if (document.querySelector('.message.non')) return `étape ${avant} (${E.t}) refusée : ${msg()}`; }
    if (w >= 60) return `étape ${avant} (${E.t}) bloquée : ${msg()} ${JSON.stringify(F.cellules()).slice(0, 300)}`;
  }
  return 'trop long';
}
