// La déco payante et ses bonus, les sauvegardes d'avant, la vitesse qui reste, et la calculatrice du comptable.
import assert from "node:assert/strict";
import { test } from "node:test";
import { accountsOf, autoOrders } from "../src/engine/automation.ts";
import { ledger } from "../src/engine/dashboard.ts";
import { campaignOf, cafeOf, changeCafe, changeSettings, openCafe, openGame, playDay, startGame, submitAudit } from "../src/engine/session.ts";
import { FORMAT, SAVE_KEY, loadGame, newSave, saveGame } from "../src/engine/storage.ts";
import type { RunState, Save } from "../src/schemas/index.ts";
import { evaluate, newCalc, press, pretty } from "../src/ui/calculator.ts";
import { calm, day, engine, near, plenty } from "./helpers.ts";

const items = engine.content.decor.items, item = (id: string) => items.find((x) => x.id === id)!;
const store = (text: string | null) => ({ getItem: (k: string) => (k === SAVE_KEY ? text : null), setItem() {}, removeItem() {} });
/** Un café où la déco est ouverte, avec de quoi acheter */
const rich = (save: Save = newSave(), id = "quartier"): Save => { const s = openCafe(engine, save, id, "deco"); return { ...s, run: { ...s.run!, cash: 2000, path: null } }; };
const turn = (save: Save, more: Partial<Parameters<typeof playDay>[2]> = {}) => { const d = engine.defaultDecisions(save.run!); return playDay(engine, save, { ...d, orders: autoOrders(engine, save.run!, d, 110), ...more }).save; };

test("chaque objet a un prix raisonnable et un bonus qui aide : sept objets, cinq sortes de bonus", () => {
  assert.equal(items.length, 7); assert.equal(new Set(items.map((x) => x.effect.type)).size, 5);
  for (const x of items) { assert.ok(x.price >= 5 && x.price <= 40, `${x.id} : ${x.price} €`); assert.ok(x.because.length > 10); }
  assert.ok(items.reduce((t, x) => t + x.price, 0) <= engine.content.scenarios.find((s) => s.id === "quartier")!.starting_cash, "toute la déco coûte moins que la caisse de départ du premier café");
});
test("acheter un objet : payé une fois avec la caisse, compté dans les achats du jour, à soi pour toujours et installé", () => {
  let s = rich(); const cash = s.run!.cash, d = engine.defaultDecisions(s.run!);
  assert.equal(engine.quote(s.run!, { ...d, buy_decor: ["neon"] }).upgradesCost, item("neon").price);
  s = playDay(engine, s, { ...d, buy_decor: ["neon"], off_menu: [...engine.scenarioOf(s.run!).recipes] }).save; const r = s.run!.history[0]!;
  assert.equal(r.upgrades_cost, item("neon").price); near(s.run!.cash, cash - item("neon").price - r.fixed_costs + (s.run!.cash - r.cash)); assert.deepEqual(s.cafe!.owned, ["neon"]); assert.deepEqual(s.cafe!.items, ["neon"]); assert.deepEqual(s.run!.decor, ["neon"]);
  assert.match(engine.checkDecisions(s.run!, { ...engine.defaultDecisions(s.run!), buy_decor: ["neon"] }).join(), /déjà acheté/);
  assert.match(engine.checkDecisions(s.run!, { ...engine.defaultDecisions(s.run!), buy_decor: ["chat", "chat"] }).join(), /deux fois/);
  assert.match(engine.checkDecisions({ ...s.run!, cash: -30 }, { ...engine.defaultDecisions(s.run!), buy_decor: ["chat"] }).join(), /Pas assez d'argent/);
  assert.equal(engine.summarize(s.run!).upgradesCost, item("neon").price); // un investissement, compté dans le bénéfice net
});
test("les pourboires sont comptés partout : dans le carnet et dans les comptes de la gérante, recettes − coûts = bénéfice", () => {
  let s = turn(rich(), { buy_decor: ["bocal"] }); s = turn({ ...s, run: { ...s.run!, pending_audit: null } });
  const h = s.run!.history, a = accountsOf({ ...s.run!, accounts: { from: 1, to: 2, tries: 0 } })!; assert.ok(h.every((d) => d.tips > 0));
  near(a.revenue - a.costs, a.profit); near(a.tips, h[0]!.tips + h[1]!.tips); near(a.costs, h.reduce((t, d) => t + d.used_cost + d.wasted_cost + d.fixed_costs + d.fine, 0));
  for (const d of ledger(engine, s.run!)) near(d.revenue - d.costs, d.profit);
});
test("le bonus suit l'objet : rangé, il s'arrête ; dans un autre café, il compte aussi ; au kiosque, jamais", () => {
  let s = turn(turn(rich(), { buy_decor: ["neon"] }), { buy_decor: ["bocal"] }); assert.deepEqual(s.run!.decor, ["neon", "bocal"]);
  s = changeCafe(engine, s, { items: ["bocal"] }); assert.deepEqual(s.run!.decor, ["bocal"]); assert.deepEqual(s.cafe!.owned, ["neon", "bocal"]);
  s = changeCafe(engine, s, { items: ["bocal", "neon", "chat"] }); assert.deepEqual(s.run!.decor, ["bocal", "neon"]); // le chat n'est pas acheté
  const other = openCafe(engine, s, "rush", "autre"); assert.deepEqual(other.run!.decor, ["bocal", "neon"]); assert.equal(campaignOf(engine, other, "quartier")!.run.day, 3);
  const kiosk = startGame(engine, s, "inflation", "k"); assert.deepEqual(kiosk.run!.decor, []);
  assert.match(engine.checkDecisions(kiosk.run!, { ...engine.defaultDecisions(kiosk.run!), buy_decor: ["chat"] }).join(), /pas encore ouverte/);
  assert.deepEqual(openGame(engine, kiosk, "quartier", "campaign").run!.decor, ["bocal", "neon"]);
});
test("la même journée, avec et sans objet : plus de clients, des pourboires, des clients plus patients, une réputation qui monte", () => {
  const e = calm(), base = e.startRun("rush", "meme"), stock = { orders: Object.fromEntries(e.usedIngredients(base).map((id) => [id, 60])) }, play = (decor: string[]) => day(e, { ...base, cash: 90000, decor }, stock).history[0]!;
  const none = play([]), neon = play(["neon"]), both = play(["neon", "guirlande"]);
  near(neon.customers / none.customers, 1.05, 0.012); near(both.customers / none.customers, 1.05 * 1.03, 0.012);
  const tips = play(["plantes", "bocal"]); assert.equal(none.tips, 0); near(tips.tips, tips.revenue * 0.05); near(tips.profit, none.profit + tips.tips); near(tips.cash, none.cash + tips.tips);
  const books = play(["bibliotheque"]); assert.ok(none.lost_queue > 0, "il faut une file pour mesurer la patience"); assert.ok(books.lost_queue < none.lost_queue && books.sold > none.sold, `${books.lost_queue} repartis au lieu de ${none.lost_queue}`);
  assert.equal(e.patienceOf({ ...base, decor: ["bibliotheque"] }), e.scenarioOf(base).service.patience_minutes + 3);
  assert.equal(play(["chat"]).reputation, none.reputation + 2);
});
test("un seul objet par matin, au prix du café où l'on est", () => {
  const s = rich(), d = engine.defaultDecisions(s.run!);
  assert.match(engine.checkDecisions(s.run!, { ...d, buy_decor: ["neon", "chat"] }).join(), /Un seul objet/); assert.deepEqual(engine.checkDecisions(s.run!, { ...d, buy_decor: ["neon"] }), []);
  for (const sc of engine.content.scenarios.filter((x) => !x.prologue)) { const r = engine.startRun(sc.id, "prix"); assert.equal(engine.decorPrice(r, "neon"), (item("neon").price * sc.decor_price_percent) / 100); for (const x of items) assert.ok(Number.isInteger(engine.decorPrice(r, x.id)), `${sc.id} ${x.id}`); }
});
test("la fiche d'un objet dit ce qu'il a rapporté : la même somme que l'écart entre deux parties, avec et sans lui", () => {
  const e = calm(), base = { ...e.startRun("quartier", "fiche"), path: null, cash: 9000 }, orders = plenty(e, base);
  const run = (decor: string[]) => { let s: RunState = { ...base, decor }; for (let i = 0; i < 6; i++) { s = e.stepDay(s, { ...e.defaultDecisions(s), orders }, e.dayRng(s)); s = { ...s, pending_audit: null }; } return s; };
  const none = run([]), earned = (s: RunState) => s.history.reduce((t, d) => t + d.revenue + d.tips - d.used_cost, 0);
  for (const id of ["plantes", "bocal", "guirlande", "neon", "chat"]) { const s = run([id]), x = s.decor_log[id]!; assert.equal(x.days, 6); assert.equal(x.cost, 0); assert.ok(x.gain > 0); assert.ok(Math.abs(x.gain - (earned(s) - earned(none))) < 12, `${id} : ${x.gain} noté, ${earned(s) - earned(none)} mesuré`); }
  assert.deepEqual(none.decor_log, {});
  const away = { ...e.defaultDecisions(base), off_menu: [...e.scenarioOf(base).recipes] }, idle = e.stepDay({ ...base, decor: ["neon", "plantes"] }, away, e.dayRng(base)); assert.equal(idle.decor_log.neon!.gain, 0); assert.equal(idle.decor_log.plantes!.gain, 0);
});
test("le rang juge la gestion : la déco y compte jusqu'à un plafond, et ne fait jamais perdre un rang quand elle a rapporté", () => {
  const s: RunState = { ...openCafe(engine, newSave(), "quartier", "rang").run!, decor: ["neon"] }, plain = engine.summarize({ ...s, history: turn(rich()).run!.history }), cap = plain.decorCap;
  assert.equal(cap, 36); const at = (gain: number, cost: number) => { const m = engine.summarize({ ...s, decor_log: { neon: { cost, days: 3, gain, points: 0 } } }); return m.netProfit - m.rankProfit; };
  assert.equal(at(20, 28), 0); assert.equal(at(28 + cap, 28), 0); assert.equal(at(28 + cap + 10, 28), 10);
});
test("ce qu'on montre avant l'achat est proche de ce que l'objet rapporte vraiment", () => {
  const e = calm(), base = { ...e.startRun("quartier", "avant"), path: null, cash: 9000 }, d = { ...e.defaultDecisions(base), orders: plenty(e, base) };
  for (const id of ["plantes", "guirlande", "neon"]) { const guess = e.decorEstimate(base, d, id).day, real = e.stepDay(base, { ...d, buy_decor: [id] }, e.dayRng(base)).decor_log[id]!; assert.equal(real.cost, item(id).price); assert.ok(guess > 0 && Math.abs(guess - real.gain) < 0.25 * guess, `${id} : ${guess} annoncé, ${real.gain} rapporté`); }
  assert.ok(e.decorEstimate(base, d, "chat").rise > 0); assert.ok(e.decorEstimate(base, d, "diplome").audit > 0); assert.equal(e.decorEstimate(base, d, "diplome").day, 0);
});
test("le diplôme encadré : le comptable double la prime, pour une bonne réponse seulement", () => {
  const e = calm((c) => { for (const s of c.scenarios) { s.audit_days = [1]; s.audits = ["marge_article"]; } });
  const after = (decor: string[], right: boolean) => { const s = openCafe(e, newSave(), "quartier", "prime"), one = playDay(e, { ...s, run: { ...s.run!, decor, cash: 5000 } }, { ...e.defaultDecisions(s.run!), orders: plenty(e, s.run!) }).save, a = one.run!.pending_audit!; return submitAudit(e, { ...one, cafe: null, run: { ...one.run!, decor } }, right ? a.answer.value : a.answer.value + 5).result.reward.cash; };
  const plain = after([], true); assert.ok(plain > 0); near(after(["diplome"], true), plain * 2); assert.equal(after(["diplome"], false), 0);
});
test("une sauvegarde d'avant : les objets offerts ou gagnés par un succès sont gardés sans payer, avec leur bonus ; la partie en cours et le kiosque fini aussi", () => {
  const cafe = openCafe(engine, newSave(), "quartier", "vieux"), old = JSON.parse(JSON.stringify(turn(cafe))) as Record<string, any>;
  delete old.format; delete old.run.decor; delete old.run.decor_log; delete old.settings.pace; delete old.cafe; old.profile.achievements = ["confident"]; old.cafe = { name: "Chez moi", floor: "parquet", walls: "nuit", counter: "bois", furniture: "bistrot", items: ["guirlande", "chat"] };
  for (const d of old.run.history) delete d.tips;
  const s = loadGame(store(JSON.stringify(old)), engine);
  assert.equal(s.format, FORMAT); assert.deepEqual([...s.cafe!.owned].sort(), ["chat", "guirlande", "plantes"]); assert.deepEqual(s.cafe!.items, ["guirlande", "chat"]); assert.deepEqual(s.run!.decor, ["guirlande", "chat"]); assert.equal(s.cafe!.name, "Chez moi");
  assert.equal(s.run!.day, 2); assert.equal(s.run!.cash, old.run.cash); assert.equal(s.settings.pace, 1); assert.equal(s.run!.history[0]!.tips, 0); assert.equal(campaignOf(engine, s, "quartier")!.stage, "cafe");
  assert.deepEqual(loadGame(store(JSON.stringify(s)), engine), s, "une fois mise à jour, elle ne change plus");
  // Le kiosque d'avant, fini sans café commencé : le premier café choisi ouvre tout de suite avec son argent, et les suivants passent par leur kiosque
  const egg = { ...JSON.parse(JSON.stringify(newSave())), profile: { ...newSave().profile, prologue_done: true, nest_egg: 143.5 } }; delete egg.format;
  let e = loadGame(store(JSON.stringify(egg)), engine); assert.deepEqual(e.cafe?.owned.sort(), ["guirlande", "plantes"]);
  e = startGame(engine, e, "inflation", "a"); assert.equal(e.run!.scenario_id, "inflation"); assert.equal(e.run!.nest_egg, 143.5); assert.equal(e.profile.nest_egg, 0);
  e = startGame(engine, e, "rush", "b"); assert.equal(e.run!.scenario_id, "kiosque_rush");
  // Un kiosque d'avant en cours : il devient le début de l'histoire du café du quartier ; rejoué à côté de ce café, il disparaît
  const k = startGame(engine, newSave(), "quartier", "kk"), stand = JSON.parse(JSON.stringify(turn(k))); delete stand.format;
  assert.equal(campaignOf(engine, loadGame(store(JSON.stringify(stand)), engine), "quartier")!.stage, "kiosk");
  const two = { ...JSON.parse(JSON.stringify(turn(cafe))), aside: [stand.run] }; delete two.format; const t = loadGame(store(JSON.stringify(two)), engine);
  assert.deepEqual(t.aside, []); assert.equal(campaignOf(engine, t, "quartier")!.stage, "cafe");
  // Une sauvegarde abîmée garde quand même le profil, les réglages et la déco
  const broken = loadGame(store(JSON.stringify({ ...old, run: { n: 1 } })), engine); assert.deepEqual(broken.profile.achievements, ["confident"]); assert.equal(broken.run, null); assert.ok(broken.cafe!.owned.includes("chat"));
});
test("la vitesse choisie est un réglage : elle reste d'un jour à l'autre et d'une histoire à l'autre, et s'enregistre", () => {
  assert.equal(newSave().settings.pace, 1);
  let s = changeSettings(openCafe(engine, newSave(), "quartier", "v"), { pace: 4 }); s = turn(turn(s)); assert.equal(s.settings.pace, 4);
  s = startGame(engine, s, "rush", "w"); assert.equal(s.settings.pace, 4);
  const box = new Map<string, string>(); saveGame({ getItem: (k) => box.get(k) ?? null, setItem: (k, v) => void box.set(k, v), removeItem: (k) => void box.delete(k) }, s);
  assert.equal(loadGame(store(box.get(SAVE_KEY)!), engine).settings.pace, 4);
  const odd = JSON.parse(box.get(SAVE_KEY)!); odd.settings.pace = 3; assert.equal(loadGame(store(JSON.stringify(odd)), engine).settings.pace, 1, "une vitesse inconnue revient à ×1, sans perdre la partie"); 
});
test("la calculatrice : le calcul entier, les priorités, la virgule, la touche effacer", () => {
  const type = (keys: string, from = newCalc()) => [...keys].reduce((c, k) => press(c, k), from);
  let c = type("2+3×4"); assert.equal(c.expr, "2+3×4"); assert.equal(pretty(c.expr), "2 + 3 × 4"); assert.equal(c.result, ""); c = press(c, "="); assert.equal(c.result, "14"); assert.equal(c.expr, "2+3×4", "le calcul reste affiché avec son résultat");
  assert.equal(type("(2+3)×4=").result, "20"); assert.equal(type("2,5−0,4=").result, "2,1"); assert.equal(type("0,1+0,2=").result, "0,3"); assert.equal(type("46÷1,87=").result, "24,59893"); assert.equal(type("46÷1,87=").about, true); assert.equal(type("46÷8=").about, false); assert.equal(type("1250×3=").result, "3\u202f750");
  assert.equal(type("12,5,3").expr, "12,53"); assert.equal(type(",5").expr, "0,5"); assert.equal(type("3+×").expr, "3×"); assert.equal(type("×3").expr, "3"); assert.equal(type("−3+5=").result, "2");
  assert.equal(type("12⌫").expr, "1"); assert.equal(type("12+3=⌫").result, ""); assert.equal(type("12+3=⌫").expr, "12+3"); assert.equal(type("12+3C").expr, "");
  assert.equal(type("6÷2=×5=").result, "15"); assert.equal(type("6÷2=7").expr, "7"); assert.equal(type("2(3+1)=").result, "8");
  assert.match(type("5÷0=").error, /zéro/); assert.match(type("(2+3=").error, /parenthèse/); assert.match(type("2+=").error, /pas fini/); assert.equal(type("3)").expr, "3");
  assert.deepEqual(evaluate("85×24,5÷100"), { value: 20.825 });
});
test("la calculatrice est proposée quand le calcul dépasse le calcul mental, pas quand la question l'entraîne", () => {
  const by = Object.fromEntries(engine.content.audits.map((a) => [a.id, a.calculator]));
  for (const id of ["marge_article", "clients_en_plus", "jours_de_caisse"]) assert.equal(by[id], false, id);
  for (const id of ["commande_trois_jours", "commande_stock_restant", "marge_totale", "taux_de_marge", "seuil_rentabilite", "remise_ventes", "fonction_benefice", "achat_rentable", "salaires_ventes"]) assert.equal(by[id], true, id);
});
test("la sauvegarde reste légère avec quatre histoires et leurs cafés du mode libre", () => {
  let s: Save = newSave(); const all: RunState[] = [];
  for (const sc of engine.content.scenarios.filter((x) => !x.prologue)) { let one = openCafe(engine, { ...s, run: null, aside: [] }, sc.id, "poids"); one = { ...one, run: { ...one.run!, zen: true } }; for (let i = 0; i < sc.duration_days - 1; i++) { one = turn(one); if (one.run!.pending_audit) one = submitAudit(engine, one, 0).save; } all.push(one.run!, { ...one.run!, free: { since: 1, best: {} } as never }); s = one; }
  const size = JSON.stringify({ ...s, run: all[0]!, aside: all.slice(1) }).length; assert.ok(size < 700_000, `${Math.round(size / 1024)} Ko`);
});
