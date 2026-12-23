/* Lexique qui se remplit en jouant, mots cliquables et bulles de Zip. Commun à « Premier salaire » et « Objectif passeport » (les mots sont dans mots.js). */
'use strict';
const LEX = {}; Object.entries(MOTS).forEach(([ep, m]) => Object.entries(m).forEach(([k, e]) => { LEX[k] = Object.assign(e, { k, ep }); }));
const TOTAL_MOTS = Object.keys(LEX).length;
/* Espaces insécables : « 2 000 € », « ? », « ! » ne se séparent jamais */
const ty = s => s.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\d) (?=[€%])/g, '$1\u00a0').replace(/ (?=[?!:;»](?![a-z]))/g, '\u00a0').replace(/« /g, '«\u00a0');

/* ── Le lexique de l'élève ── */
const connu = k => S.libre || S.mots.includes(k);
function badge() { const n = S.mots.length; $('#lex-n').textContent = n; $('#lex-n').hidden = !n; }
function apprendre(k, depuis) { /* renvoie true si le mot est nouveau ; une petite carte s'envole vers le lexique */
  if (S.mots.includes(k)) return false; S.mots.push(k); S.neufs.push(k); sauver(); badge(); bip(740, 990);
  const b = $('#b-lex'); b.classList.remove('saute'); void b.offsetWidth; b.classList.add('saute');
  if (!calme() && depuis) { const a = depuis.getBoundingClientRect(), z = b.getBoundingClientRect(), v = document.createElement('div'); v.className = 'mot-vole'; v.textContent = `${LEX[k].ic} ${LEX[k].n}`; v.style.left = a.left + 'px'; v.style.top = a.top + 'px'; document.body.append(v); setTimeout(() => { v.style.transform = `translate(${z.left - a.left}px,${z.top - a.top}px) scale(.3)`; v.style.opacity = '.15'; }, 40); setTimeout(() => v.remove(), 850); }
  return true;
}
const ficheMot = (k, petit) => { const e = LEX[k]; return `<p class="def">${ty(e.d)}</p><p class="exe"><b>Exemple</b> ${ty(e.ex)}</p>`; };

/* Fenêtre du lexique : les mots rencontrés, rangés par épisode ; les autres restent à découvrir */
$('#b-lex').onclick = () => {
  const vus = Object.keys(LEX).filter(connu).length, neufs = S.neufs.slice(); S.neufs = []; sauver();
  const { boite } = fenetre('Ton lexique de l’argent', `<div class="lex-tete">${img('perso-robot')}<div><p>${vus ? `Tu connais <b>${vus} mot${vus > 1 ? 's' : ''} sur ${TOTAL_MOTS}</b>. ${vus < TOTAL_MOTS ? 'Les autres arrivent en jouant, ou quand tu touches un mot en pointillés.' : 'Tu les as tous, bravo&nbsp;!'}` : 'Il est encore vide. Il va se remplir au fil du jeu&nbsp;!'}</p><div class="jauge"><i style="width:${vus / TOTAL_MOTS * 100}%"></i></div></div></div><input type="search" placeholder="Chercher un mot" aria-label="Chercher un mot"><div class="lex-l"></div>`);
  const n = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const maj = q => {
    $('.lex-l', boite).innerHTML = EPISODES.map(ep => {
      const M = Object.keys(MOTS[ep.id]), v = M.filter(k => connu(k) && n(LEX[k].n + ' ' + LEX[k].d).includes(n(q))), r = M.filter(k => !connu(k)).length;
      if (!v.length && q) return ''; return `<section style="--ep:${ep.c};--epc:${ep.cc}"><h3>${ep.e} ${ep.mois}</h3>${v.map(k => `<details${q || neufs.includes(k) ? ' open' : ''}><summary><span>${LEX[k].ic}</span>${LEX[k].n}${neufs.includes(k) ? '<em>nouveau</em>' : ''}</summary>${ficheMot(k)}</details>`).join('')}${r && !q ? `<p class="lex-r">🔒 ${r} mot${r > 1 ? 's' : ''} à découvrir</p>` : ''}</section>`;
    }).join('') || '<p>Aucun mot trouvé dans ton lexique.</p>';
  };
  maj(''); $('input', boite).oninput = e => maj(e.target.value.trim());
};

/* ── Mots cliquables dans les textes : pointillés, une bulle s'ouvre au toucher ── */
const FORMES = Object.values(LEX).flatMap(e => e.f.split('|').map(f => [f, e.k])).sort((a, b) => b[0].length - a[0].length);
const RE_MOTS = new RegExp('(?<![\\p{L}\\d-])(?:' + FORMES.map(f => '(' + f[0].replace(/ /g, '[ \\u00a0]') .replace(/\((?!\?)/g, '(?:') + ')').join('|') + ')(?![\\p{L}\\d])', 'u');
const RE_MIN = new RegExp(RE_MOTS.source, 'iu'), SIGLES = /^(HT|TVA|TTC|CSG|TAEG)$/;
const ZONES = '.consigne,.bulle,.retour,.retenir,.q,.evt p,.bulletin .l,.regie>p,.diplome p,.bilan-l,.solde';
function lierMots(racine) {
  const Z = racine.matches && racine.matches(ZONES) ? [racine] : []; $$(ZONES, racine).forEach(z => Z.push(z));
  Z.forEach(z => {
    if (z.dataset.lie) return; z.dataset.lie = 1; const deja = new Set();
    const w = document.createTreeWalker(z, NodeFilter.SHOW_TEXT, { acceptNode: t => t.parentElement.closest('button,label,table,.t,.trou,h1,h2,h3,.qui') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT }), T = []; while (w.nextNode()) T.push(w.currentNode);
    T.forEach(function lie(t) {
      let reste = t.data, dec = 0, m; while ((m = RE_MIN.exec(reste.slice(dec)))) {
        const i = m.slice(1).findIndex(Boolean), k = FORMES[i][1], p = dec + m.index; if (deja.has(k) || (SIGLES.test(FORMES[i][0]) && m[0] !== FORMES[i][0])) { dec = p + m[0].length; continue; }
        deja.add(k); const s = t.splitText(p), apres = s.splitText(m[0].length), b = document.createElement('button'); b.type = 'button'; b.className = 'mot'; b.dataset.mot = k; b.textContent = s.data; s.replaceWith(b);
        const v = /^[,.…)]+/.exec(apres.data); if (v) { const r = apres.splitText(v[0].length), g = document.createElement('span'); g.className = 'nb'; b.replaceWith(g); g.append(b, apres); return lie(r); } /* la virgule reste collée au mot */
        return lie(apres);
      }
    });
  });
}
new MutationObserver(L => L.forEach(m => { const c = m.target.nodeType === 1 && m.target.closest('.retour,.bilan-l,.solde'); if (c && !c.querySelector('.mot')) { delete c.dataset.lie; lierMots(c); } m.addedNodes.forEach(n => n.nodeType === 1 && lierMots(n)); })).observe($('#scene'), { childList: true, subtree: true });
document.addEventListener('click', e => { const b = e.target.closest('[data-mot]'); if (b) { e.preventDefault(); e.stopPropagation(); bulleMot(b.dataset.mot, b); } }, true);
function bulleMot(k, el) {
  const v = $('.info-mot'); if (v) { const meme = v._el === el; v._ferme(); if (meme) return; }
  const e = LEX[k], b = document.createElement('div'); b.className = 'info-mot'; b._el = el; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', e.n);
  b.innerHTML = `<div class="h"><b>${e.ic} ${e.n}</b><button type="button" aria-label="Fermer">✕</button></div>${ficheMot(k)}`; document.body.append(b); apprendre(k, el); placer(b, el);
  const f = b._ferme = () => { b.remove(); removeEventListener('scroll', f); removeEventListener('resize', f); document.removeEventListener('pointerdown', hors); document.removeEventListener('keydown', esc); }, hors = x => { if (!b.contains(x.target) && !(x.target.closest && x.target.closest('[data-mot]'))) f(); }, esc = x => { if (x.key === 'Escape') { f(); el.focus(); } };
  $('button', b).onclick = () => { f(); el.isConnected && el.focus(); }; document.addEventListener('pointerdown', hors); document.addEventListener('keydown', esc); setTimeout(() => addEventListener('scroll', f, { once: true, passive: true }), 200); addEventListener('resize', f);
  $('button', b).focus({ preventScroll: true }); dire(`${e.n}. ${e.d} Exemple : ${e.ex}`);
}
/* Place une bulle sous sa cible, ou au-dessus, sans jamais sortir de l'écran */
function placer(b, el) {
  const r = el.getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, m = 12, haut = r.bottom + m + h <= innerHeight - 6 ? r.bottom + m : r.top - m - h >= 60 ? r.top - m - h : r.top + r.height / 2 > innerHeight / 2 ? 60 : Math.max(60, innerHeight - h - 10);
  b.style.top = haut + 'px'; b.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px';
}

/* ── Les bulles de tutoriel de Zip : une idée à la fois, l'élément concerné éclairé ──
   pas : { c: sélecteur éclairé, mot: clé du lexique, t: titre, x: texte } */
let tutoFerme = null;
function tuto(pas, fin) {
  if (tutoFerme) tutoFerme(); const P = pas.map(p => typeof p === 'function' ? p() : p).filter(p => !p.c || p.sinon || $(p.c)); if (!P.length) return fin && fin();
  const T = document.createElement('div'); T.className = 'tuto'; T.innerHTML = '<div class="spot"></div><div class="zip" role="dialog" aria-modal="true" aria-live="polite"></div>'; document.body.append(T); document.body.classList.add('en-tuto'); let i = 0; const spot = $('.spot', T), Z = $('.zip', T);
  const pose = () => { const c = P[i].c && $(P[i].c), H = innerHeight; if (!c || !c.offsetParent && getComputedStyle(c).position !== 'fixed' && !c.closest('.barre')) { spot.className = 'spot rien'; Z.style.left = Math.max(10, (innerWidth - Z.offsetWidth) / 2) + 'px'; Z.style.top = Math.max(62, (H - Z.offsetHeight) / 2) + 'px'; return; }
    const r = c.getBoundingClientRect(), g = 7; spot.className = 'spot'; Object.assign(spot.style, { left: r.left - g + 'px', top: r.top - g + 'px', width: r.width + 2 * g + 'px', height: r.height + 2 * g + 'px' }); placer(Z, { getBoundingClientRect: () => ({ left: r.left, width: r.width, top: r.top - g, bottom: r.bottom + g }) }); };
  const montre = () => {
    const p = P[i], e = p.mot && LEX[p.mot], neuf = e && !S.mots.includes(p.mot), c = p.c && $(p.c);
    Z.innerHTML = `<div class="zip-h">${img(neuf ? 'perso-robot-emote-yes' : 'perso-robot')}<div>${neuf ? '<em>Nouveau mot</em>' : ''}<b>${ty(p.t || `${e.ic} ${e.n}`)}</b></div></div>${p.x ? `<p>${ty(val(p.x))}</p>` : ''}${e && !p.court ? ficheMot(p.mot) : ''}
      <div class="zip-p">${P.length > 1 ? `<button type="button" class="passe">${i < P.length - 1 ? 'Passer' : ''}</button><span aria-label="${i + 1} sur ${P.length}">${P.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</span>` : '<span></span>'}<button type="button" class="btn petit suiv">${i < P.length - 1 ? 'Suivant' : 'Compris !'}</button></div>`;
    if (!P[i + 1] && $('.passe', Z)) $('.passe', Z).disabled = true; else if ($('.passe', Z)) $('.passe', Z).onclick = () => { P.slice(i).forEach(q => q.mot && !S.mots.includes(q.mot) && (S.mots.push(q.mot), S.neufs.push(q.mot))); sauver(); badge(); ferme(); };
    $('.suiv', Z).onclick = () => { if (p.mot) apprendre(p.mot, $('.zip-h b', Z)); if (++i < P.length) { bip(620); montre(); } else ferme(); };
    if (c && !c.closest('.barre')) { const r = c.getBoundingClientRect(), H = Z.offsetHeight + 30; if (r.top < 70 || r.bottom + H > innerHeight) scrollBy(0, r.height + H + 70 > innerHeight ? r.top - 75 : r.bottom + H - innerHeight); }
    pose(); $('.suiv', Z).focus({ preventScroll: true });
  };
  const touche = e => { if (e.key === 'Escape') { const b = $('.passe', Z); b && !b.disabled ? b.click() : $('.suiv', Z).click(); } else if (e.key === 'Tab') { const B = $$('button:not(:disabled)', Z), k = B.indexOf(document.activeElement); e.preventDefault(); B[(k + (e.shiftKey ? B.length - 1 : 1)) % B.length].focus(); } };
  const ferme = () => { T.remove(); document.body.classList.remove('en-tuto'); removeEventListener('resize', pose); removeEventListener('scroll', pose); document.removeEventListener('keydown', touche); tutoFerme = null; const h = $('h1,h2', $('#scene')); h && h.focus({ preventScroll: true }); fin && fin(); };
  tutoFerme = () => { T.remove(); document.body.classList.remove('en-tuto'); removeEventListener('resize', pose); removeEventListener('scroll', pose); document.removeEventListener('keydown', touche); tutoFerme = null; };
  addEventListener('resize', pose); addEventListener('scroll', pose, { passive: true }); document.addEventListener('keydown', touche); montre();
}
