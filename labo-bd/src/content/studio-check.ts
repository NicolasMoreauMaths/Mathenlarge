// Vérifie l'atelier libre : tout ce qu'il propose existe, et la scène de départ se joue.
import { newProfile } from "../engine/profile.ts";
import { Sandbox } from "../engine/sandbox/sandbox.ts";
import { newCreation, studioScene, troupe } from "../engine/studio.ts";
import { checkAst } from "./ast-check.ts";
import type { Content, Say } from "./types.ts";

export function checkStudio(c: Content, say: Say): void {
  const s = c.studio; let broken = false; const bad = (where: string, message: string) => { broken = true; say(where, message); };
  for (const op of s.blocks) if (!c.palette.blocks.some((b) => b.op === op)) bad("blocks", `bloc inconnu : « ${op} »`);
  for (const id of s.props) if (!c.rules.props.some((p) => p.id === id)) bad("props", `objet inconnu : « ${id} »`);
  if (!c.rules.backdrops.some((b) => b.id === s.start.backdrop)) bad("start", `décor inconnu : « ${s.start.backdrop} »`);
  if (s.places.length < s.max_actors) say("places", "il faut une place d'arrivée par personnage");
  s.layouts.forEach((rows, i) => { const n = rows.reduce((q, r) => q + r.length, 0); if (n !== i + 1) say(`layouts[${i}]`, `cette mise en page a ${n} cases, pas ${i + 1}`); });
  if (broken) return;
  for (const h of c.casting.heroes) {
    if (!troupe(c, h.id).some((t) => t.sprite === s.start.partner)) { say("start", `personnage inconnu : « ${s.start.partner} »`); return; }
    const x = newCreation(c, newProfile(c, 1), h.id), scene = studioScene(c, x, h.id);
    checkAst(x.ast, "start › script", { palette: c.palette, scene, allowHoles: false }, say);
    if (new Sandbox(scene, x.ast.scripts, { setup: {} }, c.rules).run().notice) say("start", "la scène de départ ne va pas au bout");
  }
}
