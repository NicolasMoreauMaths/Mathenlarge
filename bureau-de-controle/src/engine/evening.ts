// Le soir à la maison : le budget. Rien n'est écrit ici sur ce qui se paie ou
// ce qui arrive : tout vient de household.json. Aucune partie n'est jamais perdue.

import type { Content } from "../content/types.ts";
import type { Expense, HouseholdFile } from "../schemas/household.ts";
import type { Career, EveningChoice, HomeState } from "../schemas/save.ts";
import type { Souvenir } from "../schemas/visitors.ts";

type Event = HouseholdFile["events"][number];

export type Evening = {
  day: number;
  events: Event[];
  /** situations en cours, évènements du soir compris */
  situations: string[];
  /** argent disponible, évènements compris */
  wallet: number;
  debt: number;
  required: Expense[];
  optional: Expense[];
  shop: Souvenir[];
  /** objets de l'objectif encore à acheter, et leur prix */
  goal: { left: number; price: number };
  /** à payer d'office, dette comprise */
  due: number;
};

type Change = { starts: string[]; clears: string[] };
const change = (list: string[], c: Change): string[] => [...list.filter((id) => !c.clears.includes(id) && !c.starts.includes(id)), ...c.starts];

/** Ce qui attend le joueur ce soir-là. */
export function eveningOf(content: Content, c: Pick<Career, "balance" | "home">, day: number): Evening {
  const { household: file, visitors, story } = content;
  const events = file.events.filter((e) => e.day === day);
  const situations = events.reduce(change, c.home.situations);
  const bills = file.expenses.filter((e) => e.from_day <= day && day <= (e.until_day ?? Infinity)
    && e.needs.every((id) => situations.includes(id)) && !e.unless.some((id) => situations.includes(id)));
  const required = bills.filter((e) => e.required);
  return {
    day, events, situations, required,
    wallet: Math.max(content.minBalance, events.reduce((n, e) => n + e.money, c.balance)),
    debt: c.home.debt,
    optional: bills.filter((e) => !e.required),
    shop: visitors.souvenirs.filter((s) => !c.home.souvenirs.includes(s.kind)),
    goal: { left: Math.max(0, story.goal.count - c.home.goal), price: story.goal.price },
    due: required.reduce((n, e) => n + e.cost, c.home.debt),
  };
}

/** Un soir où il n'y a rien à payer, à acheter ni à raconter est sauté. */
export const hasEvening = (e: Evening): boolean => e.events.length + e.required.length + e.optional.length + e.shop.length + e.goal.left + e.debt > 0;

export const EMPTY_CHOICE: EveningChoice = { expenses: [], souvenirs: [] };

/** Ce qu'il reste après ces choix ; négatif si c'est trop cher. */
export function remaining(e: Evening, choice: EveningChoice): number {
  const chosen = e.optional.filter((x) => choice.expenses.includes(x.id)).reduce((n, x) => n + x.cost, 0)
    + e.shop.filter((s) => choice.souvenirs.includes(s.kind)).reduce((n, s) => n + s.price, 0)
    + Math.min(choice.goal ?? 0, e.goal.left) * e.goal.price;
  return e.wallet - e.due - chosen;
}

export type EveningReport = { day: number; texts: string[]; balance: number; debt: number; souvenirs: Souvenir[]; /** objets de l'objectif achetés ce soir */ goal: number };

/** Paie la soirée choisie et applique les conséquences. */
export function settleEvening(content: Content, c: Career, choice: EveningChoice): { career: Career; report: EveningReport } {
  if (c.evening === null) throw new Error("aucune soirée à régler");
  const e = eveningOf(content, c, c.evening), left = remaining(e, choice);
  // manquer d'argent pour le loyer donne une dette ; mais on ne s'offre rien à crédit
  if (left < 0 && left !== e.wallet - e.due) throw new Error("dépenses au-dessus du budget");

  const texts: string[] = [], unpaid: Record<string, number> = {};
  let situations = e.situations;
  const apply = (x: (Change & { text: string }) | undefined) => { if (x) { texts.push(x.text); situations = change(situations, x); } };
  for (const bill of [...e.required, ...e.optional]) {
    if (bill.required || choice.expenses.includes(bill.id)) { apply(bill.paid); continue; }
    const nights = unpaid[bill.id] = (c.home.unpaid[bill.id] ?? 0) + 1;
    apply([...bill.unpaid].sort((a, b) => b.after - a.after).find((u) => u.after <= nights));
  }
  const bought = e.shop.filter((s) => choice.souvenirs.includes(s.kind));
  const debt = Math.min(Math.max(0, -left), content.household.max_debt), balance = Math.max(content.minBalance, left);
  const goal = Math.min(choice.goal ?? 0, e.goal.left);
  const home: HomeState = { situations, unpaid, debt, souvenirs: [...c.home.souvenirs, ...bought.map((s) => s.kind)], goal: c.home.goal + goal };
  return {
    career: { ...c, balance, home, evening: null },
    report: { day: e.day, texts, balance, debt, souvenirs: bought, goal },
  };
}
