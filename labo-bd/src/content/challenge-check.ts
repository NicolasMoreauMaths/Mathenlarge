// Vérifie les défis : faisables, vraiment nouveaux, et honnêtes sur les blocs retirés. Seuls les hors-série dépassent le programme.
import { challengeScene, groundOf } from "../engine/challenges.ts";
import { judge } from "../engine/judge.ts";
import type { Scene } from "../schemas/index.ts";
import { listOps } from "./ast-tools.ts";
import { checkScene } from "./scene-check.ts";
import type { Content, Say } from "./types.ts";

export function checkChallenges(scene: Scene, c: Content, say: Say): void {
  if (new Set(scene.challenges.map((x) => x.id)).size !== scene.challenges.length) say("challenges", "identifiant de défi en double");
  if (scene.hors_serie && !scene.challenges.some((x) => x.hors_serie)) say("hors_serie", "décor préparé, mais aucun hors-série ne s'y joue");
  for (const ch of scene.challenges) {
    const at = `challenges › ${ch.id}`, ground = groundOf(scene, ch), trial = challengeScene(scene, ch, c.rules.challenges);
    for (const b of ch.ban) if (!ground.available_blocks.includes(b)) say(at, `« ${b} » est retiré, mais la scène ne le propose pas`);
    for (const b of ch.lend ?? []) if (ground.available_blocks.includes(b)) say(at, `« ${b} » est prêté, mais la scène le propose déjà`);
    for (const id of Object.keys(ch.patch?.actors ?? {})) if (!ground.stage.actors.some((a) => a.id === id)) say(at, `personnage absent de la scène : « ${id} »`);
    for (const id of Object.keys(ch.patch?.zones ?? {})) if (!ground.stage.zones.some((z) => z.id === id)) say(at, `zone absente de la scène : « ${id} »`);
    checkScene(trial, c, (where, message, level) => level !== "warning" && say(`${at} › ${where}`, message, level), ch.hors_serie);
    // Un bloc inconnu arrête le bac à sable ; il est déjà signalé plus haut ou dans la scène.
    const play = (ast: Scene["solution_ast"]) => { try { return judge(trial, ast, c.rules); } catch (e) { say(at, `le bac à sable s'arrête : ${(e as Error).message}`); return null; } };
    const win = play(ch.solution_ast); if (!win) continue;
    if (win.outcome !== "success") say(at, `la solution ne réussit pas : ${[...win.structure, ...win.cases.flatMap((x) => [x.blocked_text, x.notice, ...x.feedback])].filter(Boolean).join(" ")}`);
    if (ground !== scene) continue; // Un autre décor : la solution de la scène n'y veut rien dire.
    // Sinon, il suffirait de recopier le script de la scène.
    const used = new Set(listOps(scene.solution_ast.scripts.filter((s) => !s.locked)).map((o) => o.op));
    if (!ch.ban.some((b) => used.has(b)) && play(scene.solution_ast)?.outcome === "success") say(at, "l'ancienne solution réussit déjà le défi");
  }
}
