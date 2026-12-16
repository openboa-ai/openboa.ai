import { swiss } from "../slate/print";
import { clamp, ease, mix, rank, type Press, type XY } from "../slate/plate";
const { sin, cos, PI, hypot, min, max, sqrt, abs } = Math;

// Both steel links have a constant length. Solve the rear joint from
// the arm reach so that directing the light also tensions the spring.
export function joints(b: Press, look: number, level: number, tx: number, ty: number) {
  const { w, h, plates } = b;
  const floor = plates.at(-1)!,
    size = min(w / (b.cols === 6 ? 1088 : 1220), h / 654);
  const bx = w * 0.197,
    by = floor - 43 * size;
  const tall = b.cols === 6;
  const hx = w * (0.359 + (tall ? 0.09 : 0.114) * (look - 0.5)),
    hy = h * (0.17 + (tall ? 0.011 : 0.033) * level);
  const dx = hx - bx,
    dy = hy - by,
    d = hypot(dx, dy);
  const a = hypot(0.096 * w, 0.38 * h),
    l = hypot(0.25 * w, 0.39 * h);
  const reach = (a * a - l * l + d * d) / (2 * d);
  const rise = sqrt(max(0, a * a - reach * reach));
  const ex = bx + (reach * dx + rise * dy) / d,
    ey = by + (reach * dy - rise * dx) / d;
  const angle = -Math.atan2(tx - hx, ty - hy);
  return { floor, size, bx, by, ex, ey, hx, hy, angle, tx, ty };
}

type Rig = ReturnType<typeof joints>;
export type Source = { x: number; y: number; power: number };

// The bright patch narrows into the reflector before opening out along
// the optical axis. Its position is a function of the reversible fold.
export function gather(b: Press, rig: Rig, t: number, source: Source) {
  const { hx, hy, angle, size } = rig;
  const u = ease(t, 0.09, 0.665);
  const x0 = source.x * b.w,
    y0 = source.y * b.h;
  const x1 = hx - sin(angle) * size * 155,
    y1 = hy + cos(angle) * size * 155;
  const bow = 4 * u * (1 - u);
  const x = mix(x0, x1, u) + bow * (y0 - y1) * 0.17;
  const y = mix(y0, y1, u) - bow * min(0.105 * b.h, abs(x1 - x0) * 0.25 + 0.075 * abs(y1 - y0));
  return {
    x,
    y,
    power: mix(source.power, 1, ease(t, 0, 0.16)),
    radius: mix(min(b.w * 0.206, b.h * 0.31), 110 * size, u),
    strength: ease(t, 0.014, 0.225) * ease(t, 0.78, 0.58),
    u,
  };
}
type Spot = ReturnType<typeof gather>;

type Fold = (
  x: number,
  y: number,
  radius: number,
  along: number,
  lateral: number,
  order: number,
) => [number, number, number] | undefined;

// The screen stays registered to the paper as the beam pivots.
function beam(b: Press, rig: Rig, amount: number, signal: number, spot?: Spot, fold?: Fold) {
  const { w, cols, c, ink, path } = b,
    { floor, hx, hy, tx, ty, size: s } = rig;
  const dx = tx - hx,
    dy = ty - hy,
    D = hypot(dx, dy),
    ux = dx / D,
    uy = dy / D;
  const pitch = cols === 6 ? 9 : 7.7;
  const dots = new Path2D(),
    edge = 120 * s + amount * (D - 78 * s);
  const half = 105 * s;
  const wide = cols === 6 ? 0.105 : 0.174;
  const spread = half + wide * D;
  const top = spot ? min(hy - 120 * s, spot.y - spot.radius) : hy - 120 * s;
  const left = spot ? min(hx - half, spot.x - spot.radius) : hx - half;
  for (let j = max(0, Math.floor(top / pitch)); j * pitch < floor; j++) {
    const y = j * pitch;
    for (let i = max(0, Math.floor(left / pitch)); i * pitch < w; i++) {
      const x = i * pitch;
      const a = (x - hx) * ux + (y - hy) * uy;
      let glow = 0;
      if (spot) {
        const px = (x - spot.x) / spot.radius,
          py = (y - spot.y) / spot.radius;
        const axial = px * ux + py * uy,
          lateral = py * ux - px * uy;
        const d = sqrt((axial * (1 + spot.u * 0.62)) ** 2 + lateral ** 2);
        if (d < 1) {
          // A pale fold turns through the print and flattens out at the lip.
          const fold = lateral + 0.24 * sin(3.9 * axial + 3.1 * spot.u);
          const ripple = cos(14 * fold + axial * 3 + 2.5 * spot.u);
          const core = ease(abs(fold), 0.34, 0) * ease(abs(axial), 0.78, 0.12);
          glow =
            spot.strength *
            ease(d, 1, 0.2) *
            (0.345 + 0.076 * ripple + 0.032 * rank(i, j)) *
            (1 - 0.85 * core * (1 - spot.u));
        }
      }
      let density = 0,
        t = 0;
      const r = ((y - hy) * ux - (x - hx) * uy) / max(1, half + wide * (a - 118 * s));
      if (amount > 0 && a >= 118 * s && a <= edge + 50 * s && abs(r) < 1) {
        t = clamp((a - 118 * s) / (D - 118 * s));
        const roll = edge - a - r * r * spread * 0.58;
        const fade = ease(roll, -50 * s, 50 * s) * ease(abs(r), 1, 0.961);
        const wave = 0.064 * cos(r * 15 + t * 6) * sin(PI * t);
        const delta = signal * 1.68 - 0.29 - t - r * r * 0.16;
        const front = signal < 1 ? ease(abs(delta), 0.148, 0) : 0;
        density =
          ((0.465 - 0.345 * t) +
            wave +
            0.035 * (rank(i, j) - 0.5) -
            0.149 * front) *
          fade;
      }
      // Each Swiss cell has one radius, including the instant of contact.
      const radius = pitch * max(glow, density);
      if (radius < 0.27) continue;
      const cell = fold ? fold(x, y, radius, t, r, rank(i, j)) : [x, y, radius];
      if (!cell) continue;
      const [px, py, rDot] = cell;
      dots.moveTo(px + rDot, py);
      dots.arc(px, py, rDot, 0, PI * 2);
    }
  }
  c.save();
  c.beginPath();
  c.rect(0, 0, w, floor);
  c.clip();
  // The light survives the lamp housing as the camera travels through it.
  if (fold) c.globalAlpha = 1;
  path(dots, ink);
  c.restore();
}

// Keep the actors and ink registered to the same hinges on both layouts.
export function rails(b: Press, rig: Rig, t: number) {
  const { plates, w } = b;
  const { floor, bx, by, ex, ey, hx, hy } = rig;
  const frame = ease(t, 0.276, 0.645);
  const lock = ease(t, 0.5, 0.735);
  const elbow: XY = [mix(0, ex, frame), mix(plates[0], ey, frame)];
  const top: XY = [mix(w, hx, frame), mix(plates[0], hy, frame)];
  const lower: XY = [mix(0, ex, frame), mix(plates[1], ey, frame)];
  // On three rows the second shelf bends at a second hinge. On four
  // rows its neighbour descends independently to meet the floor.
  const separate = plates.length === 4;
  const hinge = separate ? w : w * 0.52;
  const foot: XY = [mix(hinge, bx, frame), mix(plates[1], by, frame)];
  const ledge: XY = [separate ? 0 : foot[0], mix(separate ? plates[2] : foot[1], floor, frame)];
  // A single slate carries blue through the gap, then rides the upper arm.
  const { x, size } = b.actors[4];
  const along = mix(x / w, 1, ease(t, 0.36, 0.645));
  const rise = ease(t, 0.29, 0.442);
  const position = (axis: 0 | 1) =>
    mix(mix(lower[axis], foot[axis], x / hinge), mix(elbow[axis], top[axis], along), rise);
  const lift: XY = [position(0), position(1)];
  const half = size * 1.42;
  return { frame, lock, elbow, top, lower, foot, ledge, separate, lift, half, along, rise };
}

export function mechanism(
  b: Press,
  rig: Rig,
  bars: ReturnType<typeof rails>,
  t: number,
  light: number,
  signal: number,
  spot?: Spot,
  fold?: Fold,
) {
  const { c, w, disc, path, rect, ink, paper, thick } = b;
  const { floor, size: s, bx, by, ex, ey, hx, hy, angle } = rig;
  const { frame, lock, elbow, top, lower, foot, ledge, separate, lift, half, along, rise } = bars;
  const shade = ease(t, 0.43, 0.721);
  rect(0, floor, w, thick);
  if (frame < 1) {
    if (!separate) rect(foot[0] - thick / 2, foot[1], thick, ledge[1] - foot[1]);
    const end = w * mix(1, 0.456, ease(t, 0.196, 0.535));
    rect(ledge[0], ledge[1] - thick / 2, end - ledge[0], thick);
    if (rise > 0 && rise < 1) rect(lift[0] - half, lift[1] - thick / 2, half * 2, thick);
  }
  if (light > 0 || spot) beam(b, rig, light, signal, spot, fold);
  // A slack power lead is held at both pivots.
  if (lock > 0) {
    c.save();
    c.globalAlpha *= ease(t, 0.59, 0.752);
    const wire = new Path2D();
    wire.moveTo(0, floor - 12 * s);
    wire.bezierCurveTo(0.07 * w, floor - 12 * s, bx - 80 * s, floor - 54 * s, bx, by);
    wire.bezierCurveTo(bx - 97 * s, by - 20 * s, ex - 42 * s, ey + 103 * s, ex, ey);
    wire.bezierCurveTo(ex + 58 * s, ey + 15 * s, hx - 58 * s, hy + 35 * s, hx, hy);
    path(wire, undefined, 2.65 * s);
    c.restore();
  }
  function arm(start: XY, end: XY, twin: boolean) {
    const dx = end[0] - start[0],
      dy = end[1] - start[1],
      span = hypot(dx, dy);
    c.save();
    c.translate(...start);
    c.rotate(Math.atan2(dy, dx));
    const bar = mix(thick, 6.5 * s, lock);
    const gap = lock * s * (twin ? 14 : 8);
    if (!twin && rise > 0 && rise < 1) {
      const space = half * ease(rise, 0.25, 0.56) * ease(rise, 1, 0.97);
      rect(0, -bar / 2, span * along - space, bar);
      rect(span * along + space, -bar / 2, span * (1 - along) - space, bar);
    } else {
      rect(0, -bar / 2 - gap, span, bar);
      rect(0, -bar / 2 + gap, span, bar);
    }
    if (lock > 0.01) {
      c.globalAlpha *= lock;
      if (twin) {
        const spring = new Path2D();
        const from = span * 0.22,
          to = span * 0.67;
        spring.moveTo(16 * s, 0);
        spring.lineTo(from, 0);
        for (let j = 0; j <= 21; j++) spring.lineTo(mix(from, to, j / 21), j % 2 ? 6 * s : -6 * s);
        spring.lineTo(to, 0);
        spring.lineTo(span - 14 * s, 0);
        path(spring, undefined, 2.3 * s);
      } else {
        rect(span * 0.68, -gap * 0.8, span * 0.222, gap * 1.6);
      }
    }
    c.restore();
  }
  arm(lower, foot, true);
  arm(elbow, top, false);
  if (!shade) return;
  const stand = ease(t, 0.43, 0.622);
  c.save();
  c.translate(bx, floor);
  c.scale(stand * s, stand * s);
  path("M-136 0v-12q15 -9 46 -11l63 -8v-15H27v15l63 8q31 2 46 11V0Z", ink);
  path("M-123 -11H123", undefined, 2.1, paper);
  rect(63, -32, 28, 10);
  disc(77, -32, 5);
  c.restore();
  function pin(x: number, y: number, r: number) {
    disc(x, y, r * s * lock);
    disc(x, y, (r - 5) * s * lock, paper);
    disc(x, y, 8 * s * lock);
    disc(x, y, 3 * s * lock, paper);
  }
  pin(...elbow, 24);
  pin(...foot, 22);
  c.save();
  c.translate(...top);
  c.rotate(angle - 0.19 * sin(PI * shade));
  c.scale(shade * s, shade * s);
  // A rolled lip, recessed reflector and a perforated ventilation band.
  path("M-20 -18V-42H20V-18", ink);
  path("M-42 36V-12Q-42 -24 -30 -24H30Q42 -24 42 -12V36Z", ink);
  for (let i = -2; i <= 2; i++) rect(i * 11 - 1.65, -9, 3.3, 28, paper);
  const bell = new Path2D("M-42 34H42Q47 53 86 77Q109 92 113 119H-113Q-109 92 -86 77Q-47 53 -42 34Z");
  path(bell, paper, 3.4);
  swiss(
    c,
    bell,
    ink,
    [-112, 35, 224, 84],
    7,
    (x, y) => 0.11 + 0.31 * sin(PI * (x - 0.34)) ** 2 + 0.1 * (1 - y),
  );
  path("M-46 43H46", undefined, 3.2);
  disc(0, 122, 112, paper, 11);
  path("M-36 122A36 36 0 0 0 36 122Z", paper, 3.1);
  path("M-116 118H116V126H-116Z", ink);
  c.restore();
}
