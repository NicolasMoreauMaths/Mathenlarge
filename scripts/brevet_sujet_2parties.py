#!/usr/bin/env python3
r"""
Assemble un sujet de brevet au format 2027 (Partie 1 Automatismes + Partie 2
Problèmes, deux chronos) : même coquille que les Sujets Zéro 2026
(3eme_ch20_exercice1.html : style, chronos, progression, bilan) + le style des
méthodes du cours (scripts/brevet_methodes.css) + un CORPS écrit à la main.

Mode d'emploi complet : brevet/LISEZMOI.md (section « Format 2027 »).

  python3 scripts/brevet_sujet_2parties.py corps.html 3eme_ch20_exerciceN.html \
      "DNB 2028 – Métropole" N "Métropole – DNB 2028" "DNB 2028 · Métropole · Mathématiques · Correction interactive"

Macros utilisables dans le corps :
  <!--ARROW \(-3\) | \(-3\)-->     deux flèches violettes (méthode des équations)
  <!--THALES [Rapport 1/Rapport 2/Rapport 3] AE|AB ; AD|AC ; DE|BC-->
        quotients de Thalès : grand triangle en haut (rouge), petit en bas (vert)
"""
import re, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
corps_f, sortie, titre, num, badge, footer = sys.argv[1:7]

src = (ROOT / '3eme_ch20_exercice1.html').read_text(encoding='utf-8')
lines = src.split('\n')
i_header = next(i for i, l in enumerate(lines) if '═══ HEADER ═══' in l)
i_score = next(i for i, l in enumerate(lines) if '<div class="score-card" id="scoreCard">' in l)
head = '\n'.join(lines[:i_header])
tail = '\n'.join(lines[i_score:])

# ── tête
head = head.replace('DNB 2026 – Sujet Zéro A', titre)
head = head.replace('3eme_ch20_exercice1.html', f'3eme_ch20_exercice{num}.html')
extra = (HERE / 'brevet_methodes.css').read_text(encoding='utf-8')
k = head.index('    </style>')
head = head[:k] + extra + head[k:]

# ── queue : total automatique, seuils proportionnels, badge, footer
tail = tail.replace('const TOTAL = 13;', "const TOTAL = document.querySelectorAll('.exercise .correction[id]').length;")
tail = tail.replace("{ min: 13,", "{ min: TOTAL,")
tail = tail.replace("{ min: 9, ", "{ min: Math.ceil(TOTAL * 0.7),")
tail = tail.replace("{ min: 5, ", "{ min: Math.ceil(TOTAL * 0.4),")
tail = tail.replace('📚 Sujet A – DNB 2026', '📚 ' + badge)
tail = tail.replace('<footer>DNB 2026 · Sujet A · Mathématiques · Correction interactive</footer>', f'<footer>{footer}</footer>')
assert 'Math.ceil(TOTAL * 0.7)' in tail and badge in tail and footer in tail

# ── corps : macros
corps = Path(corps_f).read_text(encoding='utf-8')
compteur = [0]
def fleches(m):
    compteur[0] += 1
    a = f'ah{compteur[0]}'
    opg, opd = [s.strip() for s in m.group(1).split('|')]
    return f'''<div class="arrow-row">
                        <svg viewBox="0 0 400 72" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                                <marker id="{a}-l" markerWidth="9" markerHeight="9" refX="8" refY="3" orient="auto"><polygon points="0 0,9 3,0 6" fill="#6b3fa0"/></marker>
                                <marker id="{a}-r" markerWidth="9" markerHeight="9" refX="8" refY="3" orient="auto"><polygon points="0 0,9 3,0 6" fill="#6b3fa0"/></marker>
                            </defs>
                            <path d="M 90 10 Q 65 36 90 62" stroke="#6b3fa0" stroke-width="2.5" fill="none" marker-end="url(#{a}-l)"/>
                            <path d="M 310 10 Q 335 36 310 62" stroke="#6b3fa0" stroke-width="2.5" fill="none" marker-end="url(#{a}-r)"/>
                        </svg>
                        <div class="op-left">{opg}</div>
                        <div class="op-right">{opd}</div>
                    </div>'''
corps = re.sub(r'<!--ARROW (.*?)-->', fleches, corps)

def thales(m):
    cols = []
    for lab, paire in zip(m.group(1).split('/'), m.group(2).split(';')):
        h, b = [s.strip() for s in paire.split('|')]
        cols.append(f'''<div class="thales-col">
                    <div class="thales-col-label">{lab.strip()}</div>
                    <div class="thales-frac">
                        <div class="thales-frac-val red">{h}</div>
                        <div class="thales-frac-bar"></div>
                        <div class="thales-frac-val green">{b}</div>
                    </div>
                </div>''')
    return '<div class="thales-fracs">\n                ' + '\n                <div class="thales-equals">=</div>\n                '.join(cols) + '\n            </div>'
corps = re.sub(r'<!--THALES \[(.*?)\] (.*?)-->', thales, corps)
assert '<!--' not in re.sub(r'<!--[ ═].*?-->', '', corps, flags=re.S), 'macro non remplacée'

(ROOT / sortie).write_text(head + '\n' + corps.rstrip() + '\n\n' + tail, encoding='utf-8')
print('écrit', sortie)
