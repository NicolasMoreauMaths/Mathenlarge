# Semaine des maths 2027 : le calque « piraté »

Essais : aucune page du site ne mène à ce dossier.

- `calque.js`, `calque.css` : le calque. Il se pose par-dessus la page et ne modifie rien dessous.
- `images/`, `polices/` : l'ombre, ses yeux, l'ampoule, la lampe, les traces, la police abîmée (`licences.txt`).
- `essai/fabriquer.js` : fabrique la page d'essai, avec une copie figée de l'accueil sans aucun script du site.

      node semaine-maths/essai/fabriquer.js <dossier de sortie>

Règle à garder : l'image se déforme, mais sa luminosité ne clignote jamais (épilepsie). Si l'élève a coupé
les animations sur son appareil, le calque s'installe sans secousse.

# L'énigme du reflet à plusieurs

- `trois-ecrans.html` : les trois écrans côte à côte, sans Internet. Sert aussi de plan B si le réseau bloque.
- `equipe/index.html` : la vraie version, un écran par élève (équipes de 2 ou 3, code de 5 lettres), avec un test de la connexion.
- `equipe/monde.js` : tirages et trajet de la lumière. `salon.js` : le partage entre les écrans. `partie.js` : l'écran d'un joueur.
- Base Firebase : « tiroir-aux-fiches » (celle de WikiMatières), pour ne jamais toucher aux devoirs. La règle est dans
  `wikimatieres-firestore.rules`, à recopier en entier dans la console Firebase.

Tests (dépôt servi en local, émulateur Firestore lancé avec `wikimatieres-firestore.rules`, projet `demo-equipes`) :

    node semaine-maths/equipe/tests/monde.js
    node semaine-maths/equipe/tests/regle.js <port de l'émulateur>
    node semaine-maths/equipe/tests/jouer.js http://127.0.0.1:<port du site> [port de l'émulateur]

Règles à garder : on cherche la trace truquée, jamais une personne ; l'ordinateur truque aussi ; chacun peut refuser sa mission.
Aucun nom ni message libre ne part en ligne. Ne pas montrer avant la fin qui est le pirate.
