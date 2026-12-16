import type { shelfLight } from "./shelf-light";

type Surface = "shelf" | "aim" | "control" | "passive";
type Drag = {
  id: number;
  x: number;
  y: number;
  width: number;
  mode: "pending" | "cabin" | "riding" | "lighting" | "positioning";
};

type Stage = {
  root: HTMLElement;
  board: HTMLElement;
  canvas: HTMLCanvasElement;
  menu: HTMLDetailsElement;
};

type Actions = {
  surface: () => Surface;
  light: Pick<ReturnType<typeof shelfLight>, "press" | "release" | "dim">;
  overCar: (event: PointerEvent) => boolean;
  aim: (event: PointerEvent) => void;
  ride: (distance: number) => void;
  commit: () => void;
  resume: () => void;
  clearShelf: () => void;
  navigate: (step: number | "home" | "end") => void;
  steer: (direction: number) => void;
};

const { abs, max, sign } = Math;

// A trackpad flick emits many events. Commit once until the user pauses or reverses.
export function wheelSequence() {
  let last = 0, direction = 0, distance = 0;
  return (delta: number, now: number, mode = 0) => {
    const next = sign(delta);
    if (next !== direction || now - last > 175) distance = 0;
    direction = next;
    last = now;
    if (distance >= 5) return 0;
    // A single page unit is already a complete turn.
    distance += mode === 2 ? 5 : abs(delta) * (mode === 1 ? 20 : 1);
    return distance >= 5 ? direction : 0;
  };
}

export function navigationKey(key: string, shift: boolean) {
  switch (key) {
    case "ArrowDown":
    case "PageDown":
      return 1;
    case "ArrowUp":
    case "PageUp":
      return -1;
    case " ":
      return shift ? -1 : 1;
    case "Home":
      return "home";
    case "End":
      return "end";
  }
}

export function bindControls(
  { root, board, canvas, menu }: Stage,
  signal: AbortSignal,
  actions: Actions,
) {
  const reading = () => !!root.querySelector("dialog[open]");
  const opt = { signal };
  const step = wheelSequence();
  const { light, aim } = actions;
  let drag: Drag | undefined;

  function release() {
    light.release();
    delete board.dataset.car;
    if (!drag) return;
    const { id } = drag;
    drag = undefined;
    if (board.hasPointerCapture(id)) board.releasePointerCapture(id);
    actions.resume();
  }

  function cancel() {
    light.dim("cancel");
    release();
  }

  function pointerDown(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0 || reading()) return;
    const target = e.target as Element;
    if (menu.open) {
      if (!menu.contains(target)) menu.open = false;
      return;
    }
    if (target.closest("nav,.sv-caption,.ob-begin")) return;
    const inside = board.contains(target);
    const car = actions.overCar(e);
    const surface = actions.surface();
    const control = surface === "control" && inside;
    if (!car && !control && e.pointerType === "mouse") {
      if (inside) aim(e);
      return;
    }

    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      width: canvas.getBoundingClientRect().width,
      mode: car ? "cabin" : "pending",
    };
    if (control || car) board.setPointerCapture(e.pointerId);
    if (car) board.dataset.car = "held";
    else if (control && e.pointerType === "mouse") aim(e);
    else if (surface === "shelf" && inside) light.press(() => aim(e));
  }

  function pointerMove(e: PointerEvent) {
    if (menu.open || !e.isPrimary || reading()) return;
    if (drag && drag.id !== e.pointerId) return;
    if (drag) {
      const dx = e.clientX - drag.x;
      const dy = abs(e.clientY - drag.y);
      const horizontal = abs(dx) > max(5, dy);
      if (drag.mode === "cabin" || drag.mode === "riding") {
        if (drag.mode === "cabin" && !horizontal) return;
        drag.mode = "riding";
        actions.ride(dx / drag.width);
        return;
      }
      switch (actions.surface()) {
        case "control":
          if (horizontal) drag.mode = "positioning";
          if (drag.mode === "positioning") aim(e);
          return;
        case "shelf":
          // A sideways stroke may curve vertically without turning the page.
          if (max(abs(dx), dy) < 5 && drag.mode !== "lighting") return;
          light.release();
          if (abs(dx) > max(8, dy)) drag.mode = "lighting";
          if (drag.mode === "lighting") aim(e);
          return;
        case "aim":
          if (e.pointerType !== "mouse" && abs(dx) > max(7, dy)) aim(e);
      }
    }
    if (actions.overCar(e)) board.dataset.car = "ready";
    else delete board.dataset.car;
    if (e.pointerType === "mouse") aim(e);
  }

  function pointerUp(e: PointerEvent) {
    if (drag?.id !== e.pointerId) return;
    const dy = drag.y - e.clientY;
    const dx = abs(drag.x - e.clientX);
    const { mode } = drag;
    release();
    if (mode === "riding" || mode === "positioning") return actions.commit();
    const inside = board.contains(e.target as Node);
    const shelf = actions.surface() === "shelf";
    if (shelf) {
      const tap = mode !== "lighting" && max(dx, abs(dy)) <= 27 && inside;
      if (tap) aim(e);
      light.dim(tap || mode === "lighting" ? "touch" : "leave");
    }
    if (mode === "lighting") return;
    if (abs(dy) > max(27, dx)) {
      if (shelf && dy < 0) actions.clearShelf();
      else actions.navigate(sign(dy));
    } else if (!shelf && mode !== "cabin" && inside) {
      aim(e);
      actions.commit();
    }
  }

  function wheel(e: WheelEvent) {
    if (!e.deltaY || e.ctrlKey || e.metaKey || menu.open || reading() || abs(e.deltaY) < abs(e.deltaX)) return;
    e.preventDefault();
    const direction = step(e.deltaY, performance.now(), e.deltaMode);
    if (direction) actions.navigate(direction);
  }

  function keyDown(e: KeyboardEvent) {
    if (e.ctrlKey || e.altKey || e.metaKey || reading()) return;
    if (menu.open) {
      if (e.key === "Escape") {
        menu.open = false;
        menu.querySelector("summary")!.focus();
      }
      return;
    }
    if (e.key === " " && (e.target as Element).closest("button,summary,a")) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      actions.steer(e.key === "ArrowRight" ? 1 : -1);
      return;
    }
    const next = navigationKey(e.key, e.shiftKey);
    if (next === undefined) return;
    e.preventDefault();
    if (!e.repeat) actions.navigate(next);
  }

  root.addEventListener("wheel", wheel, { signal, passive: false });
  root.addEventListener("pointerdown", pointerDown, opt);
  board.addEventListener("pointermove", pointerMove, opt);
  root.addEventListener("pointerup", pointerUp, opt);
  board.addEventListener("pointerleave", () => light.dim(), opt);
  root.addEventListener("pointercancel", cancel, opt);
  board.addEventListener("lostpointercapture", (e) => {
    if (drag?.id === e.pointerId) release();
  }, opt);
  window.addEventListener("blur", cancel, opt);
  window.addEventListener("keydown", keyDown, opt);
  signal.addEventListener("abort", release, { once: true });

  return {
    release,
    get dragging() { return !!drag; },
    get riding() { return drag?.mode === "riding"; },
    get positioning() { return drag?.mode === "positioning"; },
  };
}
