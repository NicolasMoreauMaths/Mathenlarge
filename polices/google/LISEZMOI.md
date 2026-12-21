# Polices hébergées sur le site

Ces fichiers sont des copies des polices auparavant chargées chez Google Fonts.
Elles sont servies par mathenlarge.fr : aucune requête ne part vers Google
quand un élève ouvre une page, et le texte garde sa police hors connexion.

- `*.css` : une feuille par ancienne adresse `fonts.googleapis.com/css2?…`
- `fichiers/` : les fichiers de police (.woff2), alphabets latin, grec, maths et symboles
- `index.json` : correspondance adresse Google → feuille locale

Tout est produit par `scripts/polices_locales.py`. Pour une nouvelle page qui
contient encore un lien Google Fonts, il suffit de relancer :

    python3 scripts/polices_locales.py

## Licences

Les polices du catalogue Google Fonts sont des polices libres, publiées pour la
plupart sous SIL Open Font License 1.1 (quelques-unes sous Apache 2.0 ou Ubuntu
Font Licence). Ces licences autorisent la copie et la redistribution, y compris
sur un site web. La licence de chaque police est consultable sur sa fiche :
https://fonts.google.com/
