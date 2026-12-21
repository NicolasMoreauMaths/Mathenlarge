"""Branche les fiches sur le thème du site (mode clair / sombre) avec theme.js.

Usage : python3 scripts/ajouter_theme.py
Le script est sans danger : une page déjà équipée n'est pas modifiée.

- Leçons, feuilles d'exercices et exerciseurs sans mode sombre :
  <script src="theme.js"></script> (mode sombre par inversion des couleurs).
- Pages qui ont déjà leur propre mode sombre (règles [data-theme="dark"]),
  dont les « Le starter » : <script src="theme.js" data-natif></script>
  (le thème du site leur est seulement transmis, et leur propre bouton
  enregistre le choix pour tout le site).
"""
import glob
import os
import re

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOTIFS = ['*_lecon*.html', '*_exercice[0-9]*.html', '*_exerciseur*.html', '*lestar*.html']

# Dans les « Le starter », le bouton ☾/☀ affiche le bon symbole dès l'ouverture
STARTER_LIGNE = "const root=document.documentElement, themeBtn=document.getElementById('theme');"
STARTER_AJOUT = "\nthemeBtn.textContent = root.getAttribute('data-theme')==='dark' ? '☀' : '☾';"

ajoutes = natifs = deja = ignores = 0
fichiers = sorted({f for m in MOTIFS for f in glob.glob(os.path.join(RACINE, m))})
for chemin in fichiers:
    nom = os.path.basename(chemin)
    with open(chemin, encoding='utf-8') as f:
        html = f.read()
    # Exerciseurs qui lisent déjà le thème du site : rien à faire
    if 'theme.js' in html or 'mathenlarge-theme' in html:
        deja += 1
        continue
    natif = bool(re.search(r'\[data-theme=["\']?dark', html))
    balise = '<script src="theme.js"%s></script>' % (' data-natif' if natif else '')
    m = re.search(r'<meta charset=[^>]*>', html, re.I) or re.search(r'<head[^>]*>', html, re.I)
    if not m:
        ignores += 1
        print('⚠️  pas de <head> :', nom)
        continue
    html = html[:m.end()] + '\n' + balise + html[m.end():]
    if natif and STARTER_LIGNE in html and STARTER_AJOUT.strip() not in html:
        html = html.replace(STARTER_LIGNE, STARTER_LIGNE + STARTER_AJOUT, 1)
    with open(chemin, 'w', encoding='utf-8') as f:
        f.write(html)
    ajoutes += 1
    natifs += natif

print(f'{ajoutes} page(s) modifiée(s) (dont {natifs} avec leur propre mode sombre), '
      f'{deja} déjà équipée(s), {ignores} ignorée(s).')
