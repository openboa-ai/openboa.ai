import { takePlaces } from "./collaboration";
import { sky, crown } from "./landmarks";
import { swiss } from "../slate/print";
import { ease, mix, rank, type Press } from "../slate/plate";
import { car, district } from "./crossing";
import { east, station, house, unit } from "./district";
import { yard, type Seat } from "./yard";
const { PI, sin, cos, min, max } = Math;

function sun(b: Press, view: number) {
  const tall = b.cols === 6;
  const x = b.w * ((tall ? 0.755 : 0.741) + 0.16 * (view - 0.5));
  const r = min((tall ? 0.163 : 0.194) * b.w, 0.176 * b.h);
  return { x, r };
}

function dawn(b: Press, k: number, view: number, level: number, kind: number, growth: number, dial: number) {
  const { c, w, h, path, ink, paper } = b;
  const tall = b.cols === 6;
  const { x, r: radius } = sun(b, view);
  const y = h * (0.47 - 0.163 * k + 0.037 * (level - 1));
  const r = radius * k;
  const pitch = tall ? 9 : 7;
  const dots = new Path2D();
  for (let i = 0; i * pitch <= w; i++)
    for (let j = 0; j * pitch < h * 0.73; j++) {
      const a = i * pitch,
        d = j * pitch;
      const u = Math.hypot(a - x, d - y) / r;
      if (u < 1) continue;
      const radius =
        pitch *
        ease(u, 2.06, 1) *
        (0.384 + 0.055 * cos(u * 31) + 0.07 * rank(i, j)) *
        ease(d, 0, h * 0.14) *
        ease(a, w, w * 0.913);
      if (radius < 0.29) continue;
      dots.moveTo(a + radius, d);
      dots.arc(a, d, radius, 0, PI * 2);
    }
  c.save();
  c.globalAlpha *= k * 0.85;
  path(dots, ink);
  c.restore();
  // Thin horizontal bands on the rising disk.
  for (let i = 0; i < 15; i++) {
    const f = 0.24 + 0.047 * i;
    const width = Math.sqrt(1 - f * f) * r;
    b.rect(x - width, y + r * f, width * 2, r * (0.003 + 0.00118 * i));
  }
  sky(b, kind, k * growth, x, y, r, view, dial);
  for (let i = 0; i < 3; i++) {
    const ridge = new Path2D();
    const para = (view - 0.5) * (0.03 + i * 0.04);
    for (let j = 0; j <= 420; j++) {
      const t = j / 420,
        s = t + para + i * 0.339;
      const height =
        0.57 +
        0.067 * i +
        0.078 * sin(8 * s) +
        0.053 * cos(19 * s) +
        0.018 * cos(58 * s) +
        0.005 * cos(255 * s);
      ridge.lineTo(t * w, h * (height + 0.28 * (1 - k)));
    }
    ridge.lineTo(w, h);
    ridge.lineTo(0, h);
    ridge.closePath();
    c.save();
    c.globalAlpha *= k;
    path(ridge, paper, 1.2);
    c.clip(ridge);
    const hatch = new Path2D();
    for (let j = 0; j < w + h; j += 6 + i * 1.75) {
      hatch.moveTo(j, h * 0.304);
      hatch.lineTo(j - 0.39 * h, h);
    }
    c.globalAlpha *= 0.35;
    path(hatch, undefined, 1.12);
    c.restore();
  }
}

function neighbours(
  b: Press,
  progress: number,
  k: number,
  view: number,
  level: number,
  kind: number,
  spread: number,
  dial: number,
) {
  const { c, w, h, rect } = b;
  const tall = b.cols === 6;
  for (let layer = 0; layer < 2; layer++) {
    const step = layer ? (tall ? 0.145 : 0.098) : tall ? 0.108 : 0.066;
    const span = Math.ceil(1 / step);
    for (let i = -1; i <= span + 1; i++) {
      const seed = i + 15 * layer;
      const lane = (i + 0.45) * step;
      const x = lane + (view - 0.5) * (0.064 + layer * 0.078);
      if (x < -0.13 || x > 1.13) continue;
      const delay = 0.155 * Math.abs(lane - 0.55) + 0.119 * rank(i, layer);
      const growth = ease(progress, 0.27 + delay + 0.12 * layer, 0.753 + delay + 0.068 * layer);
      if (!growth) continue;
      const width = step * w * (0.82 + 0.14 * sin(seed * 14));
      const size =
        0.143 +
        0.074 * cos(seed * 1.59 + level * 0.574) +
        0.122 * (0.5 + 0.5 * cos(4 * seed + layer)) +
        (lane < 0.36 || lane > 0.86 ? 0.084 : 0);
      const q = ease(spread, delay, 0.78 + delay);
      const outer = lane < 0.276 || lane > 0.826;
      const ht = max(width * 1.25, h * (size + (outer ? [0, 0.061, 0.042][kind] * q : 0)));
      const bottom = h * (0.836 + 0.086 * layer + 0.042 * sin(i * 4.5));
      c.save();
      c.translate(x * w, bottom + (1 - growth) * ht);
      c.globalAlpha *= growth;
      rect(-width / 2, 0, width, h, b.paper);
      house(b, [5, 1, 3, 11, 0, 8, 4, 9, 1, 6, 7, 3][(seed + 12) % 12], width, ht, seed % 4 === 0, k);
      if (layer === 1 && outer && x > -0.04 && x < 1.04) crown(b, kind, 0, -ht, width * 0.98, q, seed, dial);
      c.restore();
    }
  }
}

function clouds(b: Press, k: number, view: number) {
  const { w, h, c, paper, path } = b;
  const pitch = h * 0.008;
  for (let layer = 0; layer < 2; layer++) {
    const envelope = new Path2D();
    const lines = new Path2D();
    for (let j = 0; j < 12; j++) {
      const p = new Path2D();
      for (let i = 0; i <= 240; i++) {
        const t = i / 240;
        const u = t + layer * 0.37 + (view - 0.5) * (0.21 + layer * 0.09);
        const y =
          h *
            (1.04 -
              k * (0.326 - layer * 0.141) +
              0.019 * sin(16 * u + j * 0.09) +
              0.024 * cos(11 * u - 0.1 * j) +
              0.006 * sin(32 * u) +
              0.048 * sin(t * PI)) +
          j * pitch;
        p.lineTo(t * w, y);
      }
      if (!j) {
        envelope.addPath(p);
        envelope.lineTo(w, h + 4);
        envelope.lineTo(0, h + 4);
        envelope.closePath();
      }
      lines.addPath(p);
    }
    c.save();
    path(envelope, paper);
    c.clip(envelope);
    path(lines, undefined, 1.32);
    c.restore();
  }
}

// A continuous track runs from the chosen street to the crane cabin.
// Pull back from the roof after it locks. The occupants keep their stations.
export function skyline(b: Press, p: number, level: number, dial: number, view: number) {
  const { w, h, c, background, rect, paper } = b;
  const tall = b.cols === 6,
    u = unit(b);
  const t = p - 2,
    f = t - 1;
  const kind = Math.round(level);
  const assembly = ease(t, 0.824, 1);
  const spread = ease(f, 0.35, 0.98);
  const pan = ease(t, 0.033, 0.905);
  const k = ease(f, 0.245, 0.975);
  const z = mix(1, tall ? 0.576 : 0.493, k);
  const X = (1 - z) * w * (0.425 + 0.113 * (view - 0.5)),
    Y = k * h * (tall ? 0.093 : 0.132);
  const slide = w * (1 - pan);
  rect(0, h - 1, w, 4, paper);
  background(0.326 - 0.173 * pan - 0.127 * k);
  const start = east * w,
    dest = h * station(level);
  let origin: Seat[] = [];
  if (pan < 1) {
    c.save();
    c.translate(-pan * w, 0);
    origin = district(b, level, 1, 1, 1, 1, true);
    c.restore();
  }
  if (k) {
    dawn(b, k, view, level, kind, spread, dial);
    neighbours(b, f, k, view, level, kind, spread, dial);
  }
  c.save();
  c.translate(slide + X, Y);
  c.scale(z, z);
  if (k) {
    const base = h * 0.922;
    rect(0, base, w, h, paper);
    const backing = new Path2D();
    backing.rect(0, base, w, h);
    swiss(
      c,
      backing,
      b.ink,
      [0, base, w, h * 0.59],
      10,
      (s, y) => 0.115 + 0.26 * (1 - y) ** 3 + 0.086 * cos(s * 9 * PI) ** 2,
    );
    const bays = tall ? 5 : 7;
    const pitch = w / bays;
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5) * pitch;
      const arch = new Path2D();
      arch.arc(x, base + pitch * 0.622, pitch * 0.385, PI, PI * 2);
      arch.lineTo(x + pitch * 0.385, base + h);
      arch.lineTo(x - pitch * 0.385, base + h);
      arch.closePath();
      b.path(arch, paper, 3.3 * u);
      const shade = 0.5 + 0.5 * cos(PI * ((2 * i) / bays - view * 1.32));
      swiss(
        c,
        arch,
        b.ink,
        [x - pitch * 0.39, base + pitch * 0.237, pitch * 0.78, pitch * 0.743],
        11 * u,
        (_x, v) => 0.057 + 0.361 * shade * (1 - v) ** 2,
      );
      for (let j = 0; j < 3; j++)
        rect(x + pitch * (-0.22 + 0.22 * j), base + 0.63 * pitch, 0.013 * pitch, h * 0.6);
    }
  }
  const { seats, cable } = yard(b, level, dial, t, k, kind, assembly);
  c.restore();
  const current: Seat[] = seats.map(([x, y, r]) => [slide + X + z * x, Y + z * y, r * z]);
  const s = ease(t, 0.055, 0.857);
  const depart = ease(t, 0.045, 0.337) * (1 - ease(t, 0.76, 0.963));
  const post = slide + X + 0.281 * w * z,
    top = Y + z * (cable - 32 * u);
  const from = start - w * pan;
  const cross = (a: number) => mix(dest, top, a) + h * 0.105 * sin(PI * a);
  if (depart) {
    c.save();
    c.globalAlpha = depart;
    const rail = new Path2D();
    for (let i = 0; i <= 80; i++) rail.lineTo(mix(from, post, i / 80), cross(i / 80) + 18 * u);
    b.path(rail, undefined, 2.35 * u);
    c.restore();
  }
  let a = mix(from, post, s),
    d = cross(s),
    size = u * z;
  const launch = ease(f, 0.358, 1);
  if (launch) {
    // Leave a strip of open sky between the cabin and the moving disc.
    const rim = sun(b, 1);
    const sweep = mix(0.405, (rim.x - rim.r) / w - (tall ? 0.115 : 0.075), view);
    const sag = tall ? 0.073 : 0.042;
    const track = (x: number) =>
      top + 18 * u * z + h * (0.012 * (x - post / w) + sag * sin((x - post / w) * PI));
    const line = new Path2D();
    for (let i = 0; i <= 100; i++) {
      const x = mix(post / w, 1, i / 100);
      line.lineTo(x * w, track(x));
    }
    c.save();
    c.globalAlpha = launch;
    b.path(line, undefined, 2.35 * u);
    c.restore();
    a = mix(post, max(post + 0.048 * w, sweep * w), launch);
    size = mix(size, u * (tall ? 1.08 : 0.825), launch);
    d = track(a / w) - 18 * size;
  }
  if (k) clouds(b, k, view);
  const grade = (0.242 * (level - 1) * h) / (w * 0.396);
  const pitch = mix(grade, (top - dest + h * 0.105 * PI * cos(PI * s)) / (post - from), sin(PI * s));
  const [px, py] = car(
    b,
    a,
    d,
    pitch * (1 - ease(s, 0.89, 1)),
    size,
    -0.102 * sin(s * PI * 2) * sin(PI * s) + 0.082 * sin(launch * PI * 2),
    (a + w * pan - start) / (8 * u),
  );
  const crew: Seat[] = takePlaces(current, kind).map(([x, y, r], i) => {
    if (i === 4) return [px, py, size * 24];
    if (!origin.length) return [x, y, r];
    const [ox, oy, or] = origin[i];
    // The car carries the viewpoint. Keep both crews on their own
    // floors as the camera travels along the rail.
    if (ox - w * pan > -1.19 * or) return [ox - w * pan, oy, or * ease(ox - w * pan, -or, or)];
    const wake = ease(pan, ox / w + 0.054, ox / w + 0.172);
    return [x, y, r * max(0.0001, wake) * ease(x, w + r, w - r)];
  });

  return crew;
}
