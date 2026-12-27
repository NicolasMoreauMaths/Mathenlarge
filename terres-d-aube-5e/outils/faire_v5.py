deb="await p.evaluate(()=>{localStorage.setItem('aube5_reglages','{\"dialogues\":2,\"chrono\":0}')});await p.reload();await p.waitForSelector('body.pret');await p.evaluate(()=>{document.querySelector('#titre').hidden=true;document.querySelector('#hud').hidden=false;Object.assign(jeu.J.S,{prenom:'Lina',fille:true,familier:'flotin',chapitre:5,dispute:1XX});jeu.C1.connaitre();jeu.sauter=false;jeu.M.heros.visible=true;PRE;jeu.C5.suite('ETAPE').catch(e=>console.error('SUITE '+e.stack))});"
def f(src,et,extra='',pre='0'):
    t=open(f'cinq/e5_{src}.mjs').read()
    i=t.index("await p.evaluate(()=>{localStorage");j=t.index("let vu={}")
    return t[:i]+deb.replace('XX',extra).replace('PRE',pre).replace('ETAPE',et)+t[j:]
def ecrire(n,t,a='',b=''):
    assert a in t;open(f'cinq/e5_{n}.mjs','w').write(t.replace(a,b,1) if a else t)
stop=lambda et:"const et=await p.evaluate(()=>jeu.J.S.etape);if(et!='%s'){await photo('suite');console.log('étape suivante',et);return}\n "%et
ecrire('v5duel',f('duel','5_cour'),"if(e.libre){if",stop('5_cour')+"if(e.libre){if")
ecrire('v5nael',f('nael','5_drones',",code:[2,7,1,4]","setInterval(()=>{if(jeu.montre)jeu.montre.D.tic=.16},200)"))
ecrire('v5arch',f('archives','5_drones',",cour:'archives',code:[3,1,4,2]","setInterval(()=>{jeu.IN.ecoute.duree=1.5},200)"),"if(e.pan){",stop('5_drones')+"if(e.pan){")
