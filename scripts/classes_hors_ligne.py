#!/usr/bin/env python3
"""
classes_hors_ligne.py — listes des fichiers de chaque classe, pour le bouton
« Télécharger ma classe » de l'accueil (classe-hors-ligne.js).

Lancé tout seul par publication.py à chaque mise en ligne : rien à tenir à jour.
Les pages d'une classe sont celles de ses chapitres dans data.js ; on y ajoute
les styles, scripts, polices et images dont elles ont besoin.
Les ateliers rangés dans un dossier (jeux) n'y sont pas : trop lourds.

Écrit dans le dossier publié :
  classes-hors-ligne/resume.json   { "4eme": {v, pages, octets}, … }
  classes-hors-ligne/4eme.json     { "chemin": ["empreinte", octets], … }
"""
import glob
import gzip
import hashlib
import json
import os
import re

NIVEAUX = ['6eme', '5eme', '4eme', '3eme', '2nde', '1erestc', '1erespe']
DOSSIER = 'classes-hors-ligne'
TEXTE = ('.html', '.js', '.css', '.svg', '.json')
RESSOURCE = re.compile(r'''["'(=\s,]([\w./-]+\.(?:js|css|webp|png|jpe?g|gif|svg|woff2|json))\b''')
# Dossiers communs : on y prend seulement les fichiers cités, jamais tout le dossier.
COMMUNS = ('katex', 'mathjax', 'polices', 'mathlive', 'deco', 'logo', 'stockfish')
# Citent des fichiers de tout le site : on ne suit pas leurs liens.
NE_PAS_SUIVRE = {'data.js', 'ateliers.js', 'sw.js', 'classe-hors-ligne.js'}
# Dossier cité dans une page ou un script ('magie/img/' + nom + '.webp') : on prendra toutes ses images.
CHEMIN = re.compile(r'''["'`(]((?:[\w-]+/)+)''')


def pages_par_niveau(racine):
    pages, niveau = {n: set() for n in NIVEAUX}, None
    with open(os.path.join(racine, 'data.js'), encoding='utf-8') as f:
        for cle, url in re.findall(r'"(\w+):[^"]+"\s*:\s*\{|\burl:\s*"([^"]+)"', f.read()):
            if cle:
                niveau = cle
            elif niveau in pages:
                url = re.split(r'[?#]', url)[0]
                # (devoirs maison compris : on les commence sans connexion, il en faut une pour les envoyer)
                # le quiz en direct ne marche qu'avec une connexion : pas la peine de l'emporter
                if url != 'quiz.html' and '/' not in url and os.path.isfile(os.path.join(racine, url)):
                    pages[niveau].add(url)
    return pages


def cites(racine, rel):
    with open(os.path.join(racine, rel), encoding='utf-8', errors='ignore') as f:
        texte = f.read()
    trouves = set()
    for chemin in set(CHEMIN.findall(texte)):
        for base in (os.path.dirname(rel), ''):
            dossier = os.path.normpath(os.path.join(base, chemin)).replace(os.sep, '/')
            if not dossier.startswith(('..',) + COMMUNS) and os.path.isdir(os.path.join(racine, dossier)):
                trouves |= images(racine, dossier)
    for adresse in RESSOURCE.findall(texte):
        for base in (os.path.dirname(rel), ''):
            chemin = os.path.normpath(os.path.join(base, adresse)).replace(os.sep, '/')
            if not chemin.startswith(('..', 'dm-prof')) and os.path.isfile(os.path.join(racine, chemin)):
                trouves.add(chemin)
                break
    return trouves


def images(racine, dossier):
    # un dossier qui a sa propre page d'accueil est un atelier (jeu) : on n'y touche pas
    if os.path.isfile(os.path.join(racine, dossier.split('/')[0], 'index.html')):
        return set()
    return {os.path.relpath(f, racine).replace(os.sep, '/')
            for ext in ('webp', 'svg', 'png') for f in glob.glob(os.path.join(racine, dossier, '*.' + ext))}


def ressources(racine, pages, memoire):
    vus, pile = set(pages), list(pages)
    while pile:
        rel = pile.pop()
        if not rel.endswith(('.html', '.css', '.js')) or rel in NE_PAS_SUIVRE or rel.startswith(('mathjax/', 'stockfish/')):
            continue
        if rel not in memoire:
            memoire[rel] = cites(racine, rel)
        for autre in memoire[rel] - vus:
            vus.add(autre)
            pile.append(autre)
    # Décors des thèmes : le nom des images est souvent fabriqué par le script, on prend tout le dossier.
    for theme in {os.path.dirname(f) for f in vus if '/' in f and not f.startswith(COMMUNS)}:
        vus |= images(racine, theme)
    return vus


def construire_listes(racine):
    dossier = os.path.join(racine, DOSSIER)
    os.makedirs(dossier, exist_ok=True)
    memoire, infos, resume = {}, {}, {}

    def info(rel):
        if rel not in infos:
            with open(os.path.join(racine, rel), 'rb') as f:
                contenu = f.read()
            # GitHub Pages envoie les textes compressés
            poids = len(gzip.compress(contenu, 6)) if rel.endswith(TEXTE) else len(contenu)
            infos[rel] = [hashlib.sha1(contenu).hexdigest()[:10], poids]
        return infos[rel]

    for niveau, pages in pages_par_niveau(racine).items():
        if not pages:
            continue
        liste = {rel: info(rel) for rel in sorted(ressources(racine, pages, memoire))}
        texte = json.dumps(liste, separators=(',', ':'), ensure_ascii=False)
        with open(os.path.join(dossier, niveau + '.json'), 'w', encoding='utf-8') as f:
            f.write(texte)
        resume[niveau] = {'v': hashlib.sha1(texte.encode()).hexdigest()[:10], 'pages': len(pages),
                          'octets': sum(p for _, p in liste.values())}
    with open(os.path.join(dossier, 'resume.json'), 'w', encoding='utf-8') as f:
        json.dump(resume, f)
    return resume
