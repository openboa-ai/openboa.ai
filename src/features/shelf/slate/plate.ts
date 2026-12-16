import { draw, pantry } from "./print";

export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function ease(n: number, a = 0, b = 1) {
  const t = clamp((n - a) / (b - a));
  return t * t * (3 - 2 * t);
}

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5] as const;
export const rank = (i: number, j: number) => bayer[(i & 3) + 4 * (j & 3)] / 16;

export type XY = [number, number];
export type Press = ReturnType<typeof press>;
export function press(canvas: HTMLCanvasElement) {
  const frame = canvas.parentElement!,
    css = getComputedStyle(frame),
    cols = Number(css.getPropertyValue("--across"));
  // Keep the print resolution independent of the index and reading view's CSS scale.
  const layout = getComputedStyle(canvas),
    width = parseFloat(layout.width),
    height = parseFloat(layout.height),
    w = 160 * cols,
    h = Math.round((w * height) / width),
    rows = 24 / cols;
  const ratio = Math.min(devicePixelRatio, 2, 2880 / width);
  const scale = (canvas.width = Math.round(width * ratio)) / w;
  canvas.height = Math.round(height * ratio);
  const c = canvas.getContext("2d", { alpha: false })!;
  const paper = css.getPropertyValue("--day").trim(),
    ink = css.getPropertyValue("--print-ink").trim();
  const colors = [paper, ink];
  const sheet = pantry(canvas.width, canvas.height, cols, colors, ratio);
  const { marks, unit, weight, rules, grid, page } = sheet;
  const u = unit / scale,
    thick = weight / scale;
  const parts = marks.map((m) => ({ item: m.item, x: m.x / scale, y: m.y / scale }));
  const plates = Array.from({ length: rows }, (_, i) => parts[i * cols].y);
  const actors = Array.from(frame.querySelectorAll<HTMLElement>(".sl-resident"), (el, i) => {
    const box = el.querySelector<SVGPathElement>(".yg-lc-contour")!.getBBox();
    const r = box.width / 2,
      foot = (box.y + box.height - 50) / r;
    const seed = grid.seeds[i];
    return { el, r, foot, x: seed.x * w, y: (seed.y * canvas.height) / scale, size: seed.r / scale };
  });
  function move(i: number, t = 0, x = 0, y = 0, r = 0, lift = 0, lean = 0) {
    const a = actors[i],
      size = mix(a.size, r, t),
      side = (size * 100) / a.r;
    a.el.style.width = (100 * side) / w + "%";
    a.el.style.left = (100 * (mix(a.x, x, t) - side / 2)) / w + "%";
    a.el.style.top =
      (100 * (mix(a.y, y, t) - size * a.foot - side / 2 - lift * Math.sin(t * Math.PI)) * scale) /
        canvas.height +
      "%";
    a.el.style.transform = "skewX(" + lean + "deg)";
    a.el.style.visibility = "visible";
  }
  function rect(x: number, y: number, width: number, height: number, fill = ink) {
    c.fillStyle = fill;
    c.fillRect(x, y, width, height);
  }
  function disc(x: number, y: number, r: number, fill = ink, ry = r, angle = 0) {
    if (r <= 0 || ry <= 0) return;
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, r, ry, angle, 0, Math.PI * 2);
    c.fill();
  }
  function path(d: string | Path2D, fill?: string, line = 0, color = ink) {
    const shape = typeof d === "string" ? new Path2D(d) : d;
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    if (line) {
      c.lineWidth = line;
      c.strokeStyle = color;
      c.stroke(shape);
    }
  }
  function stroke(points: XY[], line = 2, color = ink) {
    c.strokeStyle = color;
    c.lineWidth = line;
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.stroke();
  }
  function object(i: number, x = parts[i].x, y = parts[i].y, f = 1, theta = 0) {
    const { item } = parts[i];
    if (typeof item !== "string" || f < 0.005) return;
    c.save();
    c.translate(x, y);
    c.rotate(theta);
    draw(c, item, 0, 0, u * f, sheet.ink / scale, colors, new Path2D());
    c.restore();
  }
  function background(opacity = 1) {
    // The rounded drawing height can miss a device row. Clear the full
    // backing surface so a reversed zoom leaves no ink at the bottom.
    rect(0, 0, w, Math.ceil(canvas.height / scale), paper);
    c.globalAlpha = clamp(opacity);
    c.drawImage(rules, 0, 0, w, h);
    c.globalAlpha = 1;
  }
  function start() {
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.lineJoin = "round";
    c.lineCap = "round";
  }
  return {
    canvas,
    sheet,
    c,
    w,
    h,
    scale,
    rows,
    cols,
    parts,
    plates,
    u,
    thick,
    actors,
    grid,
    ink,
    paper,
    page,
    background,
    disc,
    move,
    stroke,
    path,
    object,
    rect,
    start,
  };
}
