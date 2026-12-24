// Fabrique toutes les images du jeu :  TRAVAIL=/dossier/des/kits node atelier/images.mjs [monstres|decor|marche|route|reserve|objets|lots|pieces]
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
import { ouvrir, png, TRAVAIL } from './lib.mjs';
const ICI = path.dirname(new URL(import.meta.url).pathname), SORTIE = path.join(ICI, '../images'), TMP = path.join(TRAVAIL, 'rendus');
fs.mkdirSync(TMP, { recursive: true }); fs.mkdirSync(SORTIE, { recursive: true });
const quoi = process.argv[2];
const { page, fermer } = await ouvrir(); await page.addScriptTag({ path: path.join(ICI, 'decor.js') });
const ecrire = (n, d) => fs.writeFileSync(path.join(TMP, n + '.png'), png(d));
const rendre = async (n, f, ...a) => ecrire(n, await page.evaluate(([f, a]) => window[f](...a), [f, a]));

if (!quoi || quoi === 'monstres') {
  // Une ligne par animation : attend, mange, non, danse, marche (12 images par ligne)
  const N = 12, anims = [['Idle', N], ['Bite_InPlace', N], ['No', N], ['Dance', N], ['Walk', N]];
  for (const m of ['Yeti', 'Cactus', 'Cyclops', 'Ghost', 'GreenDemon', 'Demon', 'Alien', 'Tree']) {
    const im = await page.evaluate(([m, anims]) => planche(m, { anims, taille: 180 }), [m, anims]);
    im.forEach((d, i) => ecrire(`m-${m}-${String(i).padStart(2, '0')}`, d));
  }
  const im = await page.evaluate(([a]) => planche('Skull', { anims: a, taille: 230, chef: true }), [[['Idle', N], ['Bite_InPlace', N], ['Yes', N], ['No', N]]]);
  im.forEach((d, i) => ecrire(`m-Chef-${String(i).padStart(2, '0')}`, d));
}
if (!quoi || quoi === 'decor') {
  await rendre('d-salle-pc', 'fondSalle', 2000, 760, true); await rendre('d-table-pc', 'tableSalle', 2000, 760, true);
  await rendre('d-salle-tel', 'fondSalle', 1200, 930, false); await rendre('d-table-tel', 'tableSalle', 1200, 930, false);
  await rendre('d-plan', 'planTravail', 1500, 1100);
}
if (!quoi || quoi === 'marche') {
  await rendre('d-marche-pc', 'fondMarche', 2000, 760, true); await rendre('d-marche-tel', 'fondMarche', 1200, 930, false);
  await rendre('d-table-marche-pc', 'tableSalle', 2000, 760, true, true); await rendre('d-table-marche-tel', 'tableSalle', 1200, 930, false, true);
}
if (!quoi || quoi === 'route') {
  await rendre('d-route-pc', 'fondRoute', 2000, 760, true); await rendre('d-route-tel', 'fondRoute', 1200, 930, false);
  await rendre('d-table-route-pc', 'bordRoute', 2000, 760, true); await rendre('d-table-route-tel', 'bordRoute', 1200, 930, false);
  await rendre('d-ruban-route', 'ruban', 720, 120, false); await rendre('d-ruban-carte', 'ruban', 720, 120, true);
  const O = {
    'outil-route-divise': [['@route', 0, 0, .1, .95, 0, 0], ['pizza-cutter', .1, .5, .35, 2.2, 0, 0, -.6]],
    'outil-route-fois': [['@route', 0, 0, .1, .95, 0, 0], ['rollingPin', .05, .24, .1, 1.9, 0, .35]],
    'outil-route-assemble': [['@bout', -.36, 0, .28, .95], ['@bout', .36, 0, .28, .95], ['honey', 0, .1, -.32, 1.9]],
    'outil-route-retire': [['@bout', -.4, 0, .1, .95], ['@bout', .3, .3, .1, .7, 0, 0, .25], ['cooking-spatula', .62, .3, .16, 1.5, 0, -.3, .25]],
    'charrette': [['@charrette', 0, 0, 0, 1.9, 0, -1.25], ['pot-stew', .1, .86, 0, 1.35], ['pumpkin-basic', -.52, .86, .1, 1.1]],
  };
  for (const [n, p] of Object.entries(O)) await rendre('o-' + n, 'objet', p, n === 'charrette' ? { l: 900, h: 760, cam: [0, 1.25, 4.4], vise: [0, .6, 0], fov: 30, sol: false } : { l: 720, h: 600, vise: [0, .26, 0], fov: 27 });
}
if (!quoi || quoi === 'reserve') {
  await rendre('d-reserve-pc', 'fondReserve', 2000, 760, true); await rendre('d-reserve-tel', 'fondReserve', 1200, 930, false);
  await rendre('d-table-reserve-pc', 'tableSalle', 2000, 760, true, false, 0x1f6f6b); await rendre('d-table-reserve-tel', 'tableSalle', 1200, 930, false, false, 0x1f6f6b);
  const O = { 'tampon-oui': [['@oui', 0, 0, 0, 1.12]], 'tampon-non': [['@non', 0, 0, 0, 1.12]],
    'plat-cuisson': [['pot', 0, 0, 0, 1.5], ['pumpkin-basic', -.16, .42, .1, .95], ['pumpkin-basic', .2, .4, -.06, .9, 0, 1]] };
  for (const [n, p] of Object.entries(O)) await rendre('o-' + n, 'objet', p, { l: 720, h: 600, vise: [0, n[0] === 't' ? .34 : .3, 0], fov: 28 });
}
if (!quoi || quoi === 'lots') {
  const pile = (x, z, n) => Array.from({ length: n }, (_, i) => ['@piece', x + (i % 2) * .02, .03 + i * .06, z, 1, 0, i]);
  const O = {
    'plat-citrouilles': [['@citrouilles', 0, 0, 0, .8, 0, -.25]], 'plat-carottes': [['@carottes', 0, 0, 0, .8, 0, -.25]], 'plat-champignons': [['@champignons', 0, 0, 0, .8, 0, -.25]],
    'plat-betterave': [['barrel', -.12, 0, -.05, 1.15, 0, -.5], ['beet', .5, .02, .42, 1.7, 0, 0, -.25], ['beet', .72, .02, .2, 1.5, 0, 1, .2]],
    'outil-marche-fois': [['@charrette', 0, 0, 0, 1.3, 0, -.6], ['pumpkin-basic', -.02, .42, .02, .85], ['pumpkin', .24, .42, -.12, .75]],
    'outil-marche-divise': [['@balance', 0, 0, 0, .95, 0, -.25]],
    'outil-marche-assemble': [['@panier', 0, -.1, 0, .78, 0, -.4], ['cabbage', -.17, .26, .1, .95], ['pumpkin-basic', .17, .28, -.02, .95]],
    'outil-marche-retire': [['@cagette', -.14, 0, -.1, .72, 0, -.25], ['pumpkin-basic', -.3, .1, -.12, .85], ['pumpkin-basic', .62, 0, .42, .85, 0, 1]],
    'part-pieces': [...pile(-.3, 0, 3), ...pile(.12, -.18, 5), ...pile(.2, .28, 2), ['@piece', -.12, .03, .36, 1], ['@piece', .58, .03, .12, 1]],
  };
  for (const [n, p] of Object.entries(O)) await rendre('o-' + n, 'objet', p, { l: 720, h: 600, vise: [0, n === 'outil-marche-divise' ? .5 : .26, 0], fov: n === 'outil-marche-divise' ? 31 : 27 });
}
if (!quoi || quoi === 'objets') {
  const O = {
    'plat-ragout': [['pot-stew', 0, 0, 0, 1.45]],
    'plat-soupe': [['bowl-soup', 0, 0, 0, 2.05]],
    'plat-donuts': [['plate-rectangle', 0, 0, 0, 1.55], ['donut-sprinkles', -.36, .08, .12, 1.6], ['donut-chocolate', .33, .08, .16, 1.6, 0, 1], ['donut-sprinkles', .02, .08, -.24, 1.6, 0, 2.2], ['donut-chocolate', 0, .33, .06, 1.6, 0, .4]],
    'plat-jus': [['mug', -.36, 0, .1, 1.7, 0, -.5], ['@jus', -.36, .46, .1, .2], ['mug', .4, 0, -.1, 1.7, 0, -.5], ['@jus', .4, .46, -.1, .2]],
    'outil-fois': [['pot', 0, 0, 0, 1.25], ['cooking-spoon', .22, .42, -.02, 1.35, 0, .5, -1.05], ['pumpkin-basic', -.62, 0, .3, .8], ['mushroom', .6, 0, .42, 2]],
    'outil-divise': [['cutting-board', 0, 0, 0, 1.55, 0, Math.PI / 2], ['cooking-knife-chopping', .02, .14, .05, 1.75, 0, -.45]],
    'outil-assemble': [['bowl', 0, 0, 0, 2], ['whisk', .32, .5, -.05, 1.6, 0, .3, -.95]],
    'outil-retire': [['plate-deep', 0, 0, 0, 1.25], ['cooking-spoon', .1, .3, .05, 1.7, 0, .35, -.42]],
    'part-ragout': [['plate-dinner', 0, 0, 0, 1.15]], 'part-soupe': [['bowl-broth', 0, 0, 0, 1.75]],
    'part-donuts': [['plate', 0, 0, 0, 1.15], ['donut-sprinkles', -.18, .05, .05, 1.5], ['donut-chocolate', .2, .05, .1, 1.5, 0, 1]], 'part-jus': [['mug', -.05, 0, 0, 1.9, 0, -.5], ['@jus', -.05, .51, 0, .22]],
    'assiette': [['plate', 0, 0, 0, 1.15], ['utensil-fork', -.72, .02, .05, 1.1, 0, 0], ['utensil-knife', .72, .02, .05, 1.1]],
  };
  for (const [n, p] of Object.entries(O)) await rendre('o-' + n, 'objet', p, { l: 720, h: 600, vise: [0, .26, 0], fov: 27 });
}
if (!quoi || quoi === 'pieces') {
  const P = { orange: { couleur: 0xe8701a }, violet: { couleur: 0x6a45b5 }, vert: { couleur: 0x2f9e5b }, bois: { couleur: 0xa9785a, bois: true }, enseigne: { couleur: 0x8a5a42, bois: true, clous: true }, sombre: { couleur: 0x3a2b52 } };
  for (const [n, o] of Object.entries(P)) await rendre('p-' + n, 'panneau', n === 'enseigne' ? 640 : 480, n === 'enseigne' ? 400 : 200, o);
}
await fermer();
execFileSync('python3', [path.join(ICI, 'assembler.py'), TMP, SORTIE, path.join(TRAVAIL, 'dl')], { stdio: 'inherit' });
