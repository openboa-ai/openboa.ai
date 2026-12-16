import { clamp, ease, mix, rank, type Press, type XY } from "../slate/plate";
import { buildProgress, rideProgress } from "../timeline";
import { district, foldBeam } from "./crossing";
import { feet, streetResponse } from "./collaboration";
import type { Seat } from "./yard";
import { station } from "./district";
import { joints, rails, mechanism, gather, type Source } from "./light";
const { sin, cos, PI } = Math;

// Times are positions along the same reversible timeline as the camera.
// Each route starts on a shelf and ends at an assigned station.
const routes = [
  { leave: 0.267, land: 0.69, approach: 1.032, dock: 1.298, dx: 0.042, dy: 0.125 },
  { leave: 0.188, land: 0.711, approach: 1.01, dock: 1.284, dx: 0, dy: 0.119 },
  { leave: 0.156, land: 0.61, approach: 1.004, dock: 1.275, dx: -0.032, dy: 0.083 },
  { leave: 0.15, land: 0.62, approach: 1.013, dock: 1.29, dx: 0.027, dy: 0.214 },
  { leave: 0.29, land: 0.68, approach: 1.025, dock: 1.319, dx: 0.13, dy: 0.027 },
  { leave: 0.241, land: 0.56, approach: 1.025, dock: 1.272, dx: 0.031, dy: 0.114 },
] as const;

export function projection(b: Press) {
  const scale = b.cols === 6 ? 0.57 : 0.518;
  return { scale, offset: b.cols === 6 ? 0.416 : 0.459, base: b.plates.at(-1)! - 1.066 * b.h * scale };
}

// Keep the exact cuts and hinge pins of the initial printing plate.
// Close from the outer edge toward the hinge of the folding arm.
function clearPlate(b: Press, t: number, illuminated: boolean) {
  const {
    grid: { xs, ys },
    scale,
    parts,
    c,
    object,
    rect,
  } = b;
  const cut = new Path2D();
  for (let j = 0; j < ys.length - 1; j++) {
    const top = ys[j] / scale,
      H = (ys[j + 1] - ys[j]) / scale,
      mid = top + H / 2;
    for (let i = 0; i < xs.length - 1; i++) {
      const offset =
        0.024 + 0.191 * (1 - i / (xs.length - 1)) + (0.065 * j) / (ys.length - 1) + 0.132 * rank(i, j);
      const q = ease(t, Math.round(offset * 36) / 36, Math.round(offset * 36) / 36 + 0.139);
      if (q === 1) continue;
      const x = xs[i] / scale,
        W = (xs[i + 1] - xs[i]) / scale;
      cut.rect(x, top + H * 0.5 * q, W, H * (1 - q));
      if (!q) continue;
      c.globalAlpha = 0.11 * sin(PI * q);
      rect(x, mid, W, H * 0.5 * (1 - q));
      c.globalAlpha = 0.55 * sin(PI * q);
      rect(x, mid - 1, W, 2);
    }
  }
  c.globalAlpha = 1;
  c.save();
  c.clip(cut);
  if (illuminated) {
    c.resetTransform();
    c.drawImage(b.page, 0, 0);
  } else
    parts.forEach(({ item }, i) => {
      if (typeof item === "string") object(i);
    });
  c.restore();
}

export function story(
  b: Press,
  t: number,
  level: number,
  look: number,
  signal: number,
  source: Source | undefined,
  night: boolean,
  rally: number,
) {
  const { c, w, h, background, move } = b;
  const light = ease(t, 0.56, 0.97),
    phase = clamp((t - 1) / 0.32),
    zoom = ease(phase);
  const build = buildProgress(t),
    ride = rideProgress(t);
  const { scale: z0, base, offset: left } = projection(b);
  const offset = w * left;
  const targetX = 0.739 * w,
    targetY = station(level) * h;
  const rig = joints(b, look, level, offset + targetX * z0, base + targetY * z0);
  const bars = rails(b, rig, t);
  // Trace the lit landing in screen space, then solve for the camera.
  // This gives the lamp and the miniature a single pivot at every depth.
  const push = 16 * phase ** 2 * (1 - phase) ** 2;
  const Z = mix(z0, 1, zoom) + 0.24 * push,
    X = mix(rig.tx, targetX, zoom) - targetX * Z - 0.065 * w * push,
    Y = mix(rig.ty, targetY, zoom) - targetY * Z + (h * 0.5 - targetY) * 0.18 * push;
  const { floor, size, ex, ey, hx, hy, angle } = rig;
  background(1 - 0.76 * ease(t, 0.08, 0.63) + 0.086 * zoom);
  if (zoom < 1) {
    c.save();
    c.translate(X, Y);
    c.scale(Z / z0, Z / z0);
    c.translate(-offset, -base);
    c.globalAlpha = 1 - ease(zoom, 0.23, 0.82);
    const spot = source && t < 0.78 ? gather(b, rig, t, source) : undefined;
    if (spot && t < 0.574) {
      b.sheet.expose(spot.x / w, spot.y / h, spot.power, night);
      clearPlate(b, t, true);
    }
    const fold = phase > 0 ? foldBeam(b, level, phase, offset, base, z0) : undefined;
    mechanism(b, rig, bars, t, light, signal, spot, fold);
    if (!spot && t < 0.574) clearPlate(b, t, false);
    c.restore();
  }
  c.save();
  c.translate(X, Y);
  c.scale(Z, Z);
  const team = district(b, level, light, build, ride, zoom);
  c.restore();
  const lamp: XY[] = [
    [w * 0.048, floor],
    [w * feet[1], floor],
    [w * feet[2], floor],
    [ex, ey - 23 * size],
    [hx + sin(angle) * 41 * size, hy - cos(angle) * 41 * size],
    [w * feet[0], floor],
  ];
  const seats: Seat[] = lamp.map(([x, y], i) => {
    const [fx, fy, r] = team[i];
    const route = routes[i];
    const step = ease(t, route.approach, route.dock);
    const rr = mix((i === 3 || i === 4 ? 25 : 31) * size, r, step);
    const arc = sin(step * PI);
    const xx = mix(x, X + fx * Z, step) + arc * w * route.dx;
    const yy = mix(y, Y + fy * Z, step) - arc * h * route.dy;
    return [xx, yy, rr];
  });
  streetResponse(b, seats, Math.round(level), t, rally);
  seats.forEach(([xx, yy, rr], i) => {
    const route = routes[i];
    const q = ease(t, route.leave, route.land);
    if (i >= 3 && t < 0.735) {
      const from = b.actors[i];
      const { elbow, top, lock, ledge, lift } = bars;
      const size = mix(from.size, rr, q);
      if (i === 5) {
        move(i, 1, mix(from.x, xx, q), ledge[1], size);
        return;
      }
      const joint = (axis: 0 | 1, seat: number) => {
        const violet = mix(elbow[axis], top[axis], (from.x / w) * (1 - q));
        return mix(i === 3 ? violet : lift[axis], seat, lock);
      };
      move(i, 1, joint(0, xx), joint(1, yy), size);
      return;
    }
    move(
      i,
      q,
      xx,
      yy,
      rr,
      0,
      3 * (look - 0.5) * (1 - zoom) + (i === 0 ? 1 : i === 1 ? -1 : 0) * sin(PI * build) * 6,
    );
  });
}
