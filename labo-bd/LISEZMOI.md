# BD Lab !

Escape game de programmation par blocs, de la 6e à la 3e, en bande dessinée. Jeu pour les élèves uniquement :
ni mode enseignant, ni suivi.

**État : le jeu est complet et jouable.** Ouvrir `index.html` suffit, même sans serveur.
Il est dans la partie Ateliers de l'accueil (carte : `ateliers.js` et `ateliers-affiches.*` à la racine).

1. Contenu en JSON, schémas Zod, `validate-lab.ts` ← fait
2. Moteur de scripts, enquête, rangs, succès, sauvegarde, son, tests ← fait
3. Interface, images, version hors connexion ← fait

## Commandes

| Commande | Effet |
|---|---|
| `npm run validate` | vérifie tout le contenu et joue chaque scène (`-- --details` : liste des scènes ; `-- --json`) |
| `npm run build` | fabrique `index.html` (tout compris sauf les images), `sw.js` et `manifest.webmanifest` |
| `npm run dev` | fabrique, puis sert le jeu sur http://localhost:4175 |
| `npm run images` | refait les images à partir des modèles 3D (voir `src/studio/SOURCES.md`). Un objet dessiné en code (`rules.json` › `props`, `studio/props.ts`) n'a pas besoin des modèles : `LABO_MODELES=<dossier vide> npm run images -- --manque` fabrique les seules images absentes |
| `npm run check` | validation, types et tests |

## Où est quoi

- `src/data/` : tout le contenu. Aucun texte de jeu ne s'écrit ailleurs.
  - `block-palette.json` : 8 familles de blocs, formes, ports, cases ; `heroes.json` : héros et autres personnages ;
  - `sketches/` : les esquisses, niveaux courts qui préparent les grandes scènes ;
  - `arcs/` : une classe par fichier (planches, indices et façons de les fouiller, scripts, défis) ; `achievements.json` : succès ;
  - `audio.json` : morceaux, ambiances, jingles et bruitages, en notes et en couches de son (aucun fichier audio) ;
  - `gags.json` : ce qui arrive aux personnages quand un script rate ;
  - `opening.json` : la première minute de jeu ;
  - `rewards.json` : tenues, sillages et cris du vestiaire, et ce qu'il faut réussir pour les avoir ;
  - `studio.json` : ce que propose l'atelier libre ;
  - `rules.json` : barème des rangs, nombres permis par classe, réglages du bac à sable, décors et objets à dessiner.
- `src/schemas/` : la forme de chaque banque. `src/content/` : les vérifications de sens.
- `src/engine/` : le moteur, sans rien d'affiché. Les états sont de simples objets, jamais modifiés sur place.
  - `sandbox/` : `sandbox.ts` joue les scripts et note chaque changement comme un évènement ; `playback.ts` relit ces évènements
    (en continu, pas à pas, retour en arrière) ;
  - `judge.ts` : joue tous les essais et rend le verdict ; `blocks/edit.ts` : prendre, poser, remplir une case, annuler ;
  - `investigation.ts`, `session.ts`, `ranking.ts` : l'enquête, le déroulé d'une scène, le rang ;
  - `profile.ts`, `achievements.ts`, `storage.ts` : ce que le jeu retient, et la sauvegarde du navigateur ;
  - `audio/` : le son.

- `src/ui/` : l'affichage. Il lit les banques et n'écrit aucun texte de scène.
  - `game.ts` : écran courant, sauvegarde, fenêtres, messages ; `title`, `heroes`, `arcs`, `comic`, `search`, `bench`, `summary`,
    `trophies` : un fichier par écran ;
  - `mesh.ts` et `page.ts` : les planches en cases biseautées ; `panel.ts` : une case (cadrage, personnages, bulles) ;
  - `bubbles.ts` et `effects.ts` : bulles, onomatopées, éclats, nuages, ondes de choc. « Animations réduites » les coupe ;
  - `stage.ts` : la scène jouée ; `blocks.ts` : le dessin des blocs.
  - `editor.ts` : l'éditeur de blocs, commun à l'atelier (`bench.ts`) et à l'atelier libre (`studio.ts`) ; `board.ts` : la planche de
    l'élève, dessinée puis enregistrée en image ; `wardrobe.ts` : le vestiaire ; `noir.ts` : l'album sombre.
- `src/studio/` : la fabrique d'images (modèles 3D libres, éclairés et encrés). `src/scripts/build.ts` : la construction.

## Ce que fait l'affichage

- Le moteur calcule la scène d'un coup ; `sandbox/pace.ts` étire ensuite l'enregistrement pour que chaque bloc se voie, sans changer l'ordre.
- Le jeu construit ne contient pas les scripts solutions.
- Les images se gardent en arrière-plan après la première visite : le jeu marche ensuite sans connexion.
- XP du site : `mlXpAteliers.crediter("labo-bd", …)`, si le script du site est présent. Les succès sont redéclarés à chaque
  lancement ; le site ne paie chacun qu'une fois.
- Sur iPhone et iPad, hors de l'appli, `../xp-ateliers.js` affiche de lui-même le message « Pour garder ta partie ».
- La musique part dès l'ouverture quand le navigateur le permet (`../son-au-lancement.js`, le même script que les autres ateliers : c'est le cas
  quand on arrive par un clic depuis le site). Sinon, elle attend le premier appui ou la première touche.

## Ce que l'atelier montre doit dire la même chose que la consigne

- **Demander.** Une question a toujours quelqu'un pour y répondre, et on le voit : celui qui demande dit la question dans une bulle, puis la
  réponse sort de la bouche de celui qui répond. `stage.reply` dit qui : `by` (un personnage ou une machine de la scène, ou plusieurs qui
  répondent chacun leur tour), ou `voice` (quelqu'un qu'on ne voit pas : sa bulle arrive du bord, avec son nom). Sans rien, c'est le premier autre
  personnage visible. `reply.question` est la question déjà écrite sur le bloc « demander » de la réserve. Le contrôle refuse une scène qui
  pose une question sans personne pour répondre. Une machine se dessine dans `studio/props.ts` (l'interphone, par exemple).
- **Un essai qui change le décor se voit.** Chaque zone est dessinée là où l'essai la met (`SceneView.spots`), son anneau et son jalon sur
  la piste aussi. Dans l'atelier, quand les essais ne partent pas du même décor (une porte déplacée, une boîte qui ne contient pas la même
  chose), ils défilent tout seuls avec leur nom (« 2/3 Une autre nuit : 2 dalles ») : on voit ce qui change avant d'écrire. Toucher l'étiquette
  passe au suivant. En animations réduites, rien ne défile.
- **Le carnet.** Sans lui, on ne peut pas écrire le script. Sur ordinateur, il reste ouvert sous le script (un volet qu'on peut replier). Sur
  téléphone, il s'ouvre tout seul en arrivant dans l'atelier, son bouton porte son nom et bat tant qu'on ne l'a pas ouvert. Après un raté, le
  verdict propose « Relire mon carnet ».
- **Câbler.** Le script du drapeau ne se branche pas : il est grisé, étiqueté « Départ », et le dit si on essaie.

## Écrire une mission

L'élève programme, pas nous. `content/mission-check.ts` refuse ce qui suit (`npm run validate`) :

- une mission dit le **but**, jamais la recette : 110 caractères au plus, et pas plus de deux valeurs de la solution ;
- le script de départ est vide (juste le chapeau), sauf quand la scène demande de **réparer** un script saboté ;
- même règle pour les défis et les hors-série.

Les nombres et les mots utiles se trouvent pendant l'enquête. Ils restent sous la main dans l'atelier, dans le carnet (voir plus haut) : pas de doublon sur la mission.
Quand une scène impose un nombre de blocs (`max_blocks`), la pastille « N blocs au plus » et le compteur l'affichent : inutile de l'écrire.
Les distances et les coordonnées se lisent sur la scène (piste graduée, ruban, droite graduée ou repère), on ne les dicte pas.

## Pistes graduées

Un élève qui apprend un bloc ne doit pas, en plus, déchiffrer un repère. Les maths d'un niveau restent donc en dessous de ce qu'il sait déjà faire,
et la mesure est posée **dans le décor**, là où il en a besoin (`stage.tracks`, schéma `Track`) :

| `look` | ce qu'on voit | où |
| --- | --- | --- |
| `piste`, `ruban` | une bande graduée qui mesure **un** trajet à partir de son départ, à plat ou debout | 6e, puis partout où seule une distance compte |
| `droite` | une droite graduée avec sa flèche, son zéro et ses nombres négatifs (`zero`) | 5e : x seul, puis y seul, puis les deux |

**La piste fait partie du décor.** Ce n'est pas une règle posée par-dessus l'image : c'est un marquage sous les pieds des personnages, dans
l'ambiance du lieu. Chaque décor choisit le sien (`rules.json` › `backdrops` › `track`) : `peinture` au sol (quai, couloir, hall), `neon`
(couloirs sombres, poste de sécurité), `craie` (toits, rue), `metal` (chaufferie, conduits, atelier), `crayon` (la page blanche) ou `tartan`
(le couloir de course du gymnase), avec sa couleur (`paint`) et la couleur qui garde les nombres lisibles (`ink`).

**Quel point du personnage compte ?** Un personnage a une épaisseur : on ne sait pas d'instinct si « être sur 300 », c'est son nez ou son dos.
Chaque personnage suivi a donc un **socle** de couleur sous les pieds, comme un pion (jaune : celui qu'on programme, blanc : le modèle à
imiter), et un trait net en travers du marquage, à l'aplomb du socle, avec son étiquette (« 150 pas »). Le but est un **anneau rose** de la
même taille, posé sur le marquage : il s'agit d'amener le socle dans l'anneau. L'anneau est muet, c'est à l'élève de lire la graduation.
Loin de la piste (`far`, ou une règle verticale à côté), un fil pointillé relie le personnage à son trait.
Le marquage est peint au sol, sous les portes et les machines ; ses traits et ses nombres passent devant elles, pour rester lisibles. Quand un
objet haut occupe toute la place (la cuve du « Grand plongeon »), la piste se pose au premier plan, réglée `far`.
**Le sillage.** Le trajet de celui qu'on programme reste peint en jaune sur la piste, du départ à l'arrêt. Après un raté, l'élève compare
lui-même avec l'anneau : rien n'écrit l'écart. De retour au départ, le dernier trajet reste en pointillé jusqu'au suivant.
`follow` donne un socle et un trait au modèle à imiter ; deux droites réglées `far` font les deux axes d'un repère, sans le quadrillage.
Le contrôle du contenu refuse un personnage qui flotte un peu au-dessus d'une piste : il est posé dessus, ou nettement ailleurs. Il refuse aussi
un personnage posé à moins de 30 unités du bord, que le cadre couperait en deux. Sur téléphone, la scène de l'éditeur est une vignette : les nombres
de la piste n'y descendent jamais sous une taille lisible, et le bouton qui agrandit la scène monte dans le coin pour ne pas cacher l'arrivée. Un niveau à
piste s'ouvre scène en grand pendant deux ou trois secondes, puis elle se range (sauf avec les animations réduites) ; la toucher la garde ouverte.
Le piège se glisse le long d'une piste (`along`, `step`) et le viseur peut ne régler qu'un axe (`axis`).

La progression suit toujours le même chemin, du concret vers l'abstrait, **une seule difficulté nouvelle à la fois** :

- **6e** (ni repère, ni nombre négatif : seule la demi-droite graduée est au programme) : on pilote sur la piste, on lit un nombre dessus,
  on ajoute deux trajets, on mesure un écart quand on ne part pas de zéro, puis un ruban debout et un ruban à plat. Tous les nombres sont ronds.
- **5e** (droite graduée avec les relatifs, puis repère du plan) : la place x sur une droite, « ajouter à x » dans les deux sens, la droite y,
  les deux droites ensemble, et seulement ensuite le plan quadrillé (`grid`), de 50 en 50.
- **4e et 3e** : le repère est acquis, mais un ruban suffit dès qu'un seul axe sert.

Les grandes scènes de fin de chapitre suivent la même règle (`stage.tracks` dans `arcs/`) : l'escalier, le tapis et la ronde en 5e, les lasers,
le couloir noir et la troisième ronde en 4e ont leur ruban. Trois n'en ont pas, exprès : le compteur de sauts (le trajet est déjà écrit), les
conduits (un trajet en spirale, donné par le plan) et les nacelles (la distance doit rester inconnue : c'est tout l'intérêt du « répéter jusqu'à »).

Même règle pour les calculs : ajouter (une machine à deviner, puis un script à écrire), multiplier, deux calculs à la suite, et bien plus tard
« réponse × réponse ». Un bloc de calcul peut avoir sa fiche de pouvoir (`new_block`) même après un autre de la même famille.

## Esquisses

Avant une grande scène, des niveaux courts (`src/data/sketches/`, un fichier par album, rangé par scène) amènent un par un tous les blocs et toutes
les idées qu'elle demande. Pas d'enquête : une petite situation, un geste, une chute, puis le niveau suivant. Les quatre albums en ont : 168 en tout (31 en 6e, 45 en 5e, 50 en 4e, 42 en 3e), de quoi travailler un album sur une année entière.

**Deux esquisses ne se ressemblent jamais.** Chacune a sa façon de jouer (`game.type`), son lieu et son histoire :

| Façon de jouer | Ce que fait l'élève |
| --- | --- |
| `piloter` | il appuie sur des touches, le script s'écrit tout seul |
| `programmer` | il écrit le script à partir de rien |
| `intrus` | il barre le bloc de trop |
| `piège` | il lit le script et pose un objet là où le personnage s'arrêtera |
| `détective` | il retrouve le bon script parmi trois, d'après des traces ou un film |
| `imiter` | il regarde un numéro, puis programme le même |
| `réparer` | il remet les blocs dans l'ordre |
| `duo` | il programme deux personnages à la fois |
| `régler` | il ne change que les nombres |
| `inventer` | pas de bonne réponse : il invente |
| `poursuivre` | tour par tour, il devine où l'autre va aller |
| `viser` | il règle x et y, et tire |
| `plier` | il range dans une boucle les blocs qui reviennent plusieurs fois de suite |
| `fabriquer` | il range un groupe de blocs qui revient à plusieurs endroits dans un bloc à lui |
| `rythmer` | il compose une boucle de batterie, à l'oreille |
| `interroger` | il donne des nombres à une machine et devine son calcul ou son script |
| `crocheter` | il lit le script d'une serrure et trouve ce qu'elle attend |
| `calculer` | il joue l'ordinateur : il dit ce que devient chaque boîte |
| `repérer` | tout est écrit et tout marche : on lui pose 3 à 5 questions, il répond en touchant le bon bloc |
| `aiguiller` | il lit une règle et trie les arrivants à la main |
| `câbler` | il relie chaque message au script qui l'attend |
| `ranger` | il remet les cases d'une planche dans l'ordre du script |
| `dessiner` | il programme une plume pour repasser sur les pointillés |
| `dépanner` | tout est écrit, une seule case est fausse |
| `compléter` | tout est écrit, sauf une à trois cases vides : il y glisse le bon bloc rond, ou y écrit le bon nombre |
| `assembler` | il remonte un script en pièces détachées (`kit`) |
| `duel` | son script doit battre l'autre à chaque manche |
| `stopper` | il arrête une machine à la main, puis choisit le capteur qui le fait mieux que lui |

- `content/sketch-check.ts` refuse : un lieu qui revient trop tôt, la même façon de jouer deux fois de suite, deux niveaux de même façon avec
  les mêmes blocs, deux blocs nouveaux d'un coup, une mission qui dicte la solution, et une grande scène qui demande un bloc jamais rencontré avant.
- `ui/desk.ts` et `ui/tables.ts` : les tables de jeu qui remplacent l'éditeur. Leur calcul (réponses d'une machine, questions, images d'une planche)
  est dans `engine/tables.ts`, sans écran. `programmer`, `imiter`, `réparer`, `duo`, `régler`, `inventer`, `dessiner`, `dépanner`, `compléter`, `assembler` et `duel` gardent
  `ui/editor.ts`, avec `touch` (tout, l'ordre seulement, les nombres seulement, les cases vides seulement) et `secret` (le script du modèle à imiter). `ui/reel.ts` joue un film
  ou un seul bloc sans quitter l'atelier.
- La règle de chaque façon de jouer est dans `rules.json` (`sketches.games`). Elle s'affiche la première fois, puis avec le bouton « ? ».
- Une zone peut emprunter son dessin à n'importe quelle grande scène (`art`), à la même taille. Aucune image à refaire.
- Un dessin (`path` avec `drawing`) se juge à l'encre : le sens du trait et le point de départ sont libres. Un piège doit pardonner une demi-dalle d'écart.
- Les réponses (`solution_ast`, place d'un piège, clé d'une serrure) ne partent pas dans la page publiée (`shipped`).
- `stage.tracks` : les pistes graduées d'une scène (voir « Pistes graduées »). `grid` n'affiche le repère à deux axes que si le niveau le demande.
- `audio.json` › `words` : les mots qui ont leur propre bruit quand on les dit (« POUM ! »).
- `idea` est l'unique chose à retenir, affichée à la réussite. `punchline` est la chute, `night` éteint la lumière, `hush` repousse un conseil du guide.
- `reveal` est le **dénouement** (voir plus bas) : il remplace la chute et le raté au hasard.
- Ni rang ni points. Une scène déjà réussie ou commencée reste ouverte, même sans ses esquisses.

**Le dénouement : le résultat se voit.** Avec `reveal`, ce que le script a produit, juste ou faux, arrive dans la scène avant le verdict. L'erreur
fait rire et s'explique toute seule. Le calcul est dans `engine/reveal.ts` (`showOf`), la mise en scène dans `ui/reveal.ts`, les répliques dans la
banque (`endings` : `none`, `less`, `near`, `more`), une par erreur et non une pour tout le niveau. Quatre façons :
- `nuée` : autant de pigeons que le héros en annonce. Ceux d'hier arrivent en bonnet de nuit, ceux qu'on oublie viennent piquer le héros (« Le compteur de pigeons »).
- `montage` : autant de roues que Croquis en annonce tombent sur les planches, puis Papi essaie (« L'atelier de skate »).
- `départ` : le train ferme sa porte et s'en va, avec le héros dedans, le nez dans la porte ou sur le pare-brise (« Le dernier métro »).
- `gag` : une petite mise en scène écrite dans la banque, sans une ligne de code. `of` dit ce qu'on regarde : le `nombre` annoncé, un `mot` attendu,
  l'`essai` réussi ou non, ou les `tours` (le nombre d'effets différents, pour les niveaux à inventer). `acts` donne les gestes de chaque résultat :
  `right`, `quiet` (il fallait se taire), `none` (rien dit), `less`, `more`, `wrong`. Un résultat sans gestes prend ceux de `wrong`. Un geste :
  `pluie` et `lance` (des objets, `n` fois ; `"dit"` = le nombre annoncé), `pose`, `va`, `corps` (saute, tremble, aplati, énorme, dort, pompe...),
  `change`, `mot`, `choc`, `poussière`, `fête`, `son`, `attend`. Un tableau dans le tableau : en même temps. `unit` affiche le nombre annoncé,
  jamais le nombre d'objets du décor. `vary` change l'objet selon l'essai (`prop: "cas"`). Dans une invention, une consigne oubliée compte comme un raté.

Les objets sont dessinés en code dans `studio/objects.ts`, déclarés dans `rules.json` › `props`, puis faits par `npm run images -- --manque`.
Un gag appartient à un seul niveau et montre l'erreur elle-même : trop de chaussettes ensevelit Papi, il n'y a pas de gag « pour faire joli ».

Un clic passe à la fin. Avec les animations réduites, seule l'image finale se montre. Le contrôle vérifie qu'avec la solution le dénouement est
juste à chaque essai. Une zone `bare` n'a pas de dessin à elle : un objet de la scène la montre déjà (la porte du train).

**La case volée.** Le Gommeur a effacé une case de chaque scène. Chaque esquisse réussie en redessine un morceau (`ui/stolen.ts`), sur la carte du
verdict et sur la fiche de la scène, où il se moque (`rules.json` › `sketches.erased.taunts`, une phrase par scène, obligatoire).

**Une notion nouvelle arrive par le besoin.** La boucle n'est pas annoncée : l'élève en ressent le manque. Un niveau en étapes (`warmups`) lui fait
faire un geste une fois, puis deux, avec un bloc tout prêt. Avant la dernière étape, le méchant vole ses blocs (`twist`) : il n'en reste qu'un
(`stock`), et il faut refaire le geste quinze fois. C'est là que le bloc nouveau arrive (`new_block`).

- `warmups` : une à trois étapes d'échauffement, chacune avec sa mission, sa solution, ses règles et ses indices. La dernière étape est le niveau
  lui-même. Le bloc nouveau n'est jamais dans la réserve avant elle, et le script de l'étape d'avant est gardé, sauf après un `twist`.
- `stock` : le nombre de blocs que la réserve donne encore à la dernière étape. Le juge n'y est pour rien : le script long réussirait, mais on ne
  peut plus l'écrire.
- Le contrôle du contenu rejoue chaque étape, refuse une réponse qui suffirait déjà pour l'étape suivante et une solution qui ne tient pas dans le
  stock. Un test vérifie que la première boucle d'un album arrive toujours par un niveau en étapes.
- Trois notions arrivent ainsi. La **boucle** (5e, 4e) : le geste une fois, deux fois, puis quinze avec un seul bloc. **« Ajouter à »** (4e,
  « Les beignets de Brutus ») : l'élève fait l'addition lui-même, puis la boîte change tous les jours et son nombre appris par cœur ne tient plus.
  **« Répéter jusqu'à »** (3e, « L'ampoule de l'antenne ») : il compte les barreaux, puis l'ampoule change de place chaque nuit. Un test vérifie
  les trois, et que la réponse de l'étape à la main ne passe plus à la dernière.
- `late` : les blocs qui n'entrent dans la réserve qu'à la dernière étape, avec le pouvoir (le « = » arrive avec le « si … sinon », pas avant).
- **Nouveau pouvoir.** Tout bloc nouveau s'annonce au milieu de l'écran : le bloc, un nom et une phrase (`rules.json` › `sketches.powers`), puis
  « Je le prends ! ». Un bloc sans nom de pouvoir est refusé.

**Jamais un pouvoir à chaque niveau.** Un album se déroule ainsi : on découvre une idée en jouant, le pouvoir arrive, le niveau suivant s'en
sert tout de suite, l'élève le pose lui-même, puis vient la grande scène. Entre deux pouvoirs, des niveaux « respiration » reprennent ce qu'on
sait déjà sous une autre forme. `content/sketch-check.ts` le contrôle (`BREATH`, `FAR`, `VISITS`, `HANDS`) :

- après un pouvoir, le niveau suivant (ou la grande scène) doit s'en servir, et il faut au moins 2 niveaux avant le pouvoir d'après ;
- un seul bloc à poser pour la première fois par niveau, sauf ceux qui n'ont aucun sens l'un sans l'autre (`TEAMS`). Un bloc lu, réglé ou piloté
  à la télécommande ne compte pas comme posé : seuls `programmer`, `imiter`, `duo`, `dessiner`, `inventer` et `duel` font poser les blocs ;
- une grande scène ne fait poser que des blocs que l'élève a déjà posés lui-même dans un niveau ;
- les blocs d'une même famille (`KIN` : « + », « − », « * » ; « = », « > », « < » ; les deux virages ; « ou », « et ») ne font qu'un pouvoir ;
- un décor sert 2 fois au plus dans un album, à 8 niveaux d'écart au moins.

À la télécommande (`piloter`, `poursuivre`, `viser`), la scène s'arrête avec le joueur : seuls les scripts qu'un message vient de réveiller ont le
temps de finir.

**On ne réussit pas au hasard.** Quand une réponse se choisit parmi quelques-unes, une erreur coûte un nouveau départ, différent :

- `détective`, `interroger` (à scripts) : deux enquêtes de suite. Le coupable de la première est tiré au sort, celui de la seconde est la réponse
  du niveau. Les cartes sont remélangées, et l'indice (traces, film, réponses de la machine) est recalculé pour le coupable du moment.
- `aiguiller` : toute la file sans une erreur, sinon elle repart, remélangée. `ranger` : aucun décompte des cases bien placées, et les cases se
  remélangent. `stopper` : un mauvais capteur renvoie au bouton. `calculer` : une réponse à choisir fausse renvoie au premier bloc.
- `repérer` : une erreur explique où regarder, puis renvoie à la première question. Deux questions de suite n'ont jamais la même réponse. `film` montre,
  s'il le faut, ce qui se passait avant : c'est ainsi que la boîte arrive en 4e (sans elle, Croquis oublie le premier nombre).
- `plier` dit pourquoi un pliage est refusé : les blocs reviennent, mais plus loin ; pas autant de fois ; ou rien ne se répète. Sa règle montre un
  petit exemple, avant et après.
- `intrus`, `réparer`, `assembler`, `câbler`, `dépanner`, `viser` et `piège` gardent leurs essais libres : chaque essai se voit dans la scène, et
  c'est ainsi qu'on cherche une panne.

**Les nombres d'une piste restent lisibles.** Ni personnage, ni porte, ni laser devant un nombre, et pas de décor numéroté juste dessous (les places du parking).

## Téléphone

- Un téléphone (tactile, petit côté de 600 px au plus) reçoit la classe `tel` et une mise en page à part, `ui/phone.css`. L'ordinateur
  et la tablette n'en voient rien. Dans les autres feuilles, une règle « écran étroit » doit exclure le téléphone.
- L'encadré de mission s'ajuste seul (`fitText`) : le texte rétrécit un peu, puis défile. `text-size-adjust: 100%` empêche Safari de
  grossir les textes quand le téléphone est couché : ne pas le retirer.
- On y joue toujours couché : `ui/phone.ts` affiche « Tourne ton téléphone », et peut coucher la page si la rotation est bloquée.
- Page couchée par le jeu : le navigateur fait défiler selon le bord du téléphone, donc de travers. `ui/touch.ts` fait défiler et bouge les curseurs à sa place. Il relit les règles `touch-action` des feuilles de style : une nouvelle zone qui défile n'a rien à déclarer.
- Aucun clavier ni menu du système : `ui/pad.ts` fournit le pavé, le clavier et la liste des choix. Un nouveau champ de texte passe par `bigField`, un nouveau menu par `bigChoice`.
- Déplacer un bloc : on l'attrape par toute sa surface visible, même sur une case. Le fond du script et sa poignée le font défiler. Le bloc sous le doigt reste dans la page (classe `ancien`) jusqu'au lâcher, sinon le téléphone coupe le geste.
- Les gestes d'enquête (`ui/gestures.css`) sont mesurés en `rem` ; la construction les multiplie par `--g`, que le téléphone réduit
  quand un mécanisme déborde. Même chose pour `vw` et `vh`, qui passent par `--vw` et `--vh`.
- Toutes les feuilles partagent les mêmes noms de classes : avant d'en créer une, vérifier qu'elle n'existe pas ailleurs.

## L'échelle : lire, compléter, puis écrire

Une nouveauté, ce n'est pas seulement un bloc. C'est aussi un **geste** (glisser un bloc rond dans une case) ou une **idée** (une boîte qui
change dans une boucle). Compter les blocs nouveaux ne suffit donc pas : un niveau peut ne montrer aucun bloc nouveau et demander quand même
trois choses jamais faites. `content/ladder-check.ts` suit ces idées une par une, dans chaque album :

- les blocs qui structurent : la boucle, « répéter jusqu'à », le « si », « demander », la boîte, les messages, un bloc à soi, le virage ;
- les gestes : un bloc rond glissé dans une case, un calcul glissé dans une case, une condition glissée dans un bloc, deux conditions réunies ;
- les montages : un calcul rangé dans une boîte (« mettre [prix] à (réponse) * 4 »), une boîte qui change dans une boucle, un « si » dans une boucle, une boucle dans une boucle, un « si » dans un « si »,
  deux scripts à la fois.

Avant qu'un niveau demande à l'élève d'**écrire seul** une de ces idées (`programmer`, `imiter`, `duo`, `dessiner`, `inventer`, `duel`),
un niveau d'avant la lui a fait **lire** (un script à suivre, à deviner, à jouer à la place de l'ordinateur) et un autre la lui a fait
**compléter** (`compléter`, `régler`, `dépanner`, `réparer`, `assembler`, `plier`, `fabriquer`, `intrus`, `câbler`). Sinon le contrôle
refuse le contenu. Il refuse aussi deux idées écrites pour la première fois dans le même niveau, et une grande scène qui demande une idée
jamais écrite dans un niveau. Seules exceptions : ce qui va forcément ensemble (un « si » et sa condition, un message et ses deux scripts),
les blocs de `rules.sketches.basics`, et les niveaux en étapes, qui amènent eux-mêmes leur idée par le besoin.

En géométrie, même marche : on pivote d'abord à la télécommande, on complète un carré, on corrige un triangle (l'angle dont on tourne
n'est pas l'angle du coin), et seulement ensuite on écrit seul une figure qui n'est pas régulière. Un niveau qui a un but `path` avec
`drawing` montre ses pointillés, quelle que soit sa façon de jouer.

### Les erreurs classiques

Quand un script raté est la solution à un détail près, Croquis dit **pourquoi** c'est une erreur, dans le verdict, avant la phrase du but
manqué : signe oublié (« ajouter à x » positif va toujours à droite), nombre d'arrivée écrit à la place du chemin à faire, angle du coin
au lieu de l'angle dont on pivote, un tour de boucle en trop ou en moins, gauche et droite inversées, x pris pour y, mot tapé à la place du
bloc rond, bons blocs dans le mauvais ordre, bloc sorti de la boucle, une boîte lue à la place d'une autre, « mettre » écrit à la place
d'« ajouter » (la boîte est vidée), signe < ou > à l'envers, nombre limite décalé d'un cran, « si » et « sinon » échangés, « et » pris pour « ou »,
une opération à la place d'une autre, soustraction à l'envers, boîte jamais remise à zéro, résultat jamais annoncé, mauvais message envoyé. Les phrases sont dans `rules.json › mistakes` ; la détection est dans
`engine/mistakes.ts` et vaut pour tous les niveaux et toutes les grandes scènes, sans rien écrire niveau par niveau.

Les solutions ne partent toujours pas avec le jeu : à la fabrication, `slipsOf` calcule les empreintes (illisibles) de chaque variante
fautive, et c'est elles qui voyagent (`slips`, jamais écrit à la main).

Dans le même esprit, le contrôle refuse un personnage tourné vers la gauche dont le script ajoute un nombre négatif à x : on lirait
« ajouter 50 » comme « avancer de 50 ». Il regarde à droite, et il recule.

### Une scène qui tient debout

Un personnage ne s'envole pas le long d'un mur pour tracer un carré. On trace donc toujours **au sol, vu de haut** : les décors marqués
`from_above` dans `rules.json › backdrops` (hall en dalles, terrasse, toit d'immeuble, parking, cour pavée, planche à dessin). Le contrôle
refuse un but `path` avec `drawing` dans un décor vu de côté. Même règle de bon sens pour tout niveau où quelqu'un se déplace librement
vers le haut et vers le bas : soit le décor est vu de haut, soit l'histoire dit pourquoi il monte (un monte-charge, un escalier, une
antenne, un robot qui vole).

Deux niveaux peuvent se suivre dans le même lieu quand le second continue le premier : `sequel: true` sur le second, et `stage.inked`
pour laisser à l'écran ce que le premier a tracé (le carré du logo reste peint pendant qu'on lui ajoute son triangle). Chaque figure a son
histoire à elle : un logo sur un toit, une place de parking, une case de BD sur la planche à dessin, un terrain de jeu dans la cour.

Les quatre derniers décors sont montés sans aucun modèle téléchargé (`studio/places.ts`) : `LABO_MODELES=un-dossier-vide npm run images
-- --manque` suffit pour en ajouter un.

Un niveau ajouté au milieu d'un chapitre ne fait reculer personne : `nextSketch` reprend après le dernier niveau réussi. Le nouveau reste ouvert, pour qui
veut y revenir.

C'est la marche des fiches de cours : je repère, j'observe, je complète, je corrige, puis j'écris. Pour ajouter une idée à un album, écrire
donc au moins trois niveaux, dans cet ordre, et pas dans le même décor ni avec la même façon de jouer.

## Choix pédagogiques

- L'histoire principale reste au programme de la classe, et chaque nouveauté de l'année arrive après quelques scènes de révision.
  Ce qui dépasse le programme va dans un **hors-série** (défi `hors-serie`), facultatif et annoncé comme tel.
  Il ne fait jamais utiliser une notion dont l'échelle n'est montée que l'année d'après : en 5e, aucun hors-série ne modifie une boîte.
- **Niveau visé par classe.** Référence : les « attendus de fin d'année » d'Éduscol (mathématiques, « Écrire, mettre au point, exécuter
  un programme ») et les programmes des cycles 3 et 4. Quand les deux diffèrent, on retient l'année la plus tardive.

  | Classe | Dans l'histoire | Pas encore |
  |---|---|---|
  | 6e | suite d'instructions, déplacements, remettre dans l'ordre | boucle, message, calcul |
  | 5e | « répéter … fois », demander et utiliser la réponse, un calcul | message, « si », modifier une boîte |
  | 4e | « si », « si/sinon », boîtes, réagir à un message (à partir de la scène 4) | « et », « ou », bloc personnalisé |
  | 3e | conditions composées, « répéter jusqu'à », bloc personnalisé, plusieurs scripts | listes |

  Avant la 4e, on *dit* un mot et le décor répond (réaction `said`) : aucun « envoyer à tous ». Les tests vérifient ces limites,
  la longueur des solutions (6e : 5 blocs au plus ; 3e : 9) et que plusieurs bonnes façons d'écrire sont acceptées.
- En 6e, on suppose que l'élève n'a jamais vu Scratch : les conseils (`guide.json`) montrent chaque geste au moment où il sert.

- Une variable est appelée « boîte » dans les textes, comme en classe.
- « réponse » n'est pas la seule boîte : dès que les boîtes sont connues (4e et 3e), des programmes de calcul rangent aussi un résultat, un prix ou un
  total dans une boîte à eux. Un test en exige au moins cinq par album.
- En 6e, aucun repère et aucun nombre négatif : les distances se lisent sur une piste graduée (voir « Pistes graduées »). Le repère complet de Scratch arrive en 5e, une droite graduée après l'autre.
- Chaque mot de spécialité est expliqué dans la scène où il apparaît (`new_words`), puis rangé dans un lexique.
- Le premier rappel est gratuit, les suivants coûtent des points de rang. Aucun ne donne la réponse du verrou (vérifié).
- Dès la 5e, la plupart des scènes sont jouées avec plusieurs valeurs : écrire la réponse « en dur » ne suffit pas.

## Règles du bac à sable

- Un personnage est un point (ses pieds). `avancer`, `ajouter à x/y` et `glisser` touchent tout ce qui est sur le trajet ;
  `aller à` se téléporte.
- Une porte ou une machine `on` est fermée ou active. Une zone `hazard` allumée arrête la scène avec `blocked_text`.
- Pour un évènement, seule la première réaction dont les conditions sont remplies se joue. Les effets retardés passent
  avant les scripts du même instant.
- Chaque tour de boucle et chaque déplacement dure un `tick`. Les textes se comparent sans majuscules, accents ni ponctuation.
- `par_block_count` compte les chapeaux et les blocs empilés, pas les blocs posés dans une case ni les scripts verrouillés.
- Garde-fous : durée maximale de la scène, nombre de blocs joués (`max_steps`), chaîne de messages ou d'appels qui se renvoient
  l'un l'autre (`message_depth`), division par 0. Chacun a son explication dans `rules.json` (`notices`).
- Une boucle qui tourne encore à la fin n'est pas une faute si tous les buts sont atteints.
- `solution_ast` sert à la vérification : la construction le retire.

## Règles du jeu

- Une case vide ou un atelier sans bloc empêche le lancement, sans compter comme un essai. Relancer le même script raté non plus.
- Le verrou ne s'ouvre qu'une fois les indices utiles lus ; une mauvaise réponse répétée ne compte qu'une fois.
- Les quatre arcs sont ouverts dès le départ ; dans un arc, les scènes s'ouvrent l'une après l'autre.
- L'enquête d'une scène déjà réussie peut être passée, mais ne donne alors aucun succès d'enquête.
- Rejouer garde toujours le meilleur résultat. Le rang d'un arc est la moyenne de ses scènes.
- La sauvegarde n'expire jamais. Un champ abîmé reprend sa valeur de départ sans entraîner les autres.

## Défis, récompenses, atelier libre, album sombre

- **Défis** (`challenges` de chaque scène) : une scène réussie se rejoue avec une contrainte. Un défi ne change jamais le rang.
- **Récompenses** : toutes s'obtiennent en jouant un seul album, car un élève joue surtout celui de sa classe (testé).
- **Atelier libre** : douze planches au plus, gardées dans la partie, même après « Tout recommencer ». Quand le jeu est ouvert sans
  serveur, le navigateur refuse d'enregistrer l'image : le bouton passe par l'impression, donc le PDF.
- **Album sombre** (`noir` d'un arc, seulement en 3e) : `erased` dit combien de coups de gomme portent les personnages à chaque scène,
  `crosses` les planches que le Gommeur traverse, `visits` son rythme dans l'atelier. Un bloc gommé reste dans le script : il faut
  cliquer dessus avant de lancer. Ni la note ni les essais n'en dépendent, et il ne vient pas pendant un défi.
