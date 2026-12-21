import re,sys
sys.path.insert(0,'..')
ORIG=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','col','orig','3eme_ch10_exerciseur2.html')
import os
D=os.path.dirname(os.path.abspath(__file__))
o=open(ORIG,encoding='utf8').read()
seo=re.search(r'<title>.*?</title>',o,re.S).group(0)+'\n'+re.search(r'<!-- seo-auto:start -->.*?<!-- seo-auto:end -->',o,re.S).group(0)
land=re.search(r'<svg class="landscape"[^>]*>(.*?)</svg>',o,re.S).group(1)
t=open(D+'/tpl.html',encoding='utf8').read()
t=t.replace('%%SEO%%',seo).replace('%%LANDSCAPE%%',land.strip()).replace('%%JS%%',open(D+'/main.js',encoding='utf8').read())
open('/home/user/Mathenlarge/3eme_ch10_exerciseur2.html','w',encoding='utf8').write(t)
print('ok',len(t))
