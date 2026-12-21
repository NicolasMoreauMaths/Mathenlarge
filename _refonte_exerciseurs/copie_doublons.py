"""Recopie chaque exerciseur refait sur ses doublons (groups2.json), en gardant
pour chaque doublon son <title> et son bloc seo-auto d'origine (origin/main),
et sa propre clé de records mel-ex-<fichier>. Affiche les lignes du corps
contenant un niveau, à adapter à la main."""
import json, re, subprocess, sys
def orig(f): return subprocess.run(['git','show','origin/main:'+f],capture_output=True,text=True).stdout
changed=set(subprocess.run("git diff --name-only origin/main...HEAD",shell=True,capture_output=True,text=True).stdout.split())
g=json.load(open('_refonte_exerciseurs/groups2.json'))
pairs=[]
for x in g:
    fs=x['files']; done=[f for f in fs if f in changed]
    if len(fs)>1 and len(done)==1:
        pairs += [(done[0],d) for d in fs if d!=done[0]]
pairs.append(('5eme_ch9_exerciseur1.html','4eme_ch4_exerciseur1.html'))
if len(sys.argv)>1: pairs=[tuple(a.split(':')) for a in sys.argv[1:]]  # paires explicites src:dst
SEO=re.compile(r'<!-- seo-auto:start -->.*?<!-- seo-auto:end -->\n?',re.S)
TIT=re.compile(r'<title>.*?</title>',re.S)
for src,dst in pairs:
    s=open(src,encoding='utf8').read(); o=orig(dst)
    s=TIT.sub(lambda m: TIT.search(o).group(0), s, count=1)
    so=SEO.search(o)
    if SEO.search(s): s=SEO.sub(lambda m: so.group(0) if so else '', s, count=1)
    elif so: s=s.replace('</title>','</title>\n'+so.group(0).rstrip('\n'),1)
    sb,db=src[:-5],dst[:-5]
    s=s.replace(sb,db)  # clé de records, éventuelles références
    open(dst,'w',encoding='utf8').write(s)
    head_end=s.find('seo-auto:end'); body=s[head_end if head_end>0 else s.find('</title>'):]
    lv=src[:4]
    hits=[l.strip()[:160] for l in body.split('\n') if re.search(r'\b(3ème|4ème|5ème|6ème|2nde|1re|1ère|3e|4e|5e|6e|3E|4E|5E|6E)\b',l)]
    print(f'## {src} -> {dst}'); [print('   ',h) for h in hits[:8]]
