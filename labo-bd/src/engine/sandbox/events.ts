// Tout ce qui se passe dans la scène est un évènement. L'état de la scène n'est rien d'autre que la somme de ces évènements :
// le jeu peut donc rejouer, ralentir, avancer pas à pas ou revenir en arrière sans jamais diverger du résultat calculé.
import type { PlayScene, TestCase } from "../../schemas/index.ts";
import type { Notice } from "../../schemas/rules.ts";
import type { Value } from "./values.ts";

type Change =
  /** Un bloc commence. `ref` le désigne dans le script (voir blocks/refs.ts), pour l'allumer dans l'atelier. */
  | { type: "block"; ref: string; script: string; actor: string }
  /** Une condition vient d'être regardée. */
  | { type: "test"; ref: string; result: boolean }
  /** Une boucle commence un tour. `of` : nombre de tours prévu, s'il est connu. */
  | { type: "lap"; ref: string; lap: number; of: number | null }
  | { type: "script_end"; script: string; actor: string }
  | { type: "move"; actor: string; x: number; y: number; how: "step" | "glide" | "jump" }
  | { type: "turn"; actor: string; direction: number }
  | { type: "costume"; actor: string; costume: string }
  | { type: "visible"; actor: string; visible: boolean }
  /** `until` : moment où la bulle s'efface ; `null` : elle reste. */
  | { type: "say"; actor: string; text: string; bubble: "speech" | "thought"; until: number | null; by: "script" | "scenery" }
  /** `nth` : rang de la question dans l'essai (0, 1, 2…). `until` : moment où la question et sa réponse s'effacent de la scène (posé par `pace`). */
  | { type: "ask"; actor: string; question: string; answer: string; nth: number; until: number | null }
  | { type: "variable"; name: string; value: number | string }
  | { type: "list"; name: string; items: (number | string)[] }
  | { type: "message"; message: string; by: string | null }
  | { type: "zone"; zone: string; state: "on" | "off" }
  | { type: "touch"; actor: string; zone: string }
  | { type: "onomatopoeia"; text: string }
  /** Blocage scénarisé : la scène s'arrête net. `zone` : l'endroit où le personnage s'est fait prendre. */
  | { type: "blocked"; text: string; zone?: string; actor?: string; gag?: string }
  | { type: "notice"; notice: Notice; ref?: string }
  | { type: "end" };
export type SceneEvent = Change & { at: number };
export type SceneChange = Change;

export interface ActorView {
  x: number; y: number; direction: number; costume: string; visible: boolean;
  bubble: { text: string; kind: "speech" | "thought"; until: number | null } | null;
}
export interface SceneView {
  time: number;
  actors: Record<string, ActorView>;
  zones: Record<string, "on" | "off">;
  /** Où est chaque zone pendant cet essai : un essai peut en déplacer (la porte qui change de place chaque nuit). */
  spots: Record<string, { x: number; y: number }>;
  variables: Record<string, number | string>;
  lists: Record<string, (number | string)[]>;
  answer: Value;
  /** La dernière question posée, pour la montrer dans la scène : qui demande, et ce qu'on lui répond. */
  asked: { actor: string; question: string; answer: string; nth: number; at: number; until: number | null } | null;
  blocked: string | null;
  ended: boolean;
}

/** Une zone allumée régulièrement est-elle allumée à cet instant ? */
export function cycleState(cycle: { on: number; off: number; phase: number }, at: number): "on" | "off" {
  const t = (at + cycle.phase) % (cycle.on + cycle.off);
  return t < cycle.on - 1e-6 || t > cycle.on + cycle.off - 1e-6 ? "on" : "off";
}

/** La scène avant le premier bloc. */
export function openingView(scene: Pick<PlayScene, "stage">, test: Pick<TestCase, "setup">): SceneView {
  const { stage } = scene, { setup } = test;
  const view: SceneView = {
    time: 0, answer: "", asked: null, blocked: null, ended: false,
    actors: Object.fromEntries(stage.actors.map((a) => [a.id, { x: a.x, y: a.y, direction: a.direction, costume: a.costume, visible: a.visible, bubble: null }])),
    spots: Object.fromEntries(stage.zones.map((z) => [z.id, { x: setup.zones?.[z.id]?.x ?? z.x, y: setup.zones?.[z.id]?.y ?? z.y }])),
    zones: Object.fromEntries(stage.zones.map((z) => [z.id, z.cycle ? cycleState({ ...z.cycle, phase: setup.zones?.[z.id]?.phase ?? z.cycle.phase }, 0) : z.state])),
    variables: Object.fromEntries(stage.variables.map((v) => [v.name, setup.variables?.[v.name] ?? v.initial])),
    lists: Object.fromEntries(stage.lists.map((l) => [l.name, [...(setup.lists?.[l.name] ?? l.initial)]])),
  };
  for (const z of stage.zones) if (z.cycle?.variable) view.variables[z.cycle.variable] = view.zones[z.id] === "on" ? 1 : 0;
  return view;
}

/** Applique un évènement (modifie `view`). C'est la seule façon de changer l'état de la scène. */
export function applyEvent(view: SceneView, e: SceneEvent): void {
  view.time = e.at;
  switch (e.type) {
    case "move": Object.assign(view.actors[e.actor]!, { x: e.x, y: e.y }); break;
    case "turn": view.actors[e.actor]!.direction = e.direction; break;
    case "costume": view.actors[e.actor]!.costume = e.costume; break;
    case "visible": view.actors[e.actor]!.visible = e.visible; break;
    // Dire un texte vide efface la bulle, comme dans Scratch.
    case "say": view.actors[e.actor]!.bubble = e.text === "" ? null : { text: e.text, kind: e.bubble, until: e.until }; break;
    case "ask": view.answer = e.answer; view.asked = { actor: e.actor, question: e.question, answer: e.answer, nth: e.nth, at: e.at, until: e.until }; break;
    case "variable": view.variables[e.name] = e.value; break;
    case "list": view.lists[e.name] = [...e.items]; break;
    case "zone": view.zones[e.zone] = e.state; break;
    case "blocked": view.blocked = e.text; break;
    case "end": view.ended = true; break;
  }
}
