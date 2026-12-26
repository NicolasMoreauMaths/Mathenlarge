// Vérifie le spectacle : les ratés de dessin animé et l'ouverture du jeu.
import { openingScene } from "../engine/opening.ts";
import { Sandbox } from "../engine/sandbox/sandbox.ts";
import { checkAst } from "./ast-check.ts";
import { TOOLS } from "./look.ts";
import { checkPanels } from "./scene-check.ts";
import type { Content, Say } from "./types.ts";

export function checkShow(c: Content, sayer: (file: string, prefix?: string) => Say): void {
  const say = sayer("gags.json"), ids = c.gags.map((g) => g.id), known = new Set(ids), images = new Set<string>(TOOLS), used = new Set<string>();
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) say("gags", `identifiant en double : « ${id} »`);
  for (const g of c.gags) for (const p of g.props) if (!images.has(p.image)) say(`gags › ${g.id}`, `accessoire sans dessin : « ${p.image} »`);
  for (const a of c.arcs) for (const s of a.scenes) {
    const at = sayer(`arcs/${a.id}.json`, `${s.id} › `), use = (id: string, where: string) => { used.add(id); if (!known.has(id)) at(where, `raté inconnu : « ${id} »`); };
    for (const id of s.gags) use(id, "gags");
    for (const z of s.stage.zones) if (z.gag) use(z.gag, `stage › zones › ${z.id}`);
    for (const r of s.stage.reactions) for (const e of r.do) if (e.type === "block") { use(e.gag, `stage › reactions › ${r.id}`); if (e.on && !s.stage.actors.some((x) => x.id === e.on)) at(`stage › reactions › ${r.id}`, `personnage inconnu : « ${e.on} »`); }
  }
  for (const id of ids) if (!used.has(id)) say(`gags › ${id}`, "raté jamais joué", "warning");

  const open = sayer("opening.json"), { opening: o } = c;
  checkPanels(o.panels, "panels", c, open);
  if (!c.rules.backdrops.some((b) => b.id === o.stage.backdrop)) open("stage", `décor inconnu : « ${o.stage.backdrop} »`);
  for (const op of o.blocks) if (!c.palette.blocks.some((b) => b.op === op)) open("blocks", `bloc inconnu : « ${op} »`);
  if (o.stage.zones.length) open("stage", "l'ouverture se joue sans zone : elles n'auraient pas de dessin");
  checkAst(o.script, "script", { palette: c.palette, scene: openingScene(o), allowHoles: false }, open);
  const box = new Sandbox(openingScene(o), o.script.scripts, { setup: o.setup }, c.rules).run();
  if (box.notice || box.view.blocked) open("script", "le script d'ouverture doit aller au bout sans accroc");
  if (!box.events.some((e) => e.type === "onomatopoeia" && e.text === o.boom.text)) open("script", `le script devrait finir par « ${o.boom.text} »`);
}
