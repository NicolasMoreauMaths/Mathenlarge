# Stockfish (moteur d'échecs du club)

Fichiers du paquet npm `stockfish.js` 10.0.2 (Stockfish 10 compilé pour le navigateur
par Niklas Fiekas, celui qu'utilise lichess.org), hébergés ici pour que `jeu_echecs.html`
fonctionne hors ligne et même si le filtre de l'établissement bloque les sites externes.

- `stockfish.wasm.js` + `stockfish.wasm` : version WebAssembly (navigateurs récents) ;
- `stockfish.js` : version de secours pour les navigateurs sans WebAssembly.

Licence : GNU GPL v3 (voir `COPYING.txt`). Code source :
https://github.com/niklasf/stockfish.js et https://github.com/official-stockfish/Stockfish
