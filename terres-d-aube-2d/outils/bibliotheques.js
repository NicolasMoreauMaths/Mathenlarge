// Bibliothèques externes réunies en un seul fichier (lib/bibliotheques.js) :
// npx esbuild outils/bibliotheques.js --bundle --format=esm --minify --banner:js='var lastValidCoord;' --outfile=lib/bibliotheques.js
// (la bannière répare un oubli de PathFinding.js, qui utilise cette variable sans la déclarer)
export {Application,Assets,Container,Sprite,Graphics,Text,Texture,Mesh,Geometry,Shader,GlProgram,UniformGroup,Rectangle,loadTextures} from 'pixi.js';
import 'pixi.js/unsafe-eval'; // pour les navigateurs qui interdisent l'évaluation de code
export {Story} from 'inkjs';
export {default as PF} from 'pathfinding';
