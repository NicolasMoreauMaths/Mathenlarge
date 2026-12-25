// Bibliothèques externes réunies en un seul fichier (lib/bibliotheques.js) :
// npx esbuild outils/bibliotheques.js --bundle --format=esm --minify --banner:js='var lastValidCoord;' --outfile=lib/bibliotheques.js
// (la bannière répare un oubli de PathFinding.js, qui utilise cette variable sans la déclarer)
export {Application,Assets,Container,Sprite,Graphics,Text,Texture,Mesh,Geometry,Shader,GlProgram,UniformGroup,Rectangle,loadTextures,MeshRope,MeshGeometry,MeshPlane,TilingSprite,RenderTexture,ParticleContainer,Particle,DisplacementFilter,BlurFilter,AlphaFilter,ColorMatrixFilter,FillGradient} from 'pixi.js';
export {GodrayFilter} from 'pixi-filters/godray';export {ShockwaveFilter} from 'pixi-filters/shockwave';export {GlowFilter} from 'pixi-filters/glow'; // effets : rayons de soleil, onde de choc, halo
import 'pixi.js/unsafe-eval'; // pour les navigateurs qui interdisent l'évaluation de code
export {Story} from 'inkjs';
export {default as PF} from 'pathfinding';
