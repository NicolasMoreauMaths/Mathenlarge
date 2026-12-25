// Qui porte quoi : [couleur, saturation d'origine gardée]
export const ALIX={gain:{hair:1.25,hairback:1.1},couleurs:{hair:['#c98a6a',0],hairback:['#c98a6a',0],eyeiris:['#a8c88a',.0],facebrow:['#a06a55',.2],faceeyeline:['#6a4238',.2],faceeyelash:['#6a4238',.2]}};
export const CORPS_ALIX={cacher:['face','facebrow','facemouth','eyeiris','eyehighlight','eyewhite','faceeyelash','faceeyeline','hair'],couleurs:{tops:['#eeb04a',.0],bottoms:['#8094c0',0]}};
export const INES={cacher:['accessory','eyeextra'],gain:{hair:1.0,hairback:.95},couleurs:{hair:['#6b4038',0],hairback:['#7a4a40',0],eyeiris:['#b98a5a',0],facebrow:['#7a4a40',.2],faceeyeline:['#4a2c28',.3],faceeyelash:['#4a2c28',.3],tops:['#ffffff',1],bottoms:['#5a5f78',0]}};
export const SAM={couleurs:{tops:['#dfe6f4',.6],hair:['#ffffff',.55],eyeiris:['#ffffff',.75],facebrow:['#ffffff',.6]}};
const CORPS={cacher:CORPS_ALIX.cacher};
export const NOE={gain:{hairback:.8},couleurs:{hairback:['#7a5236',0],facebrow:['#5a3a28',.2],faceeyeline:['#4a2c22',.3],faceeyelash:['#4a2c22',.3],eyeiris:['#c08a55',0]}};
export const CORPS_NOE={...CORPS,couleurs:{tops:['#7fb0a0',0],bottoms:['#7a86a8',0]}};
export const MADO={cacher:['eyeextra'],gain:{hair:1,hairback:1.1},couleurs:{hair:['#dcd6dc',0],hairback:['#c8c2ca',0],eyeiris:['#9ab0b8',.1],facebrow:['#9a949c',0],faceeyeline:['#5a4448',.2],faceeyelash:['#5a4448',.2]}};
