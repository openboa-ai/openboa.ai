import { motion } from "@openboa/yogurt/tokens";
import type { Press } from "./slate/plate";
import { projects } from "./scene";
import { shelfResponse } from "./scenes/collaboration";
import type { Source } from "./scenes/light";
import { follow } from "./timeline";

type Point = Pick<Source, "x" | "y">;
const rowAt = (y: number) => Math.min(projects.length - 1, Math.floor(y * projects.length));

// Keep the rendered spot, the current pointer and the last deliberate aim
// separate. A vertical swipe or a quick trip to the arrow can cross every row.
export function shelfLight(reduced: MediaQueryList, request: () => void) {
  const spot: Source = { x: 0, y: 0, power: 0 };
  let pointer: Point = spot;
  let touch: Point | undefined;
  let held: Point | undefined;
  let pressTimer = 0,
    dwellTimer = 0;
  let on = false,
    until = 0;
  let row = -1,
    handoff = 1;
  let origin: Point = spot;

  function aim(x: number, y: number, event: PointerEvent) {
    pointer = { x, y };
    if (row !== rowAt(y) || !spot.power) {
      row = rowAt(y);
      origin = pointer;
      handoff = 0;
    }
    if (!spot.power) {
      spot.x = x;
      spot.y = y;
    }
    on = true;
    if (event.pointerType === "mouse") {
      touch = undefined;
      until = 0;
      if (!held || event.type === "pointerdown") held = pointer;
      window.clearTimeout(dwellTimer);
      const here = pointer;
      dwellTimer = window.setTimeout(() => {
        held = here;
      }, motion.press);
    } else {
      until = performance.now() + motion.sweep * 2.35;
    }
    request();
  }

  function press(relocate: () => void) {
    // Reduced motion changes the easing, never the meaning of a swipe.
    if (!touch) return relocate();
    pressTimer = window.setTimeout(() => {
      touch = undefined;
      relocate();
    }, motion.press);
  }

  function release() {
    window.clearTimeout(pressTimer);
  }

  function dim(reason: "leave" | "touch" | "cancel" = "leave") {
    window.clearTimeout(dwellTimer);
    if (reason === "touch") touch = pointer;
    if (reason === "cancel") {
      touch = undefined;
      until = 0;
    }
    on = false;
    if (spot.power || until) request();
  }

  function stop(clearRow = false) {
    if (clearRow) row = -1;
    release();
    window.clearTimeout(dwellTimer);
    held = touch = undefined;
    on = false;
    until = 0;
  }

  function depart(arrow: boolean) {
    const preferred = arrow ? touch ?? held : undefined;
    const from = preferred ?? touch ?? (on || spot.power || until || row >= 0 ? spot : undefined);
    stop();
    if (!from) return;
    return { x: from.x, y: from.y, power: spot.power, level: !preferred && row >= 0 ? row : rowAt(from.y) };
  }

  function expose(b: Press, night: boolean) {
    b.sheet.expose(spot.x, spot.y, spot.power, night);
  }

  function restore(b: Press, night: boolean, source?: Source) {
    if (source) {
      spot.x = source.x;
      spot.y = source.y;
      spot.power = source.power;
      pointer = spot;
      request();
    }
    if (spot.power || source) expose(b, night);
  }

  function reset(b: Press, night: boolean, inTransit: boolean) {
    stop(true);
    if (inTransit || spot.power) b.sheet.expose(0, 0, 0, night);
    spot.power = 0;
  }

  function tick(b: Press, night: boolean, now: number, dt: number) {
    if (handoff < 1) {
      handoff = reduced.matches ? 1 : Math.min(1, handoff + dt / (motion.sweep * 2.05));
      if (handoff < 1) request();
    }
    if (!on && !spot.power && !until) return;
    const goal = on || now < until ? 1 : 0;
    const moving = () => spot.power !== goal || spot.x !== pointer.x || spot.y !== pointer.y;
    if (moving()) {
      const duration = goal ? motion.fast * 0.41 : motion.change * 0.6;
      spot.x = reduced.matches ? pointer.x : follow(spot.x, pointer.x, dt, motion.fast * 0.46, 0.001);
      spot.y = reduced.matches ? pointer.y : follow(spot.y, pointer.y, dt, motion.fast * 0.46, 0.001);
      spot.power = reduced.matches ? goal : follow(spot.power, goal, dt, duration, 0.001);
      expose(b, night);
    }
    if (now >= until) until = 0;
    if (moving() || (!on && until)) request();
  }

  function respond(b: Press, menuOpen: boolean) {
    const active = row >= 0 && !menuOpen && !reduced.matches;
    shelfResponse(b, row, origin.x, origin.y, handoff, active ? spot.power : 0);
  }

  return { aim, press, release, dim, depart, restore, reset, tick, respond, stop };
}
