import { ease, type Press, type XY } from "../slate/plate";
import { swiss } from "../slate/print";
const marks = [
  "M-1 13Q-3 -3 11 -10M1 1Q-1 -12 15 -14Q15 1 1 1ZM-1 7Q-14 6 -15 -7Q-3 -7 -1 7Z",
  "M-7 8V-9L12 -14V4M-7 -4L12 -9M-7 8a5 4 -20 1 1 -10 3a5 4 -20 1 1 10 -3M12 4a5 4 -20 1 1 -10 3a5 4 -20 1 1 10 -3",
  "M0 -16Q2 -2 15 0Q2 2 0 16Q-2 2 -15 0Q-2 -2 0 -16ZM10 -13h7m-3.5 -3.5v7",
];

function emblem(b: Press, kind: number, x: number, y: number, r: number, halo = true) {
  if (r < 0.5) return;
  const { c, path, ink, paper } = b;
  c.save();
  c.translate(x, y);
  c.scale(r / 16, r / 16);
  const d = marks[kind];
  if (halo) path(d, paper, 8, paper);
  path(d, ink, 1.8, ink);
  c.restore();
}

const { PI, sin, cos, min } = Math;

export function tree(b: Press, x: number, y: number, size: number, kind: number) {
  if (size < 0.15) return;
  const { c, ink, paper, path, rect } = b;
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  const leaf = new Path2D();
  if (kind === 0) leaf.ellipse(0, -59, 35, 41, 0, 0, 2 * PI);
  if (kind === 1) leaf.ellipse(0, -56, 18, 44, 0, 0, 2 * PI);
  if (kind === 2) {
    leaf.moveTo(-45, -41);
    leaf.bezierCurveTo(-55, -66, -33, -79, -17, -77);
    leaf.bezierCurveTo(-3, -115, 35, -103, 35, -69);
    leaf.bezierCurveTo(65, -58, 50, -19, 23, -21);
    leaf.bezierCurveTo(6, -17, -39, -12, -45, -41);
  }
  path(leaf, paper, 1.8);
  swiss(c, leaf, ink, [-53, -102, 110, 100], 6.1, (s, t) => 0.13 + 0.31 * t + 0.065 * cos(4 * s));
  rect(-1.3, -62, 2.6, 63);
  if (kind !== 1) path("M0 -31L-17 -48M0 -42L16 -60", undefined, 2);
  c.restore();
}

// Use the same architectural parts for a miniature roof and its neighbours.
function shell(b: Press, t: number, dial: number) {
  const { c, path, disc, ink, paper, rect, stroke } = b;
  const dome = new Path2D("M-106 0C-98 -138 70 -144 108 0Z");
  path(dome, paper, 3);
  swiss(c, dome, ink, [-106, -111, 218, 113], 6.4, (x, y) => 0.055 + 0.37 * x * x + 0.12 * y);
  for (let i = 0; i < 6; i++) {
    const x = 97 - i * 12,
      y = 125 - i * 13;
    path(
      "M" + -x + " 0C" + -x * 0.8 + " " + -y + " " + x * 0.56 + " " + (-y - 4) + " " + x + " 0",
      undefined,
      2.1,
    );
  }
  for (let j = 0; j < 10; j++) {
    const x = -60 + j * 11.5;
    const h =
      (22 + 47 * (0.5 + 0.5 * cos(0.62 * j + dial * 5.57))) * ease(t, 0.15 + j * 0.035, 0.62 + j * 0.035);
    if (h < 1) continue;
    rect(x, -h, 9, h, paper);
    rect(x, -h, 6, h);
    rect(x + 1.4, -h + 4, 3, 3, paper);
  }
  rect(-110, -8, 224, 8);
  for (let j = 0; j < 3; j++) {
    const q = ease(t, 0.38 + j * 0.11, 0.76 + j * 0.11);
    const x = 53 + j * 41,
      y = -66 - 30 * sin(j + dial * 3.4);
    if (q > 0) emblem(b, 1, x, y * q, 12 * q);
  }
  for (let j = -1; j <= 1; j++) {
    const x = -138 + j * 15,
      y = -27 - 11 * cos(j * 1.22);
    stroke(
      [
        [x, 0],
        [x, y],
      ],
      2.2,
    );
    disc(x, y, 4);
  }
}

function observatory(b: Press, t: number, tilt: number) {
  const { c, path, disc, ink, paper, rect, stroke } = b;
  const dome = new Path2D("M-90 -12A90 90 0 0 1 90 -12Z");
  path(dome, paper, 3);
  swiss(c, dome, ink, [-92, -104, 184, 98], 6, (x, y) => 0.09 + 0.33 * (1 - x) ** 2 + 0.1 * y);
  for (let i = 1; i < 5; i++) {
    const rib = new Path2D();
    rib.ellipse(0, -12, i * 18, 90, 0, PI, 2 * PI);
    path(rib, undefined, 1.8);
  }
  path("M-11 -102Q14 -61 11 -11H48Q51 -64 11 -102Z", ink, 2);
  rect(-96, -16, 192, 16, ink);
  for (let i = -6; i <= 6; i++) rect(i * 14 - 3, -11, 6, 6, paper);
  c.save();
  c.translate(25, -54);
  c.rotate(-0.29 - 0.23 * t - 0.26 * tilt);
  const length = 126 * ease(t, 0.16, 0.87);
  rect(-11, -10, length * 0.64 + 11, 20);
  rect(0, -6, length * 0.7, 9, paper);
  path("M" + length * 0.36 + " -16h" + length * 0.64 + "v32h" + -length * 0.64 + "Z", paper, 3.2);
  rect(length * 0.36, 7, length * 0.64, 7);
  rect(length * 0.36, -17, 5, 34);
  rect(length - 7, -21, 11, 42);
  rect(length + 6, -16, 3, 32);
  disc(-1, 0, 10);
  disc(-1, 0, 5, paper);
  c.restore();
  for (const [x, y, r] of [
    [-119, -54, 14],
    [-80, -108, 9],
    [78, -121, 8],
  ])
    emblem(b, 2, x, y, r * t);
  stroke(
    [
      [-133, 0],
      [-133, -18],
      [-117, -18],
      [-117, 0],
    ],
    2.2,
  );
}

// Fabricate the two sides separately and latch them onto the same plinth.
export function landmark(
  b: Press,
  kind: number,
  x: number,
  y: number,
  width: number,
  room: number,
  t: number,
  dial: number,
) {
  if (t <= 0) return;
  const { c } = b;
  const s = min(width / 354, room / 138);
  c.save();
  c.translate(x - 0.048 * width, y);
  c.scale(s, s);
  const open = ease(t, 0, 0.8);
  if (kind === 0) {
    tree(b, -87, 0, (84 + 33 * dial) * open, 2);
    tree(b, -19, 0, (110 - 57 * dial) * ease(t, 0.13, 0.93), 1);
    tree(b, 8, 0, 42 * ease(t, 0.29, 1), 0);
    for (let i = 0; i < 3; i++)
      emblem(b, 0, 113 + i * 18, -9, 8 * ease(t, 0.5 + 0.06 * i, 0.85 + 0.06 * i), false);
  } else {
    c.scale(1, open);
    if (kind === 1) shell(b, t, dial);
    else observatory(b, t, dial);
  }
  c.restore();
}

// Echo the roof in the neighbouring blocks. Their height responds to the
// same wave radiating out from the workshop.
export function crown(
  b: Press,
  kind: number,
  x: number,
  y: number,
  w: number,
  q: number,
  seed: number,
  dial: number,
) {
  const { c, rect } = b;
  if (!q) return;
  c.save();
  c.translate(x, y);
  c.scale(w / 100, (q * w) / 100);
  if (kind === 0) {
    tree(b, -19, 0, 37 + 49 * dial + (seed % 3) * 12, seed % 2 === 0 ? 2 : 0);
    tree(b, 19, 0, 39, 1);
  } else if (kind === 1) {
    for (let i = 0; i < 7; i++) {
      const h = 21 + 39 * (0.5 + 0.5 * cos(i * 0.9 + seed + dial * 5.57));
      rect(-44 + 13 * i, -h, 9, h);
      rect(-42 + 13 * i, -h + 4, 5, 5, b.paper);
    }
  } else {
    c.scale(0.46, 0.46);
    observatory(b, 1, dial);
  }
  c.restore();
}

export function sky(
  b: Press,
  kind: number,
  k: number,
  x: number,
  y: number,
  r: number,
  view: number,
  dial: number,
) {
  if (!kind || k <= 0) return;
  const { c, ink, paper, path, disc, w, h } = b;
  c.save();
  c.globalAlpha *= k;
  disc(x, y, r * 1.01, paper);
  if (kind === 1) {
    const groove = new Path2D();
    groove.arc(x, y, r * 0.99, 0, PI * 2);
    path(groove, paper, 2.5);
    for (let i = 0; i < 17; i++) {
      const d = r * (0.405 + i * 0.034);
      const a = 0.37 + view * 1.56 + dial * 0.76 + 0.1 * sin(i);
      const ring = new Path2D();
      for (let j = 0; j < 2; j++) {
        const f = a + j * PI;
        ring.moveTo(x + d * cos(f), y + d * sin(f));
        ring.arc(x, y, d, f, f + 2.59);
      }
      path(ring, undefined, r * (0.009 + 0.012 * (i % 4 === 1 ? 1 : 0)));
    }
    disc(x, y, r * 0.307);
    disc(x, y, r * 0.074, paper);
    for (const [a, d, s] of [
      [0.08, 0.37, 0.8],
      [0.156, 0.27, 1.15],
      [0.27, 0.345, 0.73],
      [0.474, 0.3, 1],
      [0.924, 0.392, 0.85],
    ]) {
      const X = w * (a + 0.035 * (view - 0.5)),
        Y = (d + 0.065 * sin(a * 25 + dial * 5.57)) * h;
      emblem(b, 1, X, Y, s * min(17, r * 0.17));
    }
  } else {
    const moon = new Path2D();
    moon.arc(x, y, r * 0.97, 0, 2 * PI);
    path(moon, paper, 1.8);
    swiss(
      c,
      moon,
      ink,
      [x - r, y - r, 2 * r, 2 * r],
      7,
      (s, v) => 0.24 + 0.195 * (1 - s) + 0.037 * cos(v * 2 * PI),
    );
    disc(x + r * 0.38, y - r * 0.21, r * 0.906, paper);
    for (const group of [
      [
        [0.032, 0.31],
        [0.092, 0.168],
        [0.156, 0.214],
        [0.228, 0.096],
        [0.313, 0.146],
      ],
      [
        [0.748, 0.15],
        [0.83, 0.24],
        [0.906, 0.088],
        [0.966, 0.153],
      ],
    ]) {
      const pts: XY[] = group.map(([a, d]) => [
        (a + 0.025 * (view - 0.5)) * w,
        h * (d + 0.057 * cos(a * 29 + dial * 4.7)),
      ]);
      b.stroke(pts, 1.25);
      pts.forEach(([a, d], i) => (i % 2 ? emblem(b, 2, a, d, min(15, r * 0.16)) : disc(a, d, 4)));
    }
    for (let i = 0; i < 55; i++) {
      const a = 0.5 + 0.483 * sin(i * 19.15),
        d = 0.29 + 0.237 * cos(i * 16.75);
      if (Math.hypot(a * w - x, d * h - y) > 1.39 * r) disc(a * w, d * h, i % 6 ? 1.4 : 2.6);
    }
  }
  c.restore();
}
