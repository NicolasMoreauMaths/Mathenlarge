"""Moteur pixel art v1.2 : le motif à reproduire est affiché à côté de la case agrandie
(plus d'aller-retour sur téléphone), et l'écran descend sur la zone de peinture
quand l'élève choisit le bon résultat."""
import sys
E = [
 # 1) HTML : le modèle sort de la colonne palette pour se placer à côté de la loupe
 ("'<div class=\"paint\"><div class=\"loupe\" id=\"loupe\" aria-label=\"Case agrandie à colorier\"></div>' +\n    '<div><div class=\"pal\" id=\"ppal\"></div>' +",
  "'<div class=\"paint\" id=\"ppaint\"><div class=\"loupe\" id=\"loupe\" aria-label=\"Case agrandie à colorier\"></div>' +\n    '<div class=\"model\" id=\"pmodel\"></div>' +\n    '<div class=\"pctl\"><div class=\"pal\" id=\"ppal\"></div>' +"),
 ("'<button class=\"tool\" data-tool=\"gomme\">🧽 Gomme</button></div>' +\n    '<div class=\"model\" id=\"pmodel\"></div></div></div>';",
  "'<button class=\"tool\" data-tool=\"gomme\">🧽 Gomme</button></div></div></div>';"),
 # 2) texte du modèle : rappelle le résultat choisi
 ("m.innerHTML = motif(T[t]) + '<span>Modèle à reproduire<br><b>' + n + '/9</b> pixels comme le modèle</span>';",
  "m.innerHTML = motif(T[t]) + '<span>Motif de <b>' + CH[t][i].v + '</b> à reproduire<br><b>' + n + '/9</b> pixels comme le modèle</span>';"),
 # 3) bon résultat choisi : on descend sur la zone de peinture (téléphone / tablette)
 ("  feedback(t, ch, true); showModel(t); evalTile(t, false);\n}",
  "  feedback(t, ch, true); showModel(t); evalTile(t, false);\n  if (ch.k === 0 && innerWidth <= 860) {\n    const pz = $('#ppaint'), r = pz && pz.getBoundingClientRect();\n    if (r && (r.bottom > innerHeight || r.top < 0)) scrollTo({top: scrollY + r.top - 8, behavior: reduce ? 'auto' : 'smooth'});\n  }\n}"),
]
C = [
 (".paint{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;",
  ".paint{display:grid;grid-template-columns:auto 1fr;grid-template-areas:'lp md' 'lp ct';gap:12px;align-items:center;"),
 (".loupe{display:grid;", ".loupe{grid-area:lp;display:grid;"),
 (".model{display:flex;align-items:center;gap:8px;margin-top:8px;",
  ".pctl{grid-area:ct}.model{grid-area:md;display:flex;align-items:center;gap:8px;"),
 ("@media(max-width:400px){.paint{grid-template-columns:1fr;justify-items:center}.loupe{width:min(190px,60vw)}.pal{justify-content:center}.tools{justify-content:center}.model{justify-content:center}}",
  "@media(max-width:400px){.paint{grid-template-columns:auto 1fr;grid-template-areas:'lp md' 'ct ct';gap:10px}.loupe{width:min(176px,52vw)}.model{flex-direction:column;align-items:center;text-align:center;font-size:.8rem}.model .mot{width:64px;height:64px}.pal{justify-content:center}.tools{justify-content:center}}"),
]
bad = 0
for f in sys.argv[1:]:
    s = open(f, encoding='utf8').read(); o = s
    for a, b in E + C:
        if f.startswith('4eme_ch9_exerciseur2') or 'engine_k' in f:
            a = a.replace("n + '/9</b>", "n + '/' + NP + '</b>"); b = b.replace("n + '/9</b>", "n + '/' + NP + '</b>")
        if s.count(a) != 1: print('ÉCHEC', f, '::', a[:60]); bad += 1; break
        s = s.replace(a, b)
    else:
        open(f, 'w', encoding='utf8').write(s)
print('fichiers en échec :', bad)
