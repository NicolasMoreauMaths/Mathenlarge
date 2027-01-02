/* ═══════════════════════════════════════════════════════════════
   theme-5e/socle.js — Mathenlarge
   Ce qui est commun aux feuilles d'exercices à thème de 5e. Le thème est
   posé PAR-DESSUS la fiche : aucune question n'est touchée, et retirer les
   deux lignes <script> de la page suffit à l'enlever.

   MEL5({ nom, titre, lien, aide, fiches, images, scene })
     nom     dossier du thème (theme-5e/<nom>/planche.webp)
     titre   « La pêche aux canards »
     lien    une phrase : le rapport entre le thème et la notion
     aide    une phrase : ce que l'élève peut faire dans la scène
     fiches  { '5eme_ch18_exercice1.html': 37 }  les fiches du chapitre et leur nombre de questions
     images  { canard: [x, y, l, h] }            coordonnées dans la planche (écrites par atelier/planche.js)
     scene(S)  rend { dessine(t, dt), reussite(n, avant), touche(quoi, x, y), taille() } ; tout est facultatif sauf dessine.
               dessine rend true tant que quelque chose bouge (sinon la scène se repose).

   Ce que S propose
     S.L, S.H      largeur et hauteur de la scène (H vaut toujours 300 ; L va de 450 à 1100 selon l'écran)
     S.c           le contexte 2D, déjà à l'échelle          S.etroit   true sur téléphone
     S.n, S.total  questions réussies, questions du chapitre (toutes ses fiches réunies)
     S.fini        true quand tout le chapitre est réussi
     S.loin        (dans reussite) true si l'élève ne voit pas la scène : une petite vue paraît 4 secondes, il faut donc montrer quelque chose tout seul
     S.memo        objet gardé d'une visite à l'autre : le modifier, puis S.garde()
     S.img(nom, x, y, {h, l, ax, ay, rot, miroir, a})  dessine une image ; (ax, ay) = point d'accroche, de 0 à 1
     S.txt(texte, x, y, {t, c, al, gras, fond, bl})    texte ; t en pixels réels (jamais moins de 13 à l'écran)
     S.bouton(texte, action) → bouton HTML sous la scène ; S.regle(texte, min, max, pas, valeur, action) → curseur
     S.dis(html)   la phrase sous la scène                    S.reveille()  relance l'animation
     S.calme       true si l'appareil demande moins de mouvements : aller directement à l'état final

   L'élève qui n'en veut pas : « Masquer les visuels » (même choix que sur toutes les fiches, localStorage mel_visuels).
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const ICI = (document.currentScript.src || '').replace(/[^/]*$/, ''), H = 300;
const lit = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const CSS = `
.t5-outils{display:flex;margin:0 0 .8rem}
.t5-outils button,.t5-bas button{font:700 .95rem/1.3 'DM Sans',sans-serif;min-height:44px;padding:.45rem .95rem;border-radius:10px;border:2px solid #c9cfe6;background:#fff;color:#2a2f55;cursor:pointer}
.t5-outils button:hover,.t5-bas button:hover{background:#eef1fb}.t5-bas button:disabled{opacity:.5;cursor:default;background:#fff}
.t5-bas button.t5-fort{background:#2a2f55;border-color:#2a2f55;color:#fff}.t5-bas button.t5-fort:hover{background:#3c4374}.t5-bas button[aria-pressed=true]{background:#dfe5fb;border-color:#2a2f55;color:#2a2f55}
.t5{background:#fff;border-radius:20px;border:2px solid #d5daee;margin:0 0 1.8rem;overflow:hidden;box-shadow:0 8px 30px rgba(42,47,85,.09);scroll-margin-top:12px;color:#2a2f55;font-family:'DM Sans',sans-serif}
.t5-haut{display:flex;align-items:baseline;justify-content:space-between;gap:.3rem 1rem;flex-wrap:wrap;padding:.75rem 1.2rem .65rem}
.t5-haut b{font:700 1.3rem/1.2 'Crimson Pro',serif}.t5-haut span{font-size:.95rem;font-weight:600}
.t5 canvas{display:block;width:100%;touch-action:pan-y;cursor:default}
.t5-bas{padding:.7rem 1.2rem .85rem;display:grid;gap:.6rem}.t5-bas p{margin:0;font-size:1rem;line-height:1.5}.t5-bas p:empty,.t5-rang:empty{display:none}
.t5-rang{display:flex;flex-wrap:wrap;gap:.5rem .6rem;align-items:center}
.t5-regle{display:flex;align-items:center;gap:.6rem;font-weight:600;font-size:1rem;flex:1 1 240px;max-width:430px}.t5-regle input{flex:1;min-width:90px;accent-color:#2a2f55;height:30px}.t5-regle span{white-space:nowrap}
.t5-vue{position:fixed;left:14px;bottom:18px;z-index:60;width:300px;padding:0;border:3px solid #fff;border-radius:16px;overflow:hidden;box-shadow:0 10px 34px rgba(20,24,60,.34);background:#fff;cursor:pointer;opacity:0;transform:translateY(24px);transition:opacity .3s,transform .3s;pointer-events:none}
.t5-vue.la{opacity:1;transform:none;pointer-events:auto}.t5-vue canvas{display:block;width:100%}
.t5-retour{margin-top:1rem;font:700 1rem 'DM Sans',sans-serif;min-height:44px;padding:.5rem 1.1rem;border-radius:10px;border:0;background:#2a2f55;color:#fff;cursor:pointer}
.sans-visuels .t5,.sans-visuels .t5-vue,.sans-visuels .t5-retour{display:none!important}
@media(max-width:700px){.t5-haut,.t5-bas{padding-left:.9rem;padding-right:.9rem}.t5-vue{width:210px;bottom:84px;left:10px}}
@media print{.t5,.t5-outils,.t5-vue,.t5-retour{display:none!important}}html.mel-print :is(.t5,.t5-outils,.t5-vue,.t5-retour){display:none!important}`;

window.MEL5 = function (D) {
  const PAGE = decodeURIComponent(location.pathname.split('/').pop() || '').toLowerCase(), CLE = 'mel_t5_' + D.nom;
  const calmeQ = matchMedia('(prefers-reduced-motion:reduce)'), planche = new Image();
  let T, cv, vue, vc, sc, ec = 1, dpr = 1, der = 0, tourne = 0, visible = true, finVue = 0, avantFiche = 0;

  window.__t5fiches = D.fiches;
  const S = window.__mel5 = {
    H, L: 1000, n: 0, total: 0, memo: lit(CLE, {}), calme: calmeQ.matches, etroit: false, fini: false,
    garde() { try { localStorage.setItem(CLE, JSON.stringify(S.memo)); } catch (e) {} },
    taille(nom) { const i = D.images[nom]; return i ? [i[2], i[3]] : [1, 1]; },
    img(nom, x, y, o) {
      const i = D.images[nom], c = S.c; if (!i) { if (!S['?' + nom]) { S['?' + nom] = 1; console.error('image inconnue : ' + nom); } return; }
      o = o || {}; const h = o.h || (o.l ? o.l * i[3] / i[2] : i[3]), l = o.h && o.l ? o.l : h * i[2] / i[3], ax = o.ax == null ? .5 : o.ax, ay = o.ay == null ? 1 : o.ay;
      c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.miroir) c.scale(-1, 1); if (o.a != null) c.globalAlpha *= o.a;
      c.drawImage(planche, i[0], i[1], i[2], i[3], -l * ax, -h * ay, l, h); c.restore();
    },
    txt(s, x, y, o) {
      o = o || {}; const c = S.c, t = Math.max(13, o.t || 16) / ec; c.save(); c.font = (o.gras === 0 ? 500 : 700) + ' ' + t + 'px "DM Sans",sans-serif'; c.textAlign = o.al || 'center'; c.textBaseline = o.bl || 'middle';
      const w = c.measureText(s).width;
      if (o.fond) { const p = t * .5, x0 = o.al === 'left' ? x : o.al === 'right' ? x - w : x - w / 2; if (!o.al) { const d = Math.max(p + 2 - x0, 0) || Math.min(S.L - p - 2 - x0 - w, 0); x += d; } const x1 = o.al === 'left' ? x : o.al === 'right' ? x - w : x - w / 2, yh = o.bl === 'top' ? y : o.bl === 'bottom' ? y - t : y - t / 2; c.fillStyle = o.fond; c.beginPath(); c.roundRect(x1 - p, yh - t * .32, w + 2 * p, t * 1.6, t * .5); c.fill(); }
      c.fillStyle = o.c || '#2a2f55'; c.fillText(s, x, y); c.restore(); return w;
    },
    px(v) { return v / ec; },                                   // v pixels à l'écran, en unités de la scène
    dis(h) { const p = T.querySelector('.t5-dit'); if (p.innerHTML !== h) p.innerHTML = h; },
    bouton(t, f, fort) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (fort) b.className = 't5-fort'; b.onclick = () => { f(b); S.reveille(); }; T.querySelector('.t5-rang').append(b); return b; },
    regle(t, min, max, pas, v, f) {
      const l = document.createElement('label'); l.className = 't5-regle'; l.innerHTML = '<span></span><input type="range">'; const s = l.firstChild, i = l.lastChild;
      Object.assign(i, {min, max, step: pas, value: v}); const d = () => { s.textContent = typeof t === 'function' ? t(+i.value) : t; }; i.oninput = () => { d(); f(+i.value); S.reveille(); }; d(); l.redit = d; l.champ = i; T.querySelector('.t5-rang').append(l); return l;
    },
    reveille() { if (!tourne && T && !cache()) { tourne = 1; der = 0; requestAnimationFrame(boucle); } }
  };
  const cache = () => document.body.classList.contains('sans-visuels');

  /* ── Combien de questions réussies ? (celles de la page, et celles des autres fiches du chapitre) ── */
  function compte() {
    const Q = window.__melCorrQ || [], ici = Q.filter(q => q.etat === 'ok').length, F = lit('mathenlarge_fiches', {}); let n = ici, tot = 0;
    for (const f in D.fiches) { tot += f === PAGE ? (Q.length || D.fiches[f]) : D.fiches[f]; if (f !== PAGE && F[f] && F[f].q) n += Math.min(D.fiches[f], Object.values(F[f].q).filter(v => v === 1).length); }
    S.n = Math.min(n, tot); S.total = tot; S.fini = tot > 0 && n >= tot; S.iciFini = Q.length > 0 && ici === Q.length;
    T.querySelector('.t5-n').textContent = S.n + ' question' + (S.n > 1 ? 's' : '') + ' réussie' + (S.n > 1 ? 's' : '') + ' sur ' + tot;
    if (S.iciFini) { const f = document.querySelector('.cq-fin'); if (f && !f.querySelector('.t5-retour')) { const b = document.createElement('button'); b.type = 'button'; b.className = 't5-retour mel-save-ui'; b.textContent = D.retour || 'Revoir : ' + D.titre; b.onclick = va; f.append(b); } }
  }
  const va = () => { T.scrollIntoView({behavior: S.calme ? 'auto' : 'smooth', block: 'start'}); vue.classList.remove('la'); };
  function change() {
    const av = S.n; compte(); if (S.n === av) return;
    S.loin = !visible && !cache(); if (sc.reussite) sc.reussite(S.n, av); S.reveille();
    if (S.n > av && !cache() && !S.calme && !visible) { finVue = performance.now() + 4200; vue.classList.add('la'); S.reveille(); setTimeout(() => { if (performance.now() >= finVue - 50) vue.classList.remove('la'); }, 4250); }
  }

  /* ── La boucle de dessin : seulement quand la scène se voit et que quelque chose bouge ── */
  function dessine(t, dt) {
    const c = S.c; c.setTransform(dpr * ec, 0, 0, dpr * ec, 0, 0); c.clearRect(0, 0, S.L, H); c.save(); const r = sc.dessine(t, dt); c.restore();
    if (vue.classList.contains('la') && vc.width) { vc.height = Math.round(vc.width * cv.height / cv.width); vc.getContext('2d').drawImage(cv, 0, 0, vc.width, vc.height); }
    return r;
  }
  function boucle(ms) {
    if (cache()) { tourne = 0; return; }
    const t = ms / 1000, dt = der ? Math.min(.05, t - der) : .016; der = t;
    const suite = dessine(t, dt), mini = vue.classList.contains('la');
    if ((suite && (visible || mini)) || mini) requestAnimationFrame(boucle); else tourne = 0;
  }
  function mesure() {
    const l = cv.clientWidth; if (!l) return; const h = l < 620 ? Math.max(200, l * .62) : Math.min(330, Math.max(270, l * .3));
    dpr = Math.min(2, devicePixelRatio || 1); ec = h / H; S.L = l / ec; S.etroit = l < 620; cv.style.height = h + 'px'; cv.width = Math.round(l * dpr); cv.height = Math.round(h * dpr);
    if (sc && sc.taille) sc.taille(); if (sc) dessine(performance.now() / 1000, 0); S.reveille();
  }

  function monte() {
    document.head.append(Object.assign(document.createElement('style'), {textContent: CSS}));
    const avant = document.querySelector('.exercise'), o = document.createElement('div'), b = document.createElement('button');
    o.className = 't5-outils mel-save-ui'; o.append(b); b.type = 'button';
    T = document.createElement('section'); T.className = 't5 mel-save-ui';   /* sauvegarde.js ne rejoue pas ces clics */ T.setAttribute('aria-label', D.titre);
    T.innerHTML = '<div class="t5-haut"><b></b><span class="t5-n"></span></div><canvas role="img"></canvas><div class="t5-bas"><p class="t5-dit" aria-live="polite"></p><div class="t5-rang"></div></div>';
    T.querySelector('b').textContent = D.titre; cv = T.querySelector('canvas'); cv.setAttribute('aria-label', D.titre + '. ' + D.lien); S.c = cv.getContext('2d');
    avant.before(o, T);
    vue = document.createElement('button'); vue.type = 'button'; vue.className = 't5-vue mel-save-ui'; vue.setAttribute('aria-hidden', 'true'); vue.tabIndex = -1; vue.append(vc = document.createElement('canvas')); vc.width = 600; vue.onclick = va; document.body.append(vue);

    const dit = () => { b.textContent = cache() ? 'Afficher les visuels' : 'Masquer les visuels'; };
    try { document.body.classList.toggle('sans-visuels', localStorage.getItem('mel_visuels') === 'non'); } catch (e) {}
    dit(); b.onclick = () => { const y = b.getBoundingClientRect().top; try { localStorage.setItem('mel_visuels', cache() ? 'oui' : 'non'); } catch (e) {} document.body.classList.toggle('sans-visuels'); dit(); if (!cache()) mesure(); scrollBy(0, b.getBoundingClientRect().top - y); };

    compte(); S.dis(D.lien + ' ' + D.aide); sc = D.scene(S); mesure();
    new ResizeObserver(() => { if (Math.abs(cv.clientWidth - S.L * ec) > 1) mesure(); }).observe(T);
    new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; if (visible) { vue.classList.remove('la'); S.reveille(); } }, {threshold: .15}).observe(cv);
    const ou = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / ec, (e.clientY - r.top) / ec]; };
    let tient = false;
    if (sc.touche) {
      cv.addEventListener('pointerdown', e => { const p = ou(e); tient = sc.touche('bas', p[0], p[1]) === true; if (tient) { cv.setPointerCapture(e.pointerId); e.preventDefault(); } S.reveille(); });
      cv.addEventListener('pointermove', e => { const p = ou(e); const r = sc.touche(tient ? 'glisse' : 'survol', p[0], p[1]); if (!tient) cv.style.cursor = r ? 'pointer' : 'default'; S.reveille(); });
      const l = e => { const p = ou(e); sc.touche('haut', p[0], p[1]); tient = false; S.reveille(); }; cv.addEventListener('pointerup', l); cv.addEventListener('pointercancel', l);
      cv.addEventListener('touchmove', e => { if (tient) e.preventDefault(); }, {passive: false});
    }
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.cq-bilan button')) setTimeout(change, 30); });
    document.addEventListener('mel-save-fin', () => setTimeout(change, 30)); setTimeout(change, 400);
    document.fonts && document.fonts.ready.then(() => S.reveille());
  }
  const la = () => { planche.onload = () => document.querySelector('.exercise') && monte(); planche.src = ICI + D.nom + '/planche.webp'; };
  if (document.readyState === 'complete') la(); else addEventListener('load', la);
};
/* petits outils communs */
Object.assign(window.MEL5, {
  doux: f => f < .5 ? 2 * f * f : 1 - Math.pow(2 - 2 * f, 2) / 2, borne: (x, a, b) => Math.max(a, Math.min(b, x)), mel: (a, b, f) => a + (b - a) * f,
  n: (x, d) => (Math.round(x * 10 ** (d || 0)) / 10 ** (d || 0)).toString().replace('.', ',').replace('-', '−'),
  dé: g => () => (g = (g * 16807) % 2147483647) / 2147483647                     // suite de nombres « au hasard », toujours la même pour un même départ
});
})();
