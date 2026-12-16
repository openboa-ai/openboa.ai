import { swiss } from "../slate/print";
import { ease, mix, rank, type Press, type XY } from "../slate/plate";
const { min, max, PI, sin, cos, abs } = Math;
export const station = (i: number) => 0.281 + i * 0.242;
export const west = 0.302,
  east = 0.698;
export const unit = (b: Press) => min(b.w / (b.cols === 6 ? 1070 : 1230), b.h / 650);

// One plate per address. A facade is only inked once its stop has
// received the car. Each bay has a separate ordered shutter.
export function house(b: Press, id: number, width: number, height: number, dark: boolean, zoom: number) {
  const { c, disc, rect, stroke, ink, paper, path } = b;
  const n = width,
    depth = n * 0.19,
    rise = depth * 0.72;
  const pen = mix(2.9, 2, zoom);
  const fill = dark ? ink : paper,
    notch = dark ? paper : ink;
  function outline(pts: XY[], tone = paper, facade = false) {
    const p = new Path2D();
    pts.forEach((v) => p.lineTo(...v));
    p.closePath();
    if (tone === ink) {
      path(p, paper, pen);
      const bounds: [number, number, number, number] = facade
        ? [0, -h, n, h]
        : [-depth, -h - rise, depth, h + rise];
      swiss(c, p, ink, bounds, facade ? n / 18 : depth / 3, (x, y) =>
        facade ? 0.13 + 0.22 * y ** 1.6 + 0.04 * cos(2 * PI * x) : 0.21 + 0.16 * y + 0.065 * cos(PI * x),
      );
    } else path(p, tone, pen);
  }
  const dome = id === 0 || id === 9,
    steps = id === 1 || id === 7,
    drum = id === 4 || id === 10;
  const h = height - (dome ? 0.45 * n : steps ? 0.37 * n : 0);
  c.save();
  c.translate(-n * 0.5, 0);
  if (drum) {
    const r = n * 0.5;
    rect(0, -h, n, h, fill);
    disc(r, 0, r, fill, rise);
    const arc = new Path2D();
    arc.moveTo(0, -h);
    arc.lineTo(0, 0);
    arc.ellipse(r, 0, r, rise, 0, PI, 0, true);
    arc.lineTo(n, -h);
    path(arc, undefined, pen);
    const floors = max(3, Math.floor(h / 20));
    for (let j = 1; j < floors; j++) {
      const y = (-j * h) / floors;
      const band = new Path2D();
      band.ellipse(r, y, r, rise, 0, PI, 0, true);
      band.ellipse(r, y - 8, r, rise, 0, 0, PI);
      path(band, notch);
    }
    const mask = new Path2D();
    mask.ellipse(r, -h, r, rise, 0, 0, 2 * PI);
    path(mask, paper, pen);
    disc(n * 0.5, -h, r * 0.54, ink, rise * 0.46);
    c.restore();
    return;
  }
  outline(
    [
      [0, 0],
      [-depth, -rise],
      [-depth, -h - rise],
      [0, -h],
    ],
    ink,
  );
  outline([
    [0, -h],
    [-depth, -h - rise],
    [n - depth, -h - rise],
    [n, -h],
  ]);
  outline(
    [
      [0, 0],
      [n, 0],
      [n, -h],
      [0, -h],
    ],
    fill,
    true,
  );
  if (steps) {
    for (let k = 0; k < 2; k++) {
      const x = n * (0.105 + k * 0.14),
        y = -h - k * 0.165 * n;
      rect(x, y - 0.17 * n, n - x * 2, n * 0.17, ink);
      rect(x + pen, y - 0.16 * n, n - x * 2 - pen * 2, n * 0.12, paper);
    }
    stroke(
      [
        [n * 0.47, -h - n * 0.32],
        [n * 0.47, -h - n * 0.49],
      ],
      pen,
    );
    disc(n * 0.47, -h - n * 0.49, 3.6);
  }
  if (dome) {
    const cx = n * 0.425,
      cy = -h - rise * 0.6;
    const roof = new Path2D();
    roof.arc(cx, cy, n * 0.432, PI, 0);
    path(roof, ink);
    for (let i = 1; i <= 5; i++) {
      const slit = new Path2D();
      slit.ellipse(cx, cy, (n * 0.432 * i) / 6, n * 0.432, 0, PI, 2 * PI);
      path(slit, undefined, 1.25, paper);
    }
    stroke(
      [
        [cx, cy - n * 0.43],
        [cx, cy - n * 0.51],
      ],
      pen,
    );
    disc(cx, cy - n * 0.51, 4);
  }
  if (id === 2 || id === 6 || id === 11) {
    const count = id === 2 ? 3 : 4;
    const bay = n / (count + 0.36);
    for (let i = 0; i < count; i++) {
      const x = bay * (i + 0.68),
        r = bay * 0.32;
      const arch = new Path2D();
      arch.moveTo(x - r, 0);
      arch.arc(x, -h + 11 + r, r, PI, 0);
      arch.lineTo(x + r, 0);
      path(arch, notch, dark ? pen : 0);
      if (h > 100) rect(x - r, -h * 0.48, r * 2, 3, fill);
    }
  } else {
    const count = id === 8 ? 3 : id === 5 ? 4 : 5,
      rows = max(2, Math.floor(h / Math.max(19, n * 0.189)));
    const pitch = n / (count + 1),
      dy = h / (rows + 1);
    for (let j = 1; j <= rows; j++)
      for (let i = 1; i <= count; i++) {
        const x = i * pitch,
          y = -j * dy;
        if (dark) {
          const pane = new Path2D();
          if (id === 8) pane.arc(x, y, min(pitch, dy) * 0.33, 0, 2 * PI);
          else pane.rect(x - pitch * 0.225, y - dy * 0.274, pitch * 0.45, dy * 0.548);
          path(pane, paper, pen);
        } else if (id === 8) disc(x, y, min(pitch, dy) * 0.33, notch);
        else rect(x - pitch * 0.225, y - dy * 0.274, pitch * 0.45, dy * 0.548, notch);
      }
  }
  c.restore();
}

function quay(b: Press, y: number, edge: number, dir: number, amount: number) {
  const { c, w, h, ink, paper, path } = b;
  const n = west * w;
  c.save();
  c.translate(edge, y);
  c.transform(dir, -0.045 * dir, 0, 1, 0, 0);
  c.globalAlpha *= amount;
  const pitch = n / 4;
  const height = h - y + n * 0.05;
  const pier = new Path2D();
  pier.rect(0, 0, n, height);
  path(pier, paper, 2);
  swiss(
    c,
    pier,
    ink,
    [0, 0, n, height],
    b.cols === 6 ? 9 : 7,
    (x, y) => 0.12 + 0.32 * (1 - y) ** 2 + 0.09 * cos(4 * PI * x) ** 2,
  );
  for (let i = 0; i < 4; i++) {
    const x = (i + 0.5) * pitch;
    const cut = new Path2D();
    cut.moveTo(x - pitch * 0.375, h - y);
    cut.arc(x, pitch * 0.49, pitch * 0.375, PI, 0);
    cut.lineTo(x + pitch * 0.375, h - y);
    path(cut, paper, 2.35);
  }
  c.restore();
}

// A continuous engraving beneath both banks. Advance its phase only
// while the vehicle displaces the reflection under it.
function current(b: Press, amount: number, travel: number) {
  const { w, h, c, ink, paper, path } = b;
  c.save();
  c.globalAlpha *= amount;
  const y = h * 0.947;
  const edge = h * 0.023;
  const rows = min(14, Math.floor(h / 46));
  for (let i = 0; i <= rows; i++) {
    const line = new Path2D();
    for (let x = 0; x < w + 5; x += 5) {
      const f = x / w,
        d = f - mix(west, east, travel);
      line.lineTo(
        x,
        y +
          (i * h * 0.081) / rows +
          edge *
            (sin(f * 14.9 + i * 0.123) * 0.53 +
              cos(f * 22 - i * 0.03) * 0.26 +
              sin(d * 26) * 0.39 * sin(PI * travel) * Math.exp(-16 * d * d)),
      );
    }
    if (i === 0) {
      const water = new Path2D(line);
      water.lineTo(w, h + 4);
      water.lineTo(0, h + 4);
      water.closePath();
      path(water, paper);
    }
    path(line, undefined, min(1 + i * 0.094, h * 0.0032), ink);
  }
  c.restore();
}

export function banks(b: Press, level: number, light: number, zoom: number, travel: number) {
  const { c, w, h, rect, stroke, paper, path } = b;
  const u = unit(b);
  if (light === 0) return;
  function platform(side: number, j: number) {
    const dir = side ? 1 : -1,
      lip = w * (side ? east : west);
    const start = station(j) * h;
    const slope = (j % 2 ? 1 : -1) * 0.045;
    const floor = (x: number) => start + slope * (x - lip);
    const paint = ease(light, 0.05 + rank(j, side) * 0.24, 0.82);
    if (!paint) return;
    c.save();
    c.globalAlpha *= paint;
    const x0 = side ? lip : 0,
      x1 = side ? w : lip;
    if (j === 2 && zoom > 0.52) quay(b, start + 10 * u, lip, dir, ease(zoom, 0.52, 1));
    c.save();
    c.translate(x0, floor(x0));
    c.transform(1, slope, 0, 1, 0, 0);
    const len = x1 - x0;
    const wall = new Path2D();
    wall.moveTo(0, 0);
    wall.lineTo(-17 * u, -14 * u);
    wall.lineTo(len - 17 * u, -14 * u);
    wall.lineTo(len, 0);
    wall.closePath();
    path(wall, paper, 1.8);
    rect(0, 0, len, 7 * u);
    rect(0, 10 * u, len, 2 * u);
    if (zoom > 0.25) for (let k = 0; k < 27; k++) rect((k * len) / 27, 7 * u, 1.5, 3 * u);
    c.restore();
    if (j < 2) {
      const left = lip + dir * w * (j === 0 ? 0.189 : 0.061),
        right = left + dir * 0.074 * w;
      const roof = floor(left) + 13 * u,
        base = station(j + 1) * h - slope * (right - lip);
      const span = dir * 35 * u;
      const ladder = new Path2D();
      ladder.moveTo(left, roof);
      ladder.lineTo(left + span, roof);
      ladder.lineTo(right + span, base);
      ladder.lineTo(right, base);
      ladder.closePath();
      path(ladder, paper, 2 * u);
      const count = Math.ceil((base - roof) / (12 * u));
      for (let k = 0; k < count; k++) {
        const x = mix(left, right, k / count),
          y = mix(roof, base, k / count);
        stroke(
          [
            [x, y],
            [x + span, y],
          ],
          2 * u,
        );
      }
    }
    for (let k = 0; k < 2; k++) {
      const id = side * 6 + 2 * j + k,
        outer = side ? k === 1 : k === 0;
      const x = lip + dir * w * (outer ? 0.228 : 0.122);
      const rise = ease(light, 0.13 + 0.32 * rank(k + j, id), 0.87 + 0.12 * rank(j, k));
      if (rise < 0.01) continue;
      const room = floor(x) - (j ? station(j - 1) * h - slope * (x - lip) + 14 * u : 0);
      const height = max(
        22,
        min(
          room - 26 * u,
          h * [0.17, 0.208, 0.185, 0.138, 0.159, 0.176, 0.185, 0.198, 0.143, 0.173, 0.167, 0.141][id],
        ),
      );
      const width = min(0.084 * w * (outer ? 1 : 0.905), height * 0.95);
      const power = side && abs(level - j) < 0.01 ? ease(travel, outer ? 0.854 : 0.694, outer ? 1 : 0.931) : 0;
      c.save();
      c.translate(x, floor(x) - 1);
      c.transform(1, slope, 0, 1, 0, 0);
      c.beginPath();
      c.rect(-width, -(height + 40) * rise, width * 2, (height + 40) * rise + 3);
      c.clip();
      c.translate(0, (height + 32) * (1 - rise));
      if (power < 1) house(b, id, width, height, false, zoom);
      if (power > 0) {
        // The same screen that cleared the shelf exposes the negative
        // plate of the selected street, progressing from the entrance.
        if (power < 1) {
          const pane = new Path2D();
          const pitch = width / 4;
          const rows = Math.ceil(height / pitch) + 1;
          for (let x = -1; x < 4; x++)
            for (let y = -1; y < rows; y++) {
              const open = ease(power - (0.36 * (y + 1)) / rows - 0.39 * rank(x, y), 0, 0.24);
              if (open > 0) pane.rect((x - 2) * pitch, (-y - 0.5 * open) * pitch, pitch, open * pitch);
            }
          c.clip(pane);
        }
        house(b, id, width, height, true, zoom);
      }
      c.restore();
    }
    c.restore();
  }
  for (let i = 0; i <= 2; i++) {
    platform(0, i);
    platform(1, i);
  }
  if (zoom > 0.34) current(b, ease(zoom, 0.34, 0.91), travel);
}
