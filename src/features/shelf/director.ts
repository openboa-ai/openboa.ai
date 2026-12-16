import { bindControls } from "./controls";
import { feet, studioResponse } from "./scenes/collaboration";
import { station, west, east, unit } from "./scenes/district";
import {
  advance,
  bridgeStart,
  captionAt,
  follow,
  positionAtCar,
  rideProgress,
  shutterStep,
  travel,
} from "./timeline";
import { motion } from "@openboa/yogurt/tokens";
import { press, clamp, type Press } from "./slate/plate";
import { shutter } from "./slate/sweep";
import { residents } from "./slate/residents";
import { clacker } from "./slate/clack";
import { story, projection } from "./scenes/story";
import { chapters, defaultPose, projects, sceneStatus, type Pose } from "./scene";
import type { Source } from "./scenes/light";
import { shelfLight } from "./shelf-light";
import { skyline } from "./scenes/skyline";
import { saveImpression } from "./scenes/impression";

const { abs, min, max, round } = Math;
type StageOptions = {
  start: number;
  brief: (index: number) => void;
  display: (step: number) => void;
  initial?: Pose;
  visit: (step: number, pose: Pose) => void;
  settled: (step: number, pose: Pose) => void;
};

export function mount(canvas: HTMLCanvasElement, menu: HTMLDetailsElement, options: StageOptions) {
  const board = canvas.closest<HTMLElement>(".sl-board")!;
  const root = board.closest<HTMLElement>(".slate")!;
  const caption = root.querySelector<HTMLElement>(".sv-caption")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
  const sound = clacker(),
    events = new AbortController(),
    opt = { signal: events.signal };
  let b: Press, opening: ReturnType<typeof shutter>;
  const lastAct = chapters.length - 1;
  // The pose saved in the address is the destination. The illustration
  // eases towards it and can be interrupted between any two frames.
  let act = options.start;
  let pose = { ...(options.initial ?? defaultPose) };
  let { level, dial, view } = pose;
  let framed = act === 4 && view !== defaultPose.view;
  let poseTimer = 0;
  // act is the requested chapter. position can lie between chapters during a wipe.
  let position = act,
    signal = 1,
    focus = 0.5,
    look = 0.5;
  const snapshot = (): Pose => ({ ...pose });
  options.brief(pose.level);
  function applyPose(next: Pose) {
    cancelPoseCommit();
    pose = { ...next };
    ({ level, dial, view } = pose);
    framed = act === 4 && view !== defaultPose.view;
    options.brief(pose.level);
  }
  let launch = act === 0 && !reduced.matches ? performance.now() : -1;
  let frame = 0,
    last = 0,
    retarget = false;
  const light = shelfLight(reduced, request);
  let night = false;
  let source: Source | undefined;
  let rally = 1;
  let pinned = false;
  function resetLight() {
    light.reset(b, night, !!source);
    source = undefined;
  }
  const route = root.querySelector<HTMLElement>(".sv-route")!;
  root.setAttribute("aria-describedby", "sv-instructions");
  function request() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  // The index borrows the same plate without writing a route, moving the lamp
  // or changing the car's destination. Closing it restores the live scene.
  let preview: number | undefined;
  function paint(at: number) {
    if (!at) {
      opening.still();
      light.respond(b, menu.open);
      return;
    }
    b.c.save();
    b.start();
    if (at > 2) {
      const crew = skyline(b, at, level, dial, view);
      studioResponse(b, crew, round(level), at);
      crew.forEach(([x, y, r], i) => b.move(i, 1, x, y, r));
    } else story(b, at, level, look, signal, source, night, rally);
    b.c.restore();
  }
  menu.addEventListener(
    "toggle",
    () => {
      preview = undefined;
      if (menu.open) {
        controls.release();
        light.dim();
      }
      request();
    },
    opt,
  );
  function draw() {
    if (!b) return;
    if (!position && !act && source) {
      light.restore(b, night, source);
      source = undefined;
    }
    paint(menu.open && preview !== undefined ? preview : position);
    const status = sceneStatus(position, pose.level, !retarget && level === pose.level);
    if (route.textContent !== status) route.textContent = status;
    const { phase, opacity } = captionAt(position);
    if (board.dataset.act !== chapters[phase].id) {
      delete board.dataset.car;
      board.dataset.act = chapters[phase].id;
      options.display(phase);
    }
    caption.style.opacity = String(opacity);
    caption.toggleAttribute("inert", position !== act);
  }
  function tick(now: number) {
    frame = 0;
    if (!b || controls.riding || document.hidden) return;
    const dt = last ? min(50, max(0, now - last)) : 16;
    last = now;
    if (launch >= 0) {
      const elapsed = (now - launch) / (1.14 * motion.sweep);
      if (elapsed < 1) {
        sound.strike(opening.open(max(0, elapsed)));
        request();
        return;
      }
      launch = -1;
    }
    if (menu.open && preview !== undefined && position === act) {
      draw();
      return;
    }
    if (!position && !act) {
      light.tick(b, night, now, dt);
      const ripple = opening.paint(now);
      sound.strike(ripple.hits);
      if (ripple.active) {
        request();
        if ("repainted" in ripple) light.respond(b, menu.open);
      } else draw();
      return;
    }
    const goal = retarget ? bridgeStart : act;
    const from = position;
    if (position !== goal) {
      position = reduced.matches ? goal : advance(position, goal, dt, motion.sweep, retarget);
      if (!reduced.matches && shutterStep(position) !== shutterStep(from)) sound.strike(position < 0.56 ? 2 : 1);
      if (position === goal && act === 2 && !retarget) sound.strike(3);
    }
    if (position === goal && retarget) retarget = false;
    // Let a travelling band finish even if the zoom starts mid-aim.
    signal = reduced.matches ? 1 : min(1, signal + dt / motion.sweep);
    if (!retarget) {
      const aiming = position > 0.87 && position < 1.22;
      level = reduced.matches ? pose.level : follow(level, pose.level, dt, aiming ? 75 : 43, 0.007);
      look = reduced.matches ? focus : follow(look, focus, dt, 68, 0.002);
    }
    if (position > 2) {
      dial = reduced.matches ? pose.dial : follow(dial, pose.dial, dt, 86, 0.0006);
      view = reduced.matches ? pose.view : follow(view, pose.view, dt, 86, 0.0006);
      if (dial !== pose.dial || view !== pose.view) request();
    }
    if (position >= 0.8 && position < 1.28 && rally < 1) {
      const before = rally;
      rally = reduced.matches ? 1 : min(1, rally + dt / (motion.sweep * 3.92));
      if (Math.floor(3 * before) !== Math.floor(3 * rally)) sound.strike(1);
      if (rally < 1) request();
    }
    draw();
    if (position !== act || pose.level !== level || focus !== look || signal < 1) request();
  }
  function resize() {
    if (!canvas.clientWidth) return;
    b = press(canvas);
    night = !!root.closest('[data-appearance="dark"]');
    light.restore(b, night);
    opening = shutter(b.c, b.sheet, [b.paper, b.ink], residents(board, b.grid));
    if (launch >= 0) request();
    else draw();
  }
  function turn(to: number, origin: "arrow" | "history" | "navigation" = "navigation") {
    const next = max(0, min(lastAct, to));
    if (next === act) return;
    if (next === 1) rally = position > 1 ? 1 : 0;
    if (position <= 3 && next === 4) {
      view = pose.view = defaultPose.view;
      framed = false;
    }
    if (!position && !act && b) {
      const spot = light.depart(origin === "arrow");
      source = spot;
      if (spot) {
        look = focus = spot.x;
        level = pose.level = spot.level;
        signal = 1;
        pinned = false;
        options.brief(pose.level);
      }
    } else {
      const returning = next === 0 && position >= 0.16;
      light.stop(returning);
      if (returning && source) source.power = 0;
    }
    controls.release();
    launch = -1;
    retarget = false;
    if (origin === "history") cancelPoseCommit();
    else commitPose();
    act = next;
    if (origin !== "history") options.visit(next, snapshot());
    request();
  }
  function choose(next: number) {
    next = min(projects.length - 1, max(0, next));
    if (next === pose.level) return;
    pose.level = next;
    options.brief(pose.level);
    if (act === 1) {
      signal = 0;
      rally = 0;
    } else controls.release();
    if (position > bridgeStart && act === 2 && !reduced.matches) retarget = true;
    sound.strike(2);
    poseChanged();
  }
  function overCar(e: PointerEvent) {
    if (position !== 2 || retarget || act !== 2) return false;
    const r = canvas.getBoundingClientRect(),
      u = (unit(b) * r.width) / b.w;
    return (
      abs(e.clientX - r.left - r.width * east) <= max(24, 53 * u) &&
      abs(e.clientY - r.top - r.height * station(level) - 56 * u) <= max(23, 49 * u)
    );
  }
  const nearest = (y: number) => round((y - station(0)) / (station(1) - station(0)));
  function cancelPoseCommit() {
    window.clearTimeout(poseTimer);
    poseTimer = 0;
  }
  function commitPose() {
    if (!poseTimer) return;
    cancelPoseCommit();
    options.settled(act, snapshot());
  }
  function operate(value: number) {
    const next = round(clamp(value) * 10000) / 10000;
    const control = act === 3 ? "dial" : "view";
    const previous = pose[control];
    if (round(next * 14) !== round(previous * 14)) sound.strike(1);
    if (previous === next) return;
    pose[control] = next;
    poseChanged();
  }
  function poseChanged() {
    // A stream of pointer events should update one history entry, once.
    window.clearTimeout(poseTimer);
    poseTimer = window.setTimeout(commitPose, motion.fast);
    request();
  }
  function aim(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    const x = clamp((e.clientX - r.x) / r.width),
      y = clamp((e.clientY - r.y) / r.height);
    if (!act) {
      if (position || !b) return;
      light.aim(x, y, e);
      if (launch === -1 && !reduced.matches && opening?.brush(x, y)) request();
    } else if (act === 1) {
      if (pinned && e.type === "pointermove" && !controls.dragging) return;
      pinned = false;
      focus = x;
      if (y > b.plates.at(-1)! / b.h - 0.12) {
        const person = feet.findIndex((at) => abs(at - x) < 0.114);
        if (person >= 0) {
          choose(person);
          request();
          return;
        }
      }
      // Both banks occupy the same projected miniature. Aim above the footing.
      const { scale, base, offset } = projection(b);
      const row = x >= offset ? (y - base / b.h) / scale + 0.076 : y;
      choose(nearest(row));
      request();
    } else if (act > 2) {
      if (act !== position) return;
      if (act === 4 && (e.type !== "pointermove" || controls.positioning)) framed = true;
      if (act === 4 && framed && e.type === "pointermove" && !controls.dragging) return;
      operate(x);
    } else if (position <= 2 && e.type !== "pointermove") {
      choose(nearest(y + (x > east ? 0.076 : 0)));
    }
  }
  const controls = bindControls({ root, board, canvas, menu }, events.signal, {
    light,
    overCar,
    aim,
    resume: request,
    commit: commitPose,
    surface() {
      if (act === 0 && b) return "shelf";
      if (act > 2 && position === act) return "control";
      return act === 1 || act > 2 ? "aim" : "passive";
    },
    clearShelf() {
      if (position) return;
      resetLight();
      opening.still();
    },
    ride(distance) {
      const fraction = clamp(1 + distance / (east - west));
      if (round(fraction * 12) !== round(travel(rideProgress(position)) * 12)) sound.strike(1);
      position = positionAtCar(fraction);
      draw();
    },
    navigate(step) {
      turn(step === "home" ? 0 : step === "end" ? lastAct : act + step);
    },
    steer(direction) {
      if (act === 4) {
        framed = true;
        operate(pose.view + direction * 0.1);
      } else if (act === 3) operate(pose.dial + direction * 0.1);
      else if (act) {
        pinned = true;
        choose((pose.level + direction + projects.length) % projects.length);
      }
    },
  });

  function showDestination() {
    launch = -1;
    position = act;
    retarget = false;
    draw();
  }
  function replay() {
    controls.release();
    menu.open = false;
    resetLight();
    act = position = 0;
    applyPose(defaultPose);
    options.visit(0, snapshot());
    pinned = false;
    look = focus = 0.5;
    retarget = false;
    draw();
    launch = reduced.matches ? -1 : performance.now();
    request();
  }
  reduced.addEventListener(
    "change",
    () => {
      launch = -1;
      retarget = false;
      request();
    },
    opt,
  );
  document.addEventListener(
    "visibilitychange",
    () => {
      if (!document.hidden) {
        last = 0;
        request();
      }
    },
    opt,
  );
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return {
    replay,
    repaint: resize,
    dismiss() {
      menu.open = false;
    },
    preview(next?: number) {
      if (!menu.open || preview === next) return;
      preview = next;
      request();
    },
    select(next: number) {
      preview = undefined;
      menu.open = false;
      menu.querySelector("summary")?.focus();
      turn(next);
      showDestination();
    },
    begin() {
      turn(1, "arrow");
    },
    restore(next: number, saved?: Pose, immediate = false) {
      menu.open = false;
      turn(next, "history");
      if (!saved) return;
      applyPose(saved);
      if (immediate) showDestination();
      else request();
    },
    snapshot,
    go(next: number) {
      menu.open = false;
      turn(next);
    },
    save() {
      if (position === 4) saveImpression(b, pose.level, dial, view);
    },
    audio(on: boolean) {
      const enabled = sound.enable(on);
      if (enabled) sound.strike(1);
      return enabled;
    },
    dispose() {
      light.stop();
      cancelPoseCommit();
      events.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      sound.dispose();
    },
  };
}
