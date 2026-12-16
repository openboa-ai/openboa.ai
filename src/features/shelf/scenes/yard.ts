import { landmark, tree } from "./landmarks";
import { type Press, mix, ease } from "../slate/plate";
import { swiss } from "../slate/print";
import { unit } from "./district";

const { PI, min, cos } = Math;
export type Seat = [number, number, number];

function truss(b: Press, x: number, y: number, end: number, height: number, width: number) {
  const { stroke, rect, paper, path } = b;
  const len = end - x,
    count = Math.ceil(len / (height * 1.26));
  rect(x, y, len, height, paper);
  const braces = new Path2D();
  for (let k = 0; k < count; k++) {
    const l = x + (len * k) / count,
      r = x + (len * (k + 1)) / count;
    braces.moveTo(l, y + height);
    braces.lineTo((l + r) / 2, y);
    braces.lineTo(r, y + height);
  }
  path(braces, undefined, width * 0.62);
  for (const a of [0, height])
    stroke(
      [
        [x, y + a],
        [end, y + a],
      ],
      width,
    );
}

function crane(b: Press, hook: number, base: number) {
  const { c, w, h, ink, paper, stroke, rect, path, disc } = b;
  const x = 0.205 * w,
    y = 0.158 * h,
    u = unit(b),
    d = 24 * u;
  const left = 0.042 * w,
    right = 0.946 * w,
    head = h * 0.036;
  for (const X of [left + 16 * u, 0.598 * w, right - 31 * u]) {
    stroke(
      [
        [x, head],
        [X, y],
      ],
      2.2 * u,
    );
  }
  stroke(
    [
      [x - d, y],
      [x, head],
      [x + d, y],
    ],
    4.1 * u,
  );
  disc(x, head, 7 * u);
  disc(x, head, 2.9 * u, paper);
  c.save();
  c.translate(x + d, y);
  c.rotate(PI / 2);
  truss(b, 0, 0, base - y, 2 * d, 5 * u);
  c.restore();
  for (let i = 0; i < 5; i++) rect(x - 1.25 * d, mix(y + 3 * d, base - d, i / 4), 2.5 * d, 5 * u);
  rect(x - d * 2, base - 18 * u, d * 4, 18 * u);
  for (let i = 0; i < 3; i++) {
    rect(x - 1.75 * d, base - (4 + 5 * i) * u, 3.5 * d, 1.2 * u, paper);
  }
  truss(b, left, y, right, 24 * u, 4.5 * u);
  for (let i = 0; i < 4; i++) {
    const leftEdge = left + 18 * u * i;
    rect(leftEdge, y + 26 * u, 16 * u, 43 * u);
    rect(leftEdge + 4 * u, y + 32 * u, 2 * u, 29 * u, paper);
  }
  for (const X of [left, right]) disc(X, y + 24 * u, 4 * u);
  const carY = y + 28 * u;
  rect(hook - 23 * u, carY, 46 * u, 10 * u);
  for (const k of [-1, 1]) {
    disc(hook + 15 * k * u, carY + 7 * u, 8 * u);
    disc(hook + 15 * k * u, carY + 7 * u, 3.7 * u, paper);
  }
  const flag = new Path2D();
  flag.moveTo(right - 4 * u, y);
  flag.lineTo(right - 4 * u, y - 26 * u);
  flag.lineTo(right - 38 * u, y - 16 * u);
  flag.lineTo(right - 4 * u, y - 8 * u);
  path(flag, ink, 1.6 * u);
  return carY + 10 * u;
}

// One bay of an inhabited floor. The same sill serves as the roof for the storey below.
function studio(b: Press, x: number, y: number, width: number, height: number, z: number, level: number) {
  const { c, path, ink, paper, rect, disc, stroke } = b;
  const bay = width / 3;
  const u = unit(b);
  const side = new Path2D();
  side.moveTo(x, y);
  side.lineTo(x - 25 * u, y - 15 * u);
  side.lineTo(x - 25 * u, y - height - 15 * u);
  side.lineTo(x, y - height);
  side.closePath();
  path(side, paper, 2 * u);
  swiss(
    c,
    side,
    ink,
    [x - 26 * u, y - height - 16 * u, 26 * u, height + 18 * u],
    7 * u,
    (_, v) => 0.18 + 0.23 * v,
  );
  rect(x, y - height, width, height, paper);
  for (let i = 0; i < 3; i++) {
    const a = x + (i + 0.5) * bay,
      r = 0.37 * bay;
    const arch = new Path2D();
    const top = y - height * 0.85;
    arch.moveTo(a - r, y);
    arch.lineTo(a - r, top + r * 0.54);
    arch.ellipse(a, top + r * 0.54, r, r * 0.54, 0, PI, 2 * PI);
    arch.lineTo(a + r, y);
    path(arch, paper, 2.45 * u);
    c.save();
    c.clip(arch);
    if ((!z && i === 1) || (z && i === 2))
      swiss(c, arch, ink, [a - r, top, bay, height], 8 * u, (s, v) => 0.06 + 0.35 * s * s + 0.09 * v);
    else for (let k = -3; k <= 3; k++) rect(a + k * r * 0.34, y - height, 1.65 * u, height);
    rect(a - r, y - 0.35 * height, r * 2, 1.6 * u);
    c.restore();
  }
  for (let i = 0; i < 4; i++) rect(x + i * bay - 3 * u, y - height, 6 * u, height);
  rect(x - 8 * u, y - height - 6 * u, width + 16 * u, 9 * u);
  rect(x - 5 * u, y - height + 6 * u, width + 10 * u, 2 * u);
  const table = x + bay * (z ? 1.14 : 2.07),
    top = y - 0.254 * height;
  rect(table, top, bay * 0.78, 5 * u);
  for (let i = 0; i <= 1; i++) rect(table + bay * (0.04 + i * 0.67), top, 3 * u, y - top);
  if (z) {
    const lamp = table + 0.55 * bay;
    stroke(
      [
        [lamp, top],
        [lamp + 0.09 * bay, top - 0.21 * height],
        [lamp - 0.07 * bay, top - 0.32 * height],
      ],
      4 * u,
    );
    disc(lamp + 0.09 * bay, top - 0.21 * height, 4.2 * u);
    const cap = new Path2D();
    cap.arc(lamp - 0.07 * bay, top - 0.32 * height, 13 * u, PI * 0.82, PI * 1.82);
    path(cap, ink);
    for (let j = 0; j < 3; j++) rect(table + j * 2 * u, top - 5 * u * (j + 1), 0.29 * bay, 3 * u);
  } else {
    for (let i = 0; i < 5; i++) {
      const ht = height * (0.13 + 0.22 * Math.abs(cos(i + level)));
      rect(table + bay * (0.07 + 0.13 * i), top - ht, 0.101 * bay, ht);
      rect(table + bay * (0.09 + 0.13 * i), top - ht + 3 * u, 1.65 * u, ht * 0.65, paper);
    }
  }
  if (!z) tree(b, x + 0.4 * bay, y, height * 0.64, 1);
}

export function yard(
  b: Press,
  level: number,
  dial: number,
  t: number,
  vista: number,
  kind: number,
  assembly: number,
) {
  const { w, h, rect, path, c, paper, disc, stroke } = b;
  const u = unit(b),
    tall = b.cols === 6;
  const base = 0.922 * h,
    center = w * (tall ? 0.66 : 0.691),
    W = w * (tall ? 0.52 : 0.428);
  const ht = h * (tall ? 0.154 : 0.145);
  const roof = base - 2 * ht - 6 * u;
  const left = center - W / 2;
  const load = ease(t, 0.44, 0.91);
  const lift = ease(t, 0.54, 0.94);
  const land = ease(t, 1.11, 1.348);
  const seal = ease(t, 1.31, 1.51);
  const notch = mix(tall ? 0.494 : 0.46, 0.772, dial) * w;
  const route = mix(center, notch, load);
  const x = mix(route, center, ease(t, 1.008, 1.207));
  const y = mix(roof, h * (0.47 + 0.038 * (level - 1) + 0.028 * (1 - dial)), lift) * (1 - land) + roof * land;
  const hook = mix(x, 0.44 * w, ease(t, 1.48, 1.84));
  const cable = crane(b, hook, base);
  studio(b, left, base, W, ht, 0, level);
  studio(b, left, base - ht, W, ht, 1, level);
  const sill = W * 0.824;
  const slingY = mix(y - 0.163 * h, cable + 19 * u, seal);
  for (const dir of [-1, 1]) {
    rect(hook + dir * 6 * u, cable, 1.8 * u, slingY - cable);
    if (seal < 1)
      stroke(
        [
          [hook, slingY],
          [mix(x + dir * sill * 0.477, hook, seal), mix(y, slingY, seal)],
        ],
        2.1 * u,
      );
  }
  disc(hook, slingY, 10 * u);
  disc(hook, slingY, 5.6 * u, paper);
  const slat = new Path2D();
  slat.rect(x - sill / 2, y - 3 * u, sill, 13 * u);
  path(slat, paper, 2.6 * u);
  for (let i = -15; i <= 15; i++) disc(x + (i * sill) / 32, y + 3.5 * u, 2.1 * u);
  const top = y - 4 * u;
  landmark(b, kind, x, top, sill, h * 0.143, assembly, dial);
  for (const d of [-1, 1]) {
    const a = x + d * sill * 0.383;
    for (let i = -2; i <= 2; i++) rect(a + i * sill * 0.033, top - 18 * u, 1.5 * u, 18 * u);
    rect(a - sill * 0.075, top - 19 * u, sill * 0.15, 2 * u);
  }

  for (let k = 0; k < 3; k++) {
    const y = base - k * 13 * u;
    rect(0.045 * w, y - 10 * u, 0.082 * w, 9 * u);
    rect(0.051 * w, y - 7 * u, 0.071 * w, 2 * u, paper);
  }
  tree(b, 0.286 * w, base, 0.161 * h, 1);
  tree(b, 0.352 * w, base, min(0.112 * h, 0.117 * w), 0);
  rect(0, base, w, 6 * u);
  rect(0, base + 10 * u, w, 2 * u);
  for (let i = 0; i < 37; i++) rect((w * i) / 37, base + 6 * u, 2 * u, 4 * u);
  c.save();
  c.globalAlpha *= 1 - vista;
  for (let i = 0; i < 4; i++) rect(w * (0.23 + i * 0.1), base + 26 * u, 0.058 * w, 2 * u);
  c.restore();
  const seats: Seat[] = [
    [center - 0.275 * W, base - ht - 1, 31 * u],
    [center, base - 2, 29 * u],
    [center + 0.301 * W, base - ht - 1, 24 * u],
    [0.088 * w, base - 39 * u, 30 * u],
    [0.281 * w, cable + 75 * u, 25 * u],
    [x + sill * (0.186 + 0.153 * ease(level, 0, 1)), top, 32 * u],
  ];
  return { seats, cable };
}
