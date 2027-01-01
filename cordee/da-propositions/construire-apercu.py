"""Assemble le dossier d'aperçu : la page actuelle et une page par D.A.
usage : python3 construire-apercu.py"""
import os, re, shutil
S = '/tmp/claude-0/s/604162627482/scratchpad'
SITE = '/home/user/Mathenlarge'
OUT = S + '/apercu'
page = open(SITE + '/jeu_cordee.html', encoding='utf-8').read()

DA = {
    'carnet': {
        'polices': ['cinzel-decorative_alegreya-151a4f43.css', 'cinzel_alegreya-sans-fcc380bf.css'],
        'couleur': '#f4ebd8',
        'titre': "Cordée · D.A. « Carnet d'alpiniste »",
    },
    'affiche': {
        'polices': ['bebas-neue_barlow-c3ca541c.css'],
        'couleur': '#12355b',
        'titre': 'Cordée · D.A. « Affiche de station »',
    },
}

def ecrire(nom, html):
    open(os.path.join(OUT, nom), 'w', encoding='utf-8').write(html)

os.makedirs(OUT, exist_ok=True)
ecrire('actuelle.html', page)
for nom, d in DA.items():
    css = open(f'{S}/da/{nom}.css', encoding='utf-8').read()
    liens = ''.join(f'<link href="polices/google/{p}" rel="stylesheet">' for p in d['polices'])
    extra_body = ''
    svg_path = f'{S}/da/{nom}.svg'
    if os.path.exists(svg_path):
        extra_body = open(svg_path, encoding='utf-8').read()
    html = page.replace('</head>', f'{liens}\n<style id="da-{nom}">\n{css}\n</style>\n</head>', 1)
    html = re.sub(r'<body([^>]*)>', lambda m: f'<body{m.group(1)} data-da="{nom}">{extra_body}', html, count=1)
    html = html.replace('`decors/', f'`../../da-{nom}/decors/')
    html = re.sub(r'<meta name="theme-color" content="[^"]*">', f'<meta name="theme-color" content="{d["couleur"]}">', html)
    html = re.sub(r'<title>[^<]*</title>', f'<title>{d["titre"]}</title>', html, count=1)
    assert html.count(f'../../da-{nom}/decors/') >= 2, 'chemin des décors introuvable'
    effets = f'{S}/da/effets-{nom}.js'
    if os.path.exists(effets):
        html, n = re.subn(r'effets-combos/effets\.js\?v=[0-9a-f]+', f'da-{nom}/effets-{nom}.js', html)
        assert n >= 1, 'adresse des grands effets introuvable'
        os.makedirs(f'{OUT}/da-{nom}', exist_ok=True)
        shutil.copy(effets, f'{OUT}/da-{nom}/effets-{nom}.js')
    ecrire(f'{nom}.html', html)
    # décors retraités
    tmp = f'{OUT}/da-{nom}-tmp/decors'
    if os.path.isdir(tmp):
        if os.path.isdir(f'{OUT}/da-{nom}/decors'): shutil.rmtree(f'{OUT}/da-{nom}/decors')
        os.makedirs(f'{OUT}/da-{nom}', exist_ok=True)
        shutil.move(tmp, f'{OUT}/da-{nom}/decors')
        shutil.rmtree(f'{OUT}/da-{nom}-tmp')

# ressources partagées : liens symboliques pour l'essai local
for rel in ['cordee/images', 'cordee/audio', 'cordee/fonts', 'polices', 'effets-combos', 'logo', 'curseur.js', 'largeur-mobile.js', 'son-au-lancement.js', 'xp-ateliers.js', 'favicon.ico', 'manifest.json']:
    cible = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(cible), exist_ok=True)
    if not os.path.lexists(cible) and os.path.exists(os.path.join(SITE, rel)):
        os.symlink(os.path.join(SITE, rel), cible)
print('ok')
