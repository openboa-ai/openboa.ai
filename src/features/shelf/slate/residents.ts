import type { SlateGrid } from "./print";

type Position = { x: number; y: number; r: number; lean?: number; press?: number };
const { sin, PI, min, max } = Math;
function ease(v: number) {
  const t = min(1, max(0, v));
  return t * t * (3 - 2 * t);
}

// One live SVG per resident. Its feet, the line work in front of it and
// the joints in the slate all share the same device-pixel projection.
export function residents(field: HTMLElement, grid: SlateGrid) {
  const w = grid.xs.at(-1)!,
    h = grid.ys.at(-1)!;
  const actors = Array.from(field.querySelectorAll<HTMLElement>(".sl-resident"), (el, i) => {
    const svg = el.querySelector("svg")!;
    const body = svg.querySelector<SVGPathElement>(".yg-lc-contour")!;
    const box = body.getBBox();
    const radius = box.width / 2;
    const foot = (box.y + box.height - 50) / radius;
    const seed = grid.seeds[i];
    const home = { x: seed.x * w, y: seed.y * h - foot * seed.r, r: seed.r };
    function set(p: Position, amount = 1) {
      if (amount < 0.005) {
        el.style.visibility = "hidden";
        return;
      }
      const r = p.r * amount,
        side = (100 * r) / radius;
      el.style.width = (100 * side) / w + "%";
      el.style.left = (100 * (p.x - side / 2)) / w + "%";
      el.style.top = (100 * (p.y + (p.r - r) * foot - side / 2)) / h + "%";
      const press = p.press ?? 0;
      el.style.transform = "skewX(" + (p.lean ?? 0) + "deg) scale(" + (1 + press) + "," + (1 - press) + ")";
      el.style.visibility = "visible";
    }
    return { home, set };
  });
  return {
    ripple(x: number, y: number, t: number) {
      actors.forEach(({ home, set }, i) => {
        const distance = Math.hypot((home.x - x * w) / (2 * home.r), (home.y - y * h) / (2 * home.r));
        const power = Math.exp(-distance * 0.67) * sin(PI * t);
        const spring = power * sin(2 * PI * (t - distance * 0.04));
        set({
          ...home,
          y: home.y + min(0, spring) * home.r * (i === 3 ? 0.52 : 0.28),
          lean: power * 6 * Math.sign(x * w - home.x),
          press: spring * 0.14,
        });
      });
    },
    place(p: number) {
      actors.forEach(({ home, set }, i) => set(home, ease((p - 0.19 - i * 0.064) / 0.45)));
    },
  };
}
export type Residents = ReturnType<typeof residents>;
