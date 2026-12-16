import { motion } from "@openboa/yogurt/tokens";
import { rank } from "./plate";
import type { Residents } from "./residents";
import type { pantry } from "./print";

const { min, max, round, floor, hypot } = Math;
const steps = 20;

export function shutter(
  c: CanvasRenderingContext2D,
  { page, grid, mask }: ReturnType<typeof pantry>,
  palette: string[],
  actors: Residents,
) {
  const [paper, ink] = palette;
  const { width: w, height: h } = c.canvas;
  const { xs, ys } = grid;
  const cols = xs.length - 1,
    rows = ys.length - 1;
  const tiles = Array.from({ length: cols * rows }, (_, k) => {
    const i = k % cols,
      j = floor(k / cols);
    const x = xs[i],
      y = ys[j],
      width = xs[i + 1] - x,
      height = ys[j + 1] - y;
    return {
      x,
      y,
      width,
      height,
      half: round(height / 2),
      cx: (x + width / 2) / w,
      cy: (y + height / 2) / h,
      rank: rank(i, j),
      at: 0,
    };
  });
  type Tile = (typeof tiles)[number];
  let last = -1;
  let contact: { tile: Tile; start: number; step: number } | undefined;

  // Ripple out from the six residents, with a slight delay between the
  // two halves of each hinged tile.
  tiles
    .map((tile) => {
      const root = min(...grid.seeds.map((s) => hypot(((tile.cx - s.x) * w) / h, tile.cy - s.y)));
      return { tile, distance: root + (tile.rank - 0.5) * 0.123 };
    })
    .sort((a, b) => a.distance - b.distance)
    .forEach(({ tile }, i) => {
      tile.at = 1 + floor(((steps - 2) * i) / tiles.length);
    });
  function still() {
    contact = undefined;
    last = -1;
    c.drawImage(page, 0, 0);
    actors.place(1);
  }
  function hinge(t: Tile, shade: number) {
    c.globalAlpha = shade;
    c.fillStyle = ink;
    c.fillRect(t.x, t.y + t.half, t.width, t.height - t.half);
    c.globalAlpha = 1;
  }

  return {
    still,
    open(p: number) {
      const step = round(min(1, p) * steps);
      actors.place(p);
      if (step === last && !contact) return 0;
      contact = undefined;
      last = step;
      const cut = new Path2D();
      const hinges: Tile[] = [];
      for (const tile of tiles) {
        if (step < tile.at) continue;
        const { x, y, width, height, half } = tile;
        const open = step === tile.at;
        cut.rect(x, y, width, open ? half : height);
        if (open) hinges.push(tile);
      }
      c.fillStyle = paper;
      c.fillRect(0, 0, w, h);
      c.save();
      c.clip(cut);
      c.drawImage(page, 0, 0);
      c.restore();
      for (const tile of hinges) hinge(tile, 0.061);
      return step > 0 && step < steps ? 2 : 0;
    },
    brush(x: number, y: number) {
      if (!c.isPointInPath(mask, x * w, y * h)) return false;
      const tile = tiles.find(
        (t) => x * w >= t.x && x * w < t.x + t.width && y * h >= t.y && y * h < t.y + t.height,
      );
      if (!tile || contact?.tile === tile) return false;
      contact = { tile, start: performance.now(), step: -1 };
      return true;
    },
    paint(now: number) {
      if (!contact) return { active: false, hits: 0 };
      const step = max(0, floor((steps * (now - contact.start)) / motion.sweep));
      if (step === contact.step) return { active: true, hits: 0 };
      if (step >= steps) {
        still();
        return { active: false, hits: 0 };
      }
      contact.step = step;
      c.drawImage(page, 0, 0);
      const { cx, cy } = contact.tile;
      actors.ripple(cx, cy, step / steps);
      for (const tile of tiles) {
        const d = hypot((tile.cx - cx) * cols, (tile.cy - cy) * rows);
        const lag = step - 1.52 * d - tile.rank;
        if (d > 4 || lag < 0 || lag >= 9) continue;
        const strength = min(1, (lag + 1) / 3, (9 - lag) / 6) * (1 - d / 4);
        hinge(tile, 0.098 * strength);
      }
      return { active: true, repainted:true, hits: step === 1 ? 1 : 0 };
    },
  };
}
