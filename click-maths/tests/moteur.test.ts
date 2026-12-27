import assert from "node:assert/strict";
import { test } from "node:test";
import { calculer, remplir } from "../src/engine/formule.ts";
import { dessinerFleches, ecrireFleches, lireFleches } from "../src/engine/fleches.ts";
import { generateur } from "../src/engine/hasard.ts";
import { completer, depuisCode, versCode } from "../src/engine/sauvegarde.ts";
import { contenu, copie, nouveauJeu, taper } from "./outils.ts";

test("formules : calculs, conditions, listes et textes à trous", () => {
  assert.equal(calculer("2 + 3 * 4"), 14);
  assert.equal(calculer("a > 2 et b != ''", { a: 3, b: "x" }), true);
  assert.deepEqual(calculer("[n * n pour n dans 1..4 si n % 2 = 0]"), [4, 16]);
  assert.equal(remplir("{x} + {y}", { x: 2, y: 5 }), "2 + 5");
  assert.throws(() => calculer("2 +"));
  assert.throws(() => calculer("inconnue(1)"));
});

test("chaque question a une bonne réponse que le jeu accepte", () => {
  const { questions, juger } = nouveauJeu(), rng = generateur(7);
  for (const theme of contenu.questions) for (const niveau of [0, 1, 2]) {
    const modeles = questions.questionsDe(theme.id, niveau);
    assert.ok(modeles.length, `${theme.id} : aucune question au niveau ${niveau}`);
    for (const m of modeles) for (let i = 0; i < 40; i++) {
      const q = questions.poser(m, niveau, rng), r = juger(taper(q.reponse), q.reponse, q.enonce);
      if (/^\d+e|^\d\.\d*e/.test(q.reponse) || typeof r === "object") continue; // écriture scientifique : testée plus bas
      assert.equal(r, true, `${theme.id} / ${m.id} : « ${q.enonce} » refuse ${q.reponse}`);
      assert.ok(q.methode.length, `${theme.id} / ${m.id} : pas de méthode`);
    }
  }
});

test("juger : juste, faux, ou une remarque qui ne compte pas comme une erreur", () => {
  const { juger } = nouveauJeu();
  assert.equal(juger("2,5", "2.5", ""), true);
  assert.equal(juger("−3", "-3", ""), true);
  assert.equal(juger("7", "8", ""), false);
  assert.deepEqual(juger("6/8", "3/4", ""), { remarque: "simplifie" });
  assert.deepEqual(juger("0,75", "3/4", ""), { remarque: "en_fraction" });
  assert.equal(juger("2^3", "pow:2:3", ""), true);
  assert.equal(juger("12 cm²", "12", "Aire (en cm²)"), true);
  assert.equal(typeof juger("12 cm", "12", "Aire (en cm²)"), "object");
});

test("un achat : trois bonnes réponses, l'erreur se rattrape sans repartir de zéro", () => {
  const { partie, defis } = nouveauJeu(3), i = partie.ordre.find(partie.deLaClasse)!;
  partie.gagner(1000);
  const avant = partie.s.pts, prix = partie.prix(i), d = defis.commencer("achat", i);
  const juste = () => defis.repondre(d, taper(d.question.reponse)) as any;
  assert.equal(juste().suite, "encore"); defis.poser(d);
  assert.equal((defis.repondre(d, null) as any).suite, "rattrapage"); defis.poser(d);
  assert.equal(juste().suite, "rattrapee"); assert.equal(d.reussies, 1); defis.poser(d);
  assert.equal(juste().suite, "encore"); defis.poser(d);
  assert.equal(juste().suite, "gagne");
  assert.equal(partie.s.own[i], 1); assert.equal(partie.s.pts, avant - prix);
  assert.equal(partie.s.ko, 1); assert.equal(partie.s.ok, 4);
});

test("défi du jour : 4 bonnes réponses sur 5 suffisent, la série de jours avance", () => {
  const { partie, defis, horloge } = nouveauJeu(5);
  const faire = () => {
    const d = defis.commencer("jour");
    for (let k = 0; ; k++) { const r = defis.repondre(d, k ? taper(d.question.reponse) : null) as any; if (r.suite === "terminer") break; defis.poser(d); }
    return defis.terminer(d) as any;
  };
  assert.deepEqual([faire().reussi, partie.s.streak], [true, 1]);
  horloge.ms += 24 * 3600e3; faire(); assert.equal(partie.s.streak, 2);
  horloge.ms += 72 * 3600e3; faire(); assert.equal(partie.s.streak, 1);
});

test("brevet réussi : classe suivante, étoiles, puis redoublement possible", () => {
  const { partie, defis } = nouveauJeu(9, "6e");
  assert.equal(partie.brevetOuvert(), false);
  for (const i of partie.ordre.filter(partie.deLaClasse)) partie.s.own[i] = 5;
  assert.equal(partie.brevetOuvert(), true);
  const d = defis.commencer("brevet");
  for (;;) { const r = defis.repondre(d, taper(d.question.reponse)) as any; if (r.suite === "terminer") break; defis.poser(d); }
  assert.equal((defis.terminer(d) as any).reussi, true);
  assert.equal(partie.peutRedoubler(), true);
  const { classe, etoiles } = partie.passer();
  assert.equal(contenu.classes[classe!]!.id, "5e"); assert.equal(partie.s.stars, etoiles);
  assert.ok(partie.s.own.every((n) => n === 0));
});

test("sauvegardes : une ancienne partie est reprise, un code abîmé est refusé", () => {
  const { partie, horloge } = nouveauJeu();
  const vieille = { t: horloge.ms - 1000, pts: 500, tot: 900, own: [3, 2, 1], ok: 12, ko: 3, stars: 1 };
  assert.deepEqual(partie.reprendre(vieille), { migree: true });
  assert.equal(partie.s.pts, 500); assert.equal(partie.s.own.length, contenu.ameliorations.length); assert.deepEqual(partie.s.own.slice(0, 4), [3, 2, 1, 0]);
  partie.s.nom = "Zoé 🎉";
  assert.deepEqual(depuisCode(versCode(partie.s), contenu, horloge.ms), partie.s);
  assert.throws(() => depuisCode("n'importe quoi", contenu, horloge.ms));
  assert.equal(completer({ pts: "bidon", own: null, lvl: 99 }, contenu, 1).lvl, null);
  assert.equal(copie(completer({ pts: "bidon" }, contenu, 1)).pts, 0);
});

test("post-it : une erreur se refait avec une question du même type, puis disparaît", () => {
  for (let graine = 1; graine <= 12; graine++) {
    const { partie, defis } = nouveauJeu(graine), [i, j] = partie.ordre.filter(partie.deLaClasse) as [number, number];
    for (const place of [i, j]) defis.repondre(defis.commencer("achat", place), null);
    assert.deepEqual(defis.aRefaire(), [1, 0], "la plus ancienne d'abord");
    const ancienne = partie.s.mist[1]!, own = [...partie.s.own], d = defis.commencer("revoir", 1);
    assert.equal(d.place, i); assert.equal(d.question.type, ancienne.ty); assert.notEqual(d.question.enonce, ancienne.q);
    assert.deepEqual(defis.repondre(d, null), { juste: false, suite: "rattrapage", deuxiemeErreur: true });
    assert.equal(partie.s.mist.length, 2, "ratée encore : le post-it reste, sans en ajouter un"); defis.poser(d);
    assert.equal(d.question.type, ancienne.ty);
    assert.deepEqual(defis.repondre(d, taper(d.question.reponse)), { juste: true, suite: "gagne", restent: 1 });
    assert.ok(!partie.s.mist.includes(ancienne)); assert.deepEqual(partie.s.own, own);
  }
});

test("post-it : les erreurs des anciennes parties se refont aussi", () => {
  const { partie, defis } = nouveauJeu(2, "5e"), notion = partie.A[partie.ordre.find(partie.deLaClasse)!]!.notion;
  const { mist } = completer({ mist: [{ t: "Notion disparue", q: "1 + 1", a: "2" }, { t: notion, q: "2 + 2", a: "4", i: 999, n: 0 }] }, contenu, 1);
  partie.s.mist = mist;
  assert.deepEqual(defis.aRefaire(), [1]);
  const d = defis.commencer("revoir", 1);
  assert.equal(partie.A[d.place]!.notion, notion); assert.equal(partie.A[d.place]!.classe, "5e");
  defis.repondre(d, taper(d.question.reponse)); assert.deepEqual(defis.aRefaire(), []); assert.equal(partie.s.mist.length, 1);
});

test("variété : jamais deux fois de suite le même type de question, même d'un achat à l'autre", () => {
  const nom = (d: { question: { type: string } }) => d.question.type.split(":")[0]!;
  for (const { id: classe } of contenu.classes) {
    const { partie, defis } = nouveauJeu(4, classe);
    for (const i of partie.ordre.filter(partie.deLaClasse)) {
      partie.s.pts = 1e15;
      const types: string[] = [], enonces: string[] = [];
      for (let achat = 0; achat < 12; achat++) {
        const d = defis.commencer("achat", i);
        for (;;) {
          types.push(nom(d)); enonces.push(d.question.enonce);
          if ((defis.repondre(d, taper(d.question.reponse)) as any).suite !== "encore") break;
          defis.poser(d);
        }
      }
      assert.equal(types.length, 36);
      for (let k = 1; k < types.length; k++) {
        assert.ok(!types.slice(Math.max(0, k - 2), k).includes(types[k]!), `${partie.A[i]!.id} : « ${types[k]} » revient trop vite`);
        assert.ok(!enonces.slice(Math.max(0, k - 5), k).includes(enonces[k]!), `${partie.A[i]!.id} : même énoncé « ${enonces[k]} »`);
      }
    }
  }
});

test("variété : après une erreur, le rattrapage garde le même type", () => {
  const { partie, defis } = nouveauJeu(6), d = defis.commencer("achat", partie.ordre.find(partie.deLaClasse)!), type = d.question.type;
  defis.repondre(d, null); defis.poser(d); assert.equal(d.question.type, type);
  defis.repondre(d, taper(d.question.reponse)); defis.poser(d); assert.notEqual(d.question.type.split(":")[0], type.split(":")[0]);
});

test("variété : au brevet, chaque amélioration de la classe passe une fois avant de revenir", () => {
  const { partie, defis } = nouveauJeu(8), d = defis.commencer("brevet"), n = partie.ordre.filter(partie.deLaClasse).length;
  while (defis.repondre(d, taper(d.question.reponse)) && d.posees < d.total) defis.poser(d);
  const debut = d.places.slice(0, n); assert.equal(new Set(debut).size, debut.length);
});

test("méthode des flèches : terme entouré avec son signe, opération de chaque côté, ligne vide supprimée", () => {
  const l = ecrireFleches(["3x [[+7]] = 22", "[[3]]x = 15", "x = 5"], ["−7", "÷3"]), html = dessinerFleches(l)!;
  assert.deepEqual(lireFleches(l)!.map((x) => x.op), ["", "−7", "÷3"]);
  assert.match(html, /<b class="ent">\+7<\/b>/);
  assert.equal(html.match(/−7<\/span>/g)!.length, 2);
  assert.equal(lireFleches(ecrireFleches(["x [[+2]] = 5", "x = 3", "x = 3"], ["−2", ""]))!.length, 2);
  assert.equal(dessinerFleches("On calcule."), null);
});
test("toute équation est expliquée avec des flèches, et une ancienne sauvegarde garde ses corrections", () => {
  const { questions } = nouveauJeu(), rng = generateur(4);
  for (const theme of ["4e-equations", "3e-equations"]) for (const niveau of [0, 1, 2]) for (const q of questions.questionsDe(theme, niveau)) {
    if (q.id !== "carre") assert.ok(questions.poser(q, niveau, rng).methode.some((l) => lireFleches(l)), `${theme} / ${q.id}`);
  }
  const s = completer({ mist: [{ t: "Équations", q: "x + 3 = 5", a: "2", m: ["On enlève 3 des deux côtés : x = 2."] }] }, contenu, 0);
  assert.equal(s.mist[0]!.m![0], "On enlève 3 des deux côtés : x = 2.");
});
