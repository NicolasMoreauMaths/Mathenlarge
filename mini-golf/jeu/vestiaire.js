// Ce que l'élève peut porter, et comment il le gagne : des étoiles (réglages justes) ou un succès. Rien au hasard, rien à acheter.
// m : [modèle, taille, demi-tour] ; e : étoiles à réunir, tous parcours confondus ; s : succès à obtenir. Ni e ni s : offert.
export const PERSOS = {
  b: { nom: 'Sweat rouge' }, c: { nom: 'Manette' }, e: { nom: 'Tout en violet' }, f: { nom: 'Veste verte' },
  k: { nom: 'Bûcheron', e: 5 }, m: { nom: 'Explorateur', e: 10 }, q: { nom: 'Agent secret', e: 18 }, g: { nom: 'Robot rouge', s: 'dixieme' }, d: { nom: 'Mannequin', s: 'barriere' }, r: { nom: 'Ninja', s: 'slalom' }, l: { nom: 'Zombie', s: 'effort' }, i: { nom: 'Savant', s: 'indice' }, h: { nom: 'Robot violet', s: 'angles' }, o: { nom: 'Gobelin', s: 'fantomes' }, p: { nom: 'Pirate', s: 'final' }
};
export const BALLES = {
  rouge: { nom: 'Rouge', m: ['golf-ball-red'] }, bleue: { nom: 'Bleue', m: ['golf-ball-blue'], cache: true }, orange: { nom: 'Orange', m: ['bal-orange', 1], e: 3 }, pasteque: { nom: 'Pastèque', m: ['bal-watermelon', 1.02], e: 8 }, citrouille: { nom: 'Citrouille', m: ['bal-pumpkin', 1.1], e: 15 }, coco: { nom: 'Noix de coco', m: ['bal-coconut', 1], s: 'jour' }, chou: { nom: 'Chou', m: ['bal-cabbage', 1.05], s: 'encore' }, tomate: { nom: 'Tomate', m: ['bal-tomato', 1], s: 'deux' }, boulet: { nom: 'Boulet', m: ['mer-cannon-ball', 1], s: 'final' }
};
export const TRACES = { simple: { nom: 'Simple' }, neige: { nom: 'Neige', e: 6 }, etoiles: { nom: 'Étoiles', e: 12 }, confettis: { nom: 'Confettis', s: 'un' }, magie: { nom: 'Magie', s: 'fantomes' }, neon: { nom: 'Néon', s: 'final' } };
export const DRAPEAUX = { rouge: { nom: 'Rouge', m: ['golf-flag-red', 1.7] }, vert: { nom: 'Vert', m: ['golf-flag-green', 1.7], e: 2 }, chateau: { nom: 'Château', m: ['fort-flag-wide', 2, Math.PI / 2], e: 9 }, fanion: { nom: 'Fanion', m: ['fort-flag-pennant', 2, Math.PI / 2], s: 'dixieme' }, pirate: { nom: 'Pirate', m: ['mer-flag-pirate-high', .56, Math.PI], s: 'final' } };
export const RAYONS = { perso: ['Golfeur', PERSOS], balle: ['Balle', BALLES], trace: ['Traînée', TRACES], drapeau: ['Drapeau', DRAPEAUX] };
