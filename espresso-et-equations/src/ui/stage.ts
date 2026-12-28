// La salle du café, dessinée sur un canvas à partir des images de images/salle et images/gens (fabriquées dans atelier/).
// Aucune règle du jeu ici : l'animation raconte le bilan que le moteur a déjà calculé.
import scene from "./salle.json" with { type: "json" };
import { createRng } from "../engine/rng.ts";
import type { Cafe, DayReport, Seat } from "../schemas/index.ts";
import { reducedMotion } from "./dom.ts";

const FW = 150, FH = 270, STEPS = 8, SEAT_W = 220, COLS = scene.tables;
/** Les passants et les clients sans histoire ; « serveuse » : toi, derrière le comptoir */
const GUESTS = ["nora", "hugo", "lea", "malik", "ines", "tom", "gaspard", "odette", "claire", "victor", "sara", "karim", "rosa", "paul", "mei", "leon"], YOU = "serveuse", STAFF = ["yasmine", "jules", "bruno", "samira", "elise"];
type Pt = [number, number];
type LayerName = keyof typeof scene.layers;
/** Les places de la file : devant la caisse, puis en remontant vers la porte */
const QUEUE: Pt[] = [[3.4, 3.8], [3.4, 3.12], [3.4, 2.44], [3.62, 1.9], [4.3, 1.9], [4.98, 1.9], [5.66, 1.9], [6.34, 1.9], [7.02, 1.9]];
const DOOR: Pt = [8.6, 1.9], OUT: Pt = [9.1, 2.45], NORTH = 8.4, SOUTH = -5.2;
/** Le kiosque : le cadrage sur la place, et les places du serveur derrière le comptoir */
const SQUARE = [250, 78, 1330, 1010], STALL = [3.35, 3.9, 2.95, 3.35];
/** Les tables : la salle, puis la grande salle, puis la terrasse. needs : l'agrandissement qui les apporte */
const TABLES = [...COLS.salle.map(([x, y]) => ({ x: x!, y: y!, needs: "" })), ...COLS.aile.map(([x, y]) => ({ x: x!, y: y!, needs: "grande_salle" })), ...COLS.terrasse.map(([x, y]) => ({ x: x!, y: y!, needs: "terrasse" }))];
/** Dans la grande salle, l'allée par laquelle on rejoint chaque table */
const LANES = [-0.1, -1.75, -1.45, -0.9], AISLE = 3.0;
const SEATS = TABLES.flatMap((t, k) => [{ table: k, side: "n", x: t.x, y: t.y + 0.6, flip: false, needs: t.needs }, { table: k, side: "o", x: t.x - 0.6, y: t.y, flip: true, needs: t.needs }]);
const FX: Record<string, "rain" | "snow" | "sun"> = { pluie: "rain", coup_de_froid: "snow", grand_soleil: "sun" };

type Outcome = { item: string | null; price: number; lost: "stock" | "menu" | "queue" | null };
type Guest = { who: string; x: number; y: number; path: Pt[]; row: 0 | 1 | 2; flip: boolean; step: number; walking: boolean; mode: "arrive" | "queue" | "sit" | "leave"; wait: number; out: Outcome; told: boolean; seat: number; bubble: { icon: string; bad: boolean; age: number } | null; speed: number };
type Float = { text: string; x: number; y: number; age: number; kind: "good" | "love" | "note" | "code"; drift: number };
type Worker = { who: string; x: number; goal: number; wait: number; step: number; spots: readonly number[] };
export type Tick = { revenue: number; sold: number; lost: number; slot: number; progress: number; items: Record<string, number> };
export type StageEvent = "sale" | "lost" | "enter" | "cup";
export type Look = { upgrades: readonly string[]; events: readonly string[]; mood: "day" | "evening"; crowd: boolean; cafe: Cafe; staff: readonly string[]; cast: readonly Seat[]; /** le local voisin est à louer */ vacant: boolean; /** le petit kiosque du début, ou la salle */ place: "salle" | "kiosque"; music: boolean; /** la soirée de fin : ceux qui dansent */ party: readonly string[] | null; /** place à laisser libre sur les bords, en pixels : haut, droite, bas, gauche */ pad: readonly [number, number, number, number] };

export function createStage(canvas: HTMLCanvasElement, cafe: Cafe) {
  const ctx = canvas.getContext("2d")!, images = new Map<string, HTMLImageElement | HTMLCanvasElement>(), rng = createRng("salle", "decor"), back = document.createElement("canvas"), bctx = back.getContext("2d")!;
  let look: Look = { upgrades: [], events: [], mood: "day", crowd: false, cafe, staff: [], cast: [], vacant: false, place: "salle", music: false, party: null, pad: [0, 0, 0, 0] }, view = { k: 1, dx: 0, dy: 0 }, raf = 0, last = 0, clock = 0, held = false, paused = false, dusk = 0, backKey = "", quiet = 0.4;
  let shot: number[] = [28, 28, 1644, 1272], guests: Guest[] = [], floats: Float[] = [], taken = new Set<number>(), nextWalker = 1, nextNote = 0, nextHeart = 3, nextCode = 5, steam: { x: number; y: number; age: number; r: number }[] = [], dust: { x: number; y: number; vx: number; vy: number; age: number; r: number }[] = [], still = false;
  /** Quand chaque objet est apparu : un achat tombe en place, au lieu de surgir */
  const born = new Map<string, { at: number; seen: number }>(); let frameNo = 0;
  const you: Worker = { who: YOU, x: 3.4, goal: 3.4, wait: 1, step: 0, spots: [3.4, 4.4, 3.4, 3.4] };
  const behind: Worker[] = [{ who: "bruno", x: 1.9, goal: 1.9, wait: 2, step: 0, spots: [1.7, 2.5, 2.1] }, { who: "yasmine", x: 5.5, goal: 5.5, wait: 1.5, step: 0, spots: [5.5, 5.9, 5.1] }];
  /** La fête : les invités dansent, puis se rangent devant le comptoir pour la photo */
  let dancers: { who: string; x: number; y: number; to: Pt; beat: number; step: number; row: 0 | 1; flip: boolean }[] = [], posing = false, confetti: { x: number; y: number; vx: number; vy: number; end: number; turn: number; spin: number; color: string; age: number }[] = [], nextThrow = 0;
  const FLOOR: Pt[] = [[4.05, 3.35], [5.45, 3.3], [3.0, 2.85], [6.55, 3.05], [4.75, 2.35], [3.6, 1.75], [6.0, 2.1], [7.2, 2.2], [4.7, 1.2], [2.95, 0.75], [7.2, 1.2], [3.9, 0.3]], POSE: Pt[] = [[4.45, 2.6], [5.25, 2.6], [3.65, 2.6], [6.05, 2.6], [2.85, 2.6], [4.75, 3.7], [5.55, 3.7], [3.95, 3.7], [6.35, 3.7], [3.15, 3.7], [6.85, 2.6], [2.35, 3.7]], PAPER = ["#e05a47", "#f2b84b", "#7fb069", "#5b9bd5", "#e98fb0", "#fff3d6"];
  /** Jules apporte les commandes en salle ; Élise accueille près de la porte ; Samira compte les stocks */
  const jules = { x: 4.6, y: 3.7, path: [] as Pt[], home: [] as Pt[], row: 1 as 0 | 1 | 2, flip: false, step: 0, pause: 0, todo: [] as number[], carry: false };
  let day: null | { queue: { at: number; slot: number; out: Outcome; show: boolean }[]; t: number; length: number; speed: number; tick: Tick; slotEnds: number[]; onTick: (t: Tick) => void; onEvent: (kind: StageEvent) => void; done: () => void } = null;

  /** Le quartier se fond dans l'ombre sur ses quatre bords : jamais de coupure nette, même sur un très grand écran */
  function soften(im: HTMLImageElement) {
    const c = document.createElement("canvas"), g = c.getContext("2d")!, w = (c.width = im.width), hgt = (c.height = im.height); g.drawImage(im, 0, 0); g.globalCompositeOperation = "destination-in";
    for (const [x, y] of [[w, 0], [0, hgt]] as const) { const f = g.createLinearGradient(0, 0, x, y), n = 10; for (let i = 0; i <= n; i++) { const t = i / n, e = t * t * (3 - 2 * t); f.addColorStop(0.24 * t, `rgba(0,0,0,${e})`); f.addColorStop(1 - 0.24 * t, `rgba(0,0,0,${e})`); } g.fillStyle = f; g.fillRect(0, 0, w, hgt); }
    return c;
  }
  const load = (path: string) => new Promise<void>((ok) => { if (images.has(path)) return ok(); const im = new Image(); im.onload = () => { images.set(path, path.includes("quartier") ? soften(im) : im); backKey = ""; ok(); }; im.onerror = () => ok(); im.src = path; });
  const kiosk = () => look.place === "kiosque";
  const has = (id: string) => look.upgrades.includes(id), on = (id: string) => look.events.includes(id), hired = (id: string) => look.staff.includes(id);
  /** Seulement ce qui se voit : les autres sols, murs et meubles se chargent quand on les choisit */
  const wanted = (): LayerName[] => {
    if (kiosk()) return ["quartier", "kiosque-fond", "kiosque", "chevalet", "reverbere"];
    const c = look.cafe, room = [c.floor !== "parquet" && `sol-${c.floor}`, c.walls !== "sauge" && `mur-${c.walls}`].filter(Boolean) as string[];
    return ["quartier", "fond", ...room, ...(has("grande_salle") ? ["aile", "aile-facade", ...room.map((n) => `aile-${n}`)] : []), `comptoir-${c.counter}`, `table-${c.furniture}`, `chaise-${c.furniture}-n`, `chaise-${c.furniture}-o`, "machine", "machine-rapide", "radio", "panneau", "facade", "chevalet", "reverbere", "terrasse", "parasol", "a-louer", "p-cafe", "p-vase", "p-journal", "p-ordi",
      ...c.items.map((i) => `d-${i}`), "am-isolation", "am-enseigne", "am-carte_fidelite", "am-vitrine_froide", "ev-travaux_rue", "ev-fete_ecole"].filter((n) => n in scene.layers) as LayerName[];
  };
  const fetchLook = () => Promise.all([...wanted().map((n) => load(`images/salle/${n}.webp`)), ...[...GUESTS, ...STAFF, YOU].map((n) => load(`images/gens/${n}.webp`))]);
  // La salle n'apparaît, en douceur, qu'une fois tous ses décors arrivés : on ne la voit plus se monter morceau par morceau.
  canvas.classList.add("empty");
  const reveal = async (): Promise<void> => { if (!canvas.classList.contains("empty")) return; const need = wanted(); await Promise.all(need.map((n) => load(`images/salle/${n}.webp`))); if (wanted().join() !== need.join()) return reveal(); draw(); canvas.classList.remove("empty"); };
  setTimeout(() => void reveal());
  const loading = fetchLook().then(() => { quiet = 0.4; draw(); });
  const at = (x: number, y: number, z = 0): Pt => [0, 1].map((i) => scene.origin[i]! + x * scene.x[i]! + y * scene.y[i]! + z * scene.z[i]!) as Pt;

  // ─── Cadrage ───
  /** La partie du décor à montrer : elle s'élargit quand le café s'agrandit */
  const roomShot = () => [has("grande_salle") ? -240 : 60, 92, 1455, has("grande_salle") ? 1240 : has("terrasse") ? 1170 : 1110];
  const goalShot = () => kiosk() ? SQUARE : look.party ? roomShot() : [has("grande_salle") ? -292 : 28, 28, 1644, has("terrasse") ? 1385 : has("grande_salle") ? 1330 : 1272];
  function fit() {
    const dpr = canvas.width / (canvas.clientWidth || 1), [top, right, bottom, left] = look.pad, w = canvas.clientWidth - left - right, hgt = canvas.clientHeight - top - bottom, [x0, y0, x1, y1] = shot as [number, number, number, number], k = Math.max(0.05, Math.min((w - 16) / (x1 - x0), (hgt - 12) / (y1 - y0)));
    view = { k: k * dpr, dx: (left + w / 2 - ((x0 + x1) / 2) * k) * dpr, dy: (top + hgt / 2 - ((y0 + y1) / 2) * k) * dpr };
  }
  function resize() {
    const w = canvas.clientWidth, hgt = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (!w || !hgt) return;
    const W = Math.round(w * dpr), H = Math.round(hgt * dpr); if (canvas.width !== W || canvas.height !== H) { canvas.width = back.width = W; canvas.height = back.height = H; }
    backKey = ""; fit(); canvas.dispatchEvent(new CustomEvent("stage-resize")); draw();
  }
  /** Où tombe un point de la salle, en pixels de la page, par rapport au coin du canvas */
  const locate = (x: number, y: number, z = 0): Pt => { const [a, b] = at(x, y, z), dpr = canvas.width / (canvas.clientWidth || 1); return [(a * view.k + view.dx) / dpr, (b * view.k + view.dy) / dpr]; };

  // ─── Dessin ───
  /** Pose une couche. Un objet qui vient d'arriver tombe en place ; un sol ou un mur apparaît en fondu. */
  function layer(name: string, c = ctx, dx = 0, dy = 0, key = name) {
    const im = images.get(`images/salle/${name}.webp`), b = (scene.layers as Record<string, number[]>)[name]; if (!im || !b) return;
    let mark = born.get(key); if (!mark || mark.seen < frameNo - 2) { mark = { at: still || quiet > 0 ? -9 : clock, seen: 0 }; born.set(key, mark); if (mark.at > 0 && !/^(quartier|fond|sol|mur|aile)/.test(name)) puff(b[0]! + dx + im.width / 2, b[3]! + dy, im.width / 3); } mark.seen = frameNo;
    const t = Math.min(1, (clock - mark.at) / 0.55), flat = /^(quartier|fond|sol|mur|aile)/.test(name), w = name === "quartier" ? b[2]! - b[0]! : im.width, hgt = name === "quartier" ? b[3]! - b[1]! : im.height;
    if (t >= 1) { c.drawImage(im, b[0]! + dx, b[1]! + dy, w, hgt); return; }
    moving = true; c.save(); c.globalAlpha = Math.min(1, t * 2.5); const s = 1 - t, bounce = flat ? 0 : -90 * s * s * Math.abs(Math.cos(t * Math.PI * 1.5)); c.drawImage(im, b[0]! + dx, b[1]! + dy + bounce, w, hgt); c.restore();
  }
  let moving = false;
  const puff = (x: number, y: number, r: number, n = 8) => { for (let i = 0; i < n; i++) dust.push({ x: x + (rng() - 0.5) * r * 2, y: y - rng() * 14, vx: (rng() - 0.5) * 70, vy: -18 - rng() * 30, age: 0, r: 10 + rng() * 14 }); };
  function person(who: string, x: number, y: number, row: number, col: number, flip: boolean, shadow = true, alpha = 1, lift = 0) {
    const im = images.get(`images/gens/${who}.webp`), [px, py] = at(x, y); if (alpha <= 0) return;
    ctx.globalAlpha = alpha; if (shadow) { ctx.fillStyle = "rgba(43,24,14,.22)"; ctx.beginPath(); ctx.ellipse(px, py, 30, 14, 0, 0, 7); ctx.fill(); }
    if (im) { ctx.save(); ctx.translate(px, py - lift); if (flip) ctx.scale(-1, 1); const w = col > STEPS ? SEAT_W : FW; ctx.drawImage(im, col * FW, row * FH, w, FH, -FW / 2, -FH * 0.9, w, FH); ctx.restore(); }
    ctx.globalAlpha = 1;
  }
  const seated = (g: Guest) => g.mode === "sit" && !g.path.length, edge = (y: number) => Math.min(1, Math.max(0, Math.min((NORTH - y) / 1.4, (y - SOUTH) / 1.4)));
  const guest = (g: Guest) => person(g.who, g.x, g.y, seated(g) ? 1 : g.row, seated(g) ? STEPS + 1 : g.walking ? 1 + (Math.floor(g.step) % STEPS) : 0, g.flip, !seated(g), g.x > 8 ? edge(g.y) : 1);
  const worker = (p: Worker) => { const go = Math.abs(p.goal - p.x) > 0.02; person(p.who, p.x, kiosk() ? 5.42 : 5.62, go && p.goal < p.x ? 0 : 1, go ? 1 + (Math.floor(p.step) % STEPS) : 0, go && p.goal > p.x, true, 1, hop(p.x)); };
  /** Le petit saut en rythme */
  const hop = (beat: number, height = 9) => (look.party && !still && !posing ? Math.abs(Math.sin((clock * 1.9 + beat * 0.37) * Math.PI)) * height : 0);
  /** Ce qui ne bouge pas, derrière tout le monde : dessiné une fois, puis recopié */
  function backdrop() {
    if (kiosk()) {
      const key = [view.k, view.dx, view.dy, back.width, "kiosque"].join("|"); if (key === backKey) return;
      moving = false; bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.clearRect(0, 0, back.width, back.height); bctx.setTransform(view.k, 0, 0, view.k, view.dx, view.dy); bctx.imageSmoothingQuality = "high"; layer("quartier", bctx); layer("kiosque-fond", bctx); backKey = moving ? "" : key; return;
    }
    const c = look.cafe, room = [c.floor !== "parquet" && `sol-${c.floor}`, c.walls !== "sauge" && `mur-${c.walls}`].filter(Boolean) as string[], big = has("grande_salle"), items = ["plantes", "guirlande", "neon", "bibliotheque", "diplome"].filter((i) => c.items.includes(i)), key = [view.k, view.dx, view.dy, back.width, big, look.vacant, c.name, room.join(), items.join(), has("isolation"), has("terrasse")].join("|");
    for (const n of ["quartier", "fond", ...room, ...(big ? ["aile", ...room.map((r) => `aile-${r}`)] : []), "panneau", ...items.map((i) => `d-${i}`), has("isolation") && "am-isolation", has("terrasse") && "terrasse", look.vacant && !big && "a-louer"]) if (n && born.has(n)) born.get(n)!.seen = frameNo;
    if (key === backKey) return;
    moving = false; bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.clearRect(0, 0, back.width, back.height); bctx.setTransform(view.k, 0, 0, view.k, view.dx, view.dy); bctx.imageSmoothingQuality = "high";
    layer("quartier", bctx); if (look.vacant && !big) layer("a-louer", bctx); if (has("terrasse")) layer("terrasse", bctx);
    layer("fond", bctx); for (const r of room) layer(r, bctx); if (big) { layer("aile", bctx); for (const r of room) layer(`aile-${r}`, bctx); }
    if (has("isolation")) layer("am-isolation", bctx); layer("panneau", bctx); sign(bctx); for (const i of items) layer(`d-${i}`, bctx);
    backKey = moving ? "" : key;
  }
  /** Le nom du café, écrit sur la planche du mur du fond, dans la même perspective */
  function sign(c: CanvasRenderingContext2D) {
    if (!images.has("images/salle/panneau.webp")) return;
    const [x, y] = at(6.12, 6.28, 2.76); c.save(); c.translate(x, y); c.transform(scene.x[0]!, scene.x[1]!, -scene.z[0]!, -scene.z[1]!, 0, 0); c.scale(0.01, 0.01);
    c.textAlign = "center"; c.textBaseline = "middle"; let size = 25; c.font = `${size}px Caprasimo, serif`; const w = c.measureText(look.cafe.name).width; if (w > 244) { size *= 244 / w; c.font = `${size}px Caprasimo, serif`; }
    c.fillStyle = "rgba(20,8,0,.6)"; c.fillText(look.cafe.name, 0.8, 2.6); c.fillStyle = "#ffe3a6"; c.fillText(look.cafe.name, 0, 1.4); c.restore();
  }
  function draw() {
    frameNo++; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); if (!canvas.width) return;
    backdrop(); ctx.drawImage(back, 0, 0); ctx.setTransform(view.k, 0, 0, view.k, view.dx, view.dy); ctx.imageSmoothingQuality = "high"; moving = false;
    const c = look.cafe, chair = (k: number, side: string) => { const t = TABLES[k]!, [dx, dy] = at(t.x, t.y); layer(`chaise-${c.furniture}-${side}`, ctx, dx - scene.origin[0]!, dy - scene.origin[1]!, `chaise${k}${side}${c.furniture}`); };
    if (kiosk()) {
      worker(you); layer("kiosque"); vapour(); const out = [...guests.map((g) => ({ z: g.x - g.y, go: () => guest(g) })), { z: 10.15 - 3.95, go: () => layer("reverbere") }, { z: 9.55 - 1.15, go: () => layer("chevalet") }]; for (const i of out.sort((a, b) => a.z - b.z)) i.go();
      weather(); evening(); bubbles(); return;
    }
    for (const p of behind) if (hired(p.who)) worker(p); worker(you);
    layer(`comptoir-${c.counter}`); layer(has("machine_rapide") ? "machine-rapide" : "machine"); if (has("vitrine_froide")) layer("am-vitrine_froide"); if (has("carte_fidelite")) layer("am-carte_fidelite"); if (c.items.includes("bocal")) layer("d-bocal"); layer("radio");
    vapour();
    const inside: { z: number; go: () => void }[] = [], outside: { z: number; go: () => void }[] = [];
    TABLES.forEach((t, k) => {
      if (t.needs && !has(t.needs)) return;
      const list = t.needs === "terrasse" ? outside : inside, [dx, dy] = at(t.x, t.y).map((v, i) => v - scene.origin[i]!) as Pt, z = t.x - t.y, here = look.cast.filter((p) => p.table - 1 === k), cup = SEATS.some((s, i) => s.table === k && taken.has(i) && guests.some((g) => g.seat === i && seated(g)));
      const prop = here.find((p) => p.prop && p.prop !== "cafe")?.prop ?? (here.length || cup ? "cafe" : "vase");
      list.push({ z, go: () => { layer(`table-${c.furniture}`, ctx, dx, dy, `table${k}${c.furniture}`); layer(`p-${prop}`, ctx, dx, dy, `prop${k}${prop}`); if (prop === "ordi" && !still) screen(t.x, t.y); } }, { z: z - 0.62, go: () => chair(k, "n") }, { z: z - 0.61, go: () => chair(k, "o") });
      for (const p of here) list.push({ z: z - 0.3, go: () => person(p.who, SEATS[2 * k + (p.side === "o" ? 1 : 0)]!.x, SEATS[2 * k + (p.side === "o" ? 1 : 0)]!.y, 1, STEPS + 1, p.side === "o", false) });
      if (t.needs === "terrasse") list.push({ z: z + 0.05, go: () => layer("parasol", ctx, dx, dy, `parasol${k}`) });
    });
    for (const g of guests) { const s = seated(g) ? TABLES[SEATS[g.seat]!.table]! : null; (g.x < 8.05 ? inside : outside).push({ z: s ? s.x - s.y - 0.3 : g.x - g.y, go: () => guest(g) }); }
    for (const p of dancers) { const go = p.x !== p.to[0] || p.y !== p.to[1]; inside.push({ z: p.x - p.y, go: () => person(p.who, p.x, p.y, p.row, go ? 1 + (Math.floor(p.step) % STEPS) : 0, p.flip, true, 1, go ? 0 : hop(p.beat, 15)) }); }
    if (c.items.includes("chat")) inside.push({ z: 3.25 - 0.6, go: () => { layer("d-chat"); } });
    if (hired("jules") && !look.party) inside.push({ z: jules.x - jules.y, go: () => person("jules", jules.x, jules.y, jules.row, jules.path.length ? 1 + (Math.floor(jules.step) % STEPS) : 0, jules.flip) });
    if (hired("elise")) inside.push({ z: 7.35 - 3.35, go: () => person("elise", 7.35, 3.35, 1, 0, false) });
    if (hired("samira")) inside.push({ z: 0.72 - 5.35, go: () => person("samira", 0.75, 5.3, 1, 0, true) });
    for (const i of inside.sort((a, b) => a.z - b.z)) i.go();
    layer("facade"); if (has("grande_salle")) layer("aile-facade"); if (on("fete_ecole")) layer("ev-fete_ecole");
    outside.push({ z: 10.15 - 3.95, go: () => layer("reverbere") }, { z: 9.55 - 1.15, go: () => layer("chevalet") });
    if (has("enseigne")) outside.push({ z: 9.15 - 5.95, go: () => layer("am-enseigne") });
    if (on("travaux_rue")) outside.push({ z: 9.6 - 3.6, go: () => layer("ev-travaux_rue") });
    for (const i of outside.sort((a, b) => a.z - b.z)) i.go();
    for (const d of dust) { ctx.fillStyle = `rgba(238,222,196,${0.75 * (1 - d.age)})`; ctx.beginPath(); ctx.arc(d.x + d.vx * d.age, d.y + d.vy * d.age, d.r * (0.5 + d.age), 0, 7); ctx.fill(); }
    weather(); evening(); if (look.party) disco(); paper(); bubbles();
  }
  const vapour = () => { for (const s of steam) { ctx.fillStyle = `rgba(255,250,240,${0.26 * (1 - s.age)})`; ctx.beginPath(); ctx.arc(s.x + Math.sin(s.age * 5 + s.r) * 5, s.y - s.age * 70, s.r * (0.6 + s.age), 0, 7); ctx.fill(); } };
  /** La lueur de l'écran change au rythme de la frappe */
  function screen(x: number, y: number) { const [a, b] = at(x - 0.1, y, 0.95), g = ctx.createRadialGradient(a, b, 2, a, b, 70); g.addColorStop(0, `rgba(190,228,245,${0.2 + 0.1 * Math.sin(clock * 9) * Math.sin(clock * 2.3)})`); g.addColorStop(1, "rgba(190,228,245,0)"); ctx.fillStyle = g; ctx.fillRect(a - 70, b - 70, 140, 140); }
  /** Tout ce qui est visible, en unités du décor */
  const seen = () => { const x0 = -view.dx / view.k, y0 = -view.dy / view.k; return [x0, y0, x0 + canvas.width / view.k, y0 + canvas.height / view.k] as const; };
  /** Dehors : tout, sauf l'intérieur du café */
  function outdoors() {
    const [x0, y0, x1, y1] = seen(), front = has("grande_salle") ? -3.45 : -0.05; ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); if (kiosk()) return;
    ([[-0.25, 6.6, 3.1], [8.05, 6.6, 3.1], [8.05, 6.6, 0], [8.05, front, 0], [-0.25, front, 0], [-0.25, front, 3.1]] as const).forEach(([x, y, z], i) => { const [a, b] = at(x, y, z); if (i) ctx.lineTo(a, b); else ctx.moveTo(a, b); }); ctx.closePath();
  }
  function weather() {
    for (const kind of new Set(look.events.map((e) => FX[e]))) {
      if (!kind) continue;
      const [x0, y0, x1, y1] = seen(); ctx.save(); outdoors(); ctx.clip("evenodd"); ctx.globalCompositeOperation = kind === "sun" ? "soft-light" : "source-atop";
      ctx.fillStyle = kind === "sun" ? "rgba(255,214,120,.42)" : kind === "rain" ? "rgba(52,76,104,.36)" : "rgba(226,238,248,.34)"; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      if (kind !== "sun") {
        const r = createRng("meteo", kind), n = Math.round((kind === "rain" ? 0.00011 : 0.00007) * (x1 - x0) * (y1 - y0)), t = still ? 0.4 : clock, H = y1 - y0 + 60;
        ctx.globalCompositeOperation = "source-atop"; ctx.strokeStyle = "rgba(225,238,248,.5)"; ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2; ctx.beginPath();
        for (let i = 0; i < n; i++) {
          const x = x0 + r() * (x1 - x0), v = kind === "rain" ? 900 + r() * 300 : 70 + r() * 50, y = ((r() * H + t * v) % H) + y0 - 40;
          if (kind === "rain") { ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 22); } else { ctx.moveTo(x, y); ctx.arc(x + Math.sin(t + i) * 14, y, 2 + r() * 2.4, 0, 7); }
        }
        if (kind === "rain") ctx.stroke(); else ctx.fill();
      }
      ctx.restore();
    }
  }
  /** Le soir : tout bleuit, sauf la lumière des lampes. On assombrit seulement ce qui est déjà dessiné. */
  function evening() {
    if (dusk < 0.01) return;
    const [x0, y0, x1, y1] = seen(); ctx.save(); ctx.globalCompositeOperation = "source-atop"; outdoors(); ctx.fillStyle = `rgba(28,28,70,${0.24 * dusk})`; ctx.fill("evenodd"); ctx.fillStyle = `rgba(38,34,74,${(look.party ? 0.16 : 0.44) * dusk})`; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); if (look.party) { outdoors(); ctx.fillStyle = `rgba(24,22,60,${0.36 * dusk})`; ctx.fill("evenodd"); }
    const lights: (readonly [number, number, number, number, number])[] = [[2.1, 4.6, 1.5, 330, 0.27], [3.9, 4.6, 1.5, 330, 0.27], [5.7, 4.6, 1.5, 330, 0.27], [10.15, 3.95, 2.8, 260, 0.42], [1.5, 2.4, 0.8, 300, 0.2], [15.95, -3.5, 2.7, 240, 0.4], [15.95, 14, 2.7, 240, 0.4]];
    if (kiosk()) lights.splice(0, 5, [2.9, 4.8, 2.6, 300, 0.42], [4.25, 4.8, 2.6, 300, 0.42], [3.5, 3.4, 0.4, 330, 0.3], [10.15, 3.95, 2.8, 260, 0.42]);
    if (has("grande_salle")) lights.push([0.4, -0.35, 1.5, 320, 0.34], [4.6, -1.8, 0.8, 340, 0.2]); if (has("terrasse")) lights.push([9.05, -1.6, 0.8, 260, 0.22]); if (look.cafe.items.includes("guirlande")) lights.push([0.2, 3.6, 2.8, 360, 0.1], [2.4, 6.2, 2.8, 360, 0.08]); if (look.cafe.items.includes("neon")) lights.push([1, 6.3, 1.8, 170, 0.2]);
    for (const [x, y, z, r, a] of lights) { const [a0, b0] = at(x, y, z), g = ctx.createRadialGradient(a0, b0, 4, a0, b0, r); g.addColorStop(0, `rgba(255,196,110,${a * dusk * (look.party && x < 8 ? 0.7 : 1.5)})`); g.addColorStop(1, "rgba(255,196,110,0)"); ctx.fillStyle = g; ctx.fillRect(a0 - r, b0 - r, 2 * r, 2 * r); }
    ctx.restore();
  }
  /** Trois lumières de couleur qui se promènent sur le sol */
  function disco() {
    ctx.save(); ctx.globalCompositeOperation = "soft-light";
    ([["255,120,150", 0], ["120,210,255", 2.1], ["255,214,90", 4.2]] as const).forEach(([rgb, shift]) => { const t = still ? shift : clock * 0.7 + shift, [x, y] = at(4.4 + Math.cos(t) * 2.6, 2.3 + Math.sin(t * 1.3) * 1.5), r = 250, g = ctx.createRadialGradient(x, y, 8, x, y, r); g.addColorStop(0, `rgba(${rgb},${0.85 * dusk})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); });
    ctx.restore();
  }
  function paper() { for (const p of confetti) { ctx.save(); ctx.globalAlpha = Math.min(1, (6 - p.age) * 1.2); ctx.translate(p.x, p.y); ctx.rotate(p.turn); ctx.scale(1, p.y < p.end ? Math.cos(p.age * p.spin * 1.7) : 0.55); ctx.fillStyle = p.color; ctx.fillRect(-7, -4.5, 14, 9); ctx.restore(); } }
  /** Des confettis partout dans la salle, chacun retombe à sa place sur le sol */
  function burst(n: number) { if (still) return; for (let i = 0; i < n; i++) { const [x, end] = at(0.4 + rng() * 7.2, 0.4 + rng() * 5.4); confetti.push({ x: x + (rng() - 0.5) * 60, y: end - 560 - rng() * 330, vx: (rng() - 0.5) * 46, vy: 150 + rng() * 120, end, turn: rng() * 6, spin: 2 + rng() * 4, color: PAPER[Math.floor(rng() * PAPER.length)]!, age: 0 }); } }
  function dance(dt: number) {
    for (const p of dancers) {
      const dx = p.to[0] - p.x, dy = p.to[1] - p.y, step = 1.9 * dt; p.step += dt * 11;
      if (Math.abs(dx) + Math.abs(dy) <= step) { [p.x, p.y] = p.to; if (posing) { p.row = 1; p.flip = p.beat % 2 === 1; } else { const turn = Math.floor(clock * 0.95 + p.beat * 0.8) % 6; p.row = turn === 5 ? 0 : 1; p.flip = turn % 2 === 1; } }
      else if (Math.abs(dx) > 0.01) { p.x += Math.sign(dx) * Math.min(step, Math.abs(dx)); [p.row, p.flip] = dx < 0 ? [0, false] : [1, true]; } else { p.y += Math.sign(dy) * Math.min(step, Math.abs(dy)); [p.row, p.flip] = dy > 0 ? [0, true] : [1, false]; }
    }
    if (look.party && !posing && (nextThrow -= dt) < 0) { nextThrow = 0.5; burst(5); }
    confetti = confetti.filter((p) => { p.age += dt; if (p.y < p.end) { p.x += (p.vx + Math.sin(p.age * 3 + p.spin) * 40) * dt; p.y = Math.min(p.end, p.y + p.vy * dt); p.turn += p.spin * dt; } return p.age < 6; });
  }
  function bubbles() {
    const small = Math.max(1, 0.62 / (view.k / Math.min(2, devicePixelRatio || 1)));
    for (const g of guests) if (g.bubble) {
      const [x, y0] = at(g.x, g.y, 2.05), pop = Math.min(1, g.bubble.age * 6), im = images.get(`images/objets/${g.bubble.icon}.webp`), r = 38 * pop * Math.min(1.5, small), y = y0 - r * 0.6;
      ctx.fillStyle = "#fffaf0"; ctx.strokeStyle = g.bubble.bad ? "#a83e22" : "#54705a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0.5 * Math.PI + 0.3, 2.5 * Math.PI - 0.3); ctx.lineTo(x, y + r * 1.35); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (im) ctx.drawImage(im, x - r * 0.72, y - r * 0.72, r * 1.44, r * 1.44);
      if (g.bubble.bad && g.out.lost !== "queue") { ctx.beginPath(); ctx.moveTo(x - r * 0.62, y + r * 0.62); ctx.lineTo(x + r * 0.62, y - r * 0.62); ctx.lineWidth = 6; ctx.stroke(); }
    }
    ctx.textAlign = "center"; ctx.lineJoin = "round";
    const INK = { good: "#3f6b3c", love: "#c8453a", note: "#b06a24", code: "#3c5570" };
    for (const f of floats) { const a = Math.min(1, (1 - f.age) * 2.2), size = (f.kind === "good" ? 34 : 30) * Math.min(1.5, small), x = f.x + Math.sin(f.age * 5 + f.drift) * (f.kind === "good" ? 0 : 12) + f.drift * f.age * 6; ctx.font = `${Math.round(size)}px Caprasimo, serif`; ctx.globalAlpha = a; ctx.lineWidth = 7; ctx.strokeStyle = "#fffaf0"; ctx.fillStyle = INK[f.kind]; ctx.strokeText(f.text, x, f.y - f.age * 80); ctx.fillText(f.text, x, f.y - f.age * 80); ctx.globalAlpha = 1; }
  }

  // ─── Mouvement ───
  const PRICE = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
  function spawn(out: Outcome, passer = false) {
    const busy = (w: string) => guests.some((g) => g.who === w) || look.cast.some((p) => p.who === w), free = GUESTS.filter((w) => !busy(w)); if (!free.length) return null;
    const far = rng() < 0.6, x = has("terrasse") && !far ? 9.98 + rng() * 0.3 : 9.25 + rng() * 0.5;
    const g: Guest = { who: free[Math.floor(rng() * free.length)]!, x, y: far ? NORTH - 0.1 : SOUTH + 0.1, path: [], row: far ? 1 : 0, flip: !far, step: rng() * 8, walking: true, mode: "arrive", wait: 0, out, told: false, seat: -1, bubble: null, speed: 2.3 + rng() * 0.4 };
    g.path = passer ? (far && has("terrasse") ? [[g.x, 0.85], [10.1, 0.85], [10.1, SOUTH]] : [[g.x, far ? SOUTH : NORTH]]) : [[g.x, DOOR[1]], [DOOR[0] - 0.9, DOOR[1]]];
    if (passer) g.mode = "leave";
    guests.push(g); return g;
  }
  const count = (d: NonNullable<typeof day>, { item, price, lost }: Outcome) => { if (lost) d.tick.lost++; else { d.tick.sold++; d.tick.revenue += price; if (item) d.tick.items[item] = (d.tick.items[item] ?? 0) + 1; } };
  function tell(g: Guest) {
    if (g.told) return;
    g.told = true;
    const { item, price, lost } = g.out, d = day;
    if (d) { count(d, g.out); d.onEvent(lost ? "lost" : "sale"); }
    if (lost) g.bubble = { icon: lost === "queue" ? "attente" : item ?? "alerte", bad: true, age: 0 };
    else if (price) { const [x, y] = at(3.4, 4.7, 1.7); floats.push({ text: "+" + PRICE.format(price), x: x + (rng() - 0.5) * 40, y, age: 0, kind: "good", drift: 0 }); }
  }
  function leave(g: Guest) {
    g.mode = "leave"; const north = rng() < 0.6, { x, y } = g, away: Pt[] = north ? [OUT, [OUT[0], NORTH + 0.1]] : has("terrasse") ? [[10.05, OUT[1]], [10.05, SOUTH - 0.1]] : [OUT, [OUT[0], SOUTH - 0.1]];
    if (x > 8.05) { g.path = [[9.9, y], [9.9, north ? NORTH + 0.1 : SOUTH - 0.1]]; return; } // il était en terrasse
    const room: Pt[] = y < 0.2 ? [...wayTo(x, y).reverse(), [AISLE, 2.58], [7.3, 2.58]] : x < 2.9 ? [[x, 2.58], [7.3, 2.58]] : y > 2.7 ? [[Math.max(x, 7.25), y], [Math.max(x, 7.25), OUT[1]]] : [[x, OUT[1]]];
    g.path = [...room, ...away];
  }
  /** Dans la grande salle : l'allée, puis la table */
  const wayTo = (x: number, y: number): Pt[] => { const k = COLS.aile.findIndex(([a, b]) => Math.abs(a! - x) < 0.7 && Math.abs(b! - y) < 0.7), lane = LANES[k] ?? -0.1; return [[AISLE, lane], [x, lane]]; };
  function pathTo(seat: number, y0: number): Pt[] {
    const c = SEATS[seat]!;
    if (c.needs === "terrasse") return [[7.3, y0], [7.3, OUT[1]], [9.9, OUT[1]], [9.9, TABLES[c.table]!.y + 0.6], [c.x, TABLES[c.table]!.y + 0.6], [c.x, c.y]];
    if (c.needs) return [[AISLE, y0], ...wayTo(c.x, c.y), [c.x, c.y]];
    return c.y > 3 ? (c.flip ? [[2.7, y0], [2.7, 4.05], [c.x, 4.05], [c.x, c.y]] : [[2.7, y0], [2.7, c.y], [c.x, c.y]]) : c.x < 3 ? [[2.7, y0], [2.7, 2.58], [c.x, 2.58], [c.x, c.y]] : [[4.6, y0], [4.6, c.flip ? c.y : 1.62], [c.x, c.flip ? c.y : 1.62], [c.x, c.y]];
  }
  function sit(g: Guest) {
    if (kiosk()) return false; // au kiosque, on emporte sa tasse
    const open = SEATS.flatMap((s, i) => ((!s.needs || has(s.needs)) && !taken.has(i) && !look.cast.some((p) => p.table - 1 === s.table && (p.side === "o") === s.flip) ? [i] : []));
    if (!open.length || (day && (taken.size >= 4 + SEATS.filter((s) => s.needs && has(s.needs)).length * 0.6 || rng() < 0.25))) return false; // il faut garder du monde pour la file
    const seat = open[Math.floor(rng() * open.length)]!; taken.add(seat); g.seat = seat; g.mode = "sit"; g.wait = day ? 4 + rng() * 4 : 14 + rng() * 20; g.path = pathTo(seat, g.y);
    if (hired("jules") && !SEATS[seat]!.needs.startsWith("terr") && jules.todo.length < 3) jules.todo.push(seat);
    return true;
  }
  /** Jules : il prend un plateau au comptoir, l'apporte à une table, puis revient */
  function serve(dt: number) {
    const j = jules; if (!hired("jules")) return;
    if ((j.pause -= dt) > 0) return;
    const goal = j.path[0];
    if (goal) {
      const [dx, dy] = [goal[0] - j.x, goal[1] - j.y], step = 2.4 * dt, alongX = Math.abs(dx) > 0.01; if (Math.abs(dx) + Math.abs(dy) <= step) { [j.x, j.y] = goal; j.path.shift(); if (!j.path.length) { if (j.carry) { j.carry = false; j.pause = 0.7; day?.onEvent("cup"); j.path = j.home; j.row = 1; } else { j.row = 1; j.flip = false; j.pause = 0.4; } } return; }
      j.step += dt * 12; if (alongX) j.x += Math.sign(dx) * Math.min(step, Math.abs(dx)); else j.y += Math.sign(dy) * Math.min(step, Math.abs(dy));
      [j.row, j.flip] = alongX ? (dx < 0 ? [0, false] : [j.carry ? 2 : 1, true]) : dy > 0 ? [0, true] : [j.carry ? 2 : 1, false]; return;
    }
    const seat = j.todo.shift(); if (seat == null) return;
    const way = pathTo(seat, j.y); way.pop(); const end = way.at(-1)!; j.home = [...way.slice(0, -1).reverse(), [4.6, 3.7]]; const before = j.home.at(-2); if (before && before[0] !== 4.6 && before[1] !== 3.7) j.home.splice(-1, 0, [before[0], 3.7]);
    j.carry = true; j.path = [...way.slice(0, -1), end];
  }
  function move(g: Guest, dt: number) {
    const goal = g.path[0]; g.walking = !!goal;
    if (!goal) return;
    const [dx, dy] = [goal[0] - g.x, goal[1] - g.y], dist = Math.abs(dx) + Math.abs(dy), step = g.speed * dt * (day ? 1.35 : 1);
    if (dist <= step) { [g.x, g.y] = goal; g.path.shift(); return; }
    const alongX = Math.abs(dx) > 0.01; g.step += dt * g.speed * 5.2;
    if (alongX) g.x += Math.sign(dx) * Math.min(step, Math.abs(dx)); else g.y += Math.sign(dy) * Math.min(step, Math.abs(dy));
    const cup = g.told && !g.out.lost;
    [g.row, g.flip] = alongX ? (dx < 0 ? [0, false] : [cup ? 2 : 1, true]) : dy > 0 ? [0, true] : [cup ? 2 : 1, false];
  }
  function update(dt: number) {
    const fast = day ? day.speed : 1, d = dt * fast, line = guests.filter((g) => g.mode === "queue");
    clock += dt; quiet -= dt; const goal = goalShot(); if (goal.some((v, i) => Math.abs(v - shot[i]!) > 0.5)) { const e = still ? 1 : Math.min(1, dt * 3); shot = shot.map((v, i) => { const n = v + (goal[i]! - v) * e; return Math.abs(goal[i]! - n) < 0.6 ? goal[i]! : n; }); fit(); if (goal.every((v, i) => v === shot[i])) canvas.dispatchEvent(new CustomEvent("stage-resize")); }
 dusk += Math.sign((look.mood === "evening" ? 1 : 0) - dusk) * Math.min(dt * 0.9, Math.abs((look.mood === "evening" ? 1 : 0) - dusk));
    if (day) {
      day.t += d; const T = day.t / day.length;
      while (day.queue.length && day.queue[0]!.at <= day.t) {
        const c = day.queue.shift()!;
        if (c.show && spawn(c.out)) day.onEvent("enter"); else count(day, c.out); // jamais deux fois la même personne dans la salle
      }
      day.tick.progress = Math.min(1, T); day.tick.slot = Math.max(0, day.slotEnds.findIndex((e) => day!.t <= e)); if (day.t > day.slotEnds.at(-1)!) day.tick.slot = day.slotEnds.length - 1;
      day.onTick(day.tick);
      if (!day.queue.length && day.t > day.length && (guests.every((g) => g.told) || day.t > day.length + 14)) finish();
    } else if ((nextWalker -= dt) < 0) { // la vie du quartier, entre deux journées
      nextWalker = look.crowd ? 1.6 + rng() * 1.8 : 4 + rng() * 5;
      if (!look.party && guests.length < 10) spawn({ item: "cafe_au_lait", price: 0, lost: null }, !look.crowd || rng() < 0.25);
    }
    line.sort((a, b) => a.wait - b.wait);
    for (const g of guests) {
      move(g, d); if (g.bubble) { g.bubble.age += d; if (g.bubble.age > 2.4) g.bubble = null; }
      if (g.path.length) continue;
      if (g.mode === "arrive") {
        if (g.out.lost === "queue") { tell(g); leave(g); } else if (line.length >= QUEUE.length) { if (g.wait === 0) g.wait = clock; } else { g.mode = "queue"; g.wait = clock; line.push(g); }
      } else if (g.mode === "sit" && (g.wait -= d) < 0) { taken.delete(g.seat); g.seat = -1; leave(g); }
      else if (g.mode === "sit") { g.row = 1; g.flip = SEATS[g.seat]!.flip; }
    }
    line.forEach((g, i) => {
      const goal = QUEUE[Math.min(i, QUEUE.length - 1)]!;
      if (g.path.at(-1) === goal) return; // déjà en chemin vers sa place
      if (Math.abs(g.x - goal[0]) + Math.abs(g.y - goal[1]) > 0.03) g.path = goal[0] <= 3.4 && g.y < goal[1] ? [[3.4, g.y], goal] : g.y !== goal[1] && g.x > goal[0] ? [[g.x, goal[1]], goal] : [goal];
      else if (!g.path.length) { g.row = 0; g.flip = goal[0] <= 3.5; if (i === 0 && (serving += d) > 0.22) { serving = 0; tell(g); if (g.out.lost || !sit(g)) { leave(g); } } }
    });
    guests = guests.filter((g) => !(g.mode === "leave" && !g.path.length));
    floats = floats.filter((f) => (f.age += dt * 0.8) < 1);
    for (const p of [you, ...behind]) { const gap = p.goal - p.x; if (Math.abs(gap) > 0.02) { p.x += Math.sign(gap) * Math.min(Math.abs(gap), 1.5 * d); p.step += d * 8; } else if ((p.wait -= d) < 0) { { const spots = kiosk() ? STALL : p.spots; p.goal = spots[Math.floor(rng() * spots.length)]!; } p.wait = 1 + rng() * (day ? 1 : 3); } }
    serve(d); dance(dt); dust = dust.filter((p) => (p.age += dt * 1.6) < 1);
    const rise = (text: string, x: number, y: number, z: number, kind: Float["kind"]) => { const [a, b] = at(x, y, z); floats.push({ text, x: a, y: b, age: 0, kind, drift: (rng() - 0.5) * 6 }); };
    if (look.music && !kiosk() && (nextNote -= dt) < 0) { nextNote = 0.9 + rng() * 0.9; rise(["♪", "♫", "♩"][Math.floor(rng() * 3)]!, 6.28, 4.68, 1.65, "note"); }
    if ((nextHeart -= dt) < 0) { nextHeart = 3.5 + rng() * 4; const a = look.cast.find((p) => p.who === "lea"), b = look.cast.find((p) => p.who === "tom"); if (a && b && a.table === b.table) { const t = TABLES[a.table - 1]!; rise("♥", t.x - 0.2, t.y + 0.3, 1.6, "love"); } }
    if ((nextCode -= dt) < 0) { nextCode = 2.5 + rng() * 4; const m = look.cast.find((p) => p.prop === "ordi"); if (m) { const t = TABLES[m.table - 1]!; rise(["π", "x²", "{ }", "+1", "√2", "%"][Math.floor(rng() * 6)]!, t.x - 0.5, t.y, 1.7, "code"); } }
    if (rng() < dt * 7) { const [x, y] = kiosk() ? at(2.68, 4.72, 1.9) : at(5.55, 4.75, 2); steam.push({ x: x + (rng() - 0.5) * 60, y, age: 0, r: 9 + rng() * 9 }); }
    steam = steam.filter((c) => (c.age += dt * 0.7) < 1);
  }
  let serving = 0;
  function frame(now: number) { raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (document.hidden || !canvas.clientWidth) return; if (!held && !paused) update(dt); draw(); }
  function finish() { const d = day; if (!d) return; day = null; empty(); d.done(); }
  /** Plus de service : ceux qui sont encore dans la file ou à la porte s'en vont */
  const empty = () => { for (const g of guests) if (g.mode === "queue" || g.mode === "arrive") { g.told = true; g.bubble = null; leave(g); } };

  /** Raconte une journée. Un client sur `k` est montré quand il y a trop de monde ; les compteurs, eux, comptent tout le monde. */
  function play(report: DayReport, speed: number, onTick: (t: Tick) => void, onEvent: (kind: StageEvent) => void): Promise<void> {
    guests = guests.filter((g) => g.mode === "sit"); floats = [];
    const r = createRng(`jour-${report.day}`, `${report.customers}`), length = Math.min(38, 15 + report.customers * 0.14), each = length / report.slots.length, list: { at: number; slot: number; out: Outcome; show: boolean }[] = [];
    report.slots.forEach((slot, i) => {
      const outs: Outcome[] = Object.entries(slot.sold).flatMap(([item, n]) => Array.from({ length: n }, () => ({ item, price: report.items[item]!.price, lost: null })));
      const short = Object.entries(report.items).filter(([, x]) => x.wanted > x.sold).map(([id]) => id), pickItem = () => short[Math.floor(r() * short.length)] ?? null;
      for (let n = 0; n < slot.lost_stock; n++) outs.push({ item: pickItem(), price: 0, lost: "stock" });
      for (let n = 0; n < slot.lost_menu; n++) outs.push({ item: Object.entries(report.items).find(([, x]) => !x.on_menu)?.[0] ?? null, price: 0, lost: "menu" });
      for (let n = 0; n < slot.lost_queue; n++) outs.push({ item: null, price: 0, lost: "queue" });
      for (let j = outs.length - 1; j > 0; j--) { const k = Math.floor(r() * (j + 1)); [outs[j], outs[k]] = [outs[k]!, outs[j]!]; }
      outs.forEach((out, j) => list.push({ at: each * (i + (j + r() * 0.6) / outs.length), slot: i, out, show: false }));
    });
    list.sort((a, b) => a.at - b.at);
    let shown = -9; for (const c of list) if (c.at - shown >= 0.55) { c.show = true; shown = c.at; }
    return new Promise((done) => { day = { queue: list, t: -0.6, length, speed, tick: { revenue: 0, sold: 0, lost: 0, slot: 0, progress: 0, items: {} }, slotEnds: report.slots.map((_, i) => each * (i + 1)), onTick, onEvent, done }; });
  }
  const preloadIcons = (names: readonly string[]) => names.forEach((n) => void load(`images/objets/${n}.webp`));
  addEventListener("resize", resize); new ResizeObserver(resize).observe(canvas);
  still = reducedMotion();
  return {
    loading, resize, locate, play, preloadIcons,
    start() { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); },
    set(next: Partial<Look>) {
      const before = look; look = { ...look, ...next }; if (before.crowd && !look.crowd) empty();
      if (before.place !== look.place) { guests = []; taken.clear(); steam = []; born.clear(); quiet = 0.5; backKey = ""; you.x = you.goal = 3.35; shot = [...goalShot()]; fit(); requestAnimationFrame(() => canvas.dispatchEvent(new CustomEvent("stage-resize"))); } void fetchLook();
      // Une place prise par un habitué, ou une table qui n'existe plus : celui qui y était s'en va
      for (const g of guests) if (g.seat >= 0) { const s = SEATS[g.seat]!; if ((s.needs && !has(s.needs)) || look.cast.some((p) => p.table - 1 === s.table && (p.side === "o") === s.flip) || look.cast.some((p) => p.who === g.who)) { taken.delete(g.seat); g.seat = -1; leave(g); if (s.needs && !has(s.needs)) g.path = []; } }
      if (next.party !== undefined && next.party !== before.party) { posing = false; confetti = []; dancers = (look.party ?? []).slice(0, FLOOR.length).map((who, i) => ({ who, x: FLOOR[i]![0], y: FLOOR[i]![1], to: FLOOR[i]!, beat: i, step: 0, row: 1, flip: i % 2 === 1 })); if (look.party) burst(170); }
      if (next.pad && next.pad.some((v, i) => v !== before.pad[i])) resize();
    },
    /** Le café se vide (changement de partie) : ce qui change alors se met en place sans animation */
    clear() { guests = []; taken.clear(); floats = []; dust = []; day = null; quiet = 0.5; jules.todo = []; jules.path = []; jules.x = 4.6; jules.y = 3.7; jules.carry = false; },
    /** Le chantier d'un agrandissement : un nuage de poussière là où l'on construit */
    build(id: string) { const spot = id === "grande_salle" ? [4, -1.7, 700] as const : id === "terrasse" ? [9, -1.6, 260] as const : null; if (spot && !still) { const [x, y] = at(spot[0], spot[1]); puff(x, y, spot[2] / 2, 46); } },
    /** Tout le monde devant le comptoir ! */
    async pose() { posing = true; jules.todo = []; dancers.forEach((p, i) => { p.to = POSE[i]!; if (still) [p.x, p.y] = p.to; }); await new Promise((ok) => setTimeout(ok, still ? 200 : 1900)); burst(90); await new Promise((ok) => setTimeout(ok, still ? 0 : 1100)); },
    /** La photo : la salle entière, à la même taille sur tous les écrans */
    photo(): HTMLCanvasElement {
      const out = document.createElement("canvas"), w = (canvas.width = back.width = out.width = 1200), hgt = (canvas.height = back.height = out.height = 960), [x0, y0, x1, y1] = roomShot() as [number, number, number, number], k = Math.min(w / (x1 - x0), hgt / (y1 - y0)) * 1.04;
      floats = []; view = { k, dx: w / 2 - ((x0 + x1) / 2) * k, dy: hgt / 2 - ((y0 + y1) / 2) * k }; backKey = ""; draw();
      const c = out.getContext("2d")!; c.fillStyle = "#24160e"; c.fillRect(0, 0, w, hgt); c.drawImage(canvas, 0, 0); resize(); return out;
    },
    /** Une fenêtre est ouverte par-dessus la salle : tout s'arrête sur place, et la journée attend */
    hold(on: boolean) { held = on; },
    /** Le joueur a mis la journée en pause : indépendant des fenêtres, qui peuvent s'ouvrir et se fermer sans relancer la journée */
    pause(on: boolean) { paused = on; },
    speed(n: number) { if (day) day.speed = n; },
    skip: finish,
    playing: () => !!day,
    counters: () => day?.tick ?? null,
  };
}
export type Stage = ReturnType<typeof createStage>;
