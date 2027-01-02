import struct,zlib,numpy as np
def lire(f):
    b=open(f,'rb').read(); assert b[:18]==b'Kaydara FBX Binary'; v=struct.unpack('<I',b[23:27])[0]; big=v>=7500
    def noeud(p):
        if big: fin,n,l=struct.unpack('<QQQ',b[p:p+24]);p+=24
        else: fin,n,l=struct.unpack('<III',b[p:p+12]);p+=12
        k=b[p];p+=1
        if fin==0: return None,p+k
        nom=b[p:p+k].decode();p+=k;pr=[]
        for _ in range(n):
            t=chr(b[p]);p+=1
            if t in 'YCIFDL': s={'Y':'<h','C':'<?','I':'<i','F':'<f','D':'<d','L':'<q'}[t];pr.append(struct.unpack(s,b[p:p+struct.calcsize(s)])[0]);p+=struct.calcsize(s)
            elif t in 'SR': L=struct.unpack('<I',b[p:p+4])[0];p+=4;x=b[p:p+L];p+=L;pr.append(x.decode('utf8','replace') if t=='S' else x)
            else:
                L,e,c=struct.unpack('<III',b[p:p+12]);p+=12;x=b[p:p+c];p+=c
                if e:x=zlib.decompress(x)
                pr.append(np.frombuffer(x,{'f':'<f4','d':'<f8','i':'<i4','l':'<i8','b':'u1'}[t]).copy())
        E=[]
        while p<fin:
            m,p=noeud(p)
            if m is None:break
            E.append(m)
        return (nom,pr,E),fin
    p=27;R=[]
    while p<len(b)-160:
        m,p=noeud(p)
        if m is None:break
        R.append(m)
    return v,R
def f1(E,n): return next((x for x in E if x[0]==n),None)
def fs(E,n): return [x for x in E if x[0]==n]
