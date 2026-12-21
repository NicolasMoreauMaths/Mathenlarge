from lib5 import *

FN = '4eme_ch17_exerciseur3.html'
src = orig_src(FN)
GRID = orig_grid(src)
P = re.findall(r"\{answer:'(\d+) km',\s*q:'([^']*)'\}", src)
assert len(P) == 25

def dur_txt(h, m):
    if m == 0: return '%d heure' % h if h == 1 else '%d h' % h
    return ('%d h %d min' % (h, m)) if h else '%d min' % m

tuiles = []
for ans, q in P:
    ans = int(ans)
    m1 = re.match(r'À (\d+) km/h pendant (?:(\d+) h(?: (\d+))?|(\d+) heure|(\d+) min), quelle distance \?', q)
    m2 = re.match(r'Départ (\d+) h (\d+), arrivée (\d+) h (\d+), vitesse (\d+) km/h\. Distance \?', q)
    L = []
    if m1:
        v = int(m1.group(1))
        if m1.group(2): h, m = int(m1.group(2)), int(m1.group(3) or 0)
        elif m1.group(4): h, m = int(m1.group(4)), 0
        else: h, m = 0, int(m1.group(5))
        qh = 'Une voiture roule à <b>%d km/h</b> pendant <b>%s</b>.<br>Quelle distance parcourt-elle ?' % (v, dur_txt(h, m))
    else:
        h1, n1, h2, n2, v = map(int, m2.groups())
        tot = (h2 * 60 + n2) - (h1 * 60 + n1); h, m = divmod(tot, 60)
        qh = 'Départ à <b>%d h %02d</b>, arrivée à <b>%d h %02d</b>, à la vitesse moyenne de <b>%d km/h</b>.<br>Quelle distance a été parcourue ?' % (h1, n1, h2, n2, v)
        L.append(('Durée', '%d h %02d − %d h %02d = <b>%s</b>' % (h2, n2, h1, n1, dur_txt(h, m))))
    t = h + F(m, 60)
    d = v * t
    assert d == ans, (q, d, ans)                       # bon résultat vérifié
    # conversion de la durée en heures (tableau h | min de la leçon 4eme_ch17)
    if m:
        conv = F(m, 60)
        if is_dec(conv):
            L.append(('Conversion', ptab([['h', 'min'], ['1', '60'], ['?', str(m)]]) +
                      '? = %d × 1 ÷ 60 = %s h' % (m, num(conv)) + (', donc %s = %d + %s = <b>%s h</b>' % (dur_txt(h, m), h, num(conv), num(t)) if h else '')))
            th = num(t)
        else:
            L.append(('Conversion', '%d min = %d × 1 ÷ 60 h : ce n\'est pas un décimal exact. On garde 1 h = 60 min dans le tableau.' % (m, m)))
            th = None
    else:
        th = num(t)
    if th is not None:
        L.append(('Tableau', ptab([['Distance (km)', str(v), '?'], ['Temps (h)', '1', th]]) + '? = %d × %s ÷ 1 = <b>%d km</b>' % (v, th, ans)))
    else:
        L.append(('Tableau', ptab([['Distance (km)', str(v), '?'], ['Temps (min)', '60', str(m)]]) + '? = %d × %d ÷ 60 = <b>%d km</b>' % (v, m, ans)))
    L.append(('Réponse', 'La distance parcourue est <b>%d km</b>.' % ans))
    # erreurs typiques sur la durée
    cands = []
    if m:
        cands.append((v * (h + F(m, 100)), "Attention : %s ne vaut pas %s h ! Une heure compte 60 min : on convertit avec le tableau h | min." % (dur_txt(h, m), num(h + F(m, 100)))))
        if h: cands.append((v * h, "Tu as oublié les %d min : la durée est %s, pas %d h." % (m, dur_txt(h, m), h)))
        else: cands.append((v * m, "Tu as multiplié par %d sans convertir : la vitesse est en km/h, donc le temps doit être en <b>heures</b>." % m))
    else:
        cands.append((v * 60, "Tu as converti 1 h en 60 min : la vitesse est en km/h, donc on garde le temps en <b>heures</b> (1 h)."))
        cands.append((F(v, 60), "Tu as divisé par 60 : il n'y a rien à convertir, la durée est déjà en heures (1 h). En 1 h, on parcourt %d km." % v))
        cands.append((v * 100, "Une heure ne fait pas 100 min, et de toute façon on garde le temps en heures : en 1 h on parcourt %d km." % v))
    cands.append((F(v) / t, "Tu as divisé la vitesse par la durée : pour une distance, on multiplie, <i>d</i> = <i>v</i> × <i>t</i>."))
    faux = pick(F(ans), cands, ok=lambda x: is_dec(x) and x > 0)
    tuiles.append({'q': qh, 'ok': num(ans) + ' km', 'faux': [{'v': num(x) + ' km', 'pourquoi': w} for x, w in faux], 'corr': corr_lines(L)})
check_tiles(FN, tuiles)
for i, t in enumerate(tuiles): print(i + 1, t['ok'], [x['v'] for x in t['faux']])

rappel = """<p><b>Vitesse moyenne</b> : on utilise un tableau de proportionnalité (distance sur la 1re ligne, temps sur la 2e) et le <b>produit en croix</b>.</p>
<p style="text-align:center"><i>d</i> = <i>v</i> × <i>t</i></p>
<p>⚠️ Si la vitesse est en km/h, le temps doit être en <b>heures</b>. On convertit les minutes avec le tableau h | min (1 h = 60 min) :</p>
""" + ptab([['h', 'min'], ['1', '60'], ['?', '30']]) + """<p style="text-align:center">? = 30 × 1 ÷ 60 = 0,5 h. Donc 3 h 30 min = 3,5 h (et pas 3,3 h !).</p>"""

palette = pal([('blanc', '#ffffff'), ('noir', '#1a1a18'), ('rouge', '#e0180a'), ('bleu', '#1a50c0'), ('jaune', '#f0e010'), ('orange', '#f07800')])
data = {'nom': 'une voiture', 'palette': palette, 'GRID': GRID, 'tuiles': tuiles, 'rappel': rappel,
        'mots': {'case': 'vignette', 'verbe': 'Colorie'}}
skin = skin_css(
    {'bg': '#efe6d2', 'card': '#fffaf0', 'card2': '#f5ecda', 'ink': '#2e2a24', 'ink2': '#6f6656', 'line': '#ddd0b5',
     'acc': '#1f5f8b', 'acc-ink': '#fff', 'ok': '#2b8a3e', 'ok-bg': '#e6f4e8', 'ko': '#b02a2a', 'ko-bg': '#f9e6e3',
     'frame': '#d9c9a8', 'frame-line': '#b8a37a', 'font': "'Source Sans 3',sans-serif", 'font-t': "'Special Elite','Courier New',monospace", 'gap-px': '1px',
     'perf': '#efe2c6'},
    {'bg': '#1c1a16', 'card': '#26231d', 'card2': '#302c24', 'ink': '#f1e9d8', 'ink2': '#bfb29a', 'line': '#454033',
     'acc': '#7cc0ea', 'acc-ink': '#0c2333', 'ok': '#6fd08c', 'ok-bg': '#1b3123', 'ko': '#ff8a80', 'ko-bg': '#3b201c',
     'frame': '#4a4232', 'frame-line': '#2f2a20', 'perf': '#3a3428'},
    # habillage « carnet de timbres » : papier kraft, pixels = petits timbres dentelés, cachet postal
    "body{background-image:repeating-linear-gradient(-45deg,rgba(31,95,139,.06) 0 14px,transparent 14px 28px,rgba(176,42,42,.06) 28px 42px,transparent 42px 56px)}"
    ".pxb-wrap{position:relative;border-radius:6px;padding:16px;box-shadow:0 10px 26px rgba(0,0,0,.18),inset 0 0 0 2px var(--frame-line)}"
    ".pxb-wrap::before{content:'MATHENLARGE · POSTE';position:absolute;right:10px;top:-13px;font:700 .62rem 'Special Elite',monospace;letter-spacing:.12em;color:var(--acc);background:var(--bg);padding:2px 8px;border:2px solid var(--acc);border-radius:999px;transform:rotate(-4deg);z-index:3}"
    ".px-timbre .pxc{border:2px dotted var(--perf);box-shadow:inset 0 0 0 1px rgba(0,0,0,.10)}"
    ".px-timbre .pxc::after{content:'';position:absolute;inset:18%;border:1px solid rgba(255,255,255,.45);pointer-events:none}"
    ".px-timbre .pxc[data-c='0']::after{border-color:rgba(0,0,0,.10)}"
    ".pxa{border-style:dashed}.px-head h1{letter-spacing:.02em}")
build(FN, fonts='family=Special+Elite&family=Source+Sans+3:wght@400;600;700;800', skin=skin, body_cls='px-timbre',
      kick='Carnet de voyage · 4e · Vitesse, distance, durée',
      h1='Le carnet de timbres du voyageur',
      sub='Calcule la distance parcourue, repère le motif de ton résultat et colle chaque vignette en coloriant ses carrés. Quel souvenir de voyage apparaît ?',
      data=data)
finish(FN)
print('ok', FN)
