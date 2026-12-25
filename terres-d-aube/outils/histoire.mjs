// Transforme contenu/histoire.ink en contenu/histoire.json. Usage : node outils/histoire.mjs
import fs from 'fs';import {Compiler} from 'inkjs/full';
const d=new URL('../contenu/',import.meta.url).pathname;const c=new Compiler(fs.readFileSync(d+'histoire.ink','utf8'),{errorHandler:(m,t)=>console.log(m)});
fs.writeFileSync(d+'histoire.json',c.Compile().ToJson().replace(/^\uFEFF/,''));console.log('histoire.json écrit');
