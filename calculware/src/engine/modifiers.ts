// Modificateurs de série : combinaisons permises et effets cumulés.

import type { Content } from "../content/types.ts";
import type { Modifier } from "../schemas/modifiers.ts";

/** Modificateurs que le joueur peut encore ajouter à sa sélection. */
export function addable(content: Content, chosen: string[]): Modifier[] {
  if (chosen.length >= content.rules.modifiers.max_active) return [];
  return content.modifiers.filter((m) => m.scope === "run" && !chosen.includes(m.id) && !m.incompatible_with.some((id) => chosen.includes(id)));
}

/** Vérifie et charge une sélection ; lève une erreur si elle est impossible. */
export function activate(content: Content, ids: string[]): Modifier[] {
  return ids.map((id, i) => {
    const m = addable(content, ids.slice(0, i)).find((x) => x.id === id);
    if (!m) throw new Error(`modificateur impossible ici : « ${id} »`);
    return m;
  });
}

export const effectsOf = (list: Modifier[]) => ({
  hideGuides: list.some((m) => m.hide_visual_guides),
  mirror: list.some((m) => m.mirror_ui),
  extraLives: list.reduce((s, m) => s + (m.extra_lives ?? 0), 0),
  scoreMult: list.reduce((s, m) => s * m.score_mult, 1),
});
