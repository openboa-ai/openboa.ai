import { travel } from "../timeline";
import { banks, station, west, east, unit } from "./district";
import { clamp, ease, mix, rank, type Press, type XY } from "../slate/plate";
const { min, cos, sin, PI, round, abs } = Math;
type Point = [number, number, number];

const cabin =
  "M-48 28Q-48 18 -38 18H38Q48 18 48 28L46 61Q45 82 25 82H-25Q-45 82 -46 61Z" +
  "M-43 28H43L41 59Q41 69 31 69H-31Q-41 69 -41 59Z";

export function car(
  b: Press,
  x: number,
  y: number,
  slope: number,
  scale: number,
  angle: number,
  roll: number,
): XY {
  const { c, rect, stroke, ink, paper, disc } = b;
  if (!scale) return [x, y];
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.translate(0, 18);
  c.save();
  c.rotate(Math.atan(slope));
  rect(-20, -4, 40, 8);
  for (const i of [-17, 17]) {
    disc(i, 0, 8);
    disc(i, 0, 5.6, paper);
    for (let k = 0; k < 3; k++) {
      const a = (k * 2 * PI) / 3 + roll;
      stroke(
        [
          [i, 0],
          [i + 5.6 * cos(a), 5.6 * sin(a)],
        ],
        2,
      );
    }
  }
  c.restore();
  c.rotate(angle);
  stroke(
    [
      [-22, 20],
      [0, 0],
      [22, 20],
    ],
    3.6,
  );
  disc(0, 0, 6);
  disc(0, 0, 2.6, paper);
  // Leave the window open to the moving scene behind the cabin.
  c.fillStyle = ink;
  c.fill(new Path2D(cabin), "evenodd");
  for (const side of [-1, 1]) {
    rect(side * 32 - 1, 28, 2, 42);
    rect(side * 38 - 1, 28, 2, 42);
  }
  for (let j = -6; j <= 6; j++) disc(j * 5.3, 75, 1.35, paper);
  rect(-51, 21, 102, 3);
  c.restore();
  return [x - 68 * sin(angle) * scale, y + (18 + 68 * cos(angle)) * scale];
}

// The projected light and the finished crossing share one span, including
// when a new landing is chosen while the deck is still unfolding.
export function crossing(b: Press, level: number) {
  const { w, h } = b;
  const L = w * west,
    R = w * east,
    origin = h * station(1),
    dest = h * station(level),
    span = R - L;
  const slope = (dest - origin) / span,
    u = unit(b);
  const at = (f: number): XY => [L + f * span, mix(origin, dest, f)];
  const top = min(145 * u, 0.193 * h);
  const rise = (f: number) => top * (0.335 + 2.66 * (f - 0.5) ** 2);
  return { L, R, span, dest, slope, u, at, rise };
}

const routeRadius = (f: number, light: number, zoom: number) =>
  (4 + cos(PI * (2 * f + light))) * (1.18 - 0.5 * zoom);

// Divide the beam across its width. One edge becomes the suspension
// cable, the middle the hangers, and the other edge the dotted road.
function threads(b: Press, level: number) {
  const { at, rise, u } = crossing(b, level);
  const cable: Point[] = [],
    road: Point[] = [],
    hangers: Point[][] = [];
  for (let k = 0; k <= 48; k++) {
    const f = k / 48;
    const [x, y] = at(f),
      height = rise(f);
    cable.push([x, y - height, 3.1 * u]);
    if (k % 2) continue;
    const count = round(height / (13 * u));
    hangers.push(
      Array.from({ length: count - 1 }, (_, j) => [x, y - height * (1 - (j + 1) / count), 1.95 * u] as Point),
    );
  }
  for (let k = 0; k <= 32; k++) road.push([...at(k / 32), routeRadius(k / 32, 1, 1)]);
  return { cable, road, hangers, at, rise };
}

export function foldBeam(b: Press, level: number, phase: number, left: number, base: number, scale: number) {
  const { cable, road, hangers, at, rise } = threads(b, level);
  const seated = new Set<Point>();
  return (
    x: number,
    y: number,
    radius: number,
    f: number,
    lateral: number,
    order: number,
  ): Point | undefined => {
    const column = hangers[round(24 * f)];
    const knot =
      lateral < -0.29
        ? cable[round(48 * f)]
        : lateral > 0.29
          ? road[round(32 * f)]
          : column[round(((column.length - 1) * (lateral + 0.29)) / 0.58)];
    // Start at the flag. Keep neighbours together until the final Bayer
    // registration, so reversing this sweep always gives back the same ray.
    const time = phase - (1 - f) * 0.256;
    const q = ease(time, 0.01, 0.686);
    const snap = ease(time, 0.39 + 0.064 * order, 0.67 + 0.064 * order);
    // Many cells coalesce into one ink mark. Submit that circle only once.
    if (snap === 1 && q === 1) {
      if (seated.has(knot)) return;
      seated.add(knot);
      return [left + knot[0] * scale, base + knot[1] * scale, scale * knot[2]];
    }
    const [dx, dy] = at(f);
    const bow = 4 * q * (1 - q) * sin(PI * f);
    const tx = mix(dx, knot[0], snap);
    const ty = mix(dy - rise(f) * (1 - lateral) * 0.5, knot[1], snap);
    return [
      mix(x, left + tx * scale, q) + b.w * 0.038 * bow,
      mix(y, base + ty * scale, q) - b.h * 0.052 * bow,
      mix(radius * (1 - 0.68 * q), scale * knot[2], snap ** 2),
    ];
  };
}

export function district(
  b: Press,
  level: number,
  light: number,
  build: number,
  journey: number,
  zoom: number,
  depart = false,
) {
  const { c, h, ink, paper, stroke, path, disc } = b;
  const geometry = crossing(b, level);
  const { L, R, span, dest, slope, u, at } = geometry;
  const ride = travel(journey);
  banks(b, level, light, zoom, ride);
  const flag = ease(light, 0.41, 0.83);
  if (flag) {
    c.save();
    c.translate(R + 17 * u, dest);
    c.scale(u * flag, u * flag);
    stroke(
      [
        [0, 0],
        [0, -107],
      ],
      3,
    );
    disc(0, -107, 4);
    const flutter = sin(PI * ease(journey, 0.64, 0.97)) * 7;
    path(`M0 -99Q13 -104 24 -99T47 ${-99 - flutter}v29Q35 ${-65 - flutter} 24 -70T0 -70Z`, ink);
    c.restore();
  }
  const progress = ease(build, 0.035, 0.834);
  const deployment = ease(build, 0.093, 0.843);
  if (light > 0.64) {
    const dots = ease(light, 0.64, 1);
    if (!build && zoom < 0.55) stroke([at(0), at(1)], 18 * dots * ease(zoom, 0.55, 0), paper);
    for (let k = 0; k <= 32; k++) {
      const f = k / 32;
      const remaining = 2 * min(f, 1 - f) - progress;
      if (remaining > 0) disc(...at(f), dots * routeRadius(f, light, zoom));
    }
  }
  // The advancing structure takes over the very same knots from both ends.
  if (zoom > 0.82 && deployment < 1) {
    const { cable, hangers } = threads(b, level);
    const registered = ease(zoom, 0.82, 1);
    cable.forEach(([x, y, r], k) => {
      const reach = 1 - abs(k / 24 - 1);
      const size = registered * ease(deployment, min(1, reach + 0.043), Math.max(0, reach - 0.048));
      if (size <= 0) return;
      disc(x, y, r * size);
      if (k % 2 === 0) for (const [a, d, radius] of hangers[k / 2]) disc(a, d, radius * size);
    });
  }
  if (build) suspension(b, geometry, build, deployment, progress);
  const swing =
    -0.13 * sin(journey * 2 * PI) * sin(PI * journey) + 0.036 * sin(2 * PI * ease(journey, 0.81, 1));
  const [cx, cy] = at(ride);
  const [px, py] = depart
    ? [cx, cy + 86 * u]
    : car(b, cx, cy, slope, u * ease(zoom, 0.65, 0.945), swing, (ride * span) / (8 * u));
  const crew = 0.418 * progress - 0.307 * ease(build, 0.752, 1);
  const places: Point[] = [
    [...at(crew), 33 * u],
    [...at(1 - crew), 31 * u],
    [R + 50 * u, h * station(1) + 3 * u, 25 * u],
    [L - 54 * u, h * station(0) + 3 * u, 30 * u],
    [px, py, 24 * u],
    [L - 53 * u, h * station(2) + 3 * u, 36 * u],
  ];
  return places;
}

const rivet = (j: number) => (j + 0.46) / 3.4;

// Build and release use the same two pins, 24 plates and 23 hangers.
function suspension(
  b: Press,
  { at, rise, span, slope, u }: Pick<ReturnType<typeof crossing>, "at" | "rise" | "span" | "slope" | "u">,
  build: number,
  deployment: number,
  progress: number,
) {
  const { c, rect, stroke, disc, paper } = b;
  const lift = (f: number) => rise(f) * ease(build, 0, 0.286);
  const center = (f: number): XY => {
    const [x, y] = at(f);
    return [x, y - lift(f)];
  };
  for (const dir of [1, -1]) {
    const end = dir === 1 ? 0 : 1;
    const [x, y] = at(end);
    const D = lift(end);
    rect(x - 5 * u, y - D, 10 * u, D + 3 * u);
    if (D > 20 * u) rect(x - 1.4 * u, y - D, 2.8 * u, D - 8 * u, paper);
    const line: XY[] = [];
    for (let k = 0; k <= 48; k++) line.push(center(end + (dir * deployment * k) / 96));
    stroke(line, 3.6 * u);
    stroke(
      line.map(([x, y]) => [x, y + 7 * u]),
      1.5 * u,
    );
    disc(x, y - D, 11 * u);
    disc(x, y - D, 6.4 * u, paper);
    disc(x, y - D, 3.3 * u);
    for (let k = 1; k <= 12; k++) {
      const f = end + (dir * k) / 24;
      const length = ease(deployment * 12, k - 0.75, k);
      if (!length || (k === 12 && dir === -1)) continue;
      const [xx, yy] = center(f);
      stroke(
        [
          [xx, yy],
          [xx, yy + length * lift(f)],
        ],
        1.74 * u,
      );
    }
    for (let k = 0; k < 12; k++) {
      const q = clamp(progress * 12.8 - k);
      if (!q) continue;
      const f = end + (dir * k) / 24;
      const width = span / 24;
      c.save();
      c.translate(...at(f));
      c.transform(dir, dir * slope, 0, 1, 0, 0);
      const seat = ease(q);
      c.rotate((1 - seat) * PI * 0.46);
      rect(0, -2 * u, width + 0.5, 13 * u);
      rect(width * 0.93, 0, 1.15 * u, 8 * u, paper);
      for (let j = 0; j < 3; j++) if (q >= rank(k, j)) disc(rivet(j) * width, 4 * u, 1.44 * u, paper);
      c.restore();
    }
  }
}
