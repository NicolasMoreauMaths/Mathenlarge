// Vérifie un script contre la palette (cases, menus, emboîtements) et contre la scène (boîtes, messages, personnages…).
import { isNode, knownAt, type Ast, type Block, type Expr, type Palette, type Param, type PlayScene, type Scene, type Script, type Stmt } from "../schemas/index.ts";
import type { Say } from "./types.ts";

const EDGE = "bord";

export interface AstContext { palette: Palette; /** Sans niveau (ouverture, atelier libre), tous les blocs de la palette conviennent. */
  scene: Pick<PlayScene, "stage" | "available_blocks"> & { level?: Scene["level"] }; allowHoles: boolean }

export function checkAst(ast: Ast, label: string, ctx: AstContext, say: Say): void {
  const { palette, scene, allowHoles } = ctx, { stage } = scene;
  const blocks = new Map(palette.blocks.map((b) => [b.op, b]));
  const available = new Set(scene.available_blocks);
  const definitions = new Map<string, number>();
  for (const s of ast.scripts) if (s.hat.op === "define_block") {
    const key = `${s.actor}/${String(s.hat.args?.block)}`;
    if (definitions.has(key)) say(label, `le bloc « ${String(s.hat.args?.block)} » est défini deux fois`);
    definitions.set(key, s.hat.params?.length ?? 0);
  }

  function known(op: string, where: string, script: Script): Block | undefined {
    const def = blocks.get(op);
    if (!def) { say(where, `le bloc « ${op} » n'existe pas dans la palette`); return undefined; }
    if (!script.locked && !available.has(op)) say(where, `le bloc « ${op} » n'est pas proposé dans l'atelier de cette scène`);
    // Un script verrouillé se lit, il ne s'écrit pas : il peut montrer un bloc un peu en avance.
    if (scene.level && !script.locked && (def.bonus || !knownAt(def.level, scene.level))) say(where, `le bloc « ${op} » ${def.bonus ? "est hors programme" : `n'est vu qu'en ${def.level}`}`);
    return def;
  }

  function menu(p: Param, value: string | number, where: string, script: Script): void {
    const one = (list: readonly (string | number)[], what: string) => { if (!list.includes(value)) say(where, `${what} « ${value} » : inconnu dans cette scène`); };
    switch (p.type) {
      case "variable": return one(stage.variables.map((v) => v.name), "variable");
      case "list": return one(stage.lists.map((l) => l.name), "liste");
      case "message": return one(stage.messages, "message");
      case "costume": return one(stage.actors.find((a) => a.id === script.actor)?.costumes ?? [], "costume");
      case "actor": return one(stage.actors.map((a) => a.id), "personnage");
      case "target": return one([...stage.actors.map((a) => a.id), ...stage.zones.map((z) => z.id), EDGE], "élément à toucher");
      case "param": return one(script.hat.params ?? [], "paramètre");
      case "stop":  case "key": return one((p.options ?? []).map((o) => o.value), "choix");
      case "custom_block": if (typeof value !== "string" || !value.trim()) say(where, "nom de bloc personnalisé manquant"); return;
      case "direction": if (typeof value !== "number") say(where, "une direction est un nombre"); return;
      default: return;
    }
  }

  function slot(p: Param, value: Expr | undefined, where: string, script: Script): void {
    const at = `${where} › ${p.name}`;
    if (value === undefined) return say(at, "case absente");
    if (value === null) { if (!allowHoles) say(at, "case vide dans une solution"); return; }
    if (isNode(value)) {
      if (!["number", "text", "boolean", "direction", "message"].includes(p.type)) return say(at, "un menu ne reçoit pas de bloc");
      const def = expr(value, at, script);
      if (!def) return;
      if (p.type === "boolean" && def.shape !== "boolean") say(at, `une case pointue attend un bloc pointu, pas « ${def.op} »`);
      if (["number", "direction"].includes(p.type) && ["text", "boolean"].includes(def.returns ?? "")) say(at, `« ${def.op} » ne rend pas un nombre`);
      return;
    }
    if (p.type === "boolean") return say(at, "une case pointue attend une condition, pas une valeur");
    if (p.type === "number" && typeof value !== "number") return say(at, `nombre attendu, « ${value} » trouvé`);
    if (typeof value === "number" && ((p.min !== undefined && value < p.min) || (p.max !== undefined && value > p.max))) say(at, `${value} sort des bornes (${p.min ?? "…"} à ${p.max ?? "…"})`);
    menu(p, value, at, script);
  }

  function args(def: Block, given: Record<string, Expr> | undefined, where: string, script: Script): void {
    for (const p of def.params) slot(p, given?.[p.name], where, script);
    for (const k of Object.keys(given ?? {})) if (!def.params.some((p) => p.name === k)) say(where, `case « ${k} » inconnue du bloc « ${def.op} »`);
  }

  function expr(node: { op: string; args?: Record<string, Expr> }, where: string, script: Script): Block | undefined {
    const def = known(node.op, where, script);
    if (!def) return undefined;
    if (def.shape !== "reporter" && def.shape !== "boolean") { say(where, `« ${node.op} » ne se pose pas dans une case`); return undefined; }
    args(def, node.args, where, script);
    return def;
  }

  function pile(body: readonly Stmt[], where: string, script: Script): void {
    body.forEach((s, i) => {
      const at = `${where} › ${i + 1}:${s.op}`, def = known(s.op, at, script);
      if (!def) return;
      if (["hat", "reporter", "boolean"].includes(def.shape)) return say(at, `« ${s.op} » ne s'empile pas`);
      args(def, s.args, at, script);
      if (def.shape === "cap" && i < body.length - 1) say(at, "rien ne peut suivre un bloc de fin");
      const wantsBody = def.shape === "c_block" || def.shape === "c_else", wantsElse = def.shape === "c_else";
      if (wantsBody !== (s.body !== undefined)) say(at, wantsBody ? "il manque le creux du bloc" : "ce bloc n'a pas de creux");
      if (wantsElse !== (s.else !== undefined)) say(at, wantsElse ? "il manque le creux « sinon »" : "ce bloc n'a pas de « sinon »");
      if (!allowHoles && wantsBody && !s.body?.length) say(at, "creux vide dans une solution");
      if (s.op === "forever" && i < body.length - 1) say(at, "les blocs placés après « répéter indéfiniment » ne seront jamais joués");
      if (s.op === "call_block") {
        const n = definitions.get(`${script.actor}/${String(s.args?.block)}`);
        if (n === undefined) say(at, `le bloc « ${String(s.args?.block)} » n'est pas défini pour ce personnage`);
        else if (n !== (s.call_args?.length ?? 0)) say(at, `« ${String(s.args?.block)} » attend ${n} valeur(s)`);
        for (const a of s.call_args ?? []) if (isNode(a)) expr(a, at, script); else if (a === null && !allowHoles) say(at, "valeur vide dans une solution");
      } else if (s.call_args) say(at, "seul un bloc personnalisé reçoit `call_args`");
      if (s.body) pile(s.body, at, script);
      if (s.else) pile(s.else, `${at} › sinon`, script);
    });
  }

  const ids = new Set<string>();
  for (const s of ast.scripts) {
    const where = `${label} › ${s.id}`, def = known(s.hat.op, where, s);
    if (ids.has(s.id)) say(where, "identifiant de script en double");
    ids.add(s.id);
    const owner = stage.actors.find((a) => a.id === s.actor);
    if (!owner) say(where, `personnage « ${s.actor} » absent de la scène`);
    else if (!s.locked && !owner.editable) say(where, `« ${s.actor} » ne peut pas recevoir de blocs (editable: false)`);
    if (def && def.shape !== "hat") say(where, `« ${s.hat.op} » n'est pas un bloc chapeau`);
    else if (def) args(def, s.hat.args, where, s);
    if (s.hat.params && s.hat.op !== "define_block") say(where, "seule une définition a des paramètres");
    pile(s.body, where, s);
  }
}
