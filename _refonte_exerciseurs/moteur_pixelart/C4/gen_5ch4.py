from common import *
FN = '5eme_ch4_exerciseur3.html'
src = open(os.path.join(C3, 'orig', FN), encoding='utf8').read()
LEVELS = json.loads(re.search(r'const LEVELS=(\[.*?\]);', src).group(1))
assert len(LEVELS) == 6
NOMS = {'Fusée': 'une fusée', 'Alien': 'un alien', 'Cœur': 'un cœur', 'Étoile': 'une étoile', 'Papillon': 'un papillon', 'Diamant': 'un diamant'}
HINT = {'Fusée': "Reproduis la moitié gauche de l'autre côté de l'axe.",
        'Alien': "Chaque carreau à gauche a son symétrique à droite, à la même distance de l'axe.",
        'Cœur': "Un carreau à 2 carreaux à gauche de l'axe se retrouve à 2 carreaux à droite, sur la même ligne.",
        'Étoile': "Attention aux détails dans les pointes !",
        'Papillon': "Reproduis la moitié haute en dessous de l'axe.",
        'Diamant': "Un carreau à 3 carreaux au-dessus de l'axe se retrouve à 3 carreaux en dessous, sur la même colonne."}
lv = []
for L in LEVELS:
    im = L['image']; v = L['axis'] == 'vertical'
    for y in range(15):
        for x in range(15):
            assert im[y][x] == (im[y][14 - x] if v else im[14 - y][x]), (L['name'], y, x)   # image bien symétrique
    lv.append({'nom': NOMS[L['name']], 'titre': L['name'], 'axe': 'v' if v else 'h', 'img': im, 'hint': HINT[L['name']]})
title, seo = head_parts(FN)
css = open(os.path.join(C3, 'engine.css'), encoding='utf8').read()
skin = skin_css(
    {'bg': '#f2efe8', 'card': '#fffdf8', 'card2': '#f5f1e8', 'ink': '#1f2433', 'ink2': '#5e6476', 'line': '#e0dacd',
     'acc': '#2a4fa8', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e6f5ea', 'ko': '#d6336c', 'ko-bg': '#fdeaf1',
     'frame': '#e7e1d3', 'frame-line': '#cfc6b2', 'font': "'Atkinson Hyperlegible',sans-serif", 'font-t': "'DM Serif Display',serif",
     'paper': '#fbf8f1', 'model': '#2a4fa8', 'pen': '#1b1d26', 'axis': '#e03131'},
    {'bg': '#14161d', 'card': '#1d2029', 'card2': '#262a35', 'ink': '#eef0f6', 'ink2': '#aab0c0', 'line': '#353a48',
     'acc': '#8fb0ff', 'acc-ink': '#0b1430', 'ok': '#69db7c', 'ok-bg': '#183022', 'ko': '#ff7aa2', 'ko-bg': '#3a1d29',
     'frame': '#d9d2c2', 'frame-line': '#9d9480', 'paper': '#f4efe4', 'model': '#2a4fa8', 'pen': '#1b1d26', 'axis': '#e03131'},
    """
body{background-image:radial-gradient(ellipse 60px 40px at 20% 30%,rgba(42,79,168,.07),transparent),radial-gradient(ellipse 50px 70px at 80% 70%,rgba(42,79,168,.06),transparent);background-size:260px 260px}
.px-head h1{color:var(--acc)}
#symApp{max-width:1100px;margin:0 auto;padding:10px 12px 40px;display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,380px);gap:20px;align-items:start}
@media(max-width:860px){#symApp{grid-template-columns:minmax(0,1fr);gap:14px;padding:8px 10px 60px}}
.lvls{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-bottom:10px}
.lv{min-height:42px;padding:6px 12px;border-radius:12px;border:2px solid var(--line);background:var(--card);cursor:pointer;font-weight:700;font-size:.9rem;display:flex;align-items:center;gap:6px}
.lv .ax{font-weight:900;color:var(--axis)}
.lv.on{border-color:var(--acc);background:var(--card2)}
.lv.done{border-color:var(--ok);background:var(--ok-bg)}
.sheet{position:relative;max-width:520px;margin:0 auto;background:var(--frame);border-radius:16px;padding:12px;box-shadow:0 10px 30px rgba(0,0,0,.13),inset 0 0 0 2px var(--frame-line)}
.sg{position:relative;display:grid;grid-template-columns:repeat(15,1fr);background:var(--paper);touch-action:none;border-radius:4px;overflow:hidden;box-shadow:0 2px 0 rgba(0,0,0,.08)}
.sc{aspect-ratio:1;position:relative;box-shadow:inset 0 0 0 .5px rgba(31,36,51,.13)}
.sc.m1{background:var(--model)}
.sc.ed{cursor:pointer}
.sc.e1{background:var(--pen)}
.sc.e1::after,.sc.m1::after{content:'';position:absolute;inset:8%;border-radius:40% 55% 45% 50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.22),transparent 55%);pointer-events:none}
.sc.ok1{background:var(--ok)}
.sc.ko1{background:var(--ko)}
.sc.miss{box-shadow:inset 0 0 0 2.5px var(--ko)}
.sc.hl{outline:3px solid #f59f00;outline-offset:-1px;z-index:2;animation:hlp 1s ease-in-out 2}
@keyframes hlp{50%{outline-color:#ffd43b}}
.axis{position:absolute;pointer-events:none;z-index:3}
.axis.v{top:-6px;bottom:-6px;left:50%;width:0;border-left:3px dashed var(--axis);transform:translateX(-1.5px)}
.axis.h{left:-6px;right:-6px;top:50%;height:0;border-top:3px dashed var(--axis);transform:translateY(-1.5px)}
.side{position:absolute;font-size:.7rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--ink2);pointer-events:none}
.legend{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;font-size:.85rem;color:var(--ink2);margin:8px 0 0}
.legend i{display:inline-block;width:16px;height:16px;border-radius:4px;vertical-align:-3px;margin-right:4px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.2)}
.symp{background:var(--card);border:2px solid var(--line);border-radius:18px;padding:14px;box-shadow:0 6px 20px rgba(0,0,0,.08)}
.symp h2{font-family:var(--font-t);font-size:1.3rem;margin-bottom:4px}
.tag{display:inline-block;background:var(--axis);color:#fff;font-size:.78rem;font-weight:800;padding:2px 10px;border-radius:10px;margin-right:6px}
.hint{font-style:italic;color:var(--ink2);font-size:.92rem;margin:6px 0 10px}
.how{font-size:.92rem;background:var(--card2);border-radius:12px;padding:9px 11px}
.score{text-align:center;font-weight:700;color:var(--ink2);margin-top:10px;min-height:1.4em}
.score b{color:var(--acc)}
.errbox{margin-top:10px}
.errbox .nav{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px}
.big-img.anim .pxc{animation:pxpop .45s both}
.big-img .pxc[data-c="0"]{background:var(--paper)}
""")
data = json.dumps(lv, ensure_ascii=False).replace('</', '<\\/')
JS = r"""
/* =====================================================================
   MOTEUR SYMÉTRIE C4 (propre à ce fichier : le moteur pixel art v1 ne convient pas,
   il n'y a pas de calcul ni de code couleur). CSS commun du moteur v1 réutilisé tel quel
   (pastilles, boutons, fenêtres, image révélée).
   Règle de l'ancien fichier conservée : on colorie la moitié à compléter ; « Vérifier » compte
   les carreaux justes sur la moitié à compléter (105) ; la feuille est réussie si tout est juste.
   Ajouts : carreaux de l'axe affichés (un point de l'axe est son propre symétrique), explication
   de chaque erreur (distance à l'axe) avec surlignage du carreau du modèle, image révélée animée.
   ===================================================================== */
(function(){
'use strict';
const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cur = 0, S = [], drawing = false, mode = 1, errs = [], ei = 0, checked = false;
const done = LEVELS.map(() => false);
function role(lv, y, x){
  const k = lv.axe === 'v' ? x : y;
  return k === 7 ? 'axis' : k < 7 ? 'model' : 'edit';
}
function mirror(lv, y, x){ return lv.axe === 'v' ? [y, 14 - x] : [14 - y, x]; }
function buildLevels(){
  const c = $('#lvls'); c.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const b = document.createElement('button');
    b.className = 'lv' + (i === cur ? ' on' : '') + (done[i] ? ' done' : '');
    b.innerHTML = '<span class="ax">' + (lv.axe === 'v' ? '│' : '─') + '</span>' + (done[i] ? '✓ ' + lv.titre : 'Feuille ' + (i + 1));
    b.addEventListener('click', () => load(i));
    c.appendChild(b);
  });
}
function load(i){
  cur = i; const lv = LEVELS[i]; checked = false; errs = [];
  buildLevels();
  const g = $('#sg'); g.innerHTML = '';
  S = [];
  for (let y = 0; y < 15; y++) { S.push([]); for (let x = 0; x < 15; x++) {
    const c = document.createElement('div'); c.className = 'sc'; c.dataset.y = y; c.dataset.x = x;
    const r = role(lv, y, x);
    if (r === 'edit') { c.classList.add('ed'); S[y].push(0); }
    else { S[y].push(null); if (lv.img[y][x]) c.classList.add('m1'); }
    g.appendChild(c);
  } }
  const ax = document.createElement('div'); ax.className = 'axis ' + lv.axe; g.appendChild(ax);
  $('#ptitle').innerHTML = 'Feuille ' + (i + 1);
  $('#paxe').innerHTML = '<span class="tag">' + (lv.axe === 'v' ? 'Axe vertical' : 'Axe horizontal') + '</span>' +
    (lv.axe === 'v' ? 'modèle à gauche, à compléter à droite' : 'modèle en haut, à compléter en bas');
  $('#phint').textContent = lv.hint;
  $('#score').innerHTML = ''; $('#errbox').innerHTML = '';
}
function cell(y, x){ return document.querySelector('.sc[data-y="' + y + '"][data-x="' + x + '"]'); }
function paint(c){
  const y = +c.dataset.y, x = +c.dataset.x;
  if (S[y][x] === null) return;
  S[y][x] = mode;
  c.classList.remove('ok1', 'ko1', 'miss', 'hl');
  c.classList.toggle('e1', mode === 1);
  if (checked) { checked = false; $('#errbox').innerHTML = ''; document.querySelectorAll('.sc.ok1,.sc.ko1,.sc.miss').forEach(e => e.classList.remove('ok1', 'ko1', 'miss')); document.querySelectorAll('.sc.ed').forEach(e => { const yy = +e.dataset.y, xx = +e.dataset.x; e.classList.toggle('e1', S[yy][xx] === 1); }); }
}
const grid = () => $('#sg');
document.addEventListener('pointerdown', e => {
  const c = e.target.closest && e.target.closest('.sc.ed'); if (!c) return;
  e.preventDefault(); drawing = true;
  const y = +c.dataset.y, x = +c.dataset.x; mode = S[y][x] ? 0 : 1; paint(c);
  try { c.releasePointerCapture && c.releasePointerCapture(e.pointerId); } catch(_) {}
});
document.addEventListener('pointermove', e => {
  if (!drawing) return;
  const t = document.elementFromPoint(e.clientX, e.clientY);
  const c = t && t.closest && t.closest('.sc.ed'); if (c) paint(c);
});
['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => { drawing = false; }));
function dist(lv, y, x){ return lv.axe === 'v' ? x - 7 : y - 7; }
function explain(k){
  const lv = LEVELS[cur], [y, x, kind] = errs[k], d = dist(lv, y, x), [my, mx] = mirror(lv, y, x);
  document.querySelectorAll('.sc.hl').forEach(e => e.classList.remove('hl'));
  cell(y, x).classList.add('hl'); cell(my, mx).classList.add('hl');
  const cote = lv.axe === 'v' ? ['à gauche', 'à droite', 'sur la même ligne'] : ['au-dessus', 'en dessous', 'sur la même colonne'];
  const pl = d > 1 ? 's' : '';
  let t;
  if (kind === 'miss') t = 'Ce carreau est à <b>' + d + ' carreau' + pl + '</b> ' + cote[1] + ' de l\'axe. Son symétrique (à ' + d + ' carreau' + pl + ' ' + cote[0] + ', ' + cote[2] + ') est colorié dans le modèle : il faut donc le <b>colorier</b>.';
  else t = 'Ce carreau est à <b>' + d + ' carreau' + pl + '</b> ' + cote[1] + ' de l\'axe. Son symétrique (à ' + d + ' carreau' + pl + ' ' + cote[0] + ', ' + cote[2] + ') est <b>blanc</b> dans le modèle : ce carreau doit rester blanc.';
  $('#errbox').innerHTML = '<div class="pxfb show ko"><div class="t">Erreur ' + (k + 1) + ' sur ' + errs.length + '</div>' + t +
    '<div style="font-size:.85rem;margin-top:4px;color:var(--ink2)">Les deux carreaux concernés clignotent en orange. Un point et son symétrique sont à égale distance de l\'axe.</div>' +
    '<div class="nav"><button class="pxbtn" id="ePrev">‹ Précédente</button><button class="pxbtn" id="eNext">Suivante ›</button></div></div>';
  $('#ePrev').onclick = () => { ei = (ei + errs.length - 1) % errs.length; explain(ei); };
  $('#eNext').onclick = () => { ei = (ei + 1) % errs.length; explain(ei); };
}
function check(){
  const lv = LEVELS[cur]; let total = 0, ok = 0; errs = [];
  for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) {
    if (S[y][x] === null) continue;
    total++;
    const exp = lv.img[y][x], act = S[y][x], c = cell(y, x);
    c.classList.remove('ok1', 'ko1', 'miss', 'hl', 'e1');
    if (act === exp) { ok++; if (act) c.classList.add('ok1'); }
    else if (act) { c.classList.add('ko1'); errs.push([y, x, 'extra']); }
    else { c.classList.add('miss'); errs.push([y, x, 'miss']); }
  }
  checked = true;
  if (ok === total) {
    $('#score').innerHTML = '🎉 <b>Parfait !</b> Symétrie correcte (' + ok + '/' + total + ')';
    $('#errbox').innerHTML = '';
    done[cur] = true; buildLevels(); reveal(true);
  } else {
    $('#score').innerHTML = '<b>' + ok + '/' + total + '</b> carreaux corrects (' + Math.round(100 * ok / total) + ' %)';
    ei = 0; explain(0);
    if (innerWidth <= 860) $('#errbox').scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'nearest'});
  }
}
const ov = $('#pxov'), dlg = $('#pxdlg');
function open(h){ dlg.innerHTML = h; ov.classList.add('show'); const b = dlg.querySelector('button'); if (b) b.focus({preventScroll:true}); }
function close(){ ov.classList.remove('show'); }
ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-close]')) close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
function bigImage(lv){
  let h = '<div class="big-img' + (reduce ? '' : ' anim') + '">';
  for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) {
    const d = Math.abs(lv.axe === 'v' ? x - 7 : y - 7);
    h += '<div class="pxc" data-c="' + lv.img[y][x] + '" style="--c:' + (lv.img[y][x] ? 'var(--model)' : 'var(--paper)') + ';animation-delay:' + (d * 90) + 'ms"></div>';
  }
  return h + '</div>';
}
function reveal(win){
  const lv = LEVELS[cur], next = done.indexOf(false);
  open('<h2>' + (win ? 'Feuille dépliée !' : 'La feuille complète') + '</h2>' + bigImage(lv) +
    '<p class="reveal-name">' + (win ? 'C\'était ' + lv.nom + ' !' : 'C\'est ' + lv.nom + '.') + '</p>' +
    (win ? '<p style="text-align:center">' + done.filter(Boolean).length + ' feuille(s) réussie(s) sur 6</p>' : '') +
    '<div class="row"><button class="pxbtn main" data-close>Fermer</button>' +
    (win && next >= 0 ? '<button class="pxbtn" id="bNext">Feuille suivante</button>' : '') + '</div>');
  const b = $('#bNext'); if (b) b.addEventListener('click', () => { close(); load(next); });
}
function clearS(){
  for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) if (S[y][x] !== null) S[y][x] = 0;
  document.querySelectorAll('.sc.ed').forEach(c => c.classList.remove('e1', 'ok1', 'ko1', 'miss', 'hl'));
  document.querySelectorAll('.sc.hl').forEach(c => c.classList.remove('hl'));
  $('#score').innerHTML = ''; $('#errbox').innerHTML = ''; checked = false;
}
$('#bCheck').addEventListener('click', check);
$('#bRappel').addEventListener('click', () => open('<h2>Rappel de cours</h2><div class="rappel">' + RAPPEL + '</div><div class="row"><button class="pxbtn main" data-close>Fermer</button></div>'));
$('#bCorr').addEventListener('click', () => open('<h2>Correction</h2><p style="text-align:center">Afficher la feuille complète ? La surprise sera dévoilée.</p><div class="row"><button class="pxbtn" data-close>Annuler</button><button class="pxbtn main" id="bShow">Afficher</button></div>'));
dlg.addEventListener('click', e => { if (e.target.id === 'bShow') reveal(false); });
let armed = null;
$('#bRaz').addEventListener('click', e => {
  const b = e.currentTarget;
  if (armed) { clearTimeout(armed); armed = null; b.textContent = 'Effacer'; clearS(); return; }
  b.textContent = 'Sûr ? Touche encore'; armed = setTimeout(() => { armed = null; b.textContent = 'Effacer'; }, 3000);
});
const tb = $('#themeBtn');
const pt = () => { tb.textContent = document.documentElement.dataset.theme === 'dark' ? '☀️' : '🌙'; };
tb.addEventListener('click', () => { const v = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = v; try { localStorage.setItem('mathenlarge-theme', v); } catch(_) {} pt(); });
pt();
load(0);
window.__sym = {LEVELS, load, check, get S(){ return S; }, role, mirror};
})();
/* ===== MOTEUR SYMÉTRIE C4 (fin) ===== */
"""
rappel = """<p><b>Symétrie axiale</b> (leçon « Symétrie axiale ») : deux figures sont symétriques par rapport à une droite si, en <b>pliant</b> le long de cette droite, elles se superposent. Cette droite est l'<b>axe de symétrie</b>.</p>
<p><b>Méthode sur quadrillage</b> :</p>
<ul><li>je compte le nombre de carreaux qui séparent le point de l'axe ;</li>
<li>je reporte <b>la même distance de l'autre côté</b> de l'axe, en restant sur la même ligne (axe vertical) ou la même colonne (axe horizontal).</li></ul>
<p>Un point situé <b>sur l'axe</b> est son propre symétrique.</p>"""
html = f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
{title}
{seo}
{THEME_JS}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Atkinson+Hyperlegible:wght@400;700&display=swap" rel="stylesheet">
<style>
{css}
/* ---- habillage et symétrie propres à ce fichier ---- */
{skin}
</style>
</head>
<body>
<a class="pill home" href="index.html" aria-label="Retour au menu du site">🏠 Menu</a>
<button class="pill theme" id="themeBtn" aria-label="Changer de thème">🌙</button>
<header class="px-head">
  <div class="kick">Atelier des taches d'encre · 5e · Symétrie axiale</div>
  <h1>Les pliages à l'encre</h1>
  <p>On a déposé de l'encre d'un côté du pli. Complète l'autre moitié en coloriant le symétrique de chaque carreau par rapport à l'axe, comme si on pliait la feuille. Quel dessin apparaîtra ?</p>
</header>
<main id="symApp">
  <section>
    <div class="lvls" id="lvls" aria-label="Choix de la feuille"></div>
    <div class="sheet"><div class="sg" id="sg" aria-label="Feuille à compléter"></div></div>
    <div class="legend"><span><i style="background:var(--model)"></i>modèle</span><span><i style="background:var(--pen)"></i>ton encre</span><span><i style="background:var(--axis)"></i>axe (pointillés)</span></div>
    <div class="score" id="score"></div>
    <div class="pxb-actions"><button class="pxbtn main" id="bCheck">Vérifier</button>
      <button class="pxbtn" id="bRappel">📘 Rappel de cours</button>
      <button class="pxbtn" id="bCorr">Correction</button>
      <button class="pxbtn warn" id="bRaz">Effacer</button></div>
  </section>
  <aside class="symp">
    <h2 id="ptitle">Feuille 1</h2>
    <div id="paxe"></div>
    <p class="hint" id="phint"></p>
    <div class="how">✏️ Touche un carreau pour le colorier, retouche-le pour l'effacer. Glisse le doigt pour en faire plusieurs d'un coup. Puis <b>Vérifier</b> : chaque erreur est expliquée.</div>
    <div class="errbox" id="errbox" aria-live="polite"></div>
  </aside>
</main>
<div class="pxov" id="pxov" role="dialog" aria-modal="true"><div class="pxdlg" id="pxdlg"></div></div>
<script>
/* Les 6 feuilles de l'ancien fichier (images symétriques vérifiées) */
const LEVELS = {data};
const RAPPEL = {json.dumps(rappel, ensure_ascii=False)};
</script>
<script>
{JS}
</script>
</body>
</html>
"""
open(os.path.join(REPO, FN), 'w', encoding='utf8').write(html)
print('ok', FN)
