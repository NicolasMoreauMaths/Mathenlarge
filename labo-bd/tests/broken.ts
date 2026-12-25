// Abîmer une copie des banques, pour vérifier que le contrôle du contenu s'en aperçoit.
import assert from "node:assert/strict";
import { readRawContent } from "../src/content/load-node.ts";
import { validateContent } from "../src/content/validate.ts";

export const raw = readRawContent();
export type Bank = any; // les banques sont abîmées exprès : leur type ne tient plus

/** Abîme une copie des banques et rend les messages d'erreur obtenus. */
export function errorsAfter(change: (b: { palette: Bank; casting: Bank; achievements: Bank; guide: Bank; gags: Bank; opening: Bank; rewards: Bank; studio: Bank; rules: Bank; audio: Bank; arcs: { file: string; data: Bank }[]; scene: (id: string) => Bank }) => void): string {
  const copy = structuredClone(raw) as unknown as Parameters<typeof change>[0];
  copy.scene = (id) => copy.arcs.flatMap((a) => a.data.scenes).find((s: Bank) => s.id.startsWith(id)) ?? assert.fail(`scène ${id} introuvable`);
  change(copy);
  const r = validateContent(copy);
  assert.equal(r.ok, false, "l'erreur est passée inaperçue");
  return r.issues.filter((i) => i.level === "error").map((i) => `${i.where} : ${i.message}`).join("\n");
}
