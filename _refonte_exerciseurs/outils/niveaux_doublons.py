"""Adapte le niveau et le chapitre affichés dans l'en-tête des doublons recopiés."""
import re, sys
LV={'6eme':('6ème','6e'),'5eme':('5ème','5e'),'4eme':('4ème','4e'),'3eme':('3ème','3e'),'2nde':('2nde','2nde')}
TOK=r'(?:[3-6]ème|[3-6]e|2nde)'
for dst in sys.argv[1:]:
    s=open(dst,encoding='utf8').read()
    m=re.search(r'<meta name="description" content="[^"]*\(([^"]+), (?:[3-6]ème|2nde)\)',s)
    chap=m.group(1) if m else None
    L,l=LV[dst[:4]]
    out=[]
    def fix_small(mm):
        inner=mm.group(1)
        if len(set(re.findall(TOK,inner)))!=1: return mm.group(0)
        if re.fullmatch(TOK+r' · .*',inner) and chap: new=f'{L} · {chap}'
        else: new=re.sub(TOK,L,inner)
        return f'<small>{new}</small>'
    def fix_kick(mm):
        a,inner,b=mm.groups()
        toks=set(re.findall(r'\b'+TOK+r'\b',inner))
        if len(toks)!=1: return mm.group(0)
        t=toks.pop(); rep=L if 'ème' in t or t=='2nde' else l
        return a+re.sub(r'\b'+re.escape(t)+r'\b',rep,inner)+b
    s2=re.sub(r'<small>([^<]*)</small>',fix_small,s)
    s2=re.sub(r'(class="(?:kick|kicker)">)([^<]*)(<)',fix_kick,s2)
    if s2!=s:
        open(dst,'w',encoding='utf8').write(s2)
        for a,b in zip(s.split('\n'),s2.split('\n')):
            if a!=b: print(dst,'|',b.strip()[:150])
