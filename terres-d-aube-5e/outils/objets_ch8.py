# Les objets du chapitre 8 : le plan quadrillé du gué, une dalle du ponton, une plaque flottante, le médaillon de Mamina et son motif, une Pierre d'Aube, les tuiles de la cage.  python objets_ch8.py nom…
import sys;t=open('/atelier/cinq/objets_ch7.py').read();exec(t[:t.index('\nfor n in sys.argv[1:]:')])
for n in sys.argv[1:]:
    s=s_(26);random.seed(8);s.render.film_transparent=True;jour()
    if n=='plan8': # le plan du gué : 13 carreaux sur 11, une marge d'un demi-carreau. La case (i ; j) a son centre à (i+7)/14 de la largeur et (6−j)/12 de la hauteur.
        pa=mat('pa',lin('#1d2947'),.7);li=mat('li',lin('#5d7cc0'),.6,0,.5,lin('#5d7cc0'));cube((14,12,.04),0,0,0,pa,.08)
        for i in range(14):cube((.035,11,.012),i-6.5,0,.025,li,.001)
        for j in range(12):cube((13,.035,.012),0,j-5.5,.025,li,.001)
        carre(n,14,12,1400)
    elif n=='dalle8': # une dalle du vieux ponton, vue de dessus
        be=mat('be',lin('#8d99be'),.8);so=mat('so',lin('#5a6690'),.7);cube((.94,.94,.1),0,0,0,be,.04)
        for k in(-.3,0,.3):cube((.9,.025,.02),0,k,.055,so,.002)
        for x in(-.36,.36):
            for y in(-.36,.36):rond(.045,.03,.06,so,x,y)
        carre(n,1,1,150)
    elif n=='plaque8': # une plaque de chantier qui flotte : acier sombre, liseré de lumière
        ac=mat('ac',lin('#39435f'),.4,.7);lu=mat('lu',lin('#39e0ff'),.4,0,6,lin('#39e0ff'));cube((.94,.94,.08),0,0,0,ac,.05);cube((.7,.7,.02),0,0,.045,mat('a2',lin('#4d587a'),.5,.6),.03)
        for a in range(4):cube((.78,.035,.02),.41*math.cos(rad(90*a+90)),.41*math.sin(rad(90*a+90)),.045,lu,.004,(0,0,rad(90*a)))
        rond(.07,.03,.06,lu);carre(n,1,1,220)
    elif n=='medaillon8': # le médaillon du passeur : un disque de cuivre, un clou au milieu, une rainure tout autour
        cu=mat('cu',lin('#a86a48'),.38,.85);c2=mat('c2',lin('#6d4230'),.45,.8);rond(2.0,.14,0,c2);rond(1.86,.14,.03,cu);rond(1.45,.02,.1,c2);rond(1.38,.03,.1,cu);rond(.13,.16,.1,mat('fe',lin('#e8ecf4'),.25,.9))
        for a in range(0,360,30):rond(.045,.03,.1,c2,1.64*math.cos(rad(a)),1.64*math.sin(rad(a)))
        carre(n,4.1,4.1,620)
    elif n=='motif8': # le motif : une clé à deux dents, sans aucune symétrie. Cadre de 1,6 sur 1,6 ; on le pose où l'on veut sur le médaillon.
        ar=mat('ar',lin('#aab6d0'),.42,.5);cube((.2,1.3,.08),-.4,0,0,ar,.04);cube((.62,.2,.09),.0,.55,0,ar,.04);cube((.34,.2,.09),-.14,.05,0,ar,.04);rond(.2,.1,0,ar,-.4,-.6);rond(.09,.12,0,mat('tr',lin('#6d4230'),.5,.6),-.4,-.6)
        carre(n,1.6,1.6,260)
    elif n=='pierre8': # une Pierre d'Aube : un galet nacré, tiède ; le signe gravé est écrit par la page
        na=mat('na',lin('#d9bfd2'),.34,.05);bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1,location=(0,0,0));o=bpy.context.object;o.scale=(.92,.86,.42);bpy.ops.object.shade_smooth();o.data.materials.append(na)
        m=o.modifiers.new('d','DISPLACE');tx=bpy.data.textures.new('n','CLOUDS');tx.noise_scale=1.3;m.texture=tx;m.strength=.1
        carre(n,2,2,230)
    elif n in('tuile8_0','tuile8_1'): # une tuile de verre de la cage : éteinte, allumée
        on=n[-1]=='1';ac=mat('ac',lin('#343d58'),.4,.7);ve=mat('ve',lin('#39c8e8' if on else '#1c2540'),.12,0,1.1 if on else 0,lin('#39d8f0'));cube((.96,.96,.1),0,0,0,ac,.05);cube((.76,.76,.06),0,0,.05,ve,.06)
        carre(n,1,1,150)
