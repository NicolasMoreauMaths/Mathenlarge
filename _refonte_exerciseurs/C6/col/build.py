import re,sys,os
ROOT='/home/user/Mathenlarge'
D=os.path.dirname(os.path.abspath(__file__))
eng=open(D+'/engine.html',encoding='utf8').read()
def seo(name):
    o=open(f'{D}/orig/{name}.html',encoding='utf8').read()
    t=re.search(r'<title>.*?</title>',o,re.S).group(0)
    b=re.search(r'<!-- seo-auto:start -->.*?<!-- seo-auto:end -->',o,re.S).group(0)
    return t+'\n'+b
for name in sys.argv[1:]:
    cfg=open(f'{D}/{name}.cfg',encoding='utf8').read()
    secs={k:v.strip('\n') for k,v in re.findall(r'^@@(\w+)\n(.*?)(?=^@@|\Z)',cfg,re.S|re.M)}
    for k in list(secs):
        secs[k]=re.sub(r'//#include (\S+)',lambda m:open(D+'/'+m.group(1),encoding='utf8').read(),secs[k])
    out=eng.replace('%%SEO%%',seo(name))
    for k in ['FONTS','THEME','CSS','BODYTOP','KICK','H1','SVG','CHECK','CARNET','RAPPEL','JS']:
        out=out.replace('%%'+k+'%%',secs.get(k,''))
    assert '%%' not in out, re.findall(r'%%\w+%%',out)
    open(f'{ROOT}/{name}.html','w',encoding='utf8').write(out)
    print('ok',name,len(out))
