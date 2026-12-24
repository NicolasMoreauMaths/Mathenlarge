import type { Mechanic as MechanicType } from "../../schemas/common.ts";
import { AngleDial } from "./angle-dial.ts";
import type { Deps, Mechanic } from "./base.ts";
import { ClickTarget } from "./click-target.ts";
import { CutBar } from "./cut-bar.ts";
import { DragSort } from "./drag-sort.ts";
import { Keypad } from "./keypad.ts";
import { Slider } from "./slider.ts";

const GESTURES: Record<MechanicType, new (d: Deps) => Mechanic> = {
  cut_bar: CutBar, slider_match: Slider, angle_dial: AngleDial, click_target: ClickTarget, drag_sort: DragSort, keypad_fast: Keypad,
};
export const createMechanic = (d: Deps): Mechanic => new GESTURES[d.view.microgame.mechanic_type](d);
export type { Deps, Mechanic };
