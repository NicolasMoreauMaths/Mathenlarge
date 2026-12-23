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
  common: group("approve", "reject", "help", "close", "home", "cancel", "money", "line", "day", "level", "statement", "no_storage"),
  home: group(
    "form_title", "level_title", "level_note", "mode_title", "mode_bureau", "mode_bureau_note", "mode_zen", "mode_zen_note",
    "feedback_title", "feedback_now", "feedback_now_note", "feedback_strict", "feedback_strict_note", "seed_title", "seed_note",
    "start", "resume_title", "resume", "resume_state", "resume_done", "new_career", "replace_title", "replace_text", "replace_ok",
    "register_title", "register_line", "replay", "teacher",
  ),
  briefing: group(
    "title", "rules", "fresh", "new_badge", "file_title", "count", "time", "no_time", "minutes", "reason", "reason_required", "reason_free",
    "pay_right", "pay_wrong", "pay_bonus", "training", "open",
  ),
  desk: group(
    "notebook", "progress", "balance", "clock", "clock_low", "training", "strict", "sandbox", "alias_note", "zone", "zone_hint", "tools", "highlight_hint", "highlighted",
    "reason_title", "reason_required", "reason_optional", "reason_none", "stamp_title", "stamp_hint", "next", "finish", "back_to_teacher",
  ),
  problems: group("reason_missing", "reason_unknown", "line_unknown", "day_over"),
  feedback: group(
    "right", "wrong", "filed", "was_valid", "was_invalid", "reason_right", "reason_wrong", "reason_none", "line_right", "line_wrong", "line_none",
    "fault_here", "fault_found", "your_line", "bonus_hint",
  ),
  ticket: group(
    "header", "title", "treated", "correct", "reasons", "lines", "false_alarms", "rewards", "bonuses", "fines", "net", "before", "after", "training",
    "timed_out", "perfect", "good", "keep_going", "review_title", "review_none", "corrections", "judged_right", "judged_wrong", "next_day", "replay", "all_done", "thanks",
  ),
  teacher: group(
    "title", "intro", "import_title", "import_note", "import_button", "import_ok", "import_line", "import_fail", "import_ignored", "warnings", "not_saved",
    "added_title", "added_none", "added_line", "remove", "export", "models_title", "models_note", "model_csv", "model_json", "model_example",
    "browse_title", "all", "theme", "level", "code", "id", "id_hint", "found", "none_found", "difficulty", "try", "banks_dropped",
  ),
  help: z.strictObject({ title: Text, steps: z.array(z.strictObject({ title: Text, text: Text })).min(1), keyboard: Text }),
});
export type Texts = z.infer<typeof Texts>;
