# Fabrique contenu/chapitre4.json et contenu/repartie_zephirin.json. Même écriture que textes_ch3.py.
import json;S='/atelier/essai5/contenu/'
def sc(t):return[[a.strip(),b.strip()] for a,b in (l.split('|',1) for l in t.strip().split('\n') if l.strip())]
SC={
# ---------------------------------------------------------------- 1. la statue
'statue':'''
| Le lendemain. Jour −27. Naël est revenu au banc, sans savoir pourquoi.
nael:calme| Tiens. Il y a quelque chose, là-dessous.
| Derrière un pied du banc, assise dans la mousse : une petite statue. Une bête, avec une queue enroulée.
nael:surpris| Il y en a partout, de ces statues. Dans les couloirs, sur les toits. Mais celle-là…
| Les autres sont rugueuses. Celle-ci a le dos lisse. Tout lisse. Comme une marche d'escalier.
nael:inquiet| Quelqu'un l'a caressée. Longtemps.
''',
'ronce':'''
ronce| JE NE L'ARROSE PAS, CELUI-LÀ. IL NE POUSSE PAS.
nael:calme| Ronce ? Tu sais qui la caressait ?
ronce| QUELQU'UN. TOUS LES JOURS, À LA MÊME HEURE. ELLE S'ASSEYAIT. ELLE LUI PARLAIT.
nael:surpris| Elle ? Qui, elle ?
ronce| JE SUIS UN JARDINIER. JE NE DEMANDE PAS LEUR NOM AUX FLEURS. ELLE NE VIENT PLUS DEPUIS UN AN.
| Autour du cou de la statue, il y a un fil. Il a dû être doré.
''',
'radio1':'''
celeste:calme| Lis-moi ça lentement. Une statue de bête. Avec une queue enroulée.
nael:calme| Et des oreilles pointues. Comme un petit renard. Il y en a des centaines, dans la ville. Tout le monde croit que ce sont des décorations.
celeste:surprise| Naël. Ce ne sont pas des décorations. Chez moi, quand un Familier a trop froid et trop peu de soleil, il devient gris. Et il ne bouge plus.
nael:inquiet| Il… meurt ?
celeste:calme| Non ! Il dort. Il y a quelqu'un qui sait les réveiller. Une vieille dame, à Givrepic.
celeste:fiere| Je pars la voir. Toi, compte-les.
nael:calme| J'ai déjà compté. Trois cent douze, rien qu'au niveau moins six.
''',
# ---------------------------------------------------------------- 2. Givrepic
'arrivee':'''
ancien:fier| Givrepic. La dernière fois, il y avait un village, un glacier, et personne pour me vendre des gaufres.
celeste:surprise| Et maintenant, il y a une file d'attente pour la luge. Je comprends pourquoi.
ancien:calme| Ne me regarde pas. Je l'ai descendue avant qu'elle soit à la mode.
| Tison saute dans la neige. Il disparaît. Il ressort plus loin, très fier de lui.
celeste:calme| On cherche qui, exactement ?
ancien:calme| Ivalu. Quand je l'ai connue, elle avait un sac plus gros qu'elle, et elle voulait déjà garder toute la vallée.
''',
'ivalu':'''
ivalu_v:calme| Attention où tu marches. Il y a quelqu'un qui dort sous ce sapin.
ancien:fier| Toujours pas grandie, Ivalu.
ivalu_v:fier| Toujours pas de bonnet, {toi le héros|toi l'héroïne}. Tu vas encore t'enrhumer.
celeste:calme| Madame, est-ce que vous savez réveiller un Familier tout gris ?
| La vieille dame arrête de sourire. Elle regarde Tison. Tison va bien. Elle respire.
ivalu_v:calme| Où est-ce que tu en as vu ?
celeste:calme| … Chez un ami. Il habite loin. Il en a trois cent douze.
ivalu_v:calme| Trois cent… Bon. Je te crois. Tu as les yeux de quelqu'un qui n'a pas dormi. Mais on parlera en travaillant : si je n'ai pas de barrière ce soir, le vent enterre mon refuge.
''',
'barriere_fin':'''
ivalu_v:fier| Voilà. La neige s'arrêtera là. Tu comptes vite.
celeste:fiere| Je ne compte pas. Je connais la règle.
ivalu_v:calme| Alors tu sais déjà la moitié du travail. Un dormeur, c'est pareil : dedans, il a gardé une seule chose. Sa règle. Tu la trouves, il t'entend.
celeste:calme| Et l'autre moitié ?
ivalu_v:calme| Je l'ai écrite dans mon carnet. Mon carnet que trois brigands m'ont pris ce matin. Pour en faire un drapeau.
''',
'brigands':'''
mila:fier| HALTE ! Ici, c'est le royaume de Neige-Fort ! Qui va là ?
celeste:calme| Quelqu'un qui veut un carnet.
oscar:calme| C'est notre drapeau.
anouk:calme| Il y a des dessins de bêtes dedans. C'est un très beau drapeau.
mila:fier| Tu le veux ? Gagne-le. Mais chez nous, on ne tire pas au hasard. On tire JUSTE. Celle qui se trompe, elle mange de la neige.
celeste:fiere| J'ai grandi avec un vent de face. Vas-y.
''',
'bataille_fin':'''
mila:calme| … Bon. On se rend. J'ai de la neige jusque dans les chaussettes.
anouk:calme| Tiens, ton carnet. J'ai colorié le renard.
oscar:calme| Tu reviendras ?
celeste:fiere| Quand il fera nuit moins tôt.
| Dans le carnet, trois lignes, soulignées trois fois. « Sa règle. Sa chaleur. Et la main qu'il connaît. »
celeste:calme| Les deux premières, je comprends. La troisième…
''',
'main':'''
ivalu_v:calme| La règle le fait entendre. La chaleur le fait respirer. Mais pour qu'il ouvre les yeux, il lui faut quelqu'un. Une main qu'il connaît, et qui frappe à sa façon.
celeste:calme| Frapper comment ?
ivalu_v:calme| Comme toi. Quand tu appelles Tison, tu fais quoi ?
| Céleste tapote sa jambe sans y penser. Trois coups courts. Un coup long. Tison arrive au galop.
ivalu_v:fier| Voilà. Il le reconnaîtrait dans cent ans.
celeste:calme| Et s'il fait nuit ? Et si je ne suis pas là ?
ivalu_v:calme| Alors attache-lui quelque chose. Un fil, un nœud. Pour que celui qui le trouve sache qu'il est à quelqu'un. Zéphirin en fait gagner, des dorés, à sa roue. Enfin… « gagner ».
''',
'zephirin':'''
zephirin:fier| Approchez ! La roue de Zéphirin ! Deux cases sur huit, la chance est GÉNÉREUSE !
celeste:calme| Je voudrais un fil doré.
zephirin:fier| Troisième étagère ! Il suffit de gagner ! Et regarde : j'ai TROIS roues. Toutes pareilles. Toutes honnêtes. Je le jure sur ma moustache.
celeste:calme| Vous n'avez pas de moustache.
zephirin:surpris| Justement.
''',
'foire_fin':'''
zephirin:touche| Elle est… un peu penchée. Le bois travaille. C'est le froid.
celeste:fiere| Le froid a bon dos. Deux cents tours, dix gains. Vous me devez un fil.
zephirin:fier| Ah non, jeune fille. Une roue penchée, ça arrive. Mais personne n'a jamais battu Zéphirin en PAROLES.
''',
'zephirin_fin':'''
zephirin:calme| Tu sais que je n'ai pas dormi depuis que j'ai penché cette roue ?
celeste:calme| Alors redressez-la.
zephirin:surpris| … C'est tout ? Tu ne cries pas ?
celeste:calme| Il y a des enfants qui comptent leurs pièces, dans la file. Ça suffit, comme cri.
| Il décroche un fil doré de la troisième étagère. Puis il va chercher un marteau, et il redresse la roue.
''',
'fil':'''
| Céleste s'accroupit. Tison tend le cou, comme si c'était une médaille.
celeste:fiere| Voilà. Comme ça, si tu te perds, on saura que tu es à moi.
ancien:calme| Il ne se perdra pas. Il te suit même dans la salle de bain.
celeste:calme| … Naël a dit qu'il y avait un fil. Autour du cou de sa statue.
ancien:calme| Il y a beaucoup de fils, dans le monde.
celeste:calme| Oui.
| Elle ne dit plus rien jusqu'au soir. Elle appelle Naël, et elle lui lit le carnet, mot à mot. Pas le reste.
''',
# ---------------------------------------------------------------- 3. le quartier gelé
'gel':'''
nael:inquiet| Niveau moins six. La chaufferie est tombée en panne avant ma naissance. Personne n'est revenu.
nael:surpris| Et eux non plus.
| Des dizaines de statues. Sur les murets, sous les bancs, serrées les unes contre les autres. Comme des gens qui attendent un bus.
nael:calme| « Sa règle. » D'accord. Bonjour. Je m'appelle Naël. Je vais vous parler tout bas.
''',
'dormeur0_fin':'''
| La pierre fond comme du givre sur une vitre. Dessous, il y a du bleu. Puis une couleur que Naël n'a jamais vue ailleurs que sur un écran.
nael:surpris| Il a cligné ! Céleste, il a cligné des yeux !
celeste:surprise| Il est comment ?
nael:calme| Chaud.
''',
'dormeur2_fin':'''
nael:calme| Ça fait trois. Il en reste trois cent neuf.
celeste:fiere| Et s'ils s'y mettaient, eux aussi ? Un réveillé, ça réveille ses voisins. C'est ce que dit le carnet.
| Derrière Naël, le petit bleu est déjà en train de renifler une statue. Il lui souffle dans l'oreille. Très poliment.
''',
'flocon':'''
flocon:calme| BONJOUR. JE SUIS FLOCON. JE DÉBLAIE. JE FAIS EXACTEMENT CE QU'ON ME DIT.
nael:calme| Bonjour, Flocon. Il y a des dormeurs, au fond de la cour. Tu pourrais dégager le passage ?
flocon:calme| « LE PASSAGE » N'EST PAS UNE INSTRUCTION.
nael:calme| Avance jusqu'à eux ?
flocon:calme| « EUX » N'EST PAS UNE INSTRUCTION. LE DERNIER QUI M'A DIT « VA TOUT DROIT », C'ÉTAIT IL Y A QUARANTE ANS. JE SUIS ALLÉ TOUT DROIT. J'AI ENCORE LA BOSSE.
nael:inquiet| D'accord. Alors je vais t'écrire ça très, très clairement.
''',
'flocon_fin':'''
flocon:calme| COUR DÉBLAYÉE. C'ÉTAIT UN BON PROGRAMME. IL AVAIT DES RÉPÉTITIONS. J'AIME QUAND ON ME FAIT CONFIANCE POUR COMPTER.
nael:calme| Merci, Flocon. Tu peux te reposer.
flocon:calme| « SE REPOSER » N'EST PAS UNE INSTRUCTION. … MAIS JE VEUX BIEN ESSAYER.
''',
'gros':'''
nael:surpris| Oh.
| Au milieu de la place, sous la neige : ce n'est pas un tas. C'est quelqu'un.
nael:inquiet| Il est énorme. Je lui ai dit sa règle, j'ai senti qu'il écoutait. Mais il est trop froid. Il n'arrive pas à remonter.
celeste:calme| « Sa chaleur. » Il lui faut une couverture. À sa taille.
nael:calme| Il y a un vieux chariot de chauffage. Avec des bandes chauffantes et des petits carrés. On peut les coudre. Mais je ne sais pas combien il mesure : il respire. Il s'allonge, puis il rétrécit.
celeste:fiere| Alors appelle sa longueur « x ». Et couds quand même.
''',
'gros_fin':'''
| La couverture rougeoie. La neige glisse. Une épaule. Une oreille. Un soupir qui fait trembler les néons.
nael:surpris| Bonjour, monsieur.
| Le géant bâille. Puis il soulève un bout de la couverture, et il attend.
nael:calme| Il… il garde de la place.
| Un petit réveillé se glisse dessous. Puis un autre. Puis quatre.
celeste:calme| Naël ? Et celui du banc ?
nael:inquiet| J'y vais.
''',
# ---------------------------------------------------------------- 4. Tison
'reveil':'''
nael:calme| J'ai essayé sa règle. J'ai essayé la chaleur. Il écoute. Il est tiède. Mais il n'ouvre pas les yeux.
celeste:calme| « Et la main qu'il connaît. »
nael:inquiet| Mais je ne la connais pas, moi, la main qu'il connaît.
celeste:calme| Essaie… Trois coups courts. Un coup long.
nael:surpris| Attends. Ça, je connais. Mamina fait ça sur la table. Quand elle attend que l'eau chauffe.
celeste:surprise| … Tout le monde fait ça, non ?
nael:calme| Je ne sais pas. Je ne connais que Mamina.
''',
'reveil_fin':'''
| D'abord, une oreille. Puis l'autre. Puis deux yeux, qui le regardent longtemps.
| Il renifle la main de Naël. Il attend un peu. Ce n'est pas la bonne. Mais elle a frappé comme il faut.
nael:surpris| Il est réveillé. Il est orange. Céleste, il est TOUT orange. Avec un fil doré autour du cou.
| À l'autre bout, plus rien. Même pas de grésillement.
celeste:touchee| … Il a une tache blanche ? Sous le menton ?
nael:calme| Oui.
celeste:calme| Il s'appelle Tison.
nael:inquiet| Tison ? Mais Tison, c'est…
celeste:calme| Il est assis sur mes pieds.
''',
'part':'''
| Le Tison de Naël se lève. Il s'étire. Il regarde la sortie, comme quelqu'un qui est en retard.
nael:surpris| Il s'en va !
celeste:fiere| Suis-le ! Mais pas trop près. Il déteste qu'on le suive. Quand il se retourne, fais comme moi : ne bouge plus. Il croit qu'on fait partie du décor.
''',
'filature_bas':'''
nael:calme| On est revenus chez moi. Niveau moins douze. Il a traversé la moitié de la ville, et il n'a pas hésité une seule fois.
celeste:calme| Il va où ?
nael:calme| Je ne sais pas. Mais lui, il sait.
''',
'devant':'''
| Tison s'arrête devant une porte condamnée. Il s'assoit bien droit. Il attend qu'on lui ouvre.
nael:calme| Il s'est assis. C'est une vieille maison vide. Je passe devant tous les jours.
celeste:calme| Décris-la-moi.
nael:calme| Un toit pointu. Une cheminée de pierre. Une fenêtre ronde en haut. Et sur la porte, à hauteur de main, il y a des marques. Comme si quelqu'un avait mesuré un enfant.
| La radio ne grésille plus du tout.
celeste:touchee| Il y a combien de marques ?
nael:inquiet| Neuf.
celeste:calme| … Dis-moi comment elle s'ouvre.
''',
'porte_fin':'''
nael:calme| C'est ouvert.
| Tison ne bouge pas. Il regarde la porte ouverte, puis la rue. Il s'est assis pour attendre quelqu'un. Ce n'est pas une maison qu'il attend.
nael:calme| Je reviens. Garde la porte.
''',
# ---------------------------------------------------------------- 5. la maison
'maison':'''
nael:inquiet| Je suis dedans. Il y a… il y a de la neige, sur le tapis. Le toit a un trou.
| Une table. Un fauteuil rouge. Une cheminée froide. Des livres, encore à leur place.
nael:calme| Il y a un fauteuil. Près de la cheminée. Le bras gauche est tout râpé.
| Naël connaît les gens qui se taisent. Céleste ne se tait jamais.
''',
'maison_dite':'''
nael:inquiet| Céleste. Je crois que c'est chez toi. Et je crois qu'il n'y a plus personne depuis longtemps.
| Il a dit ça très vite. Comme un pansement qu'on arrache.
celeste:touchee| … Le bras gauche, c'est Tison. Il fait ses griffes. Maman crie, et après elle lui donne du fromage.
celeste:calme| Je suis dans le fauteuil, là. En ce moment.
nael:calme| Je suis debout devant.
| Ils restent comme ça un moment. L'un en face de l'autre. À soixante ans près.
celeste:fiere| Bon. Une maison vide, ce n'est pas une maison morte. On va lui laisser quelque chose.
''',
'maison_tue':'''
nael:inquiet| C'est… une maison. N'importe laquelle. Il y a de la poussière, c'est tout.
celeste:calme| Une fenêtre ronde, un fauteuil au bras râpé, et neuf marques sur la porte.
nael:inquiet| …
celeste:touchee| Naël. J'y suis assise, dans ce fauteuil.
| Il voulait la protéger. Maintenant, elle est triste, et en plus elle est toute seule à le savoir.
celeste:calme| La prochaine fois, dis-le-moi en premier. Je préfère être triste à deux.
nael:calme| Promis.
''',
'pierre':'''
celeste:calme| Il y a des pierres qui bougent, dans la cheminée. C'est là que je cache mes secrets. Je vais y mettre une boîte. Et toi, tu vas l'ouvrir.
nael:surpris| Dans une minute ?
celeste:fiere| Dans soixante ans. Mais oui, dans une minute.
nael:inquiet| La moitié du mur est par terre, ici. Il ne faut pas que tu choisisses n'importe quelle pierre.
celeste:calme| Alors regarde ton mur. Je regarde le mien. Et on ne se trompe pas.
''',
'boite_c':'''
| Céleste retire la pierre. Elle pose la boîte au fond. Elle hésite. Puis elle enlève son foulard, le plie en quatre, et le met dedans.
celeste:calme| Voilà. À toi.
''',
'boite_n':'''
| La pierre résiste. Puis elle vient, dans un bruit de craie.
| La boîte est là. Couverte de poussière. Tellement couverte de poussière.
nael:surpris| Elle est là. Elle était là depuis tout ce temps. Je suis passé devant tous les jours de ma vie.
| Dedans, un foulard rouge. Plié en quatre. Un peu mangé par les mites.
nael:inquiet| C'est ton foulard ?
celeste:calme| Il sent encore quelque chose ?
nael:calme| La poussière.
celeste:calme| Pas pour toi. Pour Tison.
''',
'tison_foulard':'''
| Tison est toujours devant la porte. Naël pose le foulard devant lui.
| Tison met le nez dedans. Il ne bouge plus. Sa queue fait un tour, puis deux. Il se couche en rond dessus. Il pousse un soupir qui dure soixante ans.
nael:calme| Il ne veut pas rentrer. Il ne veut pas venir non plus. Il reste là.
celeste:touchee| Il m'attend.
nael:calme| Oui.
celeste:calme| … Reste un peu avec lui. S'il te plaît.
| Naël s'assoit. Dans la rue, une dame passe. Ce n'est pas elle. Tison relève la tête quand même.
''',
'mamina':'''
nael:calme| Mamina ? Tu ne sors plus jamais. Tu devrais. Il y a un Familier, au bout de la rue. Un orange.
| La vieille dame pose sa tasse. Elle ne la pose pas tout à fait droit.
mamina:calme| Mes jambes ne veulent plus, mon grand. Un an qu'elles ne veulent plus. Il est… comment ?
nael:calme| Il attend quelqu'un.
| Sur la table, sans y penser, ses doigts tapotent. Trois coups courts. Un coup long.
mamina:tendre| Alors il a de la chance. C'est qu'il a encore quelqu'un à attendre.
''',
'fin_celeste':'''
| Ce soir-là, dans l'autre maison, la même, Céleste ne quitte pas Tison des yeux.
celeste:calme| Tu m'attendrais vraiment soixante ans ?
| Tison bâille. Il pose le menton sur son pied. Pour lui, la question ne se pose pas.
celeste:fiere| Alors je vais faire en sorte que tu n'aies pas à le faire.
| Le lendemain, une lettre arrive. Papier épais. Cachet de cire. « Hélène a le plaisir d'inviter sa fille à visiter l'usine de Vesper. »
''',
}
OBJ={'banc':'Retourne au banc du Jardin témoin','ronce':'Demande à Ronce','ivalu':'Trouve Ivalu, près du grand sapin','barriere':'Aide Ivalu à dresser le garde-neige','brigands':'Récupère le carnet : la clairière, à l\'est','retour':'Rapporte le carnet à Ivalu','roue':'Va à la roue de Zéphirin','dormeur':'Réveille un dormeur ({n} sur 3)','flocon':'Parle au robot, dans la cour à l\'ouest','gros':'Va voir la grosse forme, sur la place','tison':'Retourne à la petite statue du banc','porte':'Regarde la porte de près','sortir':'Rejoins Tison dehors','mamina':'Rentre voir Mamina','filature':'Suis Tison. Ne bouge plus quand il se retourne'}
NOTES={'givrepic':['map-pin','Givrepic','La station de luge. Fais le tour : ça sent la gaufre.'],'filature':['person-simple-run','« ! » puis « ? »','Au « ! », prépare-toi. Au « ? », ne bouge plus. Accroupi, tu fais moins de bruit : il se retourne moins souvent.'],'trois':['question','Il t\'a vu bouger','Il recule d\'un coin de rue. Attends le « ! » pour freiner, ou suis-le accroupi.'],'fil':['check-circle','Le fil doré','Tison le porte autour du cou.'],'reveilles':['check-circle','Ils se réveillent','Les voisins des réveillés se réveillent à leur tour.']}
# ================================================================= les épreuves
BAR={'titre':'Le garde-neige','titre2':'Une barrière plus haute','ou':[-15.4,-13.6],'pas':1.36,'panneaux':'Panneaux','planches':'Planches','premier':'Poser le premier panneau','ajoute':'Ajouter un panneau','verifier':'Vérifier','essayer':'Essayer la règle','montrer':'Regarder',
'etapes':[
 {'texte':'Ivalu veut une barrière très longue. Commençons petit. Regarde bien <b>combien de planches</b> il faut.','un':'Un panneau : <b>2 poteaux</b> et <b>2 planches couchées</b>. Quatre morceaux de bois. Continue.','deux':'Tiens : <b>7</b>, et pas 8. Pourquoi ? Regarde le poteau du milieu.','devine':'Et pour <b>{k} panneaux</b> ? Dis combien de planches il faudra, <b>avant</b> qu\'on les pose.','bravo':'<b>{r}</b> planches. C\'est bien ça.','rate':'Tu as dit {v}, il y en a <b>{r}</b>. Regarde ce que chaque panneau <b>ajoute</b> : il se sert du poteau d\'avant.',
  'rate_quatre':'Tu as compté 4 planches par panneau : {v}. Il y en a <b>{r}</b> : seul le premier panneau en demande 4, les suivants se servent du poteau d\'avant.','rate_double':'Tu as doublé les {p} planches de {m} panneaux : {v}. Il y en a <b>{r}</b> : quand on colle deux barrières, un poteau sert pour les deux.','indices':['À chaque nouveau panneau, combien de morceaux de bois ajoute-t-on ?','4, puis 7, puis 10… On ajoute toujours la même chose.']},
 {'texte':'Ivalu en veut 30, ou 50, elle ne sait pas encore. On ne va pas tout dessiner. Écrivons <b><i class="lx">x</i></b> à la place du nombre de panneaux. Glisse deux nombres dans la règle, pour qu\'elle donne le nombre de planches.','tuiles':[1,2,3,4,5],'test':'{k} {pn} : {a} × {k} + {b} = <b>{v}</b>. Dans le carnet, il y a <b>{r}</b>.','presque':'Elle marche une fois, mais pas partout. Une règle doit marcher <b>à chaque fois</b>.','rate':'Elle ne tombe jamais juste. Combien de planches <b>chaque</b> panneau ajoute-t-il ?','rate_inverse':'Tu as échangé les deux nombres. Ce que <b>chaque</b> panneau ajoute se multiplie par <i class="lx">x</i> ; ce qui était là avant le premier panneau ne se compte qu\'une fois.','bravo':'La règle marche pour toutes les colonnes. <b>3 × <i class="lx">x</i> + 1</b> : trois planches par panneau, plus le tout premier poteau.','indices':['Regarde ton carnet : 4, puis 7, puis 10. De combien ça augmente quand on ajoute <b>un</b> panneau ?',{'t':'J\'ai peint la barrière. En <b>orange</b> : ce que chaque panneau ajoute. En <b>bleu</b> : ce qui était là avant le premier panneau.','peindre':1},'Le premier trou est multiplié par le nombre de panneaux : c\'est ce qui <b>se répète</b>. Le second ne se compte qu\'<b>une fois</b>.','Vérifie ta règle avec 2 panneaux : … × 2 + … doit faire 7.'],'invite':'Bloqué ? Touche le « ? » : il y a plusieurs aides, l\'une après l\'autre.'},
 {'cas':[20,30,40,50],'texte':'Ivalu a décidé : <b>{k} panneaux</b>. Combien de planches faut-il commander ?','bravo':'<b>{N}</b> planches. Et tu n\'en as pas dessiné une seule.','rate':'Remplace <i class="lx">x</i> par {k} dans la règle : d\'abord 3 × {k}, puis on ajoute 1. On recommence avec un autre nombre.',
  'rate_par':'Tu as ajouté {b} avant de multiplier. Dans {a} × <i class="lx">x</i> + {b}, la multiplication passe d\'abord : le {b} ne s\'ajoute qu\'à la fin. On recommence avec un autre nombre.','rate_somme':'{a} × <i class="lx">x</i>, ce n\'est pas {a} + <i class="lx">x</i> : il faut {a} planches pour <b>chaque</b> panneau. On recommence avec un autre nombre.','rate_oubli':'Tu as bien compté {a} planches par panneau. Mais avant le premier, il y avait déjà un poteau, tout seul. On recommence avec un autre nombre.','indices':['Dans la règle, <b><i class="lx">x</i></b> garde la place d\'un nombre. Cette fois, <i class="lx">x</i> vaut {k} : écris {k} à sa place.','3 × {k} = ?  Puis + 1.']},
 {'cas':[10,20,30,15],'texte':'Le bûcheron n\'a que <b>{N} planches</b>. Combien de panneaux peut-on monter, sans qu\'il reste rien ?','bravo':'<b>{k} panneaux</b>. Tu viens de faire marcher la règle à l\'envers.','rate':'{v} panneaux, cela ferait {essai} planches. On remonte : enlève d\'abord le poteau tout seul. On recommence avec un autre tas.',
  'rate_endroit':'{N}, ce sont déjà les planches, pas les panneaux : tu as fait marcher la règle à l\'endroit. Ici, il faut la remonter. On recommence avec un autre tas.','rate_paquets':'Tu as bien mis de côté le poteau du départ : il reste {v} planches. Mais ce ne sont pas encore des panneaux : chacun en prend {a}. On recommence avec un autre tas.','indices':['Mets d\'abord de côté le premier poteau. Il reste {sans} planches.','{sans} planches, par paquets de 3. Combien de paquets ?']},
 {'avant':'Pour le refuge, il faut <b>plus haut</b> : deux étages de poteaux, trois planches couchées. La règle va changer. Regarde trois panneaux, pas un de plus.','texte':'<b>7, 12, 17…</b> Trouve la règle de la barrière haute.','tuiles':[1,2,3,4,5,6,7],'test':'{k} {pn} : {a} × {k} + {b} = <b>{v}</b>. Dans le carnet, il y a <b>{r}</b>.','presque':'Elle marche une fois, mais pas partout.','rate':'De 7 à 12, puis de 12 à 17 : on ajoute combien ?','rate_inverse':'Tu as échangé les deux nombres. Ce que <b>chaque</b> panneau ajoute se multiplie par <i class="lx">x</i> ; ce qui était là avant le premier panneau ne se compte qu\'une fois.','bravo':'<b>5 × <i class="lx">x</i> + 2</b>. Cette fois, il y a deux morceaux au départ.','indices':['On ajoute toujours autant à chaque panneau : de 7 à 12, combien ?',{'t':'En <b>orange</b> : ce que chaque panneau ajoute. En <b>bleu</b> : ce qui était là avant le premier panneau.','peindre':1},'Vérifie avec 2 panneaux : … × 2 + … doit faire 12.']},
 {'cas':[10,20,12,15],'texte':'Dernière question d\'Ivalu : avec <b>{N} planches</b>, la barrière haute aura combien de panneaux ?','bravo':'<b>{k}</b> ! Le refuge sera à l\'abri.','rate':'{v} panneaux demanderaient {essai} planches. Retire d\'abord les {b} du départ, puis partage par {a}.',
  'rate_endroit':'{N}, ce sont déjà les planches, pas les panneaux : tu as fait marcher la règle à l\'endroit. Ici, il faut la remonter.','rate_paquets':'Tu as bien mis de côté les {b} du départ : il reste {v} planches. Mais ce ne sont pas encore des panneaux : chacun en prend {a}.','indices':['Retire d\'abord ce qui était là avant le premier panneau.','{sans} planches, par paquets de {a}.']}]}
BAT={'titre':'Neige-Fort','abris':[[4.9,-9.4],[9.2,-8.6],[13.4,-9.4]],'heros':[9.0,-17.4],'coeurs':3,'noms':['Mila','Oscar','Anouk'],'pret':'Je suis prête','intro':'Chaque enfant porte une ardoise. Dessus, un <b>calcul avec <i class="lx">x</i></b>. Derrière le fort, on crie la valeur de <b><i class="lx">x</i></b>, et ta boule de neige porte un nombre. Vise l\'enfant <b>qui vaut ce nombre</b>.',
'touche':['En plein dans le bonnet !','{nom} a de la neige dans le cou.','{nom} : « Aïe ! Mais c\'est froid ! »'],'lent':'Trop lente ! C\'est <b>{bon}</b> qu\'il fallait viser. Regarde les ardoises.','vaut':'Quand <i class="lx">x</i> = {n}, {nom} vaut <b>{v}</b>, pas {N}. C\'était <b>{bon}</b>.','moins':'Quand <i class="lx">x</i> = {n}, {nom} vaut <b>{v}</b>. Il y avait plus grand : <b>{bon}</b>.',# une ardoise mal lue (bataille.js, MAL) : la phrase se place devant « Quand <i class="lx">x</i> = … »
'pieges':{'somme':'{a}<i class="lx">x</i>, ce n\'est pas {a} + <i class="lx">x</i> : entre le nombre et la lettre, il y a un × caché.','colle':'{a}<i class="lx">x</i>, ce n\'est pas le nombre « {a}{n} » : c\'est {a} × <i class="lx">x</i>.','ordre':'La multiplication d\'abord : {a} × <i class="lx">x</i>, et le reste seulement après.','par':'La parenthèse d\'abord : ce qui est devant elle multiplie <b>tout</b> ce qu\'il y a dedans.','carre':'<i class="lx">x</i>², ce n\'est pas 2 × <i class="lx">x</i> : c\'est <i class="lx">x</i> × <i class="lx">x</i>.'},
'perdu':'Trois boules reçues : tu es un bonhomme de neige. Les brigands dansent. Ils ont l\'air de beaucoup s\'amuser.',
'series':[
 {'titre':'1. Échauffement','avant':'Pour commencer : <b>3<i class="lx">x</i></b> veut dire <b>3 × <i class="lx">x</i></b>. Si <i class="lx">x</i> = 4, alors 3<i class="lx">x</i> = 12. Pas 34 !','n':[2,8],'formes':['ax_b','ax_m','deux','trois','b_m'],'but':3,'consigne':'<i class="lx">x</i> vaut <b>{n}</b>. Vise celui qui vaut <b>{N}</b>.','indices':['Remplace <i class="lx">x</i> par {n} dans chaque ardoise. 3<i class="lx">x</i>, c\'est 3 fois <i class="lx">x</i>.','Les multiplications d\'abord, puis on ajoute ou on enlève.']},
 {'titre':'2. Ça se corse','avant':'Maintenant, il y a des <b>parenthèses</b> : on commence par elles. Et <b><i class="lx">x</i>²</b> veut dire <b><i class="lx">x</i> × <i class="lx">x</i></b>. En plus, ils se rebaissent vite : regarde la mèche.','n':[2,9],'formes':['k_par','k_moins','carre','ax_b','n_n','carre_m'],'but':4,'temps':26,'consigne':'<i class="lx">x</i> vaut <b>{n}</b>. Vise celui qui vaut <b>{N}</b>.','indices':['Devant une parenthèse, le nombre multiplie <b>tout</b> ce qu\'il y a dedans.','<i class="lx">x</i>² = <i class="lx">x</i> × <i class="lx">x</i>. Si <i class="lx">x</i> = {n}, cela fait {n} × {n}.']},
 {'titre':'3. Le plus fort','avant':'Plus de nombre sur ta boule. Vise celui qui vaut <b>le plus</b>. Attention : le plus fort <b>change</b> quand <i class="lx">x</i> change !','genre':'plus','n':[0,9],'formes':['carre','ax_b','k_par','b_m','n_n','trois'],'but':3,'temps':32,'ecart':30,'consigne':'<i class="lx">x</i> vaut <b>{n}</b>. Qui vaut <b>le plus</b> ?','indices':['Calcule les trois. Il n\'y a pas de raccourci… sauf quand <i class="lx">x</i> vaut 0 ou 1 : là, <i class="lx">x</i>² est tout petit.']}]}
FOI={'titre':'La roue de Zéphirin','secteurs':8,'gagnants':[3,2,1],'places':[[0,3,5],[1,5],[2]],'p':.25,'p_triche':.05,'tours':600,'mini':100,
'lire':[{'roue':1,'texte':'Voici sa roue. Elle a <b>8 cases</b> de la même taille. On gagne sur les cases dorées. La <b>probabilité</b> de gagner, c\'est la part des cases qui gagnent. Complète la fraction.','rate':'Ce n\'est pas {v}. Compte seulement les cases dorées à l\'étoile.','erreurs':{'6':'6, ce sont les cases qui <b>perdent</b>. En haut de la fraction, on met celles qui gagnent : les dorées.','8':'8, ce sont toutes les cases : on gagnerait à tous les coups. En haut de la fraction, seulement celles qui gagnent.'},'bravo':'<b>2 sur 8</b>, soit <b>1 chance sur 4</b>, soit <b>0,25</b>. Si la roue est honnête.','indices':['En bas, il y a toutes les cases. En haut, celles qui font gagner.']},
 {'roue':0,'reponse':5,'texte':'Il en a une autre, pour les enfants sages. Et là, quelle est la probabilité de <b>PERDRE</b> ?','rate':'Relis bien : on demande la probabilité de <b>perdre</b>.','erreurs':{'3':'3 sur 8, c\'est la probabilité de <b>gagner</b> : tu as compté les cases dorées. On demande celle de <b>perdre</b>.','8':'8 sur 8, ce serait perdre à tous les coups. Compte seulement les cases qui ne sont pas dorées.'},'bravo':'<b>5 sur 8</b>. Gagner : 3 sur 8. Perdre : 5 sur 8. À elles deux, elles font la roue entière.','indices':['Combien de cases ne sont <b>pas</b> dorées ?']}],
'dix':{'avant':'1 chance sur 4. En 10 tours, on devrait donc gagner <b>2 ou 3 fois</b>. On essaie ?','jouer':'Tourner 10 fois','tirage':[1,1,1,1,1,0,0,0,0,0],'apres':'<b>{g} fois sur 10</b> ! La roue est cassée ? Non : en 10 tours, le hasard fait ce qu\'il veut. Pour juger une roue, il faut la faire tourner <b>beaucoup</b>.'},
'trois':{'texte':'Trois roues, les mêmes cases. Mais <b>l\'une d\'elles triche</b>. Fais-les tourner : la courbe montre la <b>fréquence</b>, la part de tours gagnés. Tu as {n} tours pour trouver.','encore':'On recommence, avec d\'autres roues. {n} tours. Attends que les courbes se calment.','reste':'Tours restants','accuser':'Elle triche !','rien':'Tu ne l\'as pas encore fait tourner ! Zéphirin ricane.','peu':'Seulement {n} tours ? Zéphirin : « Pas de chance, voilà tout ! » Il lui faut <b>au moins 100 tours</b> pour ne plus pouvoir dire ça.','faux':'Celle-ci a une fréquence de {f}. C\'est normal pour 1 chance sur 4. La tricheuse, c\'était celle dont la courbe reste <b>loin de la ligne</b>.','indices':['La ligne en pointillés, c\'est 0,25 : la fréquence d\'une roue honnête, quand on tourne beaucoup.','Au début, les courbes sautent dans tous les sens. C\'est à la fin qu\'il faut regarder.']},
'preuve':{'n':200,'texte':'C\'est elle ! Il te faut une preuve en chiffres. En <b>{n} tours</b>, une roue honnête à 1 chance sur 4 aurait donné environ <b>combien de gains</b> ?','rate':'{v}, ce n\'est pas ça. 1 chance sur 4, c\'est le quart des tours.','erreurs':{'25':'25, ce serait pour 100 tours. Ici, la roue tourne {n} fois.','800':'Plus de gains que de tours ? « 1 chance sur 4 », c\'est un tour gagné sur quatre : on partage, on ne multiplie pas.','4':'4, c\'est le « 4 » de « 1 chance sur 4 ». On cherche combien de tours sont gagnés, sur {n}.'},'bravo':'Environ <b>{r}</b>. La sienne en donne <b>{g}</b>. Là, ce n\'est plus du hasard.','indices':['Prends le quart de {n}.']}}
X='<i class="lx">x</i>'
# Trois dormeurs, une difficulté de plus à chaque fois : une seule opération ; multiplier puis ajouter ; ajouter puis multiplier (parenthèse).
# La règle ne se trouve pas de tête : on la compose, et le carnet montre ce qu'elle donne pour chaque nombre déjà chuchoté.
DOR={'titre':'Un dormeur','nombres':[0,1,2,3,4,5],'assez':3,'chuchote':'Tu chuchotes','ronfle':'Il ronfle','regle':'Ta règle','essayer':'Essayer cette règle','chercher':'Chercher sa règle',
'suite':['Tu as chuchoté <b>{n}</b>, il a ronflé <b>{v}</b>. Essaie un autre nombre.','<b>{n}</b> donne <b>{v}</b>. Encore un, et on cherchera.','<b>{n}</b> donne <b>{v}</b>. Tu peux chercher sa règle, ou chuchoter encore.'],
'mots':{'prend':'Il prend ton nombre','puis':'puis','fois':'multiplie par','plus':'ajoute'},
'familles':{
 'une':{'texte':'Il ne fait <b>qu\'une chose</b> à ton nombre. Laquelle ? Règle les boutons, puis essaie.','indices':['Regarde ce qu\'il ronfle pour <b>0</b>. S\'il ronfle 0, il multiplie. Sinon, il ajoute.','Regarde ce qu\'il ronfle pour <b>1</b>, puis pour <b>2</b>.'],
  'ecrire':'Dans le carnet d\'Ivalu, ton nombre s\'écrit '+X+'. Quelle ligne dit <b>la même règle</b> que toi ?'},
 'deux':{'texte':'Celui-ci fait <b>deux choses</b> : il multiplie, puis il ajoute. Règle les deux nombres, puis essaie.','indices':['Regarde ce qu\'il ronfle pour <b>0</b> : c\'est ce qu\'il ajoute, tout seul.','De combien monte-t-il quand ton nombre augmente de 1 ? C\'est le nombre qui multiplie.'],
  'ecrire':'Ton nombre s\'écrit '+X+'. Quelle ligne dit <b>la même règle</b> que toi ?'},
 'par':{'texte':'Lui, il fait l\'inverse : il <b>ajoute d\'abord</b>, puis il multiplie le tout. Règle les deux nombres, puis essaie.','indices':['De combien monte-t-il quand ton nombre augmente de 1 ? C\'est le nombre qui multiplie.','Pour <b>0</b>, il ronfle {z}. C\'est {k} × ce qu\'il a ajouté.'],
  'ecrire':'Il ajoute d\'abord : on met une <b>parenthèse</b>. Quelle ligne dit <b>la même règle</b> que toi ?'}},
'rate_regle':'Ta règle ne tombe pas toujours sur ce qu\'il ronfle. Regarde les cases rouges, change un nombre, et recommence.','presque':'Elle marche pour certains nombres, pas pour tous. Une règle doit marcher <b>à chaque fois</b>.','rate_operation':'Il ne fait pas la même opération que toi. Regarde ce qu\'il ronfle pour <b>0</b> et pour <b>1</b>.',
'trouve':'Ta règle donne la même chose que lui, à chaque fois. Son oreille a frémi !','prevoir':'Maintenant, dis-le <b>en même temps que lui</b>. S\'il pense à <b>{n}</b>, que va-t-il ronfler ?','i_prevoir':['Sers-toi de ta règle : {dit}.'],'rate':'Il ronfle <b>{bon}</b>, pas {r}. Avec ta règle : {calcul} = {bon}. On essaie avec un autre nombre.','bien':'<b>{bon}</b>, en même temps que lui ! Il t\'a entendu.',
'faux':'Cette ligne-là ne donne pas la même chose. Avec '+X+' = {ex}, il faut trouver {v}, et elle donne {f}.','indices_ecrits':['Prends un nombre du carnet, et mets-le à la place de '+X+' dans chaque ligne.','Un nombre collé à '+X+' veut dire « fois » : 5'+X+', c\'est 5 × '+X+'.'],'reveil':'Il t\'entend. La pierre devient tiède…'}
COU=lambda n,v,*L:{'vers':v,'plan':list(L),**({'n':n} if n else {})}
FLO={'titre':'Flocon','coin':[-15.6,-17.0],'case':1.42,'large':7,'haut':6,
'mots':{'avance':'Avance','gauche':'Tourne à gauche','droite':'Tourne à droite','repete':'Répète','fois':'fois','mur':'Jusqu\'au mur','ici':'glisse une instruction ici','reste':'Encore <b>{q}</b> instruction{s} au plus','lancer':'Lancer','corriger':'Corriger','autre':'La cour a changé. Le <b>même</b> programme doit marcher encore…','rate_autre':'Il marche dans la première cour, mais pas dans celle-ci. Il faut un programme qui marche <b>dans les deux</b>.','fin':'Le programme est fini, et Flocon n\'est pas arrivé. Il attend la suite. Il n\'y en a pas.','boucle':'Flocon tourne en rond. Il peut faire ça pendant des années. Il l\'a déjà fait.'},
'niveaux':[
 {'titre':'1. Mot à mot','texte':'Flocon regarde <b>vers la droite</b>. Écris-lui le chemin jusqu\'au dormeur : <b>glisse les instructions</b> dans l\'ordre. Il ne devine rien.','avec':['A','G','D'],'blocs':8,'nombres':[2],'cours':[COU(0,1,'.......','...G...','...#...','...#...','S....#.','.......')],'bravo':'Arrivé. Il a tout fait, et rien de plus.','indices':['Tourner, ce n\'est pas avancer : il pivote sur place.','Mets-toi à sa place. Quand il va vers la droite de l\'écran, sa gauche est vers le haut.']},
 {'titre':'2. Répète','texte':'Six pas tout droit, puis cinq… mais tu n\'as droit qu\'à <b>5 instructions</b>. Sers-toi de <b>Répète</b> : ce que tu glisses dedans est fait plusieurs fois. Touche le nombre pour le changer.','avec':['A','G','D','R'],'blocs':5,'nombres':[2,3,4,5,6],'cours':[COU(0,1,'......G','.####..','.#..#..','.#..#..','.####..','S......')],'bravo':'Deux boucles, cinq instructions. Au lieu de douze.','indices':['Glisse « Répète » dans la liste, puis glisse « Avance » à l\'intérieur. Pour continuer après la boucle, glisse l\'instruction en dessous.','Répète 6 fois [Avance], tourne à gauche, répète 5 fois [Avance].']},
 {'titre':'3. L\'escalier','texte':'Un escalier. Cherche <b>ce qui se répète</b> : pas un pas, mais tout un petit morceau de chemin.','avec':['A','G','D','R'],'blocs':5,'nombres':[2,3,4,5,6],'cours':[COU(0,1,'.....G.','.#.#...','###..#.','##..#..','#..#...','S.#....')],'bravo':'Une marche, répétée. C\'est tout un escalier dans une seule boucle.','indices':['Une marche : avance, tourne à gauche, avance, tourne à droite.','Mets ces quatre instructions dans un « Répète ». Combien y a-t-il de marches ?']},
 {'titre':'4. Dans le brouillard','texte':'La neige tombe encore : les murs de glace <b>changent de place</b>. Ton programme doit marcher dans <b>deux cours différentes</b>. « Jusqu\'au mur » répète tant qu\'il n\'y a rien devant.','avec':['A','G','D','R','J'],'blocs':6,'nombres':[2,3,4,5,6],'cours':[COU(0,1,'....G..','.......','.......','.......','.......','S....#.'),COU(0,1,'..#....','..G....','.......','.......','.......','S..#...')],'bravo':'Un seul programme, toutes les cours. Tu ne lui as pas dit <b>combien</b>, tu lui as dit <b>jusqu\'où</b>.','indices':['On ne sait plus combien de pas il y a. Mais on sait où il doit s\'arrêter.','Jusqu\'au mur [Avance], tourne à gauche, jusqu\'au mur [Avance].']},
 {'titre':'5. Le tour du bassin','texte':'Le dormeur est tout près, juste derrière la glace : il faut faire le tour. Le côté du carré mesure <b><i class="lx">x</i></b> cases, et <b><i class="lx">x</i> change</b>. Écris un seul programme pour tous les carrés.','avec':['A','G','D','R'],'blocs':5,'nombres':['n',2,3,4,5],'cours':[COU(3,1,'.......','.......','....#..','G##..#.','###.#..','S...#..'),COU(5,1,'......#','.####.#','.####.#','G####.#','#####.#','S.....#')],'autre':'Cette fois, <b><i class="lx">x</i> = {n}</b>. Même programme…','bravo':'<b>Répète 4 fois : <i class="lx">x</i> pas, tourne.</b> Le périmètre d\'un carré, écrit pour un robot : 4 × <i class="lx">x</i>.','indices':['« Répète <i class="lx">x</i> fois » : Flocon regardera lui-même combien vaut <i class="lx">x</i>.','Un carré, c\'est quatre fois la même chose : un côté, puis un virage. On peut mettre une boucle <b>dans</b> une boucle.']}]}
FLO['mots']['bute']='Boum. Il y avait de la glace. Flocon avance quand même. Boum.'
# deux erreurs que l'on fait souvent (flocon.js, essayer) : tourner du mauvais côté, s'arrêter un pas trop tôt
FLO['mots']['miroir']="Flocon a tourné du mauvais côté. Mets-toi à sa place, le nez dans le même sens que lui : sa gauche n'est pas toujours la tienne."
FLO['mots']['court']='Il s\'arrête juste devant le dormeur : il manque un pas. La case où il est déjà ne compte pas.'
COUV={'titre':'La couverture','etapes':[
 {'titre':'1. Trier','genre':'vrac','termes':[[2,0],[0,3],[3,0],[0,4],[1,0]],'texte':'Des <b>bandes</b> bleues, de longueur <b>x</b>, et des <b>petits carrés</b> roses, de longueur 1. Range-les : combien de bandes, combien de carrés en tout ? Étire x avec le curseur, pour voir.','rate_a':'Compte les bandes : 2x, puis 3x, puis encore x. Et x tout seul, c\'est <b>une</b> bande.','rate_b':'Les bandes, c\'est bon. Recompte les petits carrés.','rate_mele':'Une bande et un carré n\'ont pas la même taille : on ne peut pas les compter ensemble.','bravo':'<b>6x + 7</b>. On ne peut pas aller plus loin : une bande n\'est pas un carré. 6x + 7, ce n\'est <b>pas</b> 13x !','indices':['On additionne les bandes avec les bandes, les carrés avec les carrés.','x, c\'est 1x : une seule bande.']},
 {'titre':'2. Couvrir le petit frère','genre':'couvrir','h':3,'p':1,'q':4,'rate_un':'Tu as mis 4 carrés : assez pour <b>une seule</b> rangée. Le 3 multiplie <b>toute</b> la parenthèse.','texte':'Son petit frère d\'abord : <b>3 rangées</b> de longueur <b>x + 4</b>. Combien de bandes et de carrés pour tout couvrir, sans trou ?','bravo':'<b>3(x + 4) = 3x + 12</b>. Étire x : la couverture reste pleine. L\'égalité est vraie pour <b>tous</b> les x.','indices':['Chaque rangée a besoin d\'une bande et de 4 carrés.','Il y a 3 rangées : 3 bandes, et 3 fois 4 carrés.']},
 {'titre':'3. Dans le noir','genre':'couvrir','h':5,'p':2,'q':6,'cache':1,'texte':'Celui-là est sous la neige : on ne voit que ses mesures. <b>5 rangées</b> de longueur <b>2x + 6</b>. Combien en tout ?','rate_un':'Tu as mis 6 carrés : assez pour <b>une seule</b> rangée. Le 5 multiplie <b>toute</b> la parenthèse.','bravo':'<b>5(2x + 6) = 10x + 30</b>. Le 5 s\'occupe des bandes <b>et</b> des carrés.','indices':['Une rangée : 2 bandes et 6 carrés. Et il y en a 5.']},
 {'titre':'4. À l\'envers','genre':'cotes','a':4,'b':20,'h':4,'texte':'Il reste <b>4 bandes et 20 carrés</b>. Fais-en un rectangle de <b>4 rangées</b>, sans rien jeter. Quelle longueur ?','autre':'Bien cousu, mais il faut exactement <b>4 rangées</b> pour ce dormeur.','bravo':'<b>4x + 20 = 4(x + 5)</b>. On a retrouvé les côtés à partir des morceaux : on dit qu\'on a <b>factorisé</b>.','indices':['4 rangées : partage les 4 bandes entre les 4 rangées. Puis les 20 carrés.']},
 {'titre':'5. Le géant','genre':'cotes','a':12,'b':18,'h':6,'texte':'Le géant ! <b>12 bandes et 18 carrés</b>. Il est très haut : fais le rectangle avec <b>le plus de rangées possible</b>, sans rien couper et sans rien jeter.','autre':'<b>{h}</b> rangées : tout est cousu, rien ne reste… mais on peut faire <b>plus haut</b>.','bravo':'<b>12x + 18 = 6(2x + 3)</b>. Le plus grand nombre qui partage 12 et 18, c\'est 6.','indices':['Le nombre de rangées doit partager 12 <b>et</b> 18, sans reste.','1, 2, 3 partagent les deux. Et plus grand ?']}],
'rate_un':'Tu as compté une seule rangée. Il faut couvrir <b>toutes</b> les rangées.','rate_rangee':'Tu as compté une seule rangée. Il faut couvrir <b>toutes</b> les rangées.',
# la distributivité à moitié (couverture.js) : un seul des deux termes est multiplié, ou partagé
'rate_bandes':'Les carrés, c\'est bon. Mais il faut aussi des bandes dans <b>chaque</b> rangée : le {h} multiplie toute la parenthèse.',
'partage_bandes':'Tu as partagé les bandes entre les {h} rangées, mais pas les carrés : {b} carrés dans <b>chaque</b> rangée, ce serait bien plus que {b} en tout.',
'partage_carres':'Tu as partagé les carrés entre les {h} rangées, mais pas les bandes : {a} bandes dans <b>chaque</b> rangée, ce serait bien plus que {a} en tout.',
'froid':'Il reste des trous : il aura froid aux pieds.','trop':'Il y a des morceaux en trop : ils traînent par terre.','trous':'Pas assez de morceaux pour ce rectangle : il y a des trous.','chutes':'Il reste des morceaux sur le côté. Rien ne doit se perdre.'}
RYT={'titre':'La main qu\'il connaît','toucher':'Touche','motif':[0,0,0,1],'vite':'Tu t\'es arrêté au milieu. D\'un seul élan.','trop_long':'Trop appuyé : les trois premiers sont <b>courts</b>. À peine le bout du doigt.','trop_court':'Le dernier est <b>long</b> : garde le doigt posé.','etapes':[{'ecoute':1,'montre':1,'texte':'Écoute. Puis refais-le : trois touches <b>courtes</b>, et une <b>longue</b>, en gardant le doigt posé.','bravo':'Il a frémi. Tu l\'as senti sous ta main.'},{'texte':'Encore. Sans le dessin, cette fois. Comme Mamina, quand l\'eau chauffe.','bravo':'Une oreille. Une oreille a bougé.'},{'texte':'Une dernière fois. Doucement.','bravo':'…'}]}
FIL={'objectif':'Suis Tison. Ne bouge plus quand il se retourne','allure':2.3,'loin':9.5,'regarde':[1.3,1.1],'pause':[1.9,2.2]}
POR={'titre':'La porte condamnée','tirer':'Tirer la porte','rate':'Pour x = {x}, à gauche <b>{g}</b>, à droite <b>{d}</b>. Pas la même hauteur : la porte coince.','verdicts':{'jamais':'Jamais','une':'Une seule fois','toujours':'Toujours'},'serrures':[
 {'titre':'Premier verrou double','f':['3x + 2','x + 10'],'max':8,'bas':0,'haut':28,'texte':'Une seule manivelle, deux barres. Chacune monte à sa façon, selon son calcul. La porte s\'ouvre quand elles sont <b>à la même hauteur</b>. Tourne : la manivelle change <b>x</b>.','bravo':'Avec <b>x = {x}</b>, les deux font <b>{h}</b>. L\'égalité 3x + 2 = x + 10 est vraie pour cette valeur. Pour les autres, elle est fausse.','indices':['À droite, ça part de plus haut. À gauche, ça monte plus vite. Il va y avoir un moment où elles se croisent.']},
 {'titre':'Deuxième : dans le noir','aveugle':1,'f':['5x - 4','2x + 11'],'max':10,'bas':-4,'haut':46,'texte':'Les barres sont derrière une plaque : on ne les voit plus. Il ne te reste que les calculs. Trouve <b>x</b> avant de tirer.','bravo':'<b>x = {x}</b> : 5 × 5 − 4 = 21, et 2 × 5 + 11 = 21. Pour savoir si une égalité est vraie, on <b>teste</b> : on calcule chaque côté, séparément.','indices':['Choisis une valeur de x. Calcule le côté gauche, puis le côté droit. Compare. Recommence.','Pour x = 2 : à gauche 6, à droite 15. L\'écart est de 9. Pour x = 3, il n\'est plus que de 6…']},
 {'titre':'Troisième : la question','verdict':'toujours','f':['2(x + 3)','2x + 6'],'max':10,'bas':0,'haut':28,'texte':'Celle-ci est bizarre. Tourne la manivelle, regarde bien, puis réponds : à quel moment les deux barres sont-elles à la même hauteur ?','rate_jamais':'Elles le sont pourtant, là, maintenant : {g} et {d}.','rate_une':'Tu en as trouvé une. Tourne encore d\'un cran…','bravo':'<b>Toujours.</b> 2(x + 3) et 2x + 6 sont deux façons d\'écrire la même chose. Cette porte n\'était pas fermée : il suffisait d\'oser.','indices':['Essaie x = 0, x = 1, x = 7.','Souviens-toi de la couverture : deux rangées de longueur x + 3.']}]}
CAC={'titre':'La pierre qui tiendra','titre2':'Laquelle choisir ?','grille':[7,4],'pas':5,'reste':2,'tombees':[3,7,9,13,20,22,26,27],'chaudes':[17,18,24,25,26],'hautes':[1,2,3,4,5,6],'vue_celeste':'Céleste, aujourd\'hui','vue_nael':'Naël, dans 60 ans','poser':'Cacher la boîte ici',
'but':'Céleste cache la boîte derrière une pierre. Naël doit la retrouver <b>soixante ans plus tard</b>. Il faut la bonne pierre.','commencer':'Chercher les pierres',
'texte_bouge':'Papa a décollé quelques pierres. Leur numéro s\'écrit <b>5'+X+' + 2</b>. Remplace '+X+' par 0, puis 1, puis 2… et <b>touche les pierres qui bougent</b>.','valeur':'5 × {x} + 2 =','bouge':'La pierre {n} bouge : 5 × {x} + 2 = {n}.','toutes':'Voilà les <b>{t} pierres</b> qui bougent. Mais une seule convient.','compte':'Pierres trouvées : <b>{k}</b> sur {t}',
'texte_tri':'<b>Barre</b> les pierres qui ne vont pas : touche-les. Regarde le mur <b>des deux époques</b>. À la fin, il n\'en reste qu\'une.','conditions':['Céleste peut l\'atteindre : pas la rangée du haut','Elle n\'est pas brûlante : elle ne rougeoie pas près du feu','Elle est encore là, chez Naël'],'restent':'Il en reste <b>{k}</b>','rien':'Tu les as toutes barrées. Touche une pierre pour enlever sa croix.',
'scellee':'La pierre {n} ne bouge pas : aucune valeur de '+X+' ne donne {n}.','multiple':'La pierre {n} ne bouge pas : {n}, c\'est 5 × {q}. Il manque le « + 2 ».','chaude':'Aïe ! La {n} est brûlante, trop près du feu. Une boîte y rôtirait. Regarde aussi les pierres que tu as barrées.','tombee':'Naël : « La {n} ? Elle est par terre, ici. » La boîte se serait perdue. Regarde aussi les pierres que tu as barrées.','haute':'Trop haut ! Céleste n\'atteint pas la rangée du haut. Regarde aussi les pierres que tu as barrées.','bravo':'La pierre <b>{n}</b>. Elle bouge, elle est au frais, Céleste l\'atteint. Et dans soixante ans, elle sera <b>encore là</b>.',
'indices':['Pour '+X+' = 0 : 5 × 0 + 2 = 2. La pierre 2 bouge. Pour '+X+' = 1 : 5 × 1 + 2 = … ?','De l\'une à la suivante, on avance de 5.'],'indices_tri':['Une condition à la fois : barre d\'abord celles de la rangée du haut.','Passe au mur de Naël : là où il y a un trou, la pierre est tombée.']}
CHOIX={'titre':'Que dire à Céleste ?','texte':'C\'est sa maison. Tu en es presque sûr. Le toit est crevé, et plus personne n\'y vit.','oui':'Lui dire tout de suite','non':'Dire que c\'est une maison quelconque','note_oui':['chat-circle-text','Tu lui as dit','Elle s\'en souviendra.'],'note_non':['speaker-slash','Tu as voulu la protéger','Elle s\'en souviendra.']}
CAU={
 'ivalu_v':[sc('''ivalu_v:calme| Dans ma famille, on garde la vallée. Mon grand-père gardait le glacier. Moi, je garde ceux qui dorment dessous.'''),sc('''ivalu_v:calme| Avant, j'en réveillais un ou deux par hiver. Cette année, j'en suis à quatorze.
ivalu_v:calme| Le soleil se couche trop tôt. Eux, ils le sentent avant nous.''')],
 'mila':[sc('''mila:fier| Neige-Fort ne se rend jamais ! Sauf à l'heure du goûter.''')],'oscar':[sc('''oscar:calme| Moi, je préfère quand x vaut zéro. C'est plus reposant.''')],'anouk':[sc('''anouk:calme| J'ai fait un bonhomme de neige. Il s'appelle Monsieur x. On ne sait jamais combien il pèse.''')],
 'zephirin':[sc('''zephirin:fier| Une roue droite, mesdames et messieurs ! Et vous savez quoi ? J'ai deux fois plus de clients !''')],
 'nanouk':[sc('''lugeur_a| La piste ferme à quatre heures, maintenant. L'an dernier, à la même date, on descendait encore à six heures.''')],
 'aput':[sc('''lugeur_b| J'ai fait douze descentes. Je suis tombée onze fois. Fréquence : très mauvaise.''')],
 'flocon':[sc('''flocon:calme| JE ME REPOSE. JE NE SAIS PAS SI JE LE FAIS BIEN.''')],
 'grandgivre':[sc('''| Le géant te regarde. Il soulève un coin de couverture. Il y a déjà neuf petits dessous.''')]}
FIN={'titre':'Fin du chapitre 4','jours':'jours de lumière','celeste':'Céleste','nael':'Naël','nombre':21,'texte':'Deux Tison, une seule attente. À Zénith, on commence à entendre des pattes dans les couloirs. Et Céleste a reçu une invitation. <b>À suivre : Vesper.</b>'}
R={'_lisez-moi':'Le chapitre 4. Fabriqué par outils/textes_ch4.py.','titre':'Chapitre 4','nom':'Ceux qui dorment','scenes':{k:sc(v) for k,v in SC.items()},'objectifs':OBJ,'notes':NOTES,'barriere':BAR,'bataille':BAT,'foire':FOI,'dormeurs':DOR,'dormeur_textes':['Il dort, mais il a gardé une règle, tout au fond. Pour le réveiller, il faut penser comme lui. <b>Touche un nombre</b> : tu le lui chuchotes, et tu écoutes ce qu\'il ronfle.','Celui-ci ronfle plus grave : sa règle a <b>deux étapes</b>. Chuchote-lui des nombres.','Le dernier du banc fait aussi deux choses, mais <b>dans l\'autre ordre</b>. Chuchote-lui des nombres.'],'flocon':FLO,'couverture':COUV,'rythme':RYT,'filature':FIL,'porte':POR,'cachette':CAC,'choix':CHOIX,'causeries':CAU,'fin':FIN,
'lieux':json.load(open('/atelier/cinq/lieux_ch4.json'))}
json.dump(R,open(S+'chapitre4.json','w'),ensure_ascii=False,indent=1)
# ================================================================= le duel de Zéphirin : les probabilités
p=lambda i,dit,var,ind,rate,j,fa,ho,me,br,**k:{'id':i,**k,'dit':dit,'variantes':var,'indice':ind,'rate_mot':rate,'repliques':{'juste':[j],'faux':fa,'hors':ho,'mechant':[me]},'bravo':br}
Z={'_lisez-moi':'Le duel de Zéphirin, le forain. Même format que repartie.json. Fabriqué par outils/textes_ch4.py.','adversaire':{'nom':'Zéphirin','visage':'zephirin'},'reglages':{'but':5,'ou':[-6.4,11.2],'vise':1.4,'elan':3,'sans_chrono':2},
'silence':['Rien à dire ? La roue tourne, ma petite !','Le public attend. Moi, j\'encaisse.'],'elan':'Trois d\'affilée : ça compte double !','pique':['… Ma mère disait pareil. Avec les mêmes mots.','Oh. Celle-là, elle était pour moi, pas pour la roue.'],'perdu':['Et Zéphirin gagne ! Encore ! Tu veux ta revanche ? C\'est gratuit, les paroles.','La foule applaudit. La foule, c\'est mon cousin. On recommence ?'],'perdu_pose':'fier',
'phrases':[
 p('du','[J\'ai perdu {n} fois de suite]. [La roue est honnête]. [*Donc le prochain tour, c\'est gagné d\'avance].',[{'n':'cinq'},{'n':'huit'},{'n':'neuf'}],'La roue se souvient-elle des tours d\'avant ?','C\'est arrivé à mon cousin. Ça, c\'est vrai.','La roue n\'a pas de mémoire. Au prochain tour, c\'est toujours 1 chance sur 4.',['Alors c\'est sûrement perdu, pas gagné !','Pas mieux ! La chance ne tourne pas parce qu\'on l\'attend.','Chaque tour est neuf : les tours d\'avant ne changent rien. La probabilité reste 1 sur 4.'],['Vous n\'aviez qu\'à moins jouer.','Je suis forain. C\'est la vie.'],'À force de tourner, c\'est votre tête qui ne sait plus où elle est.','… Pas de mémoire ? Quinze ans que je lui parle !',premiere=True),
 p('moitie','[À ma tombola, tu gagnes ou tu perds]. [Ça fait deux possibilités]. [*Donc c\'est une chance sur deux].',[{'g':'gagnant','b':1,'n':10,'p':9},{'g':'gagnants','b':2,'n':20,'p':18},{'g':'gagnants','b':3,'n':50,'p':47}],'Dans son chapeau, il y a {b} bon billet pour {n} billets. Les deux possibilités ont-elles la même chance ?','Gagner, ou perdre. Il n\'y a rien d\'autre, j\'ai cherché.','Il y a {b} {g} sur {n} billets. Deux possibilités, oui. Mais pas la même chance.',['C\'est une sur trois, alors.','Et la troisième, c\'est quoi ? Le billet explose ?','On compte les billets, pas les mots : {b} {g} sur {n}, donc {p} perdants sur {n}.'],['Votre chapeau est moche.','Il est d\'époque.'],'Vous, c\'est une chance sur deux d\'être honnête. Et on a perdu.','{b} sur {n}… Dit comme ça, évidemment, ça se vend moins bien.'),
 p('plus','[Le petit sac : {a} {br} sur {b}]. [Le grand sac : {c} rouges sur {d}]. [*Dans le grand, il y a plus de rouges : prends le grand, tu as plus de chances].',[{'br':'bille rouge','a':1,'b':4,'c':5,'d':40,'q':'10 sur 40'},{'br':'bille rouge','a':1,'b':3,'c':6,'d':30,'q':'10 sur 30'},{'br':'billes rouges','a':2,'b':5,'c':12,'d':50,'q':'20 sur 50'}],'Ramène les deux sacs au même nombre de billes.','Les rouges ? Je les ai comptées une par une. C\'est bon.','{a} sur {b}, c\'est comme {q}. Le petit sac est bien meilleur que {c} sur {d}.',['Les deux sacs se valent : il y a du rouge partout.','C\'est beau, mais non.','On compare des parts, pas des nombres de billes : {a} sur {b} = {q}, et c\'est plus que {c} sur {d}.'],['Je n\'aime pas le rouge.','Tout le monde aime le rouge.'],'Un grand sac, plein de vent. On dirait vous.','{q} ?! Mon Dieu. J\'ai toujours pris le grand.'),
 p('contraire','[La météo dit : {a} chances sur {b} qu\'il neige]. [*Donc {a} chances sur {b} qu\'il ne neige pas]. [Je ne sors pas ma bâche].',[{'a':7,'b':10,'c':3},{'a':3,'b':4,'c':1},{'a':4,'b':5,'c':1}],'Neiger, ou ne pas neiger : à elles deux, les probabilités doivent faire 1.','La météo, c\'est ma sœur. Elle ne ment pas.','S\'il neige {a} fois sur {b}, il ne neige pas {c} fois sur {b}. Sortez votre bâche.',['Alors il ne neigera jamais.','Regarde autour de toi, ma petite.','Les deux font un tout : {b} sur {b}. On enlève {a}, il reste {c} sur {b}.'],['Une bâche, c\'est laid.','La mienne a des étoiles.'],'Il neige déjà dans vos poches trouées.','{c} sur {b} seulement ? RENTREZ LES GAUFRES !'),
 p('total','[Sur ma roue, 1 case sur 4 gagne]. [Tu joues 4 fois]. [*Donc tu gagnes forcément une fois].',[{'k':'une'},{'k':'deux'}],'« Une chance sur quatre » : est-ce une promesse, ou une moyenne ?','Quatre tours, quatre pièces. Ça, je sais compter.','Non : je peux perdre quatre fois. Une chance sur quatre, c\'est ce qui arrive en moyenne, sur beaucoup de tours.',['Oui, mais il faut jouer quatre fois de suite.','Voilà ! Exactement ! Quatre pièces, s\'il te plaît !','On peut gagner 0 fois en 4 tours, ou même 3 fois. C\'est sur des centaines de tours que l\'on s\'approche du quart.'],['Je n\'ai qu\'une pièce.','Alors joue une pièce.'],'Avec vous, on est sûr d\'une chose : on perd.','« En moyenne ». Voilà un mot que je n\'ai jamais mis sur l\'affiche.'),
 p('cent','[Ma nouvelle roue gagne à {p} %]. [C\'est écrit en gros]. [*{p} %, c\'est donc plus que la moitié des tours].',[{'p':20,'f':'1 chance sur 5'},{'p':25,'f':'1 chance sur 4'},{'p':10,'f':'1 chance sur 10'}],'La moitié, c\'est combien pour cent ?','En lettres dorées, même.','{p} %, c\'est {f}. La moitié, ce serait 50 %.',['C\'est même deux fois la moitié.','Ah, tu me plais, toi !','« Pour cent » veut dire « sur 100 » : {p} sur 100, soit {f}.'],['C\'est écrit de travers.','C\'est artistique.'],'Écrit en gros, pour ceux qui lisent petit.','{f} ?… Je vais écrire plus petit.')]}
json.dump(Z,open(S+'repartie_zephirin.json','w'),ensure_ascii=False,indent=1)
print({k:len(v) for k,v in R['scenes'].items()})
