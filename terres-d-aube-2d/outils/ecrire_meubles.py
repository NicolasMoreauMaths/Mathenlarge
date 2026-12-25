# Écrit meubles.json : les modèles des intérieurs et de la chambre. f = fichier (depuis l'atelier), h = hauteur en mètres, r = tourne, c = couleurs des matières.
import json
S=__import__('os').environ['ATELIER']
K='oga9/kenney/Models/%s.obj';P='oga9/pains/Tiny_Treats_Baked_Goods_1.0/Assets/gltf/%s.gltf';N='src/stylized_nature_megakitstandard/glTF/%s.gltf';H='oga2/holiday/Models/GLB format/%s.glb';B='oga5/pirate/Models/GLB format/%s.glb'
BOIS={'wood':'#94602f','woodDark':'#5f3a1d','metal':'#c39a4e','metalDark':'#4a4650','metalLight':'#d6d2c8','metalMedium':'#8d8791','_defaultMat':'#7a4c26','carpetWhite':'#efe6d2','plant':'#5b9a4a','lamp':'#ffd98a'}
def k(n,h,r=0,**c):return{'f':K%n,'h':h,'r':r,'c':{**BOIS,**c}}
bleu=dict(carpet='#3f6ea8',carpetDarker='#2c4f80');rouge=dict(carpet='#a83a3a',carpetDarker='#d9a441');vert=dict(carpet='#4d7f52',carpetDarker='#e2c98a')
M=dict(
 lit_haut=k('bedBunk',2.0,**bleu),lit_haut_rouge=k('bedBunk',2.0,**rouge),chaise_coussin=k('chairCushion',1.12,**rouge),chaise_ronde=k('chairRounded',1.1),porte_manteau=k('coatRackStanding',1.85),bureau=k('desk',.9),lampadaire=k('lampRoundFloor',1.75),lampe=k('lampRoundTable',.55),
 fauteuil=k('loungeChair',1.12,**vert),fauteuil_rouge=k('loungeChair',1.12,**rouge),canape=k('loungeSofa',1.12,**bleu),pouf=k('loungeSofaOttoman',.52,**rouge),coussin=k('pillow',.5,**rouge),plante1=k('plantSmall1',.36),plante2=k('plantSmall2',.36),plante3=k('plantSmall3',.36),grande_plante=k('pottedPlant',1.5),
 tapis_rond=k('rugRound',.03,**rouge),tapis_ovale=k('rugRounded',.03,**bleu),tapis_long=k('rugRectangle',.03,**vert),tapis_carre=k('rugSquare',.03,**bleu),table_nappe=k('tableCloth',.86,**rouge),table_ronde=k('tableRound',.86),petite_table=k('sideTableDrawers',.86),chevet=k('cabinetBedDrawer',.62),banc_coussin=k('benchCushion',1.05,**bleu),tabouret=k('stoolBar',.85,**rouge),biblio_basse=k('bookcaseOpenLow',.95),livres=k('books',.3,carpetDarker='#9c3b33',plant='#3e7a62'),comptoir=k('kitchenBar',1.0),carton=k('cardboardBoxOpen',.6,wood='#b98b56',woodDark='#a27643'),baignoire=k('bathtub',.8),
 poele={'f':'oga9/poele/CastIronStove.gltf','h':3.0},
 sapin={'f':H%'tree-decorated','h':2.2},
 navire={'f':B%'ship-pirate-large','h':1.5},voilier={'f':B%'ship-small','h':.9},navire2={'f':B%'ship-large','h':.75},
 champignon={'f':N%'Mushroom_Common','h':.5},champignon2={'f':N%'Mushroom_Laetiporus','h':.4},fougere={'f':N%'Fern_1','h':.6},fleurs={'f':N%'Flower_3_Group','h':.7},fleurs2={'f':N%'Flower_4_Group','h':.7})
for n,h in dict(bread=.2,baguette=.13,croissant=.14,cake_strawberry=.3,cake_chocolate=.3,cake_birthday=.34,pie_cherry=.14,pie_apple=.14,muffin=.16,cupcake=.2,cookie=.06,donut_pink=.09,bread_roll=.13,cinnamon_roll=.1,waffle_stacked=.12).items():M[n]={'f':P%n,'h':h}
json.dump(M,open(S+'/atelier/meubles.json','w'),ensure_ascii=False,indent=1);print(len(M))
