import re,sys,os
ROOT='/home/user/Mathenlarge'
D=os.path.dirname(os.path.abspath(__file__))
ORIG=D+'/../col/orig/'
base=open(D+'/base.css',encoding='utf8').read()
mapjs=open(D+'/map.js',encoding='utf8').read()
THEME_SCRIPT='''<script>
  // Thème partagé avec le reste du site (clé mathenlarge-theme)
  (function(){
    var t = null;
    try { t = localStorage.getItem('mathenlarge-theme'); } catch(e) {}
    if (!t && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) t = 'dark';
    document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
  })();
</script>'''
def seo(o):
    t=re.search(r'<title>.*?</title>',o,re.S).group(0)
    b=re.search(r'<!-- seo-auto:start -->.*?<!-- seo-auto:end -->',o,re.S).group(0)
    return t+'\n'+b
def main_script(o):
    ss=re.findall(r'<script>(.*?)</script>',o,re.S)
    return max(ss,key=len)
def cut(s,start,end_marker):
    a=s.index(start); b=s.index(end_marker,a)
    return s[:a]+s[b:]
def rep(s,old,new,count=1):
    assert old in s,('missing',old[:80])
    return s.replace(old,new,count)
def assemble(name,fonts,css,body,script):
    o=open(ORIG+name+'.html',encoding='utf8').read()
    html='''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
'''+seo(o)+'''
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="'''+fonts+'''" rel="stylesheet">
'''+THEME_SCRIPT+'''
<style>
'''+base+'\n'+css+'''
</style>
</head>
<body>
'''+body+'''
<script>
'''+script+'\n'+mapjs+'''
</script>
</body>
</html>
'''
    open(ROOT+'/'+name+'.html','w',encoding='utf8').write(html)
    print('ok',name,len(html))
for n in sys.argv[1:]:
    exec(open(D+'/'+n+'.py',encoding='utf8').read())
