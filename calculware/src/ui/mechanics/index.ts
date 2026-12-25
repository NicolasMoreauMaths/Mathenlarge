import type { Mechanic as MechanicType } from "../../schemas/common.ts";
import { AngleDial } from "./angle-dial.ts";
import { Balance } from "./balance.ts";
import type { Deps, Mechanic } from "./base.ts";
import { Catapult } from "./catapult.ts";
import { Catch } from "./catch.ts";
import { ClickTarget } from "./click-target.ts";
import { Crane } from "./crane.ts";
import { CutBar } from "./cut-bar.ts";
import { DragSort } from "./drag-sort.ts";
import { Drive } from "./drive.ts";
import { FillUp } from "./fill-up.ts";
import { HoldFill } from "./hold-fill.ts";
import { Hop } from "./hop.ts";
import { Keypad } from "./keypad.ts";
import { Knock } from "./knock.ts";
import { Link } from "./link.ts";
import { Paint } from "./paint.ts";
import { PlacePoint } from "./place-point.ts";
import { PopOrder } from "./pop-order.ts";
import { Pull } from "./pull.ts";
import { Roll } from "./roll.ts";
import { Rope } from "./rope.ts";
import { Slice } from "./slice.ts";
import { Slider } from "./slider.ts";
import { Sling } from "./sling.ts";
import { Stack } from "./stack.ts";
import { Stop } from "./stop.ts";
import { Swipe } from "./swipe.ts";
import { TapCount } from "./tap-count.ts";
import { Whack } from "./whack.ts";
import { Abacus } from "./abacus.ts";
import { Bump } from "./bump.ts";
import { Cannon } from "./cannon.ts";
import { Chute } from "./chute.ts";
import { Combo } from "./combo.ts";
import { Crank } from "./crank.ts";
import { Cross } from "./cross.ts";
import { Dart } from "./dart.ts";
import { Dig } from "./dig.ts";
import { Duo } from "./duo.ts";
import { Fish } from "./fish.ts";
import { Flap } from "./flap.ts";
import { Invaders } from "./invaders.ts";
import { Kick } from "./kick.ts";
import { Land } from "./land.ts";
import { Laser } from "./laser.ts";
import { Lasso } from "./lasso.ts";
import { Level } from "./level.ts";
import { Maze } from "./maze.ts";
import { Memory } from "./memory.ts";
import { Orbit } from "./orbit.ts";
import { Photo } from "./photo.ts";
import { Pinch } from "./pinch.ts";
import { Pour } from "./pour.ts";
import { Rails } from "./rails.ts";
import { Scratch } from "./scratch.ts";
import { Scroll } from "./scroll.ts";
import { Search } from "./search.ts";
import { Shake } from "./shake.ts";
import { Shell } from "./shell.ts";
import { Snake } from "./snake.ts";
import { Stamp } from "./stamp.ts";
import { Steps } from "./steps.ts";
import { Swing } from "./swing.ts";
import { Thumbs } from "./thumbs.ts";
import { Trace } from "./trace.ts";
import { Vacuum } from "./vacuum.ts";

const GESTURES: Record<MechanicType, new (d: Deps) => Mechanic> = {
  cut_bar: CutBar, slider_match: Slider, angle_dial: AngleDial, click_target: ClickTarget, drag_sort: DragSort, keypad_fast: Keypad,
  swipe: Swipe, catch: Catch, whack: Whack, stop: Stop, hop: Hop, link: Link, fill_up: FillUp, tap_count: TapCount, paint: Paint,
  place_point: PlacePoint, pop_order: PopOrder, hold_fill: HoldFill, slice: Slice, drive: Drive,
  sling: Sling, roll: Roll, stack: Stack, knock: Knock, balance: Balance, crane: Crane, pull: Pull, rope: Rope, catapult: Catapult,
  fish: Fish, cannon: Cannon, maze: Maze, scratch: Scratch, memory: Memory, shell: Shell, combo: Combo, abacus: Abacus, stamp: Stamp, trace: Trace, snake: Snake, flap: Flap, bump: Bump, kick: Kick, dart: Dart, vacuum: Vacuum, rails: Rails, crank: Crank, search: Search, cross: Cross, invaders: Invaders, orbit: Orbit, land: Land, laser: Laser, chute: Chute, dig: Dig, lasso: Lasso, swing: Swing, photo: Photo, steps: Steps, shake: Shake, pour: Pour, pinch: Pinch, level: Level, duo: Duo, thumbs: Thumbs, scroll: Scroll,
};
export const createMechanic = (d: Deps): Mechanic => new GESTURES[d.view.microgame.mechanic_type](d);
export type { Deps, Mechanic };
