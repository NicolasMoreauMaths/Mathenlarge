// Vérifie la banque de sons : chaque moment, chaque arc et chaque décor a le sien, et les voix d'un morceau finissent ensemble.
import { stepsOf } from "../engine/audio/score.ts";
import { DRUMS, ROLES, type AudioFile } from "../schemas/index.ts";
import type { Content, Say } from "./types.ts";

export function checkAudio(a: AudioFile, c: Content, say: Say): void {
  const ids = { theme: a.themes.map((x) => x.id), jingle: a.jingles.map((x) => x.id), sfx: a.sfx.map((x) => x.id), ambience: a.ambiences.map((x) => x.id) };
  for (const [k, list] of Object.entries(ids)) if (new Set(list).size !== list.length) say(k, "identifiant en double");
  const need = (kind: keyof typeof ids, id: string | undefined, where: string) => { if (id === undefined) say(where, "son manquant"); else if (!ids[kind].includes(id)) say(where, `« ${id} » n'existe pas`); };
  for (const [k, id] of Object.entries(a.screens)) need("theme", id, `screens › ${k}`);
  for (const arc of c.arcs) need("theme", a.arcs[arc.id], `arcs › ${arc.id}`);
  for (const id of Object.keys(a.arcs)) if (!c.arcs.some((x) => x.id === id)) say(`arcs › ${id}`, "arc inconnu");
  for (const [k, t] of Object.entries(a.cues)) need(t.kind, t.id, `cues › ${k}`);
  for (const b of c.rules.backdrops) need("ambience", a.backdrops[b.id], `backdrops › ${b.id}`);
  for (const id of Object.keys(a.backdrops)) if (!c.rules.backdrops.some((b) => b.id === id)) say(`backdrops › ${id}`, "décor inconnu");

  const used = new Set([...Object.values(a.screens), ...Object.values(a.arcs), ...Object.values(a.backdrops), ...Object.values(a.cues).map((t) => t.id)]);
  for (const list of Object.values(ids)) for (const id of list) if (!used.has(id)) say(id, "son jamais joué", "warning");
  for (const t of a.themes) {
    const n = stepsOf(t.voices.lead.notes).length;
    if (n % (t.steps_per_beat * 4)) say(`themes › ${t.id}`, `${n} pas : la mélodie ne tombe pas sur une fin de mesure`);
    for (const r of ROLES) if (stepsOf(t.voices[r].notes).length !== n) say(`themes › ${t.id} › ${r}`, `${stepsOf(t.voices[r].notes).length} pas au lieu de ${n}`);
    for (const d of DRUMS) if (t.drums[d].length !== n) say(`themes › ${t.id} › ${d}`, `${t.drums[d].length} pas au lieu de ${n}`);
  }
  for (const x of a.ambiences) for (const d of x.details) if (d.every[0] > d.every[1]) say(`ambiences › ${x.id}`, "intervalle à l'envers");
}
