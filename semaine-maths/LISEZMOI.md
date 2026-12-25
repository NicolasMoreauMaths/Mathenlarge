# Semaine des maths 2027 : le calque « piraté »

Essai, pas en ligne : aucune page du site ne charge ce dossier.

- `calque.js`, `calque.css` : le calque. Il se pose par-dessus la page et ne modifie rien dessous.
- `images/`, `polices/` : l'ombre, ses yeux, l'ampoule, la lampe, les traces, la police abîmée (`licences.txt`).
- `essai/fabriquer.js` : fabrique la page d'essai, avec une copie figée de l'accueil sans aucun script du site.

      node semaine-maths/essai/fabriquer.js <dossier de sortie>

Règle à garder : l'image se déforme, mais sa luminosité ne clignote jamais (épilepsie). Si l'élève a coupé
les animations sur son appareil, le calque s'installe sans secousse.
