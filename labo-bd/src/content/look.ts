// Quel dessin pour quel personnage : la même règle sert à fabriquer les images et à les afficher.
import type { Arc, ComicPanel, Opening, PlayScene, Rules, Scene, Zone } from "../schemas/index.ts";

/** Nom de fichier sans accents ni espaces. */
export const slug = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Costume d'un personnage dans une case : celui de la case, sinon celui du début de la scène, sinon son premier. Hors scène, le héros est en tenue. */
export function panelCostume(casting: { cast: readonly { id: string; costumes: readonly { id: string }[] }[] }, scene: Pick<PlayScene, "stage"> | null, a: ComicPanel["actors"][number]): string {
  return a.costume ?? scene?.stage.actors.find((x) => x.sprite === a.who)?.costume ?? (a.who === "hero" ? "héros" : casting.cast.find((c) => c.id === a.who)?.costumes[0]?.id ?? "neutre");
}
/** Poses de la scène jouée. */
export const STAGE_POSES = ["debout", "dit", "pas1", "pas2", "pas3", "pas4"] as const;
export const castKey = (who: string, costume: string, pose: string): string => `${who}/${slug(costume)}/${slug(pose)}`;

type Look = Parameters<typeof panelCostume>[0];
interface Bank { casting: Look & { heroes: readonly { id: string }[] }; arcs: readonly Arc[]; opening: Pick<Opening, "stage" | "panels">; rules: Pick<Rules, "backdrops" | "props" | "ranking">; achievements: readonly { id: string }[]; rewards: { outfits: readonly { id: string }[] } }
/** Toutes les attitudes à dessiner, dans les cases et dans la scène jouée : « qui|costume|pose ». */
export function neededPoses(c: Bank): { panels: Set<string>; stage: Set<string> } {
  const panels = new Set<string>(), stage = new Set<string>(), heroes = c.casting.heroes.map((h) => h.id), member = (id: string) => c.casting.cast.find((m) => m.id === id);
  const need = (who: string, costume: string, pose: string) => { for (const w of who === "hero" ? heroes : [who]) panels.add([w, costume, pose].join("|")); };
  const play = (s: Pick<PlayScene, "stage">) => { for (const x of s.stage.actors) if (x.sprite === "hero" || member(x.sprite)) for (const k of x.costumes) for (const pose of STAGE_POSES) for (const w of x.sprite === "hero" ? heroes : [x.sprite]) stage.add([w, k, pose].join("|")); };
  play(c.opening); for (const p of c.opening.panels) for (const x of p.actors) need(x.who, panelCostume(c.casting, null, x), x.pose);
  for (const a of c.arcs) {
    need("hero", "héros", a.cover.hero_pose); need(a.adversary, member(a.adversary)!.costumes[0]!.id, a.cover.adversary_pose);
    for (const s of a.scenes) for (const p of s.comic_panels) for (const x of p.actors) need(x.who, panelCostume(c.casting, s, x), x.pose);
    for (const s of a.scenes) for (const { interaction: i } of s.escape_clues) if (i.type === "compare") for (const { picture: q } of i.items) if (q.type === "cast") need(q.who, q.costume, q.pose);
    for (const p of a.finale_panels) for (const x of p.actors) need(x.who, panelCostume(c.casting, null, x), x.pose);
    for (const s of a.scenes) play(s);
  }
  // Les verdicts, l'enquête et le guide font parler chacun dans toutes ses tenues.
  for (const k of ["civil", "héros", "camouflage"]) for (const pose of ["victoire", "surpris", "réfléchit", "parle", "neutre"]) need("hero", k, pose);
  for (const pose of ["pointe", "vole", "en-garde"]) need("hero", "héros", pose);
  for (const m of c.casting.cast) for (const k of m.costumes) for (const pose of ["parle", "neutre"]) need(m.id, k.id, pose);
  need("croquis", "allumé", "victoire"); need("gommeur", "ombre", "en-garde");
  return { panels, stage };
}
export const SUPPORT_KINDS = ["affiche", "post-it", "étiquette", "plan", "carnet", "page-déchirée", "machine", "écran", "photo", "objet"] as const;
export const BUTTON_LOOKS = ["jaune", "rouge", "bleu", "vert", "papier", "violet", "nuit"] as const;
export const STICKERS = ["loupe", "carnet", "ampoule", "cadenas", "cadenas-ouvert", "boite", "drapeau", "corbeille", "defi"] as const;
/** Objets à manipuler pendant l'enquête. */
export const TOOLS = ["eponge", "crayon", "bouton", "cadran", "roue-1", "roue-2", "roue-3", "axe", "fiche", "prise", "prise-allumee", "fleau", "pied", "plateau", "poids", "manivelle", "socle", "tiroir", "tiroir-ouvert", "touche-0", "touche-1", "touche-2", "touche-3", "touche-4",
  "tuyau-droit", "tuyau-coude", "tuyau-te", "tuyau-croix", "tuyau-droit-plein", "tuyau-coude-plein", "tuyau-te-plein", "tuyau-croix-plein", "interrupteur", "ampoule", "ampoule-eteinte", "papier", "pigeon", "mouche", "robot", "noeud", "doigt", "loupe",
  "enclume", "banane", "flamme", "cage", "etoile", "trou", "faisceau", "fumee", "zzz", "gomme", "ressort", "tache", "eclair", "brique"] as const;
export const poseFile = (dir: "persos" | "scene", id: string): string => { const [w, k, p] = id.split("|") as [string, string, string]; return `${dir}/${castKey(w, k, p).replaceAll("/", "-")}.webp`; };
/** Tous les fichiers que le jeu peut demander. */
/** Attitudes du héros en costume, à refaire dans chaque tenue gagnée. Dossier à part : elles ne se chargent que si l'élève les porte. */
export const outfitPoses = (c: Bank): { panels: string[]; stage: string[] } => { const { panels, stage } = neededPoses(c), mine = (s: Set<string>) => [...s].filter((x) => x.split("|")[1] === "héros" && c.casting.heroes.some((h) => h.id === x.split("|")[0])); return { panels: mine(panels), stage: mine(stage) }; };
export const outfitFile = (dir: "persos" | "scene", outfit: string, id: string): string => `tenues/${outfit}/${poseFile(dir, id)}`;
export function neededImages(c: Bank): string[] {
  const { panels, stage } = neededPoses(c), scenes = c.arcs.flatMap((a) => a.scenes);
  return [
    ...c.rules.backdrops.map((b) => `lieux/${b.id}.webp`), ...[...panels].map((x) => poseFile("persos", x)), ...[...stage].map((x) => poseFile("scene", x)),
    ...scenes.flatMap((s) => [...drawnZones(s).flatMap((z) => ["on", "off"].map((o) => `zones/${s.id}-${z.id}-${o}.webp`)), ...s.escape_clues.map((k) => `indices/${s.id}-${k.id}.webp`)]),
    ...c.rules.props.flatMap((x) => x.costumes.map((k) => `zones/${x.id}-${slug(k)}.webp`)), ...SUPPORT_KINDS.map((k) => `ui/support-${slug(k)}.webp`), ...BUTTON_LOOKS.map((k) => `ui/bouton-${k}.webp`), ...STICKERS.map((k) => `ui/${k}.webp`), ...TOOLS.map((k) => `outils/${k}.webp`),
    ...c.rules.ranking.thresholds.map((t) => `ui/rang-${t.rank}.webp`), ...c.achievements.flatMap((a) => [`ui/succes-${a.id}.webp`, `ui/succes-${a.id}-gris.webp`]), "ui/titre.webp", "ui/icone-192.png", "ui/icone-512.png", "ui/icone-maskable-512.png", "ui/icone-180.png",
    ...c.rewards.outfits.flatMap((o) => (["panels", "stage"] as const).flatMap((k) => outfitPoses(c)[k].map((x) => outfitFile(k === "panels" ? "persos" : "scene", o.id, x)))),
  ];
}

/** Des zones jumelles (« rayon », « rayon-2 »…) partagent un dessin. */
export const zoneArt = (id: string): string => id.replace(/-\d+$/, "");
/** Les zones à dessiner pour une scène et ses hors-série, sans doublon. */
export const drawnZones = (s: Scene): Zone[] => { const all = new Map<string, Zone>(); for (const z of [...s.stage.zones, ...(s.hors_serie?.stage.zones ?? [])]) if (!all.has(zoneArt(z.id))) all.set(zoneArt(z.id), { ...z, id: zoneArt(z.id) }); return [...all.values()]; };
