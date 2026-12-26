// Joue vraiment chaque scène : la solution doit réussir tous les essais, le script de départ doit échouer.
import { judge, notReady } from "../engine/judge.ts";
import type { Scene } from "../schemas/index.ts";
import type { Content, Say } from "./types.ts";

/** `solved` : la même scène une fois le piège bien posé, quand il y en a un. `given` : le script donné est le bon, on le lit ou on le joue à la main. */
export function checkPlay(scene: Scene, c: Content, say: Say, solved: Scene = scene, given = false): void {
  const run = (key: "solution_ast" | "starter_ast") => {
    try { return judge(key === "solution_ast" ? solved : scene, scene[key], c.rules); } catch (e) { say(key, `le bac à sable s'arrête : ${(e as Error).message}`); return undefined; }
  };
  const solution = run("solution_ast");
  if (notReady(scene.solution_ast)) say("solution_ast", "la solution n'est pas prête à être lancée");
  if (solution) for (const k of solution.cases) if (k.outcome !== "success") {
    say(`solution_ast › ${k.id}`, `la solution échoue : ${[k.blocked_text, k.notice && c.rules.notices[k.notice], ...k.feedback].filter(Boolean).join(" / ")}`);
  }
  if (!given && run("starter_ast")?.outcome === "success") say("starter_ast", "le script de départ réussit déjà la scène");
}
