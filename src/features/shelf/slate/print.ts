import { cast, slots } from "./collection";
import { engraving, type Subject } from "./drawings";
const { min, max, round } = Math;
type Pen = CanvasRenderingContext2D;
type Light = { x: number; y: number; power: number; night: boolean };
function canvas(w: number, h: number) {
  const face = document.createElement("canvas");
  face.width = w;
  face.height = h;
  return face;
}

// Pitch and bounds live in the object's coordinates so its tone follows
// the outline through a fold, a change of scale or a full-size print.
export function swiss(
  c: Pen,
  shape: Path2D,
  ink: string,
  bounds: [number, number, number, number],
  pitch: number,
  radius: (u: number, v: number) => number,
) {
  const [x, y, w, h] = bounds;
  const dots = new Path2D();
  for (let j = 0; j <= h + pitch / 2; j += pitch)
    for (let i = 0; i <= w + pitch / 2; i += pitch) {
      const r = pitch * radius(min(i / w, 1), min(j / h, 1));
      if (r < pitch * 0.05) continue;
      dots.moveTo(x + i + r, y + j);
      dots.arc(x + i, y + j, r, 0, Math.PI * 2);
    }
  c.save();
  c.clip(shape);
  c.fillStyle = ink;
  c.fill(dots);
  c.restore();
}

export function draw(
  c: Pen,
  item: Subject,
  x: number,
  y: number,
  unit: number,
  stroke: number,
  palette: string[],
  mask: Path2D | null,
  light?: Light,
) {
  const art = engraving(item);
  c.save();
  c.translate(x, y);
  c.scale(unit, unit);
  c.translate(-art.width / 2, -120);
  c.lineWidth = stroke / unit;
  c.lineCap = "round";
  c.lineJoin = "round";
  const dark = palette[1],
    paper = palette[0];
  function paint(d: string | undefined, fill?: string, outline = false) {
    if (!d) return;
    const path = new Path2D(d);
    if (fill && mask) mask.addPath(path, c.getTransform());
    if (fill) {
      c.fillStyle = fill;
      c.fill(path);
    }
    if (outline) {
      c.strokeStyle = dark;
      c.stroke(path);
    }
  }
  paint(art.shell, paper, true);
  const pitch = art.width / Math.round(art.width / 6.8);
  const bounds: [number, number, number, number] = [0, art.top, art.width, 120 - art.top];
  // Roll the highlight around a convex surface. Only the radii change.
  function tone(u: number, v: number, rest: number, dense: boolean) {
    if (!light) return rest;
    const azimuth = 0.5 + 0.43 * light.x;
    const axis = azimuth + (v - 0.5) * light.y * 0.28;
    const across = (u - axis) * 2.25;
    const down = (v - 0.44 - 0.41 * light.y) * 0.88;
    const shine = Math.exp(-3.2 * across * across - 2 * down * down);
    const shade = min(1, across * across * 0.64 + down * down);
    const r = light.night
      ? (dense ? 0.29 : 0.09) + 0.32 * shine - 0.09 * shade
      : (dense ? 0.31 : 0.07) * (1 - shine) + 0.32 * shade - 0.09 * shine;
    return rest + (max(0, min(0.535, r)) - rest) * light.power;
  }
  const etched = ["Milk", "Pear", "Kettle", "Rice"].includes(item);
  if (etched || light) {
    swiss(c, new Path2D(art.shell), dark, bounds, pitch, (x, y) =>
      tone(x, y, etched ? 0.37 * x ** 4 + 0.15 * y ** 7 : 0, false),
    );
  }
  paint(art.line, undefined, true);
  if (art.black && ["Canister", "Pitcher", "Bottle", "Cups", "Doughnuts", "Mill"].includes(item)) {
    paint(art.black, paper, true);
    swiss(c, new Path2D(art.black), dark, bounds, pitch, (x, y) =>
      tone(x, y, 0.19 + 0.24 * Math.sin((x - 0.28) * Math.PI) ** 2 + 0.09 * y, true),
    );
  } else paint(art.black, dark);
  paint(art.cut, paper, item === "Bottle");
  c.restore();
}

// The printed edges and the opening sweep share device-pixel cuts.
function ruleSlate(
  width: number,
  height: number,
  mask: Path2D,
  across: number,
  shelves: number,
  ratio: number,
  ink: string,
) {
  const c = canvas(width, height).getContext("2d")!;
  const cols = across * (width / ratio < 650 ? 2 : 3),
    rows = shelves * 3;
  const xs = Array.from({ length: cols + 1 }, (_, i) => round((i * width) / cols));
  const ys = Array.from({ length: rows + 1 }, (_, j) => round((j * height) / rows));
  const line = max(1, round(0.6 * ratio)),
    pin = max(1, round(0.9 * ratio));
  const weight = ratio / (2 * line);
  c.save();
  c.fillStyle = ink;
  for (let i = 1; i < cols; i++) {
    const x = xs[i];
    c.globalAlpha = 0.16 * weight;
    c.fillRect(x - line, 0, line, height);
  }
  for (let j = 0; j < rows; j++) {
    const top = ys[j],
      bottom = ys[j + 1];
    const mid = round((top + bottom) / 2);
    c.globalAlpha = 0.022;
    c.fillRect(0, mid, width, bottom - mid);
    c.globalAlpha = 0.15 * weight;
    c.fillRect(0, bottom - line, width, line);
    c.globalAlpha = 0.21 * weight;
    c.fillRect(0, mid, width, line);
    c.globalAlpha = 0.34;
    for (let i = 0; i <= cols; i++) {
      const x = xs[i];
      if (!c.isPointInPath(mask, x, mid)) c.fillRect(x - pin - line, mid - 2 * pin, 2 * pin + line, 4 * pin);
    }
  }
  c.restore();
  return { xs, ys, lines: c.canvas };
}

export type SlateGrid = ReturnType<typeof pantry>["grid"];

function shelf(row: number, pitch: number) {
  return round((row + 1 - 0.046) * pitch);
}

export function pantry(w: number, h: number, cols: number, palette: string[], ratio: number) {
  const c = canvas(w, h).getContext("2d")!;
  const mask = new Path2D();
  const rows = Math.ceil(slots.length / cols),
    row = h / rows,
    col = w / cols;
  const marks: { item: Subject | number; x: number; y: number }[] = [];
  const seeds: { x: number; y: number; r: number }[] = [];
  c.fillStyle = palette[0];
  c.fillRect(0, 0, w, h);
  const gap = [
    0.74, 0.32, 1.12, 0.39, 1.43, 0.34, 0.97, 0.41, 0.82, 0.46, 1.36, 0.59, 0.37, 1.35, 0.74, 0.66, 0.96, 0.21,
    1.27, 0.55, 1.08, 0.59, 0.27, 1.18,
  ];
  const ink = max(1.05 * ratio, min(col * 0.013, row * 0.009));
  const unit = min(row / 183, col / 134);
  // Estimate ink from the occupied area of the six solid silhouettes.
  // Preserve shelf spacing and hit targets when the viewport is shallow.
  const pigmentArea = cast.reduce((sum, { span }) => sum + 0.8 * (unit * span) ** 2, 0);
  const scale = min(1, Math.sqrt((0.029 * innerWidth * innerHeight * ratio ** 2) / pigmentArea));
  const weight = round(max(1.5 * ratio, ink * 1.35));
  for (let r = 0; r < rows; r++) {
    const items = slots.slice(r * cols, (r + 1) * cols);
    const sizes = items.map(
      (item) => unit * (typeof item === "number" ? cast[item].span : engraving(item).width),
    );
    const weights = [0.74, ...items.slice(1).map((_, i) => gap[r * cols + i + 1]), 0.74];
    const space = (w - sizes.reduce((a, d) => a + d, 0)) / weights.reduce((a, d) => a + d, 0);
    const y = shelf(r, row);
    let left = 0;
    sizes.forEach((width, i) => {
      left += space * weights[i];
      const item = items[i];
      const cx = left + width / 2;
      marks.push({ item, x: cx, y });
      if (typeof item === "number") {
        seeds[item] = { x: cx, y, r: (scale * width) / 2 };
        mask.rect(left, y - width, width, width);
      } else draw(c, item, cx, y, unit, ink, palette, mask);
      left += width;
    });
    c.fillStyle = palette[1];
    c.fillRect(0, y, w, weight);
  }
  const rules = ruleSlate(w, h, mask, cols, rows, ratio, palette[1]);
  c.drawImage(rules.lines, 0, 0);
  const grid = {
    xs: rules.xs,
    ys: rules.ys,
    seeds: seeds.map((mark) => ({ x: mark.x / w, y: mark.y / h, r: mark.r })),
  };
  // Reprint on the same plate the shutters sample. Keep the hinges, mask
  // and six live residents in their original coordinates.
  function expose(x: number, y: number, power: number, night: boolean) {
    c.fillStyle = palette[0];
    c.fillRect(0, 0, w, h);
    const shadows = new Path2D();
    const lights = marks.map((mark) => {
      const dx = (x * w - mark.x) / col;
      const dy = (y * h - mark.y) / row + 0.29;
      const amount = power * Math.exp(-0.17 * dx * dx - 0.72 * dy * dy);
      if (amount < 0.009) return;
      const side = Math.tanh(dx * 1.28);
      const span = typeof mark.item === "number" ? seeds[mark.item].r * 2 : engraving(mark.item).width * unit;
      const reach = span * (0.58 + 0.37 * Math.abs(side));
      const pitch = unit * 6.8;
      // Cast each footprint away from the source on a stationary dot grid.
      const depth = 3.3 + 1.35 * Math.tanh(dy);
      for (let j = 0; j < depth; j++) {
        const v = (j + 0.5) / depth;
        const py = mark.y - (j + 0.5) * pitch;
        const offset = side * span * (0.29 + v * 0.74);
        for (let i = -Math.ceil((2 * span) / pitch); i * pitch <= 2 * span; i++) {
          const r = pitch * amount * 0.36 * max(0, 1 - v * v - ((i * pitch + offset) / reach) ** 2);
          if (r < 0.045 * pitch) continue;
          const px = mark.x + i * pitch;
          shadows.moveTo(px + r, py);
          shadows.arc(px, py, r, 0, Math.PI * 2);
        }
      }
      return { x: side, y: Math.tanh(dy * 1.65), power: amount, night };
    });
    c.fillStyle = palette[1];
    c.fill(shadows);
    marks.forEach(({ item, x, y }, i) => {
      if (typeof item === "string") draw(c, item, x, y, unit, ink, palette, null, lights[i]);
    });
    for (let i = 0; i < rows; i++) c.fillRect(0, shelf(i, row), w, weight);
    c.drawImage(rules.lines, 0, 0);
  }
  return { page: c.canvas, mask, grid, marks, unit, ink, weight, rules: rules.lines, expose };
}
