from lib5 import *

FN = '3eme_ch7_exerciseur7.html'
src = orig_src(FN)
GRID = orig_grid(src)
P = re.findall(r'\{q:"(.*?)",ans:"(\d+) %"\}', src)
assert len(P) == 25

def pc(x): return num(x) + ' %'

tuiles = []
for q, ans in P:
    ans = int(ans)
    nums = [int(x) for x in re.findall(r'<b>(\d+)', q)]
    L = []
    if 'Trois quarts' in q:
        tot, part = 4, 3
        res = F(part * 100, tot)
        L.append(('Fraction', 'trois quarts = ' + fr2('3', '4') + ' : 3 élèves sur 4.'))
        L.append(('Tableau', ptab([['Nombre d\'élèves', '4', '3'], ['Pourcentage (%)', '100', '?']]) + '? = 3 × 100 ÷ 4 = <b>75 %</b>'))
        cands = [(F(3, 4), "Tu as oublié de multiplier par 100 : " + fr2('3', '4') + " = 0,75 = " + fr2('75', '100') + " = 75 %."),
                 (F(25), "25 % est la part de ceux qui n'ont <b>pas</b> de pass culture (100 − 75)."),
                 (F(34), "On n'écrit pas les chiffres 3 et 4 côte à côte : on cherche la proportion sur 100.")]
    elif 'soldé' in q or 'réduction' in q or 'de moins' in q:
        if 'de moins' in q:
            Pi, R = nums; Q = Pi - R
            L.append(('Réduction', '%d € de moins sur %d €' % (R, Pi)))
        else:
            Pi, Q = nums; R = Pi - Q
            L.append(('Réduction', '%d − %d = <b>%d €</b>' % (Pi, Q, R)))
        res = F(R * 100, Pi)
        L.append(('Tableau', ptab([['Prix (€)', str(Pi), str(R)], ['Pourcentage (%)', '100', '?']]) + '? = %d × 100 ÷ %d = <b>%s</b>' % (R, Pi, pc(res))))
        cands = [(F(Q * 100, Pi), "Tu as calculé le pourcentage du prix <b>payé</b> (%d € sur %d €). La réduction, c'est ce qu'on ne paie pas : %d €." % (Q, Pi, R)),
                 (F(R), "Une réduction de %d € n'est pas une réduction de %d %% : on compare %d € au prix de départ %d €." % (R, R, R, Pi)),
                 (F(R * 100, Q), "On compare la réduction au prix de <b>départ</b> (%d €), pas au prix soldé." % Pi)]
    else:
        tot, part = nums[:2]
        res = F(part * 100, tot)
        L.append(('Tableau', ptab([['Effectif', str(tot), str(part)], ['Pourcentage (%)', '100', '?']]) + '? = %d × 100 ÷ %d = <b>%s</b>' % (part, tot, pc(res))))
        cands = [(F(part), "%d sur %d, ce n'est pas %d %% : le total n'est pas 100. On utilise le tableau et le produit en croix." % (part, tot, part)),
                 (100 - res, "Tu as calculé le pourcentage des <b>autres</b> (%d sur %d). Relis bien la question." % (tot - part, tot)),
                 (F(tot * 100, part) if part else F(1), "Tu as inversé : on calcule %d × 100 ÷ %d (la partie sur le total)." % (part, tot))]
    assert res == ans, (q, res, ans)
    faux = pick(res, cands, ok=lambda x: is_dec(x) and 0 < x)
    L.append(('Réponse', 'Cela représente <b>%s</b>.' % pc(res)))
    tuiles.append({'q': q, 'ok': pc(res), 'faux': [{'v': pc(x), 'pourquoi': w} for x, w in faux], 'corr': corr_lines(L)})
check_tiles(FN, tuiles)
for i, t in enumerate(tuiles): print(i + 1, t['ok'], [x['v'] for x in t['faux']])

rappel = """<p><b>Calculer un pourcentage</b> : on utilise un tableau de proportionnalité et le <b>produit en croix</b> (le total correspond à 100 %).</p>
""" + ptab([['Nombre d\'élèves', '45', '25'], ['Pourcentage (%)', '100', '?']]) + """
<p style="text-align:center">? = 25 × 100 ÷ 45 ≈ 55,6 %</p>
<p><b>Pourcentage de réduction</b> : on calcule d'abord la réduction (prix de départ − nouveau prix), puis on la compare au <b>prix de départ</b>.</p>
<p>🧮 La calculatrice est autorisée (bouton « Calculatrice »).</p>"""

palette = pal([('fond', '#f5f5f0'), ('bleu', '#0055fe'), ('beige', '#ffcb99'), ('rouge', '#fe0000'), ('noir', '#1a1a1a')])
data = {'nom': 'Sonic', 'palette': palette, 'GRID': GRID, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'case', 'verbe': 'Tisse'}}
skin = skin_css(
    {'bg': '#f6f0e6', 'card': '#fffcf6', 'card2': '#f4ecdf', 'ink': '#2b241c', 'ink2': '#6e6253', 'line': '#e3d6c2',
     'acc': '#a23e48', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e7f6ea', 'ko': '#b02a2a', 'ko-bg': '#fbe8e6',
     'frame': '#6b4f3a', 'frame-line': '#4a3626', 'font': "'Karla',sans-serif", 'font-t': "'Josefin Sans','Karla',sans-serif", 'gap-px': '0px'},
    {'bg': '#191512', 'card': '#231e1a', 'card2': '#2d2621', 'ink': '#f3ebe1', 'ink2': '#bfb1a0', 'line': '#423830',
     'acc': '#ff8fa0', 'acc-ink': '#2d0a10', 'ok': '#69db7c', 'ok-bg': '#173022', 'ko': '#ff8787', 'ko-bg': '#3b1f1f',
     'frame': '#3e2d20', 'frame-line': '#261a11'},
    # habillage « métier à tisser » : cadre en bois, franges, pixels = fils de trame et de chaîne croisés
    "body{background-image:repeating-linear-gradient(90deg,rgba(162,62,72,.05) 0 3px,transparent 3px 9px),repeating-linear-gradient(0deg,rgba(11,85,254,.04) 0 3px,transparent 3px 9px)}"
    ".pxb-wrap{position:relative;border-radius:6px;padding:18px 16px;background:linear-gradient(180deg,var(--frame-line) 0 10px,var(--frame) 10px calc(100% - 10px),var(--frame-line) calc(100% - 10px));box-shadow:0 12px 26px rgba(0,0,0,.22)}"
    ".pxb-wrap::after{content:'';position:absolute;left:24px;right:24px;bottom:-12px;height:12px;pointer-events:none;background:repeating-linear-gradient(90deg,var(--frame) 0 2px,transparent 2px 6px)}"
    ".px-tissage .pxc{box-shadow:none;background-image:linear-gradient(90deg,rgba(0,0,0,.13) 0 1px,transparent 1px 49%,rgba(0,0,0,.10) 50% 51%,transparent 51%),"
    "repeating-linear-gradient(0deg,rgba(255,255,255,.16) 0 2px,rgba(0,0,0,.08) 2px 4px)}"
    ".px-tissage .pxc::after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(255,255,255,.10) 0 2px,transparent 2px 4px);clip-path:polygon(0 0,50% 0,50% 50%,100% 50%,100% 100%,50% 100%,50% 50%,0 50%)}"
    ".px-head h1{color:var(--acc);text-transform:uppercase;letter-spacing:.06em;font-size:clamp(1.4rem,4.4vw,2.2rem)}"
    ".pxprog{margin-top:20px}"
    "#bCalc{border-color:var(--acc);color:var(--acc)}"
    ".calc-ov{position:fixed;inset:0;z-index:120;background:rgba(10,10,15,.55);display:none;align-items:center;justify-content:center;padding:16px}"
    ".calc-ov.show{display:flex}"
    ".calc-box{background:var(--card);border:2px solid var(--line);border-radius:18px;padding:16px 14px;width:100%;max-width:300px;position:relative;box-shadow:0 14px 40px rgba(0,0,0,.3)}"
    ".calc-box h2{font-family:var(--font-t);text-align:center;font-size:1.1rem;margin-bottom:10px}"
    ".calc-x{position:absolute;top:8px;right:10px;width:36px;height:36px;border:none;background:none;font-size:1.2rem;cursor:pointer;color:var(--ink2)}"
    ".calc-disp{background:#1a2330;border-radius:10px;padding:8px 12px;margin-bottom:10px;min-height:58px;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-end}"
    ".calc-expr{font-size:.75rem;color:#7a9bbf;min-height:14px}.calc-num{font-size:1.7rem;font-weight:700;color:#e8f4ff;word-break:break-all;line-height:1.2}"
    ".calc-btns{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}"
    ".kb{min-height:46px;border-radius:10px;border:2px solid var(--line);background:var(--card2);font-weight:800;font-size:1.05rem;cursor:pointer}"
    ".kb.op{color:var(--acc)}.kb.eq{background:var(--acc);border-color:var(--acc);color:var(--acc-ink)}.kb.zero{grid-column:span 2}")
build(FN, fonts='family=Josefin+Sans:wght@600;700&family=Karla:wght@400;600;700;800', skin=skin, body_cls='px-tissage',
      kick='Métier à tisser · 3e · Pourcentages',
      h1='La tapisserie des pourcentages',
      sub='Calcule chaque pourcentage, repère le motif de ton résultat et tisse la case fil après fil. Quel héros apparaît dans la tapisserie ?',
      data=data)

# Calculatrice de l'ancien fichier, conservée (module propre à ce fichier, hors moteur commun)
CALC = """<div class="calc-ov" id="calcOv" role="dialog" aria-modal="true" aria-label="Calculatrice"><div class="calc-box">
<button class="calc-x" id="calcX" aria-label="Fermer la calculatrice">✕</button><h2>🧮 Calculatrice</h2>
<div class="calc-disp"><div class="calc-expr" id="kExpr">&nbsp;</div><div class="calc-num" id="kNum">0</div></div>
<div class="calc-btns" id="kBtns">
<button class="kb" data-k="AC">AC</button><button class="kb" data-k="DEL">⌫</button><button class="kb op" data-k="%">%</button><button class="kb op" data-k="/">÷</button>
<button class="kb" data-k="7">7</button><button class="kb" data-k="8">8</button><button class="kb" data-k="9">9</button><button class="kb op" data-k="*">×</button>
<button class="kb" data-k="4">4</button><button class="kb" data-k="5">5</button><button class="kb" data-k="6">6</button><button class="kb op" data-k="-">−</button>
<button class="kb" data-k="1">1</button><button class="kb" data-k="2">2</button><button class="kb" data-k="3">3</button><button class="kb op" data-k="+">+</button>
<button class="kb zero" data-k="0">0</button><button class="kb" data-k=".">,</button><button class="kb eq" data-k="=">=</button>
</div></div></div>
<script>
/* Calculatrice (reprise de l'ancien exerciseur) */
(function(){
  const ov = document.getElementById('calcOv');
  const b = document.createElement('button'); b.className = 'pxbtn'; b.id = 'bCalc'; b.textContent = '🧮 Calculatrice';
  document.querySelector('.pxb-actions').appendChild(b);
  b.addEventListener('click', () => ov.classList.add('show'));
  document.getElementById('calcX').addEventListener('click', () => ov.classList.remove('show'));
  ov.addEventListener('click', e => { if (e.target === ov) ov.classList.remove('show'); });
  let cur = '0', prev = null, op = null, done = false;
  const S = {'/':'÷','*':'×','-':'−','+':'+'};
  const fmt = s => String(s).replace('.', ',');
  function disp(){ document.getElementById('kNum').textContent = fmt(cur);
    document.getElementById('kExpr').textContent = prev !== null && op ? fmt(prev) + ' ' + S[op] : '\\u00a0'; }
  function eq(){ if (op === null || prev === null) return; const a = parseFloat(prev), c = parseFloat(cur); let r;
    if (op === '+') r = a + c; else if (op === '-') r = a - c; else if (op === '*') r = a * c; else r = c === 0 ? 'Erreur' : a / c;
    cur = r === 'Erreur' ? 'Erreur' : String(Math.round(r * 1e10) / 1e10); prev = null; op = null; done = true; disp(); }
  document.getElementById('kBtns').addEventListener('click', e => {
    const k = e.target.closest('[data-k]'); if (!k) return; const v = k.dataset.k;
    if (/^[0-9.]$/.test(v)) { if (done || cur === 'Erreur') { cur = '0'; done = false; } if (v === '.' && cur.includes('.')) return; cur = (cur === '0' && v !== '.') ? v : cur + v; }
    else if ('+-*/'.includes(v)) { if (op && !done) eq(); prev = cur; op = v; done = false; cur = '0'; }
    else if (v === '=') eq();
    else if (v === '%') { cur = String(Math.round(parseFloat(cur) / 100 * 1e10) / 1e10); }
    else if (v === 'AC') { cur = '0'; prev = null; op = null; done = false; }
    else if (v === 'DEL') { if (done) { cur = '0'; done = false; } else cur = cur.slice(0, -1) || '0'; }
    disp();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') ov.classList.remove('show'); });
})();
</script>"""
finish(FN, CALC)
print('ok', FN)
