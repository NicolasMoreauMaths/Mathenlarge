// Les fils de l'histoire : quelle scène vient ensuite, et ce qu'elle change. Aucun hasard : tout dépend des jours et des choix.
import type { Choice, GameEvent, Line, Rank, RunState, Scenario, Scene, Seat, Story, Thread } from "../schemas/index.ts";
import { french } from "../content/calc.ts";
import { cents } from "./economics.ts";

const seen = (s: RunState, id: string) => s.story.find((x) => x.scene_id === id);
/** Une scène devient possible à partir de ce jour */
export const firstDay = (x: Scene, sc: Scenario) => Math.max(1, Math.ceil((x.from_percent * sc.duration_days) / 100));

export function nextScene(story: Story, sc: Scenario, s: RunState, moment: Scene["moment"]): Scene | null {
  const today = moment === "morning" ? s.day : (s.history.at(-1)?.day ?? 0);
  if (!today || s.status === "bankrupt" || (moment === "morning" && s.status !== "running") || s.story.some((x) => x.day === today)) return null; // une scène par jour, pas plus
  return story.scenes.filter((x) => x.moment === moment && sc.threads.includes(x.thread_id) && !seen(s, x.id) && firstDay(x, sc) <= today
    && (!x.after.length || x.after.some((id) => seen(s, id))) && (!x.needs || x.needs.choices.includes(seen(s, x.needs.scene_id)?.choice ?? -1)))
    .sort((a, b) => a.from_percent - b.from_percent)[0] ?? null;
}
/** false : ce choix coûte plus que l'argent disponible */
export const canChoose = (sc: Scenario, s: RunState, c: Choice) => s.zen || c.cash >= 0 || s.cash + c.cash >= -sc.overdraft_limit;

export function playScene(sc: Scenario, events: readonly GameEvent[], s: RunState, scene: Scene, choice: number, maxReputation: number): RunState {
  const c = scene.choices[choice]; if (!c || !canChoose(sc, s, c)) throw new Error("Ce choix n'est pas possible.");
  const today = scene.moment === "morning" ? s.day : s.history.at(-1)!.day, start = today + 1, event = events.find((e) => e.id === c.event_id), last = s.free ? Infinity : sc.duration_days;
  return {
    ...s, cash: cents(s.cash + c.cash), reputation: Math.min(maxReputation, Math.max(0, s.reputation + c.reputation)), story: [...s.story, { scene_id: scene.id, choice, day: today, cash: c.cash }],
    events: event && start <= last ? [...s.events, { event_id: event.id, start, end: Math.min(last, start + event.duration_days - 1) }].sort((a, b) => a.start - b.start) : s.events,
  };
}
/** Qui est installé dans la salle : pour chaque fil, les places de la dernière scène vécue */
export function castOf(story: Story, sc: Scenario, s: RunState): Seat[] {
  return sc.threads.flatMap((id) => {
    const last = s.story.map((x) => story.scenes.find((y) => y.id === x.scene_id)!).filter((x) => x?.thread_id === id).at(-1);
    return last ? last.seats : (story.threads.find((t) => t.id === id)?.seats ?? []);
  });
}
export type ThreadProgress = { thread: Thread; scenes: { scene: Scene; choice: Choice; day: number }[]; finished: boolean; ending: string | null };
/** Le journal des rencontres : ce qu'on a vécu, fil par fil */
export function threadsOf(story: Story, sc: Scenario, s: RunState): ThreadProgress[] {
  return sc.threads.map((id) => {
    const scenes = s.story.flatMap((x) => { const scene = story.scenes.find((y) => y.id === x.scene_id); return scene?.thread_id === id ? [{ scene, choice: scene.choices[x.choice]!, day: x.day }] : []; }), end = scenes.find((x) => x.choice.ending);
    return { thread: story.threads.find((t) => t.id === id)!, scenes, finished: !!end, ending: end?.choice.ending ?? null };
  });
}

/** La soirée de fin : qui vient, où chacun s'assoit et ce qu'il dit, selon les histoires vécues, l'équipe et le rang */
export function partyOf(story: Story, sc: Scenario, s: RunState, m: { rank: Rank; sold: number }, cafe: string, maxReputation: number): { title: string; lines: Line[]; free: Line[]; seats: Seat[]; standing: string[]; guests: number } {
  const p = story.party, fill = (l: Line): Line => ({ ...l, text: l.text.replaceAll("{cafe}", cafe).replaceAll("{jours}", french(sc.duration_days, 0)).replaceAll("{clients}", french(m.sold, 0)) });
  const stories = threadsOf(story, sc, s).map((t) => t.scenes.find((x) => x.choice.finale)?.choice.finale ?? t.thread.finale), team = p.team.find((l) => s.staff.some((x) => x.id === l.who)), seats = stories.flatMap((f) => f.seats);
  const lines = [...p.opening, ...stories.flatMap((f) => f.lines), ...(team ? [team] : []), ...p.ranks[m.rank], ...p.closing].map(fill), speakers = [...new Set(lines.map((l) => l.who))];
  // Ceux qui parlent sans être assis sont debout dans la salle ; l'équipe est déjà à son poste
  return { title: p.title, lines, free: p.free.map(fill), seats, standing: speakers.filter((w) => story.characters.some((c) => c.id === w) && !seats.some((x) => x.who === w)), guests: Math.round(p.guests.min + ((p.guests.max - p.guests.min) * s.reputation) / maxReputation) };
}
