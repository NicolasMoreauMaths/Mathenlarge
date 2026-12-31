import { test } from "node:test";
import assert from "node:assert/strict";
import * as E from "../src/colle/enigmes.ts";
import { DEPARTS_SOLEIL, premier } from "../src/colle/enigmes.ts";
import { agitation, bruitDe, cibles } from "../src/colle/reflexes.ts";
import { aides, annonce, bilan, CACHETTES, erreurCalcul, indices, lignes, objectifs, papier, phrase, pourquoiFaux, pourquoiVu, rateeCadenas, rateeCompter, rateeSecret, rateeTrousse, reponseSecret, ratees, recouvert, regle, VUS } from "../src/colle/textes.ts";
import type { NomPapier } from "../src/colle/textes.ts";

const hasard = (g: number) => () => (g = (g * 16807) % 2147483647) / 2147483647, N = 200, tous = Array.from({ length: N }, (_, i) => E.tirer(hasard(i * 7919 + 11))), CACHES: E.NomCache[] = [1, 2, 3];

test("la punition : de 1 à 20, cela fait 210, et la réponse a toujours trois chiffres", () => { assert.equal(E.somme(20), 210); assert.equal(E.somme(100), 5050); for (const n of E.FINS) { assert.equal(n % 2, 0); assert.equal(E.chiffres(n).length, 3); let s = 0; for (let i = 1; i <= n; i++) s += i; assert.equal(E.somme(n), s); } });
test("les cachettes : les trois exemples du scénario", () => {
  const s1: E.Suite = { g: "double", a: 3, seuil: 100 }, s2: E.Suite = { g: "moins", a: 60, pas: 9, seuil: 0 }, s3: E.Suite = { g: "grandit", a: 3, seuil: 100 };
  assert.deepEqual(E.debut(s1), [3, 6, 12, 24]); assert.deepEqual(E.debut(s2), [60, 51, 42, 33]); assert.deepEqual(E.debut(s3), [3, 6, 12, 21]); assert.deepEqual([4, 5, 6, 7, 8].map((i) => E.nombre(s3, i)), [33, 48, 66, 87, 111]);
  assert.deepEqual([s1, s2, s3].map(E.arrivee), [3, 4, 5]); assert.equal(E.nombre(s2, 7), -3); assert.equal(E.piege(s1), 7); assert.equal(E.piege(s3), 3);
  assert.equal(CACHETTES[1][E.bonne(1, { suite: s1, fermee: 4 })]!.nom, "Le grand casier vide"); assert.ok(CACHETTES[2][E.bonne(2, { suite: s2, fermee: 4 })]!.nom.startsWith("La réserve")); assert.ok(CACHETTES[3][E.bonne(3, { suite: s3, fermee: 4 })]!.nom.startsWith("Le coin lecture"));
});
test("les cachettes : une seule bonne à chaque fois, la plus éloignée que l'on peut atteindre", () => {
  for (const t of tous) for (const n of CACHES) { const c = t.caches[n], A = E.arrivee(c.suite), b = E.bonne(n, c); assert.ok(b >= 0); assert.equal(E.ouvertes(n, c).filter((i) => E.issue(n, c, i) === "sauf").length, 1); assert.ok(E.ouvertes(n, c).some((i) => E.issue(n, c, i) === "loin")); assert.ok(E.ouvertes(n, c).some((i) => E.issue(n, c, i) === "pres")); assert.ok(E.COUTS[n][b]! < A); const p = E.piege(c.suite); if (p !== null) { const faux = E.ouvertes(n, c).filter((i) => E.COUTS[n][i]! < p).sort((x, y) => E.COUTS[n][y]! - E.COUTS[n][x]!)[0]; assert.notEqual(faux, b); } }
  for (const t of tous) assert.deepEqual(E.debut(t.caches[1].suite).slice(0, 3), E.debut(t.caches[3].suite).slice(0, 3), "les trois premiers nombres sont les mêmes");
});
test("après avoir été vu : une autre cachette s'ouvre, les nombres et la bonne réponse changent", () => {
  tous.slice(0, 60).forEach((t, i) => { const h = hasard(i * 31 + 7); for (const n of CACHES) { let c = t.caches[n]; for (let k = 0; k < 8; k++) { const l = E.ouvertes(n, c).filter((x) => x !== E.bonne(n, c)), vue = l[k % l.length]!, a = E.autreCache(h, n, c, vue); assert.ok(a.suite); assert.equal(a.fermee, vue); assert.notEqual(E.bonne(n, a), E.bonne(n, c)); assert.ok(E.bonne(n, a) >= 0); assert.notDeepEqual(a.suite, c.suite); c = a; } } });
});
test("les neuf trousses : trois contre trois puis une contre une trouve toujours la lourde", () => {
  for (let L = 0; L < 9; L++) { const p1 = { g: [0, 1, 2], d: [3, 4, 5], r: E.peser(L, [0, 1, 2], [3, 4, 5]) }, g = E.restent([p1]); assert.equal(g.length, 3); const p2 = { g: [g[0]!], d: [g[1]!], r: E.peser(L, [g[0]!], [g[1]!]) }; assert.deepEqual(E.restent([p1, p2]), [L]); }
  assert.equal(E.peser(2, [2], [3, 4]), 1);
});
test("le sac : un jeton de plus que de couleurs, et jamais de chance avec moins", () => { for (const t of tous) { const n = E.assez(t.sac), h = hasard(t.lourde + 5); assert.equal(n, t.sac.jetons.length + 1); assert.equal(new Set(E.piocher(h, t.sac, n - 1)).size, n - 1); assert.ok(new Set(E.piocher(h, t.sac, n)).size < n); assert.equal(new Set(t.sac.jetons.map((j) => j.n)).size, t.sac.jetons.length); } });
test("le nombre secret : couper en deux gagne toujours en sept essais, et il ne se contredit jamais", () => {
  const joue = (choix: (b: number, h: number) => number) => { const l: number[] = []; for (;;) { const { bas, haut } = E.repondre(l); l.push(choix(bas, haut)); if (E.repondre(l).r.at(-1) === "juste") return l.length; if (l.length > 100) return 101; } };
  assert.equal(joue((b, h) => Math.floor((b + h) / 2)), E.ESSAIS); assert.ok(joue((b) => b) > E.ESSAIS); const h = hasard(77);
  for (let i = 0; i < 300; i++) { const l = Array.from({ length: 7 }, () => 1 + Math.floor(h() * 100)), { r } = E.repondre(l); assert.ok(Array.from({ length: 100 }, (_, x) => x + 1).some((x) => l.every((y, j) => (r[j] === "juste" ? x === y : r[j] === "grand" ? x > y : x < y))), l.join()); }
});
test("le duel : laisser un multiple de 4 gagne toujours, et il profite de la moindre erreur", () => {
  const h = hasard(5); for (let i = 0; i < 100; i++) { let r = E.CRAIES; for (;;) { r -= r % 4; if (!r) break; const c = E.coup(h, r); assert.ok(c >= 1 && c <= 3 && c <= r); r -= c; assert.ok(r > 0); } }
  for (let r = 1; r < 22; r++) if (r % 4) assert.equal((r - E.coup(h, r)) % 4, 0);
});
test("à toi de compter : une seule réponse, qui tombe pile sur 100 au quatrième coup, même dans une partie commencée avant", () => {
  assert.deepEqual(E.solutions({ depart: 12 }), [22]); assert.deepEqual(E.compteDe({ depart: 12 }, 22), [12, 34, 56, 78, 100]); for (const d of [3, 4, 5, 6, 7, 8]) assert.equal(E.solutions({ depart: d }).length, 1); for (const t of tous) assert.equal(E.solutions(t.compte).length, 1);
  const t = { ...tous[0]!, compte: { depart: 12 } }; assert.match(rateeCompter(t, 25), /partais de 0/); assert.match(rateeCompter(t, 20), /manque 8/); assert.match(rateeCompter(t, 30), /32 de trop/);
});
test("les trois mots : seule la B12 en a exactement un faux, et un autre lieu va avec les trois", () => { assert.ok(E.motsBons([{ g: "ni", a: "cdi", b: "gymnase" }, { g: "ou", a: "cdi", b: "cantine" }, { g: "ou", a: "cantine", b: "classe" }])); assert.ok(E.TRIOS.length > 20); for (const t of tous) { assert.ok(E.motsBons(t.mots)); assert.deepEqual(E.LIEUX.filter((l) => E.faux(t.mots, l) === 1), ["classe"]); } });
test("une partie abîmée est refusée", () => { for (const t of tous) assert.ok(E.tirageValide(JSON.parse(JSON.stringify(t)))); for (const x of [null, {}, { ...tous[0], fin: 21 }, { ...tous[0], lourde: 12 }, { ...tous[0], mots: [] }]) assert.ok(!E.tirageValide(x)); });
test("les textes : tout est écrit, trois indices courts, aucune réponse dans les indices, personne n'est accordé", () => {
  for (const e of E.ETAPES) assert.ok(objectifs[e]);
  for (const t of tous.slice(0, 40)) {
    const I = indices(t); for (const [e, l] of Object.entries(I)) { assert.equal(l.length, 3, e); for (const x of l) { assert.ok(x.length < 190, x); assert.ok(!/[×=]/.test(x), x); } }
    assert.ok(!I.punition!.join(" ").includes(String(E.somme(t.fin)))); assert.equal(bilan(t).length, 10); for (const b of bilan(t)) assert.ok(!/undefined|NaN|null/.test(b.html), b.html);
    for (const n of ["billet", "punition", "carton", "sac", "registre", "mots"] as NomPapier[]) { const p = papier(n, t); assert.ok(p.titre && p.html && !/undefined|NaN|null/.test(p.html), n); }
    for (const n of CACHES) assert.ok(annonce(n, t.caches[n].suite).includes(n === 2 ? "zéro" : String(t.caches[n].suite.seuil)));
  }
  const tout = [...Object.values(lignes).flat().map((l) => l.t), ...Object.values(ratees), ...Object.values(aides).map((a) => a.titre + a.clavier + (a.doigt ?? "")), ...VUS, recouvert, ...Object.values(objectifs)].join(" "); assert.ok(!/\b(obligé|prêt|caché|perdu|seul(?!e)\b(?! (nombre|coup)))\b/.test(tout.replaceAll("Il n'est plus seul", "").replaceAll("Un seul.", "")), "accord"); assert.ok(phrase({ g: "ni", a: "cdi", b: "gymnase" }) === "Je ne suis ni au CDI, ni au gymnase.");
});

test("1, 2, 3, soleil : on peut toujours avancer entre deux nombres premiers, et il y a de faux amis", () => {
  assert.deepEqual(Array.from({ length: 32 }, (_, i) => i).filter(premier), [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]); for (const d of DEPARTS_SOLEIL) { const l = Array.from({ length: 16 }, (_, i) => d + i); assert.ok(!premier(d) && l.filter(premier).length >= 2, String(d)); for (const n of l) assert.ok(!(premier(n) && premier(n + 1))); }
});
test("les réflexes : une main qui tient son téléphone ne s'entend pas, une main qui bouge s'entend", () => {
  assert.equal(bruitDe(agitation(4, .25), .3), 0); assert.ok(bruitDe(agitation(60, 2), .3) > 1); assert.ok(bruitDe(agitation(25, 1), 1.4) < bruitDe(agitation(25, 1), .3), "en bus, il est moins sévère");
  for (const doigt of [true, false]) for (let i = 0; i < 200; i++) { const l = cibles(Math.random, { titre: "", genre: "suite", n: 5, temps: 1 }, doigt); assert.equal(new Set(l.map((c) => c.lettre)).size, 5); for (const c of l) assert.ok(c.x >= .2 && c.x <= .8 && c.y >= .3 && c.y <= .75); assert.ok(!l.some((c) => "ZQSDW".includes(c.lettre)), "jamais une touche pour marcher"); }
});

test("quand il trouve l'élève : le tableau dit ce qui s'est passé et l'erreur probable, jamais la règle", () => {
  const D: E.Suite = { g: "double", a: 2, seuil: 100 }, G: E.Suite = { g: "grandit", a: 3, seuil: 100 }, M: E.Suite = { g: "moins", a: 60, pas: 9, seuil: 0 }, juste = (s: E.Suite) => Array.from({ length: E.arrivee(s) }, (_, i) => E.nombre(s, 4 + i));
  for (const s of [D, G, M]) for (const [r, c] of [["pres", 1], ["loin", -1], ["loin", 5]] as const) { const t = pourquoiVu(r, s, c, juste(s)); assert.ok(!t.includes(regle(s)) && !/undefined|NaN|null/.test(t) && t.length < 330, t); }
  for (const s of [D, G, M]) for (let i = 0; i < E.arrivee(s); i++) for (const x of [-9, 3, 40, 77, 300]) { const mes = Array.from({ length: i }, (_, k) => E.nombre(s, 4 + k)); const t = pourquoiFaux(s, i, [...mes, x]); assert.ok(!t.includes(regle(s)) && !/undefined|NaN|null/.test(t) && t.length < 330, t); }
  assert.match(pourquoiFaux(D, 0, [24]), /encore ajouté 8/); assert.match(pourquoiFaux(G, 0, [42]), /doublé/); assert.match(pourquoiFaux(M, 3, [24, 15, 6, 3]), /signe/); assert.match(pourquoiFaux(D, 1, [32, 62]), /seulement dans ce calcul/);
});
test("nombres faux : l'échec dit l'erreur, la bonne cachette fait avancer et montre la règle", () => {
  const D: E.Suite = { g: "double", a: 2, seuil: 100 }, t = pourquoiVu("loin", D, -1, [24, 32, 40, 48, 56, 64, 72, 80, 88, 96, 104]); assert.match(t, /n° 3, et tu l'attendais au n° 11/); assert.ok(!/étaient justes : il arrivait/.test(t));
  assert.match(pourquoiVu("pres", D, 1, [32, 64, 130]), /seulement dans ce calcul/); { const u = pourquoiVu("pres", D, 1, [32, 64, 130]); assert.ok(!/n° 3, et/.test(u) && /plus loin/.test(u) && u.length < 400); }
  const e = erreurCalcul(D, [32, 64, 130]); assert.ok(e.html.includes(regle(D)) && e.html.includes("<b>128</b>") && e.html.includes("<b>130</b>")); assert.match(e.html, /bon nombre de coups/); for (const r of ["bouge", "bruit", "traine"] as const) assert.ok(!/nombres (sont|étaient)/.test(pourquoiVu(r, D, 2, [24])));
});
test("les trousses : ouvrir trop tôt est dit autrement que rater une déduction", () => {
  const p1 = { g: [0, 1, 2], d: [3, 4, 5], r: -1 as const }; assert.match(rateeTrousse([p1], 7), /trousse 8 n'était pas la bonne/); assert.match(rateeTrousse([p1], 1), /3 trousses pouvaient/); assert.match(rateeTrousse([], 1), /Sans pesée, 9/);
});
test("le carnet : la liste s'arrête quand il arrive, et une seule liste est juste", () => { for (const t of tous) for (const n of CACHES) { const s = t.caches[n].suite, N = E.arrivee(s), l = Array.from({ length: N }, (_, i) => E.nombre(s, 4 + i)); assert.equal(E.premierFaux(s, l), -1); assert.ok(E.arrive(s, l.at(-1)) && !E.arrive(s, l.at(-2))); assert.equal(E.premierFaux(s, [...l.slice(0, -1), l.at(-1)! + 1]), N - 1); } });
test("le sac change après une erreur : le nombre de couleurs n'est plus le même", () => { const h = hasard(9); for (const t of tous) { let c = t.sac; for (let k = 0; k < 4; k++) { const a = E.autreSac(h, c); assert.notEqual(a.jetons.length, c.jetons.length); assert.ok(E.tirageValide({ ...t, sac: a })); c = a; } } });
test("1, 2, 3, soleil : il compte de deux en deux, jamais premier au départ, avec de quoi avancer", () => { for (const d of DEPARTS_SOLEIL) { const t = { soleil: d }; let n = E.premierSoleil(t); assert.ok(n % 2 && !premier(n)); let libres = 0, stops = 0; for (let i = 0; i < 12; i++) { if (premier(n)) stops++; else libres++; n = E.suivantSoleil(n, t); assert.ok(n < 100); } assert.ok(libres >= 5 && stops >= 3, `${d} ${libres} ${stops}`); } });
test("le nombre secret et le cadenas : les erreurs sont expliquées sans ambiguïté", () => { assert.equal(reponseSecret("grand", 50), "Plus grand que 50."); assert.match(rateeSecret([50, 60, 70, 80, 90, 95, 97]), /restait encore/); assert.match(rateeSecret([50, 60, 60, 80, 90, 95, 97]), /essai 60 n'avait éliminé aucun/); assert.match(rateeCadenas(20, 420), /deux fois/); assert.match(rateeCadenas(20, 21), /une seule paire/); assert.match(rateeCadenas(20, 190), /oublié 20/); });
test("le duel : trois manches, chacune gagnable en laissant un multiple de 4", () => { for (const m of E.MANCHES) assert.ok(m % 4); });
