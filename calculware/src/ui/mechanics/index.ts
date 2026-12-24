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

const GESTURES: Record<MechanicType, new (d: Deps) => Mechanic> = {
  cut_bar: CutBar, slider_match: Slider, angle_dial: AngleDial, click_target: ClickTarget, drag_sort: DragSort, keypad_fast: Keypad,
  swipe: Swipe, catch: Catch, whack: Whack, stop: Stop, hop: Hop, link: Link, fill_up: FillUp, tap_count: TapCount, paint: Paint,
  place_point: PlacePoint, pop_order: PopOrder, hold_fill: HoldFill, slice: Slice, drive: Drive,
  sling: Sling, roll: Roll, stack: Stack, knock: Knock, balance: Balance, crane: Crane, pull: Pull, rope: Rope, catapult: Catapult,
};
export const createMechanic = (d: Deps): Mechanic => new GESTURES[d.view.microgame.mechanic_type](d);
export type { Deps, Mechanic };
