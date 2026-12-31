# planche : chaque transition a 5 instants. args: indices
from suite import *
from concurrent.futures import ProcessPoolExecutor as P
R=chrono()
def f(i):
    ra,rb=R[i],R[i+1];A,B_=Clip(ra['f'],ra['p']),Clip(rb['f'],rb['p']);tr=ra['tr'];par=prepare(tr,A,B_,ra,rb);o=[]
    for u in(.12,.32,.5,.68,.88):
        d=u*tr[1];o.append(cv2.resize(TR[tr[0]](A.image(source(ra,ra['L']-tr[1]+d)),B_.image(source(rb,d)),u,par),(400,225),interpolation=3))
    r=(np.hstack(o)*255).astype('u1').copy();cv2.putText(r,f"{i} {ra['f'][0]}{ra['p']} {tr[0]}",(8,24),0,.7,(0,255,255),2);return r
if __name__=='__main__':
    I=[int(x) for x in sys.argv[2:]]
    with P(3) as e:cv2.imwrite(sys.argv[1],np.vstack(list(e.map(f,I))))
