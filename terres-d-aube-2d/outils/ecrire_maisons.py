# Écrit contenu/maisons.json (les maisons, leurs indices, leurs coffrets, les meubles) et complète partie.json, gestes.json et histoire.ink.
import json,os,re
S=__import__('os').environ['ATELIER']+'/';R=S+'jeu/contenu/'
def lire(f):
    s=open(R+f).read();return json.loads(s),(1 if '\n "' in s else 2 if '\n  "' in s else None)
def ecrire(f,d,i):open(R+f,'w').write(json.dumps(d,ensure_ascii=False,indent=i)+('\n' if i else ''))
N=lambda a,b,**k:{"type":"nombre","min":a,"max":b,**k}
C=lambda *n:[N(0,9,**({"nom":x} if x else {})) for x in n]
SIGNE="Coffret de Fanchon, ébéniste. Il s'ouvre pour ceux qui savent regarder."
def papier(cle,ou,z,bouton,titre,texte,retenu,**k):return {"cle":cle,"ou":ou,"z":z,"bouton":bouton,"papier":{"titre":titre,"texte":texte},"retenu":retenu,**k}
def image(cle,ou,z,bouton,decor,texte,retenu,etiquettes=(),**k):return {"cle":cle,"ou":ou,"z":z,"bouton":bouton,"image":{"decor":decor,"texte":texte,"etiquettes":list(etiquettes),**({"dessous":True} if decor in DESSOUS else {})},"retenu":retenu,**k}
DESSOUS={"horloge_jeanne","cles_auberge","caisses","couverture"}
def rep(f):
    try:return {k:[round(x/19.2,2),round(y/10.8,2)] for k,(x,y) in json.load(open(S+'rendu/reperes_%s.json'%f)).items()}
    except FileNotFoundError:print('repères à faire :',f);return {}
def et(p,t,**k):return {"ou":p,"t":t,**k}
fi,ca,pa,cl=rep('fioles'),rep('caisses'),rep('etal_pains'),rep('cles_auberge')
P=lambda d,k:d.get(k,[50,50]);bas=lambda p,d:[p[0],p[1]+d]
M={}
M['maman']={"nom":"Chez toi","sous":"Ça sent le pain grillé","don":"chevet","coffret":[-3.7,1.0],
 "indices":[papier("mot",[.4,2.95],1.3,"Lire le mot sur la table","Un mot de Fanchon","Bonjour {prenom} ! Un de mes coffrets est chez toi. Son code a trois chiffres. Les voici, dans l'ordre :<br><b>1.</b> {un}.<br><b>2.</b> {deux}.<br><b>3.</b> {trois}.<br><i>Fanchon, ébéniste, dans la grange de Bourg-Aurore.</i>","<b>1.</b> {un}<br><b>2.</b> {deux}<br><b>3.</b> {trois}")],
 "roues":C("1","2","3"),"consigne":"Trois chiffres. Tourne les anneaux.","voir":"Compte dans toute la pièce, sans rien oublier.",
 "aides":["Fais le tour de la pièce. Il y a des objets jusque dans les coins, et contre les murs.","Un tonneau reste un tonneau, même rempli de pommes.","Compte chaque sorte d'objet, écris les nombres, et garde le calcul pour la fin."],
 "variantes":[{"code":[5,3,5],"m":{"un":"Le nombre de chaises","deux":"Le nombre de tonneaux","trois":"Tous les pieds de toutes les chaises, partagés entre les vases en terre"},"pieges":[[[4,3,4],"Il manque une chaise. Elle s'est peut-être éloignée de la table."],[[5,2,5],"Un tonneau s'est fait oublier, avec ses pommes."]]},
  {"code":[4,5,7],"m":{"un":"Le nombre de vases en terre","deux":"Le nombre de chaises","trois":"Les tonneaux multipliés par les vases en terre, moins les chaises"},"pieges":[[[4,4,8],"Il manque une chaise. Elle s'est peut-être éloignée de la table."],[[4,5,3],"Un tonneau s'est fait oublier, avec ses pommes."]]},
  {"code":[3,4,8],"m":{"un":"Le nombre de tonneaux","deux":"Le nombre de vases en terre","trois":"Les chaises et les tonneaux, tous ensemble"},"pieges":[[[2,4,7],"Un tonneau s'est fait oublier, avec ses pommes."],[[3,4,7],"Il manque une chaise. Elle s'est peut-être éloignée de la table."]]}]}
M['jeanne']={"nom":"Chez Jeanne","sous":"La grand-mère de Timéo","don":"fauteuil","coffret":[1.7,1.0],
 "indices":[papier("mot",[3.6,2.9],1.0,"Lire le mot près de la tarte","Le mot de Fanchon","L'heure du code, c'est l'heure où la tarte est sortie du four.<br>Jeanne avait commencé sa recette juste quand l'horloge s'est arrêtée. C'était <b>{moment}</b>.","Le code : l'heure où la tarte est <b>sortie du four</b>. Recette commencée quand l'horloge s'est arrêtée, <b>{moment}</b>."),
  papier("recette",[3.0,1.2],1.3,"Lire la recette","Tarte aux pommes de Jeanne","1. Préparer la pâte et les pommes : <b>{prep} min</b>.<br>2. Mettre au four tout de suite.<br>3. Laisser cuire <b>{cuire}</b>.<br><i>Ne pas laisser Timéo surveiller le four.</i>","Préparation : <b>{prep} min</b>.<br>Cuisson : <b>{cuire}</b>."),
  image("horloge",[-2.0,5.9],1.9,"Regarder l'horloge","horloge_jeanne","L'horloge est arrêtée. La petite aiguille montre les heures, la grande montre les minutes.","L'<b>horloge</b> arrêtée. Touche pour la revoir.",[{"dessin":"aiguilles","ou":[50,50]}])],
 "roues":[N(0,23,nom="heures",deux=1),N(0,55,pas=5,nom="minutes",deux=1)],"entre":[":"],"lu":"{0} h {1}","consigne":"Règle l'heure où la tarte est sortie du four.",
 "aides":["Il y a trois indices dans la pièce : un mot, une recette et l'horloge.","Avance petit à petit : d'abord la fin de la préparation, ensuite la fin de la cuisson.","60 minutes font 1 heure. Et l'après-midi, 1 heure s'écrit 13 h."],
 "variantes":[{"code":[16,20],"m":{"moment":"l'après-midi","prep":25,"cuire":"1 h 10 min","heure":[14,45]},"pieges":[[[15,55],"À cette heure-là, on épluchait encore les pommes au lieu de surveiller le four. Tu as compté la préparation ?"],[[4,20],"À cette heure-là, tout le monde dormait. C'était l'après-midi."],[[15,10],"À cette heure-là, la tarte entrait à peine dans le four."]]},
  {"code":[16,50],"m":{"moment":"l'après-midi","prep":20,"cuire":"55 min","heure":[15,35]},"pieges":[[[16,30],"Tu as compté la préparation ?"],[[4,50],"À cette heure-là, tout le monde dormait. C'était l'après-midi."],[[15,55],"À cette heure-là, la tarte entrait à peine dans le four."]]},
  {"code":[11,25],"m":{"moment":"le matin","prep":35,"cuire":"1 h 5 min","heure":[9,45]},"pieges":[[[10,50],"Tu as compté la préparation ?"],[[23,25],"C'était le matin."],[[10,20],"À cette heure-là, la tarte entrait à peine dans le four."]]}]}
RV=lambda a,b,c,d,e:{"f0":a,"f1":b,"f2":c,"f3":d,"f4":e}
M['ysee']={"nom":"L'atelier d'Ysée","sous":"Ne touche pas aux fioles","don":"chaudron","coffret":[3.3,1.0],
 "indices":[papier("mot",[-3.3,2.6],1.0,"Lire le parchemin","Le parchemin de Fanchon","Ysée collectionne les fioles. Verse en pensée toutes les fioles <b>{couleur}</b> dans un seul pot.<br>Combien de <b>millilitres</b> y a-t-il ? C'est le code.","Le code : toutes les fioles <b>{couleur}</b> réunies, en <b>millilitres</b>."),
  image("fioles",[-3.0,5.9],2.1,"Regarder les fioles","fioles","Chaque fiole a son étiquette, mais Ysée n'écrit pas toujours dans la même unité.","Les <b>fioles</b> et leurs étiquettes. Touche pour les revoir.",[et(bas(P(fi,'f%d'%i),6),"{f%d}"%i,cl="fiole") for i in range(5)]),
  papier("ardoise",[1.05,6.5],1.8,"Lire l'ardoise","L'ardoise d'Ysée","1 litre = 10 décilitres (dL)<br>1 litre = 100 centilitres (cL)<br>1 litre = 1 000 millilitres (mL)","1 L = 10 dL = 100 cL = 1 000 mL")],
 "roues":C(None,None,None),"lu":"{0}{1}{2} mL","consigne":"Combien de millilitres en tout ?",
 "aides":["Ne garde que les fioles de la bonne couleur. Les autres sont là pour t'embrouiller.","Avant d'additionner, écris toutes les contenances en millilitres. L'ardoise d'Ysée peut t'aider.","Dans 1 cL, il y a 10 mL. Dans 1 dL, il y en a 100."],
 "variantes":[{"code":[4,9,0],"m":{"couleur":"rouges",**RV("25 cL","2 dL","1,5 dL","75 mL","90 mL")},"pieges":[[[2,6,6],"Tu as additionné des centilitres, des décilitres et des millilitres : ils ne font pas la même taille."]]},
  {"code":[4,6,5],"m":{"couleur":"rouges",**RV("0,3 L","15 cL","12 cL","1 dL","45 mL")},"pieges":[]},
  {"code":[7,3,0],"m":{"couleur":"rouges",**RV("2,5 dL","60 mL","8 cL","0,1 L","0,4 L")},"pieges":[]}]}
M['fournil']={"nom":"Le fournil","sous":"Le four est encore chaud","don":"gateau","coffret":[-3.2,1.0],
 "indices":[papier("ticket",[3.2,3.0],1.3,"Lire le papier","Fanchon est passée par là","J'ai acheté <b>{achat}</b>.<br>J'ai donné <b>{donne}</b>.<br>Le code, c'est la monnaie que le Boulanger m'a rendue.","Achat : <b>{achat}</b>.<br>Payé avec <b>{donne}</b>.<br>Le code : la <b>monnaie rendue</b>."),
  image("etal",[2.2,5.6],1.3,"Regarder les prix","etal_pains","Tout est cuit de ce matin. Les prix sont en écus.","Les <b>prix</b> du Boulanger. Touche pour les revoir.",[et(bas(P(pa,'p%d'%i),4),t,cl="prix") for i,t in enumerate(("pain<b>0,95</b>","croissant<b>0,65</b>","tarte<b>2,40</b>","gâteau<b>3,85</b>","muffin<b>0,80</b>"))])],
 "roues":[N(0,9,nom="écus"),N(0,9,nom="dixièmes"),N(0,9,nom="centièmes")],"entre":[",",""],"lu":"{0},{1}{2} écu(s)","consigne":"Combien d'écus a-t-on rendus à Fanchon ?",
 "aides":["Cherche d'abord combien coûte tout l'achat.","La monnaie rendue, c'est ce qui dépasse quand on a payé.","Aligne bien les virgules : les centièmes sous les centièmes, les dixièmes sous les dixièmes."],
 "variantes":[{"code":[1,3,0],"m":{"achat":"2 croissants et 1 tarte","donne":"une pièce de 5 écus"},"pieges":[[[3,7,0],"Ça, c'est le prix de l'achat. Combien a-t-on rendu ?"],[[1,9,5],"Il y avait deux croissants."]]},
  {"code":[1,6,5],"m":{"achat":"3 muffins et 1 pain","donne":"une pièce de 5 écus"},"pieges":[[[3,3,5],"Ça, c'est le prix de l'achat. Combien a-t-on rendu ?"],[[3,2,5],"Il y avait trois muffins."]]},
  {"code":[5,2,0],"m":{"achat":"1 gâteau et 1 pain","donne":"deux pièces de 5 écus"},"pieges":[[[4,8,0],"Ça, c'est le prix de l'achat. Combien a-t-on rendu ?"],[[0,2,0],"Il y avait deux pièces de 5 écus."]]}]}
M['auberge']={"nom":"L'auberge","sous":"Chez Barnabé","don":"canape","coffret":[-5.3,1.1],
 "indices":[image("cles",[-3.9,7.0],2.1,"Regarder le tableau des clés","cles_auberge","Une clé accrochée, c'est une chambre vide. Une clé absente, c'est une chambre prise.","Le <b>tableau des clés</b>. Touche pour le revoir.",[et([P(cl,'k%d'%i)[0],P(cl,'k%d'%i)[1]],str(i),cl="cle") for i in range(1,10)],ouvert=[-3.4,5.6]),
  papier("registre",[-3.9,5.7],1.4,"Lire le registre","Le registre de l'auberge","Quatre voyageurs dorment ici. Barnabé leur a demandé leur numéro de chambre. Ils ont répondu par des énigmes.<br><b>Zoé</b> : {zoe}<br><b>Hugo</b> : {hugo}<br><b>Inès</b> : {ines}<br><b>Karim</b> : {karim}","<b>Zoé</b> : {zoe}<br><b>Hugo</b> : {hugo}<br><b>Inès</b> : {ines}<br><b>Karim</b> : {karim}"),
  papier("mot",[1.2,2.4],1.2,"Lire le mot sur la table","Le mot de Fanchon","Le code, ce sont les numéros de leurs chambres, dans cet ordre :<br><b>{ordre}</b>.","L'ordre du code : <b>{ordre}</b>.")],
 "roues":[N(1,9) for _ in range(4)],"consigne":"Quatre numéros de chambres, dans le bon ordre.",
 "aides":["Commence par le tableau : quelles chambres sont prises ? Il y en a quatre.","Commence par celui dont le numéro est facile à trouver, puis barre sa chambre.","Pair, ça veut dire que le nombre se partage en deux parts égales : 2, 4, 6, 8..."],
 "variantes":[{"code":[3,8,5,6],"m":{"zoe":"« Mon numéro est pair, et il est dans la table de 3. »","hugo":"« Personne n'a un plus grand numéro que moi. »","ines":"« Le double de mon numéro, c'est celui de Zoé. »","karim":"« Moi, j'ai pris la dernière. »","ordre":"Inès, Hugo, Karim, Zoé"},"pieges":[]},
  {"code":[5,3,8,6],"m":{"zoe":"« Mon numéro est la moitié de celui d'Hugo. »","hugo":"« Mon numéro est pair, et il est dans la table de 3. »","ines":"« Mon numéro est dans la table de 5. »","karim":"« Moi, j'ai pris la dernière. »","ordre":"Inès, Zoé, Karim, Hugo"},"pieges":[]},
  {"code":[8,6,3,5],"m":{"zoe":"« Mon numéro est impair, et ce n'est pas celui d'Hugo. »","hugo":"« Mon numéro est dans la table de 5. »","ines":"« Mon numéro est dans la table de 4. »","karim":"« Mon numéro est le double de celui de Zoé. »","ordre":"Inès, Karim, Zoé, Hugo"},"pieges":[]}]}
M['forge']={"nom":"La forge","sous":"Chez Brune","don":"mannequin","coffret":[-2.7,1.1],
 "indices":[papier("enclume",[-1.6,3.8],1.5,"Lire la plaque de l'enclume","Gravé sur l'enclume","« Je suis un nombre à trois chiffres.<br>Je suis dans la table de <b>9</b>. »","Trois chiffres, dans la table de <b>9</b>."),
  papier("bouclier",[2.7,6.3],2.2,"Lire le bouclier","Gravé sur le bouclier","« {deux} »","{deux}"),
  papier("ratelier",[4.6,5.6],1.4,"Lire l'étiquette du râtelier","Sur le râtelier d'armes","« Je suis plus grand que <b>{bas}</b>, et plus petit que <b>{haut}</b>. »","Entre <b>{bas}</b> et <b>{haut}</b>.")],
 "roues":C(None,None,None),"consigne":"Un seul nombre respecte les trois phrases gravées.",
 "aides":["Les trois phrases parlent du même nombre. Il doit respecter les trois à la fois.","Un nombre est dans la table de 5 quand il finit par 0 ou par 5. S'il est pair, tu sais lequel des deux.","Un nombre est dans la table de 9 quand la somme de ses chiffres est dans la table de 9."],
 "variantes":[{"code":[3,6,0],"m":{"deux":"Je suis dans la table de 5, et je suis pair.","bas":300,"haut":400},"pieges":[]},{"code":[5,4,0],"m":{"deux":"Je suis dans la table de 5, et je suis pair.","bas":500,"haut":600},"pieges":[]},{"code":[1,3,5],"m":{"deux":"Je suis dans la table de 5, et je suis impair.","bas":100,"haut":200},"pieges":[[[1,8,0],"Celui-là est pair."]]}]}
M['aput']={"nom":"Chez Aput","sous":"Enlève tes chaussures pleines de neige","don":"poele","coffret":[-2.4,1.1],
 "indices":[image("couverture",[0,5.9],2.0,"Regarder la couverture","couverture","Tous les carrés ont la même taille. C'est la grand-mère d'Aput qui l'a cousue, avec de vieux manteaux.","La <b>couverture</b>. Touche pour la revoir."),
  papier("mot",[.2,2.9],1.2,"Lire le mot sur la table","Le mot de Fanchon","Quelle part de la couverture est <b>{a}</b> ? Et quelle part est <b>{b}</b> ?<br>Écris chaque fraction avec les nombres les plus petits possibles.","La part en <b>{a}</b>, puis la part en <b>{b}</b>. Avec les nombres <b>les plus petits possibles</b>.")],
 "roues":[N(1,9),N(2,9),N(1,9),N(2,9)],"fractions":["{a}","{b}"],"consigne":"Deux fractions : la part de chaque couleur dans la couverture.",
 "aides":["Compte d'abord tous les carrés, puis seulement ceux de la bonne couleur.","Si la couverture avait 10 carrés, dont 4 violets, la part violette serait 4 sur 10.","4 sur 10, c'est autant que 2 sur 5 : on a regroupé les carrés deux par deux. Cherche un regroupement qui marche ici."],
 "variantes":[{"code":[3,8,1,6],"m":{"a":"rouge","b":"jaune"},"pieges":[]},{"code":[1,3,1,8],"m":{"a":"bleu","b":"vert"},"pieges":[]},{"code":[3,8,1,3],"m":{"a":"rouge","b":"bleu"},"pieges":[]}]}
M['tim']={"nom":"Chez Tim","sous":"Au bord du lac","don":"voilier","coffret":[2.6,1.0],
 "indices":[image("bureau",[-3.6,5.2],1.2,"Regarder la feuille sur le bureau","bureau_tim","Quelqu'un a commencé à écrire le code... et n'a dessiné que la moitié de chaque chiffre.","La <b>feuille</b> du bureau. Touche pour la revoir.",[{"dessin":"demis","ou":[49.8,50.3],"tourne":-5}]),
  papier("mot",[-1.7,5.7],1.0,"Lire le mot près du miroir","Le mot de Fanchon","À Mirelac, l'eau du lac montre toujours l'autre moitié des choses.<br>Pose un miroir sur la ligne pointillée, et lis.","Un <b>miroir</b> sur la ligne pointillée montre l'autre moitié.")],
 "roues":C(None,None,None,None),"consigne":"Quatre chiffres. Il faut les finir pour les lire.",
 "aides":["La ligne pointillée est l'endroit où l'on plie : le bas est le reflet du haut.","Prends un vrai papier. Recopie une moitié, puis dessine son reflet juste en dessous.","Tous les chiffres n'ont pas un haut et un bas pareils. Il n'y en a que quatre comme ça : cherche-les."],
 "variantes":[{"code":[3,8,0,1],"m":{},"pieges":[]},{"code":[8,1,3,0],"m":{},"pieges":[]},{"code":[1,0,8,3],"m":{},"pieges":[]}]}
M['capitainerie']={"nom":"La capitainerie","sous":"Le bureau de Bastide","don":"navire","coffret":[2.7,1.0],
 "indices":[image("carte",[-.4,3.2],1.3,"Regarder la carte marine","carte_marine","Le trajet suit les lignes de la carte. Tous les carreaux ont la même longueur.","La <b>carte marine</b>. Touche pour la revoir.",[{"dessin":"carte","ou":[49.8,50.4]}]),
  papier("journal",[2.2,6.1],1.4,"Lire le journal de bord","Le journal de bord de Fanchon","Première étape : du port à l'île aux Palmes.<br>Deuxième étape : de l'île aux Palmes au phare.<br>Le code : la longueur de la première étape, puis celle de la deuxième, <b>en kilomètres</b>.","1re étape : du port à l'île aux Palmes.<br>2e étape : de l'île au phare.<br>Le code : les deux longueurs, en <b>km</b>.")],
 "roues":[N(0,9),N(0,9),N(0,9),N(0,9)],"entre":["","|",""],"lu":"{0}{1} km, puis {2}{3} km","consigne":"Deux longueurs, en kilomètres.",
 "aides":["L'échelle est écrite en bas de la carte. Elle dit combien de kilomètres font plusieurs carreaux.","Cherche d'abord combien de kilomètres fait un seul carreau.","Compte les côtés de carreaux le long du trajet, un par un, avec le doigt."],
 "variantes":[{"code":[2,0,3,2],"m":{"echelle":[3,12],"trajet":[5,8]},"pieges":[[[0,5,0,8],"Ça, c'est le nombre de carreaux. Et en kilomètres ?"]]},{"code":[1,5,2,4],"m":{"echelle":[2,6],"trajet":[5,8]},"pieges":[[[0,5,0,8],"Ça, c'est le nombre de carreaux. Et en kilomètres ?"]]},{"code":[3,0,4,8],"m":{"echelle":[5,30],"trajet":[5,8]},"pieges":[[[0,5,0,8],"Ça, c'est le nombre de carreaux. Et en kilomètres ?"]]}]}
D4={"type":"fleche","valeurs":["nord","est","sud","ouest"]}
M['refuge']={"nom":"Le refuge du col","sous":"Chez Berthe","don":"lit_haut","coffret":[3.6,1.1],
 "indices":[papier("chemin",[3.3,6.0],1.7,"Lire la feuille sous le tableau","Le chemin de Fanchon","Pour venir du puits jusqu'au refuge, dans la brume, j'ai fait cinq pas de géant :<br><b>{aller}</b>.","Du puits au refuge :<br><b>{aller}</b>."),
  papier("mot",[.2,1.5],1.3,"Lire le mot sur la table","Le mot de Fanchon","Le code, c'est le chemin du <b>retour</b> : du refuge jusqu'au puits, en repassant exactement au même endroit.","Le code : le chemin du <b>retour</b>, en repassant au même endroit.")],
 "roues":[{**D4,"nom":str(i+1)+("er" if i==0 else "e")} for i in range(5)],"consigne":"Cinq flèches : le chemin du retour, pas après pas.",
 "aides":["Dessine le chemin de l'aller sur un papier quadrillé, puis refais-le à l'envers avec ton crayon.","Au retour, le premier pas défait le dernier pas de l'aller.","Pour défaire un pas vers le nord, il faut un pas vers le sud."],
 "variantes":[{"code":[2,1,2,3,2],"m":{"aller":"nord, est, nord, ouest, nord"},"pieges":[[[0,1,0,3,0],"Ça, c'est l'aller."],[[2,3,2,1,2],"Les pas sont bien retournés. Mais au retour, par lequel commence-t-on ?"]]},{"code":[2,1,2,2,3],"m":{"aller":"est, nord, nord, ouest, nord"},"pieges":[[[1,0,0,3,0],"Ça, c'est l'aller."],[[3,2,2,1,2],"Les pas sont bien retournés. Mais au retour, par lequel commence-t-on ?"]]},{"code":[3,2,1,1,2],"m":{"aller":"nord, ouest, ouest, nord, est"},"pieges":[[[0,3,3,0,1],"Ça, c'est l'aller."],[[2,1,1,2,3],"Les pas sont bien retournés. Mais au retour, par lequel commence-t-on ?"]]}]}
K4={"type":"couleur","valeurs":["rouge","jaune","bleu","vert"]}
M['cabane']={"nom":"La cabane de Firmin","sous":"Au milieu des lucioles","don":"champignon","coffret":[-2.6,1.0],
 "indices":[image("lampions",[1.4,5.1],2.6,"Regarder les lampions","lampions","La guirlande recommence toujours pareil. On compte les lampions à partir de la gauche.","La <b>guirlande</b>. Touche pour la revoir."),
  papier("mot",[.9,2.7],1.1,"Lire le mot sur la table","Le mot de Fanchon","Firmin veut une guirlande qui fait tout le tour de la forêt : <b>100 lampions</b>, toujours dans le même ordre.<br>De quelle couleur seront <b>{rangs}</b> ?","Si la guirlande continue, de quelle couleur seront <b>{rangs}</b> ?")],
 "roues":[{**K4,"nom":"{r%d}e"%i} for i in range(4)],"consigne":"Quatre couleurs, si la guirlande continuait jusqu'à 100 lampions.",
 "aides":["Trouve le morceau qui se répète. Combien de lampions compte-t-il ?","Imagine des paquets entiers de ce morceau, les uns après les autres. À quel lampion finit le 5e paquet ? Et le 10e ?","Quand les paquets entiers sont faits, regarde combien de lampions il reste à compter."],
 "variantes":[{"code":[0,1,2,1],"m":{"rangs":"le 21e, le 30e, le 43e et le 60e","r0":21,"r1":30,"r2":43,"r3":60},"pieges":[]},{"code":[2,1,0,1],"m":{"rangs":"le 15e, le 40e, le 53e et le 82e","r0":15,"r1":40,"r2":53,"r3":82},"pieges":[]},{"code":[1,0,1,2],"m":{"rangs":"le 18e, le 45e, le 80e et le 99e","r0":18,"r1":45,"r2":80,"r3":99},"pieges":[]}]}
M['fanchon']={"nom":"L'atelier de Fanchon","sous":"Une grange, beaucoup de copeaux","don":"bibliotheque","coffret":[2.6,1.0],
 "indices":[image("caisses",[5.0,2.2],1.5,"Regarder la pile de caisses","caisses","Les caisses sont serrées les unes contre les autres, sans trou au milieu. On n'en voit donc pas certaines.","La <b>pile de caisses</b>. Touche pour la revoir."),
  papier("bon",[-3.6,2.5],1.1,"Lire le bon de livraison","Bon de livraison","Chaque caisse contient <b>{par} poignées</b> de porte.{plus}<br>Code du coffret : le nombre de poignées en tout.","<b>{par} poignées</b> par caisse.{plus}<br>Le code : <b>toutes les poignées</b>.")],
 "roues":C(None,None,None),"lu":"{0}{1}{2} poignées","consigne":"Combien de poignées y a-t-il en tout ?",
 "aides":["Compte d'abord les caisses. Certaines sont cachées derrière les autres.","Regarde un seul étage : combien de caisses en longueur, et combien en profondeur ? Puis compte les étages.","Quand tu connais le nombre de caisses, chacune apporte ses poignées."],
 "variantes":[{"code":[4,3,2],"m":{"par":12,"plus":""},"pieges":[[[1,4,4],"Tu n'as compté que les caisses de devant. Et derrière ?"]]},{"code":[3,6,0],"m":{"par":15,"plus":" Mais celles de l'étage du haut sont <b>vides</b>."},"pieges":[[[5,4,0],"Et les caisses vides ?"],[[1,2,0],"Tu n'as compté que les caisses de devant. Et derrière ?"]]},{"code":[9,0,0],"m":{"par":25,"plus":""},"pieges":[[[3,0,0],"Tu n'as compté que les caisses de devant. Et derrière ?"]]}]}
ORDRE=["maman","jeanne","ysee","fanchon","fournil","auberge","forge","refuge","aput","cabane","tim","capitainerie"]
OU={"maman":"chez toi, tout simplement","jeanne":"chez Jeanne, à Bourg-Aurore","ysee":"à l'atelier d'Ysée, près de la mer","fanchon":"ici même, dans mon atelier","fournil":"au fournil de Halle-Grain","auberge":"à l'auberge de Halle-Grain","forge":"à la forge de Montrempart","refuge":"au refuge du Col des Brumes","aput":"chez Aput, à Givrepic","cabane":"dans la cabane de Firmin, en forêt","tim":"chez Tim, à Mirelac","capitainerie":"à la capitainerie de Port-Sablier"}
for k in ORDRE:M[k]['lieu']=OU[k]
# --- les meubles ---
def cadre(n):
    try:return json.load(open(S+'rendu/meubles/%s.json'%n))
    except FileNotFoundError:print('meuble à calculer :',n);return {"cadres":[[0,0,100,100,-50,-100]],"large":1,"prof":1,"haut":1}
NOMS=dict(lit=("Un lit","Il est petit, mais il ne grince presque pas."),chevet=("Une table de nuit et sa lampe","Pour lire encore cinq minutes."),fauteuil=("Un fauteuil","Il a la forme de Jeanne, mais on s'y habitue."),chaudron=("Un chaudron","Vide. Enfin, presque."),bibliotheque=("Une bibliothèque","Les livres sont fournis. Les lire, c'est ton travail."),
 gateau=("Un gâteau à la fraise","Il est en bois. Fanchon est désolée."),canape=("Un canapé","Trois places, ou un seul gros Familier."),mannequin=("Un mannequin d'entraînement","Il ne rend pas les coups. Il a déjà essayé."),poele=("Un poêle","Avec un œuf au plat dessus. Toujours le même."),voilier=("Un petit voilier","Il a fait trois fois le tour du bureau."),
 navire=("Une maquette de navire","À l'échelle. On ne sait plus laquelle."),lit_haut=("Un lit à étage","En haut, on voit mieux. En bas, on dort mieux."),champignon=("Des champignons géants","Ne les arrose pas trop. Vraiment."),baignoire=("Une baignoire","Dans une chambre. Pourquoi pas."),
 chaise=("Une chaise à coussin","Quatre pieds, tous de la même longueur. Fanchon a vérifié."),table_ronde=("Une table","Elle est presque ronde."),tabouret=("Un tabouret","Il se vexe facilement."),commode=("Une commode","Un tiroir ne s'ouvre pas. C'est le meilleur."),tapis_rond=("Un tapis rond","Il ne vole pas. On a essayé."),tapis_carre=("Un tapis bleu","Très doux sous les pattes."),
 plante=("Une grande plante","Elle pousse vers la fenêtre, comme tout le monde."),lampadaire=("Un lampadaire","Pour l'intérieur. Il est très bien élevé."),coussin=("Un coussin","Il attend un canapé."),tonneau=("Un tonneau de pommes","Il en manque déjà une."),cactus=("Un petit cactus","Il s'appelle Gérard."),livres=("Une pile de livres","Le dernier est un mode d'emploi."),bureau=("Un bureau","Pour les devoirs, il paraît."))
PRIX=dict(tabouret=80,coussin=60,cactus=90,chaise=120,livres=70,tapis_carre=180,plante=150,tonneau=110,table_ronde=260,lampadaire=240,tapis_rond=220,commode=320,bureau=350)
COURT=dict(chevet="Table de nuit",gateau="Gâteau",mannequin="Mannequin",champignon="Champignons",navire="Maquette",lit_haut="Lit à étage",chaise="Chaise",tapis_carre="Tapis bleu",plante="Plante",tonneau="Tonneau",cactus="Cactus",livres="Livres",tapis_rond="Tapis rond")
ME={}
for n,(nom,tx) in NOMS.items():
    c=cadre(n);ME[n]={"nom":nom,"texte":tx,**c}
    if n.startswith('tapis'):ME[n]['tapis']=True
    if n in('gateau','cactus','livres','coussin','voilier'):ME[n]['petit']=True
    if n in('table_ronde','commode','bureau'):ME[n]['plateau']=c['haut']
    if n in('lit','lit_haut'):ME[n]['lit']=True
    if n in('chevet','lampadaire','poele','champignon'):ME[n]['lueur']=[{'chevet':1.1,'lampadaire':1.7,'poele':.8,'champignon':.6}[n],'#7ff0d8' if n=='champignon' else '#ffb45c']
json.dump({"_lisez-moi":"Les maisons où l'on entre. Écrit par outils/ecrire_maisons.py. maisons : pour chacune, le coffret (sa place), les indices (ou = où se tenir, z = hauteur du repère, papier ou image), les anneaux de la serrure (roues), trois variantes tirées au sort (code, mots, pieges = [un code faux courant, ce qu'on en dit]). meubles : images = quatre côtés, large, prof, haut en mètres ; petit = se pose sur un plateau. chambre : ce que l'élève y trouve au départ.",
 "signe":SIGNE,"non":["La serrure ne bouge pas.","Toujours fermé. Relis bien tes indices.","Non, pas celui-là."],"manque":"Il te manque un indice : fais le tour de la pièce.","manques":"Il te manque {n} indices : fais le tour de la pièce.","ouvert":"Clac ! Le coffret s'ouvre.",
 "ordre":ORDRE,"maisons":M,"meubles":ME,"chambre":{"depart":[{"n":"lit","x":-4.9,"y":6.7,"r":0}],"bords":[-5.8,.15,5.8,7.75],"porte":[-1.0,0,1.0,1.3],"etagere":{"x":-3.55,"pas":.62,"y":7.72,"z":1.8,"haut":.5,"objets":["embleme","embleme_rempart","embleme_givre","embleme_reflet","embleme_maree"]},"trophee":{"ou":[3.0,7.72,1.8],"haut":.62}}},open(R+'maisons.json','w'),ensure_ascii=False,indent=1)
# --- partie.json ---
D,i=lire('partie.json');Z=D['zones'];O=D['objets']
for n in ME:O['m_'+n]={"nom":ME[n]['nom'],"court":COURT.get(n,re.sub(r'^(Une?|Des) ','',ME[n]['nom']).capitalize()),"icone":"armchair","image":"m_"+n,"texte":ME[n]['texte'],"effet":ME[n]['texte'],"meuble":n,**({"prix":PRIX[n]} if n in PRIX else {})}
L={k:json.load(open(R+f'zones/m_{k}/carte.json')) for k in ORDRE+['chambre']}
def feux(c):
    F=[]
    for q in c['montages']:
        if q['quoi']=='cheminee':x,y=q['ou'];F.append({"ou":[x,round(y-.62,2)],"haut":.62,"pied":.22})
    return F
PORTES={"maman":("village",[-14.88,1.88]),"jeanne":("village",[-7.62,10.38]),"ysee":("village",[17.88,4.62]),"fanchon":("village",[-14.38,-9.12]),"fournil":("halle",[-11.88,-8.38]),"auberge":("halle",[12.88,-10.88]),"forge":("montrempart",[-12.88,1.88]),"aput":("givrepic",[11.38,9.12]),"tim":("mirelac",[-13.38,-8.88]),"capitainerie":("sablier",[-7.12,2.88]),"refuge":("route3",[-12.38,-6.62]),"cabane":("route4",[-10.62,-8.62])}
GENS={"jeanne":[("jeanne","Jeanne","à Jeanne",[2.6,4.7],7)],"auberge":[("barnabe","Barnabé","à Barnabé",[-4.5,7.1],0)],"forge":[("brune","Brune","à Brune",[-.7,4.6],7)],"fanchon":[("fanchon","Fanchon","à Fanchon",[-2.0,3.4],1)]}
BETES={"maman":("piouchon",[-2.2,3.0]),"jeanne":("piouchon",[-3.0,4.6]),"ysee":("flotin",[1.6,3.0]),"fanchon":("rocaillou",[-.4,3.2]),"fournil":("piouchon",[1.8,2.2]),"auberge":("morillon",[-1.4,4.8]),"forge":("braisot",[1.0,2.6]),"aput":("grandgivre",[2.4,2.2]),"tim":("ranoflaque",[.2,4.6]),"capitainerie":("periscaille",[3.6,3.6]),"refuge":("frimousson",[3.4,3.2]),"cabane":("luciolin",[2.0,4.2])}
FAM=json.load(open(R+'familiers.json'))['familiers']
for z in Z.values():z['passages']=[p for p in z.get('passages',[]) if not p.get('porte')]
for k in ORDRE+['chambre']:
    c=L[k];nom,sous=(M[k]['nom'],M[k]['sous']) if k in M else ("Ta chambre","Elle n'attend que tes meubles");prof=c['marche'][0][3]+.55
    Z['m_'+k]={"nom":nom,"sous":sous,"maison":k,"musique":"village","tuiles":[2,1],"arene":"atelier","repos":[0,1.2,4],"nuit":False,"grande":False,"lueurs":{"lucioles":0,"halos":.0,"rayons":0,"poussieres":1},"feux":feux(c),"fumees":[],
     "habitants":[{"id":a,"nom":b,"a_qui":q,"ou":o,"vers":v} for a,b,q,o,v in GENS.get(k,[])],"decor_vivant":[{"familier":BETES[k][0],"ou":BETES[k][1],"rayon":1.3,"taille":.95}] if k in BETES else [],"declencheurs":[],"passages":[],"plans":{"titre":{"de":[0,3.6,12],"vers":[0,3.8,12],"duree":30}},"tresors":[],"obstacles":[]}
    if k in BETES:assert BETES[k][0] in FAM,BETES[k]
    if k in PORTES:
        zo,(x,y)=PORTES[k];Z['m_'+k]['passages'].append({"ou":[0,-.45],"rayon":.45,"vers":zo,"arrivee":[x,round(y-1.0,2),0],"sortie":True});Z[zo]['passages'].append({"ou":[x,y],"rayon":.55,"vers":'m_'+k,"arrivee":[0,.7,4],"porte":nom})
Z['m_maman']['passages'].append({"ou":[-1,6.75],"rayon":.5,"vers":"m_chambre","arrivee":[0,.7,4],"porte":"Ta chambre"});Z['m_chambre']['passages'].append({"ou":[0,-.45],"rayon":.45,"vers":"m_maman","arrivee":[-1,6.0,0],"sortie":True});Z['m_chambre']['chambre']=True
D['questions']['meublerie']={"titre":"Regarder les meubles ?","texte":"Dans ta bourse : {bourse}.","oui":"Montre-moi","non":"Pas maintenant"}
ecrire('partie.json',D,i)
# --- la boutique de Fanchon : celle de Gaspard, avec des meubles ---
G,i=lire('gestes.json');b=json.loads(json.dumps(G['boutique']).replace('Gaspard','Fanchon'))
b.update({"_lisez-moi":"Comme la boutique de Gaspard, avec des meubles. vend : dans l'ordre ; on en voit « montre » à la fois, sans ceux que l'élève a déjà.","jeu":"boutique","vend":['m_'+n for n in PRIX],"montre":4,"si":{},"images":["plateau","piece_or","piece_argent","piece_cuivre","poutre"]+['objets/m_'+n for n in PRIX],"personne":{**b['personne'],"id":"fanchon"},"accueil":"Choisis un meuble, puis pose tes pièces sur le plateau.","assez":"Un seul de chaque, et pas plus de trois à la fois : c'est lourd !",
 "aides":["Regarde les étiquettes : additionne les prix de tout ce que tu achètes.","Compte d'abord les écus entiers, puis les centièmes. 50 centièmes et 50 centièmes, ça fait 1 écu.","Tu peux donner plus que le prix : Fanchon rend toujours la monnaie. Mais elle adore les comptes justes !"],
 "dit_peu":["Fanchon : Tu m'as donné {donne}. Il en manque un bout, comme à mon dernier tabouret. Regarde bien les étiquettes."],"dit_rendu":["Fanchon : Ça fait {total}, et tu me donnes {donne}. Je te rends {rendu}. Tout est livré dans ta chambre !"],
 "fidele":{"tous_les":99,"donne":{},"dit_juste":["Fanchon : {total}, pile ! C'est aussi beau qu'un tiroir qui ferme bien. Tout est livré dans ta chambre."],"dit_cadeau":[]}})
b["decor"]="comptoir_fanchon";b["ciel"]="aube";b['panier']={**b['panier'],"max":3,"ou":[1470,690],"etiquette":[1600,545]};b['rayon']={**b['rayon'],"ou":[90,640],"pas":163,"haut":118};G['meublerie']=b;ecrire('gestes.json',G,i)
# --- histoire ---
s=open(R+'histoire.ink').read();A='// =============== LES MAISONS'
for v in("fanchon_vue = false","fanchon_final = false","jeanne_vue = false","barnabe_vu = false","brune_vue = false","coffrets = 0",'prochain = ""'):
    if 'VAR '+v.split(' =')[0]+' ' not in s:s=s.replace('VAR renforts_givre = false','VAR renforts_givre = false\nVAR '+v,1)
t=open(S+'maisons.ink').read().strip()+'\n'
if A in s:
    a,b=s.split(A,1);j=b.index('\n// =============== ');s=a+t+b[j:]
else:s=s.replace('// =============== CHAPITRE 9',t+'\n// =============== CHAPITRE 9',1)
open(R+'histoire.ink','w').write(s)
# --- vérifier que chaque code est juste ---
import math
from fractions import Fraction as F
def verif():
    m=lambda k,j:M[k]['variantes'][j]
    for j,(ch,to,va) in enumerate([(5,3,4)]*3):assert m('maman',j)['code']==[[ch,to,ch*4//va],[va,ch,to*va-ch],[to,va,ch+to]][j]
    for j,c in enumerate((70,55,65)):
        v=m('jeanne',j);t=v['m']['heure'][0]*60+v['m']['heure'][1]+v['m']['prep']+c;assert [t//60,t%60]==v['code'],v
    U={'mL':1,'cL':10,'dL':100,'L':1000}
    for j in range(3):
        v=m('ysee',j);q=sum(round(float(v['m'][f].split()[0].replace(',','.'))*U[v['m'][f].split()[1]]) for f in('f0','f2','f4'));assert [q//100,q//10%10,q%10]==v['code'],(q,v)
    for j,r in enumerate((500-2*65-240,500-3*80-95,1000-385-95)):assert [r//100,r//10%10,r%10]==m('fournil',j)['code'],r
    from itertools import permutations
    def regles(j,z,h,n,k):return [z%2==0 and z%3==0 and h==max(z,h,n,k) and 2*n==z,2*z==h and h%2==0 and h%3==0 and n%5==0,z%2==1 and z!=h and h%5==0 and n%4==0 and k==2*z][j]
    for j,o in enumerate(('nhkz','nzkh','nkzh')):
        S_=[p for p in permutations((3,5,6,8)) if regles(j,*p)];assert len(S_)==1,(j,S_);d=dict(zip('zhnk',S_[0]));assert [d[c] for c in o]==m('auberge',j)['code'],(j,d)
    for j in range(3):
        v=m('forge',j)['m'];S_=[n for n in range(v['bas']+1,v['haut']) if n%9==0 and n%5==0 and (n%2==0)==(' pair' in v['deux'])];assert len(S_)==1 and [int(c) for c in str(S_[0])]==m('forge',j)['code'],S_
    mo=''.join(next(q for q in json.load(open(R+'zones/m_aput/carte.json'))['montages'] if q['quoi']=='couverture')['motif'])
    for j in range(3):
        v=m('aput',j);r=[]
        for c in(v['m']['a'],v['m']['b']):f=F(mo.count(c[0]),len(mo));r+=[f.numerator,f.denominator]
        assert r==v['code'],(r,v)
    for j in range(3):
        v=m('capitainerie',j);a,b=v['m']['echelle'];L_=[x*b//a for x in v['m']['trajet']];assert [int(c) for x in L_ for c in '%02d'%x]==v['code'],L_
        w=m('refuge',j);al=[['nord','est','sud','ouest'].index(x) for x in w['m']['aller'].split(', ')];assert [(x+2)%4 for x in al[::-1]]==w['code'],w
        g=next(q for q in json.load(open(R+'zones/m_cabane/carte.json'))['montages'] if q['quoi']=='guirlande')['motif'];u=m('cabane',j);assert [K4['valeurs'].index(g[(u['m']['r%d'%i]-1)%len(g)]) for i in range(4)]==u['code'],u
        f=m('fanchon',j);q=next(q for q in json.load(open(R+'zones/m_fanchon/carte.json'))['montages'] if q['quoi']=='caisse')['n'];n=q[0]*q[1]*(q[2]-(1 if f['m']['plus'] else 0))*f['m']['par'];assert [int(c) for c in str(n)]==f['code'],(n,f)
    for k in M:
        for v in M[k]['variantes']:
            assert len(v['code'])==len(M[k]['roues']);assert all(p[0]!=v['code'] and len(p[0])==len(v['code']) for p in v['pieges'])
    print('codes vérifiés :',sum(len(x['variantes']) for x in M.values()))
verif()
