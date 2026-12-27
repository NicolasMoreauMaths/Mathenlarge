// Tous les mots de l'interface. {x} est remplacé à l'affichage.

import { z } from "zod";
import { Text } from "./common.ts";

const group = <K extends string>(...keys: K[]) => z.strictObject(Object.fromEntries(keys.map((k) => [k, Text])) as Record<K, typeof Text>);

export const Texts = z.strictObject({
  version: z.literal(1),
  title: Text,
  short_title: Text,
  tagline: Text,
  /** lien de retour ; null pour une installation hors du site (ENT, clé USB) */
  site: z.strictObject({ label: Text, url: Text }).nullable(),
  common: group("approve", "reject", "help", "close", "home", "cancel", "money", "line", "arrows", "day", "level", "statement", "no_storage"),
  home: group(
    "form_title", "level_title", "level_note", "mode_title", "mode_bureau", "mode_bureau_note", "mode_zen", "mode_zen_note",
    "feedback_title", "feedback_now", "feedback_now_note", "feedback_strict", "feedback_strict_note", "seed_title", "seed_note",
    "start", "resume_title", "resume", "resume_evening", "resume_state", "resume_done", "see_ending", "new_game", "endings", "achievements", "settings", "replace_title", "replace_text", "replace_ok",
    "register_title", "register_line", "register_note", "replay", "rewind", "rewind_title", "rewind_text", "menu", "days", "options", "more",
  ),
  briefing: group(
    "title", "rules", "fresh", "new_badge", "known", "file_title", "count", "time", "no_time", "minutes", "reason", "reason_required", "reason_free",
    "pay_right", "pay_wrong", "pay_half", "pay_bonus", "training", "open", "chief",
  ),
  /** `advice_…` : le petit papier qui guide ; `…_touch` : version des écrans étroits */
  desk: group(
    "opening", "menu", "notebook", "progress", "balance", "clock", "clock_low", "training", "strict", "zone", "form_title", "stamp_title",
    "advice_read", "advice_read_touch", "advice_reason", "advice_reason_free", "advice_reject", "advice_reject_touch", "change", "need_line", "need_reason", "look_line", "look_reason",
  ),
  /** les papiers de la cheffe */
  warning: group("title", "note", "where", "incomplete", "fine", "sign"),
  /** la radio du poste */
  radio: group("label", "station", "power", "volume", "off", "take", "put_down", "hint", "hint_touch"),
  problems: group("reason_missing", "line_missing", "reason_unknown", "line_unknown", "day_over"),
  feedback: group(
    "filed", "fault_here", "fault_found", "your_line",
  ),
  ticket: group(
    "header", "title", "treated", "correct", "reasons", "lines", "false_alarms", "rewards", "bonuses", "fines", "extra", "pieces", "net", "before", "after", "training",
    "timed_out", "perfect", "good", "keep_going", "review_title", "review_none", "corrections", "judged_right", "judged_wrong", "judged_half", "next_day", "go_home", "replay", "thanks", "site", "site_state", "site_ready", "house_lit", "skip", "open_corrections", "mistakes",
  ),
  /** panneaux du décor */
  scene: group("chief"),
  /** le budget du soir */
  evening: group(
    "title", "heading", "news", "wallet", "bills", "required", "debt", "shop", "shop_hint", "spent", "left", "without", "all_paid", "shortage", "confirm",
    "night", "still", "bought", "savings", "debt_left", "goal", "goal_none", "goal_bought", "site_today", "site_total", "site_done", "last_night", "tickets",
  ),
  /** le fil rouge : intro, gazette, rencontres, fins */
  memories: z.strictObject({ title: Text, count: Text, open: Text, new: Text, empty: Text, hint: Text }),
  story: group(
    "next", "skip", "begin", "gazette", "gazette_day", "briefs", "letter", "to_office", "no_copy", "clock_stopped", "choices", "too_dear",
    "money_effect", "piece_effect", "goal_state", "project_state", "ending", "new_ending", "epilogue", "found", "retry", "retry_note", "locked", "others",
  ),
  achievements: group("title", "unlocked", "secret", "secret_text", "count", "got", "site_xp"),
  settings: group(
    "title", "effects", "music", "muted", "voices", "motion", "large_text", "keyboard", "sound_on", "sound_off", "reset", "reset_title", "reset_text", "reset_ok",
  ),
  help: z.strictObject({ title: Text, steps: z.array(z.strictObject({ title: Text, text: Text })).min(1), keyboard: Text }),
});
export type Texts = z.infer<typeof Texts>;
