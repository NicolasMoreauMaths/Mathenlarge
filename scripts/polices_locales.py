#!/usr/bin/env python3
"""Héberge sur le site les polices appelées chez Google Fonts.

Pourquoi : une page qui charge une police chez Google envoie l'adresse IP de
l'élève à Google. Avec ce script, les polices sont servies par mathenlarge.fr
(plus rapide, et disponible hors connexion).

Ce que fait le script, pour chaque page .html / script .js / feuille .css à la
racine du site :
  1. repère les adresses https://fonts.googleapis.com/css2?... ;
  2. télécharge une seule fois la feuille de style et les fichiers de police
     (alphabets utiles au français et aux maths) dans polices/google/ ;
  3. remplace l'adresse Google par l'adresse locale, et retire les
     <link rel="preconnect"> devenus inutiles.

Le script peut être relancé autant de fois qu'on veut : ce qui est déjà
converti n'est pas retéléchargé (voir polices/google/index.json).

    python3 scripts/polices_locales.py            # convertit
    python3 scripts/polices_locales.py --verifier # dit seulement s'il reste des appels
    python3 scripts/polices_locales.py --refaire  # retélécharge toutes les feuilles déjà connues
"""
import glob, hashlib, html, json, os, re, sys, urllib.request

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOSSIER = 'polices/google'
FICHIERS = DOSSIER + '/fichiers'
INDEX = os.path.join(RACINE, DOSSIER, 'index.json')
# Un navigateur récent reçoit des fichiers .woff2 « variables » (un seul fichier pour toutes les graisses).
NAVIGATEUR = ('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) '
              'Chrome/126.0.0.0 Safari/537.36')
# « fallback » : polices livrées en un seul fichier (écritures scolaires Playwrite)
ALPHABETS = {'latin', 'latin-ext', 'greek', 'math', 'symbols', 'fallback'}

RE_URL = re.compile(r'''https://fonts\.googleapis\.com/css2?\?[^"'\s)<>]+''')
RE_PRECONNECT = re.compile(
    r'''[ \t]*<link\b[^>]*\brel=["']?(?:preconnect|dns-prefetch)["']?[^>]*\bhref=["']https://fonts\.(?:googleapis|gstatic)\.com/?["'][^>]*>[ \t]*\n?'''
    r'''|[ \t]*<link\b[^>]*\bhref=["']https://fonts\.(?:googleapis|gstatic)\.com/?["'][^>]*\brel=["']?(?:preconnect|dns-prefetch)["']?[^>]*>[ \t]*\n?''')
RE_BLOC = re.compile(r'(?:/\*\s*([^*]+?)\s*\*/\s*)?(@font-face\s*\{[^}]*\})')
RE_SRC = re.compile(r'url\((https://fonts\.gstatic\.com/[^)]+)\)')


def telecharger(url):
    req = urllib.request.Request(url, headers={'User-Agent': NAVIGATEUR})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def nom_feuille(url):
    familles = re.findall(r'family=([^&:]+)', url)
    base = '_'.join(re.sub(r'[^a-z0-9]+', '-', f.lower()).strip('-') for f in familles[:3]) or 'police'
    return base[:60] + '-' + hashlib.sha1(url.encode()).hexdigest()[:8] + '.css'


def rapatrier(url):
    """Télécharge la feuille Google et ses polices ; renvoie le nom de la feuille locale."""
    css = telecharger(url).decode('utf-8')
    blocs = []
    for alphabet, bloc in RE_BLOC.findall(css):
        if alphabet and alphabet not in ALPHABETS:
            continue
        # Polices japonaises : des centaines de tranches sans étiquette, inutiles ici.
        if not alphabet and 'unicode-range' in bloc and 'U+0000-00FF' not in bloc:
            continue
        def local(m):
            src = m.group(1)
            # ex. /s/nunito/v32/XRXV…woff2 → nunito-XRXV….woff2 ; /l/font?kit=… → nom par empreinte
            m2 = re.search(r'/s/([^/]+)/[^/]+/([^/?]+\.woff2)$', src)
            nom = (m2.group(1) + '-' + m2.group(2)) if m2 else 'police-' + hashlib.sha1(src.encode()).hexdigest()[:16] + '.woff2'
            chemin = os.path.join(RACINE, FICHIERS, nom)
            if not os.path.exists(chemin):
                with open(chemin, 'wb') as f:
                    f.write(telecharger(src))
            return 'url(fichiers/' + nom + ')'
        blocs.append((('/* ' + alphabet + ' */\n') if alphabet else '') + RE_SRC.sub(local, bloc))
    if not blocs:
        raise RuntimeError('aucune police trouvée dans ' + url)
    nom = nom_feuille(url)
    with open(os.path.join(RACINE, DOSSIER, nom), 'w', encoding='utf-8') as f:
        f.write('/* Copie locale de ' + url + '\n   (scripts/polices_locales.py) — polices sous licence libre, voir polices/google/LISEZMOI.md */\n'
                + '\n'.join(blocs) + '\n')
    return nom


def sources():
    os.chdir(RACINE)
    return sorted(glob.glob('*.html') + glob.glob('*.js') + glob.glob('*.css')
                  + glob.glob('brevet/*.css') + glob.glob('brevet/*.js') + glob.glob('scripts/*.html') + glob.glob('scripts/*.css'))


def main():
    verifier = '--verifier' in sys.argv
    os.makedirs(os.path.join(RACINE, FICHIERS), exist_ok=True)
    index = json.load(open(INDEX, encoding='utf-8')) if os.path.exists(INDEX) else {}
    restants, modifies = [], 0
    if '--refaire' in sys.argv:
        for url in index:
            index[url] = rapatrier(url)
    for chemin in sources():
        if chemin == 'sw.js':
            continue
        texte = open(chemin, encoding='utf-8').read()
        if 'fonts.g' not in texte:
            continue
        if verifier:
            if RE_URL.search(texte):
                restants.append(chemin)
            continue
        prefixe = '../' * chemin.count('/')

        def remplacer(m):
            brut = m.group(0)
            url = html.unescape(brut)
            if url not in index:
                index[url] = rapatrier(url)
                print('  +', index[url])
            return prefixe + DOSSIER + '/' + index[url]
        nouveau = RE_PRECONNECT.sub('', RE_URL.sub(remplacer, texte))
        if nouveau != texte:
            open(chemin, 'w', encoding='utf-8').write(nouveau)
            modifies += 1
    if verifier:
        if restants:
            print('Pages qui appellent encore Google Fonts :', ', '.join(restants))
            sys.exit(1)
        print('Aucun appel à Google Fonts.')
        return
    json.dump(index, open(INDEX, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
    print(modifies, 'fichier(s) modifié(s) ;', len(index), 'feuille(s) de polices locales.')


if __name__ == '__main__':
    main()
