// Fabrique les textes affichés (cartes, intentions, états, objets) à partir
// des données : valeurs lues dans les effets, phrases lues dans texts.json.
// Aucune carte, aucun ennemi n'est décrit ici « à la main ».

import type { Content } from "../content/types.ts";
import { bonusOf, computeBlock, computeDamage, needsQuiz, resolveCard } from "../engine/combat.ts";
import type { CombatState, EnemyState } from "../engine/combat.ts";
import type { CardBonus, CombatEffect, RunEffect } from "../schemas/effects.ts";
import { esc, icon } from "./dom.ts";

/** Gabarit : {cle} → valeur ; [singulier|pluriel] accordé avec {n}. */
export function fmt(tpl: string, vars: Record<string, string | number>): string {
  const n = Number(vars.n ?? 0);
  return tpl
    .replace(/\[([^|\]]*)\|([^\]]*)\]/g, (_, one: string, many: string) => (Math.abs(n) >= 2 ? many : one))
    .replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));
}

type Side = "card" | "enemy";
type Shown = { value: number; cls: string };

/** « +1 par bonne réponse d'affilée » : ce qui fait grandir une carte. */
function bonusHtml(content: Content, b: CardBonus): string {
  const t = content.texts.effects.bonus;
  const def = b.status ? content.statuses[b.status] : undefined;
  const line = b.per === "status" ? (b.on === "target" ? t.status_target : t.status_self) : t[b.per];
  return fmt(esc(line), { n: b.amount, every: b.every ?? 1, status: def ? `<b class="kw kw-${def.kind}">${esc(def.name)}</b>` : "" });
}

function effectHtml(content: Content, e: CombatEffect, side: Side, shown?: Shown): string {
  const { effects, targets, piles } = content.texts;
  const val = (base: number) => `<b class="num ${shown?.cls ?? ""}">${shown?.value ?? base}</b>`;
  const target = "target" in e && e.target ? e.target : "self";
  const to = esc(targets[side][target]);
  switch (e.type) {
    case "damage":
      return fmt(esc(effects[side].damage), { n: shown?.value ?? e.amount, to, hits: (e.hits ?? 1) > 1 ? ` ${esc(fmt(effects.hits, { hits: e.hits! }))}` : "" })
        .replace(String(shown?.value ?? e.amount), val(e.amount));
    case "status": {
      const def = content.statuses[e.status];
      const name = `<b class="kw kw-${def?.kind ?? "buff"}">${esc(def?.name ?? e.status)}</b>`;
      const own = side === "card" ? target === "self" : target === "self" || target === "allies";
      return fmt(esc(effects[side][own ? "status_self" : "status"]), { n: e.stacks, status: name, to });
    }
    case "add_card":
      return fmt(esc(effects[side].add_card), { n: e.count ?? 1, card: `<b class="kw">${esc(content.cards[e.card]?.name ?? e.card)}</b>`, pile: esc(piles[e.to]) });
    case "cleanse": case "spend_energy": return esc(effects[side][e.type]);
    case "exhaust_hand": return fmt(esc(effects[side].exhaust_hand), { n: e.amount });
    case "spend_status": return fmt(esc(effects[side].spend_status), { status: `<b class="kw">${esc(content.statuses[e.status]?.name ?? e.status)}</b>` });
    // n'existent que dans les déclencheurs d'un état : c'est la description de l'état qui les raconte
    case "replay": case "take_back": return "";
    case "block": case "heal": case "lose_hp": case "draw": case "energy": case "gold":
      return fmt(esc(effects[side][e.type]), { n: shown?.value ?? e.amount, to }).replace(String(shown?.value ?? e.amount), val(e.amount));
  }
}

/** Valeur réellement obtenue en combat (états compris), pour l'afficher sur la carte. */
function liveValue(content: Content, combat: CombatState, e: CombatEffect, targetUid: number | undefined): Shown | undefined {
  const base = "amount" in e ? e.amount + bonusOf(combat, e, targetUid) : 0;
  if (e.type === "damage") {
    const v = computeDamage(content, combat, base, "player", e.target === "enemy" && targetUid !== undefined ? targetUid : -1, { attack: true }).amount;
    return { value: v, cls: v > e.amount ? "up" : v < e.amount ? "down" : "" };
  }
  if (e.type === "block") {
    const v = computeBlock(content, combat, base, "player");
    return { value: v, cls: v > e.amount ? "up" : v < e.amount ? "down" : "" };
  }
  return undefined;
}

export type CardOpts = { combat?: CombatState; target?: number; uid?: number; attrs?: string; style?: string; cls?: string };

/** Une carte, entièrement dessinée à partir de sa définition. */
export function cardHtml(content: Content, inst: { id: string; upgraded: boolean }, o: CardOpts = {}): string {
  const card = resolveCard(content, inst);
  const { def } = card;
  const { texts, rules } = content;
  const theme = rules.themes.find((t) => def.tags.includes(t.id));
  const single = o.combat ? o.combat.enemies.filter((e) => e.hp > 0) : [];
  const target = o.target ?? (single.length === 1 ? single[0]!.uid : undefined);
  // hors combat, la carte dit ce qui la fait grandir ; en combat, sa valeur le compte déjà (détail sous la carte agrandie)
  // une légendaire dit en toutes lettres ce qu'elle change (« Gagne 1 Dragon » n'apprendrait rien)
  const line = (e: CombatEffect) => def.rarity === "legendary" && e.type === "status" && e.status === def.id ? `<p>${esc(statusText(content, e.status, e.stacks))}</p>` : `<p>${effectHtml(content, e, "card", o.combat ? liveValue(content, o.combat, e, target) : undefined)}${"bonus" in e && e.bonus && !o.combat ? ` <span class="c-bonus">${bonusHtml(content, e.bonus)}</span>` : ""}</p>`;
  const deck = def.deck ? content.decks.find((d) => d.id === def.deck) : undefined;
  const quiz = needsQuiz(content, def);
  const kw = [...card.keywords].filter((k) => k !== "all_energy").map( // l'effet le dit déjà en toutes lettres
    (k) => `<p class="c-kw">${esc(texts.keywords[k as keyof typeof texts.keywords].label)}</p>`).join("");
  const combo = card.combo.length ? `<div class="c-combo"><span>${icon("ui-serie")}${esc(texts.quiz.combo)}</span>${card.combo.map(line).join("")}</div>` : "";
  const flavor = !card.effects.length && def.flavor ? `<p class="c-flavor">${esc(def.flavor)}</p>` : "";
  const body = `${card.effects.map(line).join("")}${combo}${kw}${flavor}`;
  const cheaper = card.cost < def.cost;
  const long = body.replace(/<[^>]*>/g, "").length > 46;
  return (
    `<div class="card t-${def.type} r-${def.rarity} ${inst.upgraded ? "up" : ""} ${long ? "wordy" : ""} ${o.cls ?? ""}" ${o.attrs ?? ""} style="--theme:${theme?.color ?? "#3b4275"};${o.style ?? ""}">` +
    `<span class="c-cost ${card.keywords.has("unplayable") ? "none" : cheaper ? "less" : ""}">${card.keywords.has("unplayable") ? "" : card.keywords.has("all_energy") ? icon("ui-encre") : card.cost}</span>` +
    `<span class="c-name"><span>${esc(card.name)}</span></span>` +
    `<span class="c-art">${icon(def.art)}</span>` +
    (deck ? `<span class="c-deck" style="--deck:${deck.color}" title="${esc(fmt(content.ui.decks.own, { deck: deck.name }))}">${icon(deck.icon)}</span>` : "") +
    `<span class="c-type"><span>${esc(texts.card_types[def.type])}</span></span>` +
    `<div class="c-text ${long ? "long" : ""}"><div class="c-body">${body}</div></div>` +
    (quiz && theme ? `<span class="c-theme">${icon(theme.icon)}${esc(theme.short)}</span>` : "") +
    `</div>`
  );
}

/** Explications sous une carte agrandie : mots-clés, états cités, question posée. */
export function cardNotes(content: Content, inst: { id: string; upgraded: boolean }, inCombat = false): string {
  const card = resolveCard(content, inst);
  const { texts, rules } = content;
  const notes: string[] = [];
  // sans cette ligne, une amélioration qui ne baisse que le coût passe inaperçue : le texte de la carte est le même
  if (card.cost < card.def.cost) notes.push(`<p class="cheaper">${icon("ui-encre")}<b>${esc(fmt(texts.cheaper, { n: card.cost, old: card.def.cost }))}</b></p>`);
  const legendary = card.def.rarity === "legendary";
  if (legendary && !inCombat) notes.push(`<p class="legend-note">${icon("ui-legende")}<span><b>${esc(texts.rarities.legendary)}</b> — ${esc(texts.legendary.note)}</span></p>`);
  if (needsQuiz(content, card.def)) {
    const themes = rules.themes.filter((t) => card.def.tags.includes(t.id)).map((t) => t.label).join(", ");
    notes.push(`<p>${icon("ui-indice")}<span><b>${esc(texts.quiz.asks)}</b> — ${esc(themes)}</span></p>`);
  }
  for (const k of card.keywords) {
    const t = texts.keywords[k as keyof typeof texts.keywords];
    notes.push(`<p><span><b>${esc(t.label)}</b> — ${esc(t.text)}</span></p>`);
  }
  for (const e of [...card.effects, ...card.combo]) {
    if ("bonus" in e && e.bonus) notes.push(`<p>${icon("ui-serie")}<span>${fmt(esc(texts.effects.bonus_note), { bonus: bonusHtml(content, e.bonus), max: e.bonus.max })}</span></p>`);
  }
  if ([...card.effects, ...card.combo].some((e) => e.type === "exhaust_hand")) notes.push(`<p>${icon("ui-exil")}<span>${esc(texts.exhaust_note)}</span></p>`);
  for (const id of new Set([...card.effects, ...card.combo].flatMap((e) => (e.type === "add_card" ? [e.card] : [])))) notes.push(...addedNote(content, id));
  notes.push(...statusNotes(content, [...card.effects, ...card.combo], legendary ? new Set([card.def.id]) : undefined));
  // en combat, savoir à quel deck la carte est réservée ne sert plus à rien
  const deck = card.def.deck && !inCombat ? content.decks.find((d) => d.id === card.def.deck) : undefined;
  const style = deck?.styles.find((s) => s.id === card.def.style);
  if (style) notes.push(`<p>${icon("ui-deck")}<span><b>${esc(fmt(texts.card_style, { style: style.name }))}</b> — ${esc(style.text)}</span></p>`);
  if (deck) notes.push(`<p>${icon(deck.icon)}<span>${esc(fmt(content.ui.decks.own, { deck: deck.name }))}</span></p>`);
  return notes.length ? `<div class="notes">${notes.join("")}</div>` : "";
}

/** Ce que fait une carte ajoutée par une autre (une Boulette…). */
function addedNote(content: Content, id: string): string[] {
  const c = content.cards[id];
  if (!c) return [];
  const kw = (c.keywords ?? []).map((k) => content.texts.keywords[k].label).join(", ");
  return [`<p>${icon(c.art)}<span><b>${esc(c.name)}</b> — ${c.effects.map((e) => effectHtml(content, e, "card")).join(" ")}${kw ? ` ${esc(kw)}.` : ""}</span></p>`];
}

/** États cités par des effets, et ceux que ces états déclenchent à leur tour (un état peut en donner un autre). */
export function citedStatuses(content: Content, effects: readonly CombatEffect[]): [string, number][] {
  const out = new Map<string, number>();
  const visit = (list: readonly CombatEffect[], depth: number): void => {
    for (const e of list) {
      if ("bonus" in e && e.bonus?.status && !out.has(e.bonus.status)) { out.set(e.bonus.status, 1); }
      if (e.type !== "status" || out.has(e.status)) continue;
      out.set(e.status, Math.abs(e.stacks));
      const held = content.statuses[e.status]?.freeze;
      if (held && !out.has(held)) out.set(held, 1);
      if (depth < 3) for (const t of content.statuses[e.status]?.triggers ?? []) visit(t.effects, depth + 1);
    }
  };
  visit(effects, 0);
  return [...out];
}

/** Une ligne d'explication par état cité : on sait ce que fait un état AVANT de le recevoir. */
export function statusNotes(content: Content, effects: readonly CombatEffect[], skip: ReadonlySet<string> = new Set()): string[] {
  return citedStatuses(content, effects).filter(([id]) => !skip.has(id) && content.statuses[id]).map(([id, stacks]) => {
    const def = content.statuses[id]!;
    return `<p>${icon(def.icon)}<span><b>${esc(def.name)}</b> — ${esc(statusText(content, id, stacks))}</span></p>`;
  });
}

/** Explications des états que donne un état, un objet ou une action d'ennemi (sans répéter `skip`). */
export function notesFor(content: Content, effects: readonly CombatEffect[], skip: ReadonlySet<string> = new Set()): string {
  const notes = statusNotes(content, effects, skip);
  return notes.length ? `<div class="notes sub">${notes.join("")}</div>` : "";
}

/** Description d'un état pour un nombre de charges donné ; `frozen` : un autre état l'empêche de s'user. */
export function statusText(content: Content, id: string, stacks: number, frozen = false): string {
  const def = content.statuses[id];
  if (!def) return id;
  const m = def.modifiers?.[0];
  const value = m ? (m.op === "mul" ? Math.round(Math.abs(m.value - 1) * 100) : m.value * (m.per_stack ? stacks : 1)) : 0;
  const e = def.triggers?.[0]?.effects[0];
  const base = e ? ("amount" in e ? e.amount : "stacks" in e ? e.stacks : 1) : 1;
  const total = base * (e && "per_stack" in e && e.per_stack ? stacks : 1);
  return fmt((frozen && def.description_frozen) || def.description, { stacks, value, total, n: e ? total : stacks });
}

/** Ce que prépare un ennemi, phrase par phrase (dégâts réels, états compris). */
export function moveLines(content: Content, combat: CombatState, enemy: EnemyState): string[] {
  const move = content.enemies[enemy.id]?.moves[enemy.next];
  if (!move) return [];
  return move.effects.map((e) => {
    const shown = e.type === "damage" ? { value: computeDamage(content, combat, e.amount, enemy.uid, "player").amount, cls: "" } : undefined;
    return effectHtml(content, e, "enemy", shown);
  });
}

/** Une action d'ennemi hors combat : ses valeurs de départ. */
export const moveText = (content: Content, effects: CombatEffect[]): string => effects.map((e) => effectHtml(content, e, "enemy")).join(" ");

/** Étiquettes « ce que tu gagnes / perds » d'un événement. */
export function runEffectChips(content: Content, effects: RunEffect[]): string {
  const t = content.texts.run_effects;
  const chip = (tpl: string, n: number, cls: string) => `<span class="chip ${cls}">${esc(fmt(tpl, { n }))}</span>`;
  return effects.map((e) => {
    switch (e.type) {
      case "gold": return e.amount > 0 ? chip(t.gold_gain, e.amount, "good") : chip(t.gold_loss, -e.amount, "bad");
      case "heal": return e.percent !== undefined ? chip(t.heal_percent, e.percent, "good") : chip(t.heal, e.amount ?? 0, "good");
      case "lose_hp": return chip(t.lose_hp, e.amount, "bad");
      case "max_hp": return e.amount > 0 ? chip(t.max_hp_gain, e.amount, "good") : chip(t.max_hp_loss, -e.amount, "bad");
      case "upgrade_card": return chip(t.upgrade_card, e.count ?? 1, "good");
      case "gain_card": {
        // carte précise : on la nomme ; une carte « encombrante » (type status) n'est pas une bonne nouvelle
        const card = e.card ? content.cards[e.card] : undefined;
        return card ? `<span class="chip ${card.type === "status" ? "bad" : "good"}">+ ${esc(card.name)}</span>` : e.rarity ? `<span class="chip good">${esc(fmt(t.gain_card_rarity, { rarity: content.texts.rarities[e.rarity].toLowerCase() }))}</span>` : chip(t.gain_card, 1, "good");
      }
      case "gain_supply": {
        const s = e.supply ? content.supplies[e.supply] : undefined;
        return s ? `<span class="chip good">+ ${esc(s.name)}</span>` : chip(t.gain_supply, 1, "good");
      }
      case "gain_relic": {
        const relic = e.relic ? content.relics[e.relic] : undefined;
        return relic ? `<span class="chip good">+ ${esc(relic.name)}</span>` : chip(t.gain_relic, 1, "good");
      }
      default: return chip(t[e.type], 1, "good");
    }
  }).join("");
}
