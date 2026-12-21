from fractions import Fraction as F
import re
def tok(s):
    s=s.replace('\u2212','-').replace('\u00f7','/').replace('\u00d7','*')
    return [t if t in '+-*/()' else F(int(t)) for t in re.findall(r'\d+|[-+*/()]',s)]
def ap(a,o,b):
    return {'+':a+b,'-':a-b,'*':a*b,'/':a/b}[o]
def ev_flat(ts,prio=True):
    ts=list(ts)
    if prio:
        while any(x in ('*','/') for x in ts):
            i=next(i for i,x in enumerate(ts) if x in ('*','/'))
            ts[i-1:i+2]=[ap(ts[i-1],ts[i],ts[i+1])]
    while len(ts)>1:
        ts[0:3]=[ap(ts[0],ts[1],ts[2])]
    return ts[0]
def ev(ts,prio=True,paren=True):
    ts=list(ts)
    if not paren: ts=[t for t in ts if t not in ('(',')')]
    while '(' in ts:
        i=ts.index(')'); j=max(k for k in range(i) if ts[k]=='(')
        ts[j:i+1]=[ev_flat(ts[j+1:i],prio)]
    return ev_flat(ts,prio)
SYM={'+':'+','-':'\u2212','*':'\u00d7','/':'\u00f7'}
def show(ts,hl=None):
    out=[]
    for i,t in enumerate(ts):
        s=SYM.get(t,t) if isinstance(t,str) else str(t)
        if i==hl: s='<span class="hl">'+s+'</span>'
        out.append(s)
    r=' '.join(out); return r.replace('( ','(').replace(' )',')')
def steps(expr):
    ts=tok(expr); lines=[]
    while len(ts)>1:
        if '(' in ts:
            i=ts.index(')'); j=max(k for k in range(i) if ts[k]=='(')
            inner=ts[j+1:i]
            k=next((q for q,x in enumerate(inner) if x in ('*','/')),None)
            if k is None: k=next(q for q,x in enumerate(inner) if x in ('+','-'))
            v=ap(inner[k-1],inner[k],inner[k+1])
            inner=inner[:k-1]+[v]+inner[k+2:]
            if len(inner)==1: ts=ts[:j]+[v]+ts[i+1:]; pos=j
            else: ts=ts[:j+1]+inner+ts[i:]; pos=j+k
            lab="( ) d'abord"
        else:
            ops=[x for x in ts if x in ('+','-','*','/')]
            k=next((q for q,x in enumerate(ts) if x in ('*','/')),None)
            if k is not None:
                low=next((x for x in ts if x in ('+','-')),None)
                lab=(SYM[ts[k]]+' avant '+SYM[low]) if low else ('G→D' if len(ops)>1 else '')
            else:
                k=1; lab='G→D' if len(ops)>1 else ''
            v=ap(ts[k-1],ts[k],ts[k+1]); ts=ts[:k-1]+[v]+ts[k+2:]; pos=k-1
        assert v.denominator==1, (expr,v)
        lines.append((lab,show(ts,pos)))
    return lines
