// Bibliothèques externes réunies en un seul fichier (lib/bibliotheques.js) :
// npx esbuild outils/bibliotheques.js --bundle --format=esm --minify --splitting --chunk-names=[name] --outdir=lib
export * from 'three';
export {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
export {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
// Le même décodeur en JavaScript pur, pour les navigateurs où WebAssembly est interdit.
export {MeshoptDecoder as MeshoptSecours} from '../node_modules/meshoptimizer/meshopt_decoder_reference.js';
export {clone as cloner} from 'three/examples/jsm/utils/SkeletonUtils.js';
export {ImprovedNoise} from 'three/examples/jsm/math/ImprovedNoise.js';
export {EffectComposer,RenderPass,EffectPass,BloomEffect,VignetteEffect,SMAAEffect,ToneMappingEffect,ToneMappingMode,Effect,EffectAttribute,GodRaysEffect,BlendFunction} from 'postprocessing';
// Chargé à la demande : seulement en qualité belle.
export const chargerEffets=()=>import('./effets.js');
export {Story} from 'inkjs';
export {default as nipplejs} from 'nipplejs';
