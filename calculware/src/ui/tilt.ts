// Jouer en bougeant l'appareil : le pencher à gauche ou à droite, le secouer.
// Toujours en plus du doigt : si l'appareil n'a pas de capteur ou refuse, rien ne change.
// Les mesures servent sur le moment, elles ne sont ni gardées ni envoyées.

import { clamp } from "./dom.ts";

type Ask = { requestPermission?: () => Promise<"granted" | "denied"> };
/** Penché de tant de degrés : à fond. En dessous du repos, on ne bouge pas. */
const FULL_DEG = 24, REST_DEG = 3;
/** Force d'une secousse (m/s²), et temps où une deuxième doit suivre la première. */
const SHAKE_FORCE = 13, PAIR_MS = 600;
const RAD = Math.PI / 180;

/** De combien l'écran penche vers la droite, en degrés, quel que soit le sens où l'on tient l'appareil. */
export function sideTilt(beta: number, gamma: number, screenAngle: number): number {
  const a = screenAngle * RAD;
  // Vers où tire la pesanteur, dans le repère de l'appareil, puis le long du bord bas de l'écran.
  const x = Math.cos(beta * RAD) * Math.sin(gamma * RAD), y = -Math.sin(beta * RAD);
  return Math.asin(clamp(x * Math.cos(a) - y * Math.sin(a), -1, 1)) / RAD;
}

/** De combien le haut de l'écran plonge vers le fond, en degrés : tenu à plat, 0 ; bien droit, −90. */
export function forthTilt(beta: number, gamma: number, screenAngle: number): number {
  const a = screenAngle * RAD;
  const x = Math.cos(beta * RAD) * Math.sin(gamma * RAD), y = -Math.sin(beta * RAD);
  return Math.asin(clamp(x * Math.sin(a) + y * Math.cos(a), -1, 1)) / RAD;
}

/** D'après le navigateur : Android, iPhone, iPad (qui se présente comme un Mac, mais avec un écran tactile). */
export const handheld = (agent: string, touchPoints: number): boolean => /Android|iPhone|iPad|iPod/i.test(agent) && !/CrOS|Windows/i.test(agent) || (/Macintosh/i.test(agent) && touchPoints > 1);

export class Tilt {
  /** Appelé à chaque vraie secousse. */
  onshake: (() => void) | null = null;
  /** Temps de repos entre deux secousses, en ms : court quand le geste du jeu est justement de secouer. */
  calm = 700;
  #on = false;
  /** Mesure actuelle et position de repos : [de côté, d'avant en arrière]. */
  #now: [number, number] | null = null;
  #rest: [number, number] | null = null;
  #jolt = 0;
  #last = 0;

  /** Un téléphone ou une tablette. Un ordinateur à écran tactile a parfois des capteurs lui aussi, mais on ne le secoue pas. */
  static get possible(): boolean { return "DeviceOrientationEvent" in window && navigator.maxTouchPoints > 0 && matchMedia("(pointer: coarse)").matches && handheld(navigator.userAgent, navigator.maxTouchPoints); }
  get on(): boolean { return this.#on; }
  /** Vrai dès que le capteur a vraiment donné une mesure. */
  get live(): boolean { return this.#on && this.#now !== null; }

  /** À appeler pendant un appui : certains appareils demandent la permission. Faux si elle est refusée. */
  async start(): Promise<boolean> {
    if (this.#on) return true;
    if (!Tilt.possible) return false;
    try {
      const asks = [window.DeviceOrientationEvent as unknown as Ask, window.DeviceMotionEvent as unknown as Ask].map((e) => e?.requestPermission?.());
      if ((await Promise.all(asks)).includes("denied")) return false;
    } catch { return false; }
    this.#on = true;
    window.addEventListener("deviceorientation", this.#turn);
    window.addEventListener("devicemotion", this.#move);
    return true;
  }
  stop(): void {
    this.#on = false; this.#now = this.#rest = null;
    window.removeEventListener("deviceorientation", this.#turn);
    window.removeEventListener("devicemotion", this.#move);
  }
  /** La façon dont l'appareil est tenu maintenant devient le milieu. */
  center(): void { this.#rest = this.#now; }
  /** De −1 (à fond à gauche) à 1 (à fond à droite) ; null : pas de mesure. */
  get side(): number | null { return this.#lean(0); }
  /** De −1 (le haut de l'écran remonte vers nous) à 1 (il plonge vers le fond). */
  get forth(): number | null { return this.#lean(1); }
  #lean(axis: 0 | 1): number | null {
    if (this.#now === null) return null;
    this.#rest ??= this.#now;
    const d = this.#now[axis] - this.#rest[axis], far = Math.max(0, Math.abs(d) - REST_DEG);
    return Math.sign(d) * Math.min(1, far / (FULL_DEG - REST_DEG));
  }
  #turn = (e: DeviceOrientationEvent): void => {
    if (e.beta === null || e.gamma === null) return;
    const angle = screen.orientation?.angle ?? 0, v: [number, number] = [sideTilt(e.beta, e.gamma, angle), forthTilt(e.beta, e.gamma, angle)], was = this.#now;
    this.#now = was ? [was[0] * 0.6 + v[0] * 0.4, was[1] * 0.6 + v[1] * 0.4] : v;
  };
  #move = (e: DeviceMotionEvent): void => {
    const a = e.acceleration;
    if (a?.x == null || Math.hypot(a.x, a.y ?? 0, a.z ?? 0) < SHAKE_FORCE) return;
    const now = performance.now();
    if (now - this.#last < this.calm || now - this.#jolt < 60) return;
    if (now - this.#jolt > PAIR_MS) { this.#jolt = now; return; }
    this.#last = now; this.#jolt = 0;
    this.onshake?.();
  };
}
