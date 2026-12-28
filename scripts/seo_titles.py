#!/usr/bin/env python3
"""
seo_titles.py — Optimise le <head> SEO de toutes les pages de mathenlarge.fr
à partir de data.js (source de vérité : niveau + sujet + type + nom + url).

Pour chaque page référencée dans data.js, le script :
  - réécrit le <title> au format "Sujet Niveau : …"
  - pose une <meta name="description">
  - pose un <link rel="canonical"> (répond à l'alerte Google "page en double
    sans URL canonique")
  - pose les balises Open Graph / Twitter (joli aperçu quand un lien est partagé)

Tout est regroupé dans un bloc délimité <!-- seo-auto:start --> … :end -->,
donc le script est IDEMPOTENT : on peut le relancer sans dupliquer ni casser.
Il ne touche QU'AU <title> et à ce bloc — aucun autre contenu des pages.

Usage :  python3 scripts/seo_titles.py             (applique)
         python3 scripts/seo_titles.py --dry-run   (montre le bilan sans écrire)
"""
import re, sys, html, unicodedata
from pathlib import Path

ROOT     = Path(__file__).resolve().parent.parent
DATA_JS  = ROOT / "data.js"
SITE     = "Mathenlarge"
BASE_URL = "https://mathenlarge.fr"
TITLE_MAX = 65  # au-delà, Google tronque dans ses résultats

# Même exerciseur (ou même nom) dans deux chapitres : sans précision, deux pages auraient
# le même titre. On donne ici le sujet à afficher pour l'une ou pour les deux.
SUJET_PRECIS = {
    "3eme_ch25_exerciseur4.html": "Programmes de Calcul (rappels)",
    "4eme_ch7_exerciseur1.html":  "Fractions (partie 1)",
    "4eme_ch15_exerciseur1.html": "Fractions (partie 2)",
    "3eme_ch4_exerciseur1.html":  "Notion de fonction",
    "3eme_ch9_exerciseur1.html":  "Fonctions affines et linéaires",
    "3eme_ch5_exerciseur2.html":  "Thalès (chapitre Pythagore et Thalès)",
}

GRADE_LABEL = {"6eme":"6ème","5eme":"5ème","4eme":"4ème",
               "3eme":"3ème","2nde":"2nde","1ere":"1ère",
               "1erestc":"1ère","1erespe":"1ère spécialité"}

# Corrections d'affichage des sujets (data.js contient parfois des clés sans accent)
TOPIC_FIX = {
    "Equations": "Équations",
    "Eléments de géométrie": "Éléments de géométrie",
    "Enchainement d'opérations": "Enchaînement d'opérations",
    "Equations et Inequations": "Équations et inéquations",
    "Théorème": "Théorèmes de Pythagore et de Thalès",
    "Gestion de donnée": "Gestion de données",
}
# Rubriques qui ne sont pas un sujet de maths : inutile (voire déroutant)
# de les répéter dans le titre (« Autre que les maths 3ème »…)
TOPIC_HIDE = {"Autre que les maths", "Rappels de 6ème"}
STOP = {"rappels", "notion", "les", "la", "le", "de", "des", "du", "et"}

def fix_topic(t):
    t = TOPIC_FIX.get(t, t)
    return re.sub(r'\s+partie\s+(\d+)$', r' (partie \1)', t)

def deaccent(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s)
                   if unicodedata.category(c) != 'Mn').lower()

# ── 1. data.js -> url : {grades:set, topic, type, name} ──────────────────────
def parse_data_js():
    txt = DATA_JS.read_text(encoding="utf-8")
    heads = [(m.group(1), m.group(2), m.end())
             for m in re.finditer(r'"(\d\w+):([^"]+)"\s*:\s*\{', txt)]
    item_re = re.compile(r'\{\s*n:\s*"((?:[^"\\]|\\.)*)"\s*,\s*url:\s*"([^"]+)"\s*\}')
    mapping = {}
    for i, (grade, topic, start) in enumerate(heads):
        end = heads[i+1][2] if i+1 < len(heads) else len(txt)
        block = txt[start:end]
        topic = fix_topic(topic)
        for typ in ("lecon", "exercices", "exerciseurs"):
            m = re.search(typ + r'\s*:\s*\[', block)
            if not m:
                continue
            depth, j = 0, m.end()-1
            while j < len(block):
                if block[j] == '[': depth += 1
                elif block[j] == ']':
                    depth -= 1
                    if depth == 0: break
                j += 1
            for it in item_re.finditer(block[m.end():j]):
                name, url = it.group(1), it.group(2)
                rec = mapping.setdefault(url, {"grades":set(), "topic":topic,
                                               "type":typ, "name":name})
                rec["grades"].add(grade)
                if typ == "lecon":                      # la leçon prime
                    rec.update(type="lecon", name=name, topic=topic)
    # chapitres qui ont plusieurs leçons : chacune doit avoir son propre titre
    from collections import Counter
    nb = Counter((tuple(sorted(r["grades"])), r["topic"])
                 for r in mapping.values() if r["type"] == "lecon")
    for r in mapping.values():
        r["multi"] = r["type"] == "lecon" and nb[(tuple(sorted(r["grades"])), r["topic"])] > 1
    return mapping

# ── 2. Titre / description ───────────────────────────────────────────────────
def grade_str(grades):
    order = ["6eme","5eme","4eme","3eme","2nde","1ere","1erestc","1erespe"]
    g = sorted(grades, key=lambda x: order.index(x) if x in order else 9)
    labels = [GRADE_LABEL.get(x, x) for x in g]
    if len(labels) == 1: return labels[0]
    if len(labels) == 2: return f"{labels[0]} et {labels[1]}"
    return "collège"

def clean_name(name):
    n = re.sub(r'^(Exercices?|Leçon|Activité|Chapitre[^–\-]*|Séquence[^–\-]*|Bilan)'
               r'\s*[–\-:]\s*', '', name).strip()
    # « … — Exerciseur interactif » : mot de remplissage, n'aide pas l'élève
    n = re.sub(r'\s*[—–-]\s*Exerciseur( interactif)?\s*$', '', n).strip()
    return n or name

def has_topic(spec, topic):
    if topic in TOPIC_HIDE:
        return True
    words = [w for w in re.findall(r"[\w']+", deaccent(topic)) if w not in STOP]
    w = (words or [deaccent(topic.split()[0])])[0]
    return w.rstrip("s") in deaccent(spec)

def lecon_spec(name):
    """Nom d'une leçon quand le chapitre en a plusieurs : (Activité|Cours, sujet)."""
    act = re.search(r"Activité( découverte| d'introduction)?", name)
    if act:
        label = "Activité" + (act.group(1) or "")
        spec = re.sub(r"\s*[—–-]?\s*Activité( découverte| d'introduction)?\s*[—–-]?\s*",
                      " ", name).strip()
        return label, spec
    return "Cours", re.sub(r'\s+partie\s+(\d+)$', r' (partie \1)', clean_name(name))

def pick(cands):
    """Premier titre qui tient en TITLE_MAX ; sinon le plus court.
    Jamais de coupe au milieu d'un mot : un titre un peu long reste lisible,
    « Trouver l'ordonnée à l'… » ne l'est pas."""
    for c in cands:
        lim = TITLE_MAX
        if isinstance(c, tuple):        # (titre, limite tolérée)
            c, lim = c
        if len(c) <= lim:
            return c
    return min((c[0] if isinstance(c, tuple) else c for c in cands), key=len)

def build_title(rec, url=""):
    topic, g, typ = rec["topic"], grade_str(rec["grades"]), rec["type"]
    S = f" | {SITE}"
    if url in SUJET_PRECIS:
        t = f"Exerciseur : {SUJET_PRECIS[url]} — {g}"
        return pick([t + S, t])
    if typ == "lecon" and rec.get("multi"):
        label, spec = lecon_spec(rec["name"])
        cands = [f"{label} : {spec} — {g}{S}", f"{label} : {spec} — {g}"]
    elif typ == "lecon":
        cands = [f"{topic} {g} : cours et exercices corrigés{S}",
                 f"{topic} {g} : cours et exercices corrigés",
                 f"{topic} {g} : cours{S}", f"{topic} {g} : cours"]
    else:
        spec = clean_name(rec["name"])
        if (typ == "exerciseurs" and "exerciseur" in rec["name"].lower()
                and "exerciseur" not in spec.lower()):
            spec = "Exerciseur : " + spec   # l'élève distingue l'exerciseur de la leçon
        if has_topic(spec, topic):
            cands = [f"{spec} — {g}{S}", f"{spec} — {g}"]
        elif typ == "exercices":
            # garder le chapitre : « En piste pour le brevet » seul ne dit rien
            cands = [f"{topic} {g} : {spec}{S}", (f"{topic} {g} : {spec}", 75),
                     f"{spec} — {g}{S}", f"{spec} — {g}"]
        else:  # exerciseurs
            cands = [f"{spec} — {topic} {g}{S}", f"{spec} — {topic} {g}",
                     f"{spec} — {g}{S}", f"{spec} — {g}"]
    return pick(cands)

def build_desc(rec):
    topic, g, typ = rec["topic"], grade_str(rec["grades"]), rec["type"]
    if typ == "lecon":
        return (f"{topic} en {g} : cours clair, méthodes et exercices corrigés "
                f"à faire en ligne sur {SITE}.")
    if typ == "exercices":
        spec = clean_name(rec["name"])
        ctx = "" if has_topic(spec, topic) else f" ({topic})"
        return (f"{spec} : exercices de maths en {g}{ctx} "
                f"avec correction détaillée sur {SITE}.")
    return (f"{clean_name(rec['name'])} : exercice interactif de maths "
            f"({topic}, {g}) à faire en ligne sur {SITE}.")

# ── 3. Écriture dans le <head> ───────────────────────────────────────────────
TITLE_RE = re.compile(r'<title>.*?</title>', re.I | re.S)
BLOCK_RE = re.compile(r'\n?[ \t]*<!-- seo-auto:start -->.*?<!-- seo-auto:end -->',
                      re.I | re.S)
HAS_DESC = re.compile(r'<meta\s+name="description"', re.I)
HAS_CANON = re.compile(r'<link\s+rel="canonical"', re.I)

def canonical(url):
    return BASE_URL + "/" if url == "index.html" else f"{BASE_URL}/{url}"

def build_block(rec, url, existing_desc, existing_canon):
    title = build_title(rec, url); desc = build_desc(rec); loc = canonical(url)
    e = lambda s: html.escape(s, quote=True)
    lines = ["<!-- seo-auto:start -->"]
    if not existing_desc:
        lines.append(f'<meta name="description" content="{e(desc)}">')
    if not existing_canon:
        lines.append(f'<link rel="canonical" href="{e(loc)}">')
    lines += [
        f'<meta property="og:title" content="{e(title)}">',
        f'<meta property="og:description" content="{e(desc)}">',
        '<meta property="og:type" content="website">',
        f'<meta property="og:url" content="{e(loc)}">',
        f'<meta property="og:site_name" content="{SITE}">',
        f'<meta property="og:image" content="{BASE_URL}/apercu.png">',
        '<meta name="twitter:card" content="summary_large_image">',
        "<!-- seo-auto:end -->",
    ]
    return title, "\n".join(lines)

def apply_file(path, rec, url, dry=False):
    txt = path.read_text(encoding="utf-8")
    if "<title>" not in txt.lower():
        return None
    # on enlève d'abord un éventuel bloc auto précédent (idempotence)
    txt2 = BLOCK_RE.sub('', txt)
    has_desc  = bool(HAS_DESC.search(txt2))   # meta description écrite à la main ?
    has_canon = bool(HAS_CANON.search(txt2))
    title, block = build_block(rec, url, has_desc, has_canon)
    new_title = f"<title>{html.escape(title, quote=False)}</title>"
    txt2 = TITLE_RE.sub(lambda m: new_title, txt2, count=1)
    txt2 = txt2.replace(new_title, new_title + "\n" + block, 1)
    if txt2 != txt and not dry:
        path.write_text(txt2, encoding="utf-8")
    return title

def main():
    dry = "--dry-run" in sys.argv
    mapping = parse_data_js()
    done = skipped = 0
    toolong = []; vus = {}
    for url, rec in sorted(mapping.items()):
        p = ROOT / url
        if not p.exists():
            skipped += 1; continue
        t = apply_file(p, rec, url, dry=dry)
        if t:
            done += 1
            vus.setdefault(t, []).append(url)
            if len(t) > TITLE_MAX: toolong.append((url, len(t), t))
    print(f"{'[dry-run] ' if dry else ''}{done} pages traitées, "
          f"{skipped} introuvables, {len(mapping)} entrées data.js.")
    for t, urls in vus.items():
        if len(urls) > 1: print(f"⚠ même titre sur {len(urls)} pages (voir SUJET_PRECIS) : {t} → {', '.join(urls)}")
    if toolong:
        print(f"⚠ {len(toolong)} titres > {TITLE_MAX} caractères (laissés entiers)")
        for u, n, t in toolong: print(f"   {n}  {u}  {t}")

if __name__ == "__main__":
    main()
