"""Résout les conflits de fusion avec main : on garde l'exerciseur refait (ours), en y
reportant les changements mécaniques de main (ligne curseur.js, KaTeX hébergé, titre
et bloc seo-auto). Guide le robot : version de main (retravaillée par le prof)."""
import re, subprocess, sys
ROBOT = {'3eme_ch22_exerciseur3.html','4eme_ch23_exerciseur3.html','5eme_ch21_exerciseur3.html'}
def show(stage, f):
    r = subprocess.run(['git','show',f':{stage}:{f}'],capture_output=True,text=True); return r.stdout if r.returncode==0 else None
SEO=re.compile(r'<!-- seo-auto:start -->.*?<!-- seo-auto:end -->',re.S); TIT=re.compile(r'<title>.*?</title>',re.S)
KX=[(r'https://cdn\.jsdelivr\.net/npm/mathjax@\d+/(es\d)/','mathjax/\\1/'),(r'https://cdnjs\.cloudflare\.com/ajax/libs/mathjax/[\d.]+/(es\d)/tex-chtml\.min\.js','mathjax/\\1/tex-chtml.js'),(r'https://cdn\.jsdelivr\.net/npm/katex@[\d.]+/dist/','katex/'),(r'https://cdnjs\.cloudflare\.com/ajax/libs/KaTeX/[\d.]+/','katex/')]
for f in sys.argv[1:]:
    ours, theirs = show(2,f), show(3,f)
    if f in ROBOT or ours is None: s = theirs
    elif theirs is None: s = ours
    else:
        s = ours
        if 'curseur.js' in theirs and 'curseur.js' not in s:
            s = re.sub(r'(<head[^>]*>\n)', r'\1<script src="curseur.js" defer></script>\n', s, count=1)
        if 'largeur-mobile.js' in theirs and 'largeur-mobile.js' not in s:
            if 'curseur.js' in s: s = s.replace('<script src="curseur.js" defer></script>\n','<script src="curseur.js" defer></script>\n<script src="largeur-mobile.js" defer></script>\n',1)
            else: s = re.sub(r'(<head[^>]*>\n)', r'\1<script src="largeur-mobile.js" defer></script>\n', s, count=1)
        for a,b in KX: s = re.sub(a,b,s)
        t = TIT.search(theirs)
        if t: s = TIT.sub(lambda m: t.group(0), s, count=1)
        so = SEO.search(theirs)
        if so and SEO.search(s): s = SEO.sub(lambda m: so.group(0), s, count=1)
    open(f,'w',encoding='utf8').write(s)
    subprocess.run(['git','add',f])
    print('résolu', f, '(main)' if f in ROBOT else '')
