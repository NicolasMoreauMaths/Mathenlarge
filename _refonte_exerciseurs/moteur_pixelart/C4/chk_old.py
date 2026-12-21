from c4data import *
import re, json
# 5eme_ch5
s=src('5eme_ch5_exerciseur5.html')
T=js_arr(re.search(r'const T=(\[.*?\]);',s).group(1)); P=json.loads(re.search(r'const P=(\[.*?\]);',s).group(1)); L=json.loads(re.search(r'const L=(\[.*?\]);',s).group(1))
TI=tiles(grid('5eme_ch5_exerciseur5.html'))
print('ch5 T==IM tiles', [t for t in range(25) if T[t]!=TI[t]])
Ld={l['answer']:l['pattern'] for l in L}
print('ch5 legend mismatch', [(t+1,P[t]['answer']) for t in range(25) if Ld.get(P[t]['answer'])!=T[t]])
# 6eme_ch4: legend = pattern of first tile with answer
s=src('6eme_ch4_exerciseur2.html'); G=grid('6eme_ch4_exerciseur2.html'); T=tiles(G)
ans=re.findall(r"\{answer:'(\d+)'",s)
first={}
for t,a in enumerate(ans): first.setdefault(a,t)
print('6ch4 mismatches', [(t+1,a,first[a]+1) for t,a in enumerate(ans) if T[t]!=T[first[a]]])
# 5eme_ch9
s=src('5eme_ch9_exerciseur5.html'); T=tiles(grid('5eme_ch9_exerciseur5.html'))
res=[int(x) for x in re.findall(r'res:(-?\d+)',s)]
first={}
for t,a in enumerate(res): first.setdefault(a,t)
print('5ch9 mismatches', [(t+1,a,first[a]+1) for t,a in enumerate(res) if T[t]!=T[first[a]]])
# 5eme_ch19
s=src('5eme_ch19_exerciseur2.html'); T=tiles(grid('5eme_ch19_exerciseur2.html'))
L=dict((a,json.loads(b)) for a,b in re.findall(r"\{label:'([^']+)',\s*pattern:(\[[^\]]*\])",s))
ans=re.findall(r"answer:'([^']+)'",s)
print(len(ans))
print('5ch19 mismatches', [(t+1,a) for t,a in enumerate(ans) if L.get(a)!=T[t]])
for t in range(25): print(t+1, ans[t], T[t])
