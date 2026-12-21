import sys,re,html
for f in sys.argv[1:]:
    s=open(f,encoding='utf8').read()
    s=re.sub(r'<(script|style)[\s\S]*?</\1>','',s)
    s=re.sub(r'<br\s*/?>|</(p|div|li|h\d|tr)>','\n',s)
    s=re.sub(r'<[^>]+>','',s); s=html.unescape(s)
    s=re.sub(r'[ \t]+',' ',s); s=re.sub(r'\n\s*\n+','\n',s)
    print('=====',f); print(s)
