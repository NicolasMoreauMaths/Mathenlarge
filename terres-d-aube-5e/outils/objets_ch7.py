# Les objets du chapitre 7 : cadran de la radio (0 à 60 ans), mètre d'établi (0 à 110 cm), curseur, croix à l'encre, cassette, feuille quadrillée du plan.  python objets_ch7.py nom…
import sys;t=open('/atelier/cinq/objets_train.py').read();exec(t[:t.index('\nfor n in sys.argv[1:]:')])
for n in sys.argv[1:]:
    s=s_(26);random.seed(7);s.render.film_transparent=True;jour()
    if n=='cadran7': # 0 à 60 : un trait par an, un nombre tous les dix ans. 0 et 60 tombent à 5 % et 95 % de la largeur.
        em=mat('em',lin('#e6d8b8'),.35);no=mat('no',lin('#2a2019'),.5);ro=mat('ro',lin('#a8321c'),.45);cube((13.2,1.56,.08),0,0,0,mat('bo',lin('#2e3648'),.35,.6),.05);cube((12.9,1.3,.05),0,0,.04,em,.03)
        for v in range(61):
            g=v%10==0;m5=v%5==0;h=.5 if g else .36 if m5 else .2;cube((.045 if g else .028,h,.02),(v-30)*.2,.6-h/2,.075,ro if g else no,.003)
            if g:texte(str(v),.34,no,((v-30)*.2,-.3,.07),relief=.008)
        carre(n,13.3333,1.7,1600)
    elif n=='metre7': # 0 à 110 cm : 0 et 110 tombent à 0,3/11,6 des bords
        b=plat('b',TX_+'tx_raw_plank_wall.jpg',3,(.5,.9,1.25),.25,.5);no=mat('no',lin('#33200f'),.5);ro=mat('ro',lin('#a8321c'),.45);cube((11.5,.95,.08),0,0,0,b,.03)
        for v in range(111):
            g=v%10==0;m5=v%5==0;h=.42 if g else .3 if m5 else .17;cube((.03 if g else .016,h,.02),(v-55)*.1,.475-h/2,.045,ro if g else no,.002)
            if g:texte(str(v),.24,no,((v-55)*.1,-.2,.045),relief=.006)
        carre(n,11.6,1.05,2200)
    elif n=='curseur7':
        ro=mat('ro',lin('#b8321c'),.4,.1);cube((.06,1.55,.04),0,-.1,.05,ro,.02);rond(.16,.08,.06,mat('bo',lin('#2e3648'),.35,.6),0,.72);rond(.07,.1,.08,ro,0,.72);carre(n,.5,1.9,230)
    elif n=='croix7':
        ro=mat('ro',lin('#b02a1c'),.6)
        for a in(45,-45):cube((.95,.17,.03),0,0,.03,ro,.05,(0,0,rad(a)))
        carre(n,1,1,130)
    elif n=='cassette7':
        co=mat('co',lin('#2b2f3c'),.4);et=mat('et',lin('#e6d8b8'),.6);vi=mat('vi',lin('#11141c'),.15);bl=mat('bl',lin('#d9d4c8'),.5);ru=mat('ru',lin('#5a3a26'),.5);ro=mat('ro',lin('#b8321c'),.5)
        cube((10,6.3,.5),0,0,0,co,.25);cube((9,3.9,.06),0,.55,.28,et,.12);cube((9,.5,.02),0,2.1,.32,ro,.02);cube((5.2,1.9,.06),0,.2,.33,vi,.2)
        for x in(-1.55,1.55):rond(.95,.06,.36,ru,x,.2);rond(.62,.08,.38,bl,x,.2);rond(.3,.1,.4,vi,x,.2);[cube((.16,.3,.06),x+.47*math.cos(rad(a)),.2+.47*math.sin(rad(a)),.42,vi,.02,(0,0,rad(a+90))) for a in range(0,360,60)]
        cube((6.6,1.25,.1),0,-2.45,.26,mat('ba',lin('#3a3f50'),.4),.12)
        for x in(-2.4,-.9,.9,2.4):rond(.16,.1,.3,vi,x,-2.5)
        carre(n,10.4,6.7,640)
    elif n=='plan7': # la feuille du plan : 8 carreaux sur 6, une marge d'un demi-carreau
        pa=mat('pa',lin('#e9dfc6'),.75);li=mat('li',lin('#6f86ad'),.7);cube((9,7,.04),0,0,0,pa,.05)
        for i in range(9):cube((.03 if i%2 else .045,6,.012),i-4,0,.025,li,.001)
        for j in range(7):cube((8,.03 if j%2 else .045,.012),0,j-3,.025,li,.001)
        carre(n,9,7,1100)
    elif n=='pivot7': # un rivet de fer sombre, pour les pivots des bras (ni jaune, ni doré : il sert aussi chez Naël)
        fe=mat('fe',lin('#3b4254'),.35,.7);rond(.42,.12,.06,fe);rond(.2,.1,.16,mat('f2',lin('#8f98ad'),.3,.8));carre(n,1,1,96)
    elif n=='bidon7': # le bidon d'huile couché à plat : une fenêtre de niveau (de 64,8 à 82 % en largeur, de 32,6 à 87 % en hauteur) que la page remplit
        fe=mat('fe',lin('#4d6a78'),.4,.6);f2=mat('f2',lin('#2e3f4a'),.4,.6);vi=mat('vi',lin('#141a22'),.2);ro=mat('ro',lin('#a8321c'),.5)
        cube((2.7,3.3,.5),0,-.45,0,fe,.3);cube((.75,.55,.4),-.7,1.45,0,f2,.12);cube((.95,.22,.44),-.7,1.8,0,ro,.08);cube((1.2,.2,.3),.6,1.55,0,f2,.08);cube((.2,.5,.3),1.1,1.35,0,f2,.08)
        cube((.55,2.5,.06),.75,-.45,.26,vi,.08);cube((1.3,.9,.03),-.55,-.3,.27,mat('et',lin('#e6d8b8'),.6),.06);cube((1.3,.16,.02),-.55,-.02,.3,ro,.02)
        carre(n,3.2,4.6,330)
