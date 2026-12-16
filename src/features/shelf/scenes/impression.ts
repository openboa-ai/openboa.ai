import { press, type Press } from "../slate/plate";
import { OPENBOA_VISION } from "@/lib/brand";
import { skyline } from "./skyline";

// Print only the installed SVG silhouettes present in this frame.
// An independent plate keeps the display and pointer targets undisturbed.
export function saveImpression(board: Press, level: number, dial: number, view: number) {
  const plate = document.createElement("canvas");
  plate.style.cssText =
    "position:fixed;visibility:hidden;left:0;top:0;width:2560px;height:" + (2560 * board.h) / board.w + "px";
  board.canvas.after(plate);
  let b: Press;
  try {
    b = press(plate);
  } finally {
    plate.remove();
  }
  b.start();
  const seats = skyline(b, 4, level, dial, view);
  // Flatten each body and its eyes first so the background shows through
  // the whole silhouette at exactly the same opacity as on screen.
  const sprite = document.createElement("canvas");
  const ink = sprite.getContext("2d")!;
  b.actors.forEach(({ el, r, foot }, i) => {
    const [x, y, radius] = seats[i];
    if (!radius) return;
    const outline = el.querySelector<SVGPathElement>(".yg-lc-contour")!;
    const side = (100 * radius) / r;
    sprite.width = sprite.height = Math.ceil(side * b.scale);
    ink.scale(sprite.width / 100, sprite.height / 100);
    ink.fillStyle = getComputedStyle(outline).fill;
    ink.fill(new Path2D(outline.getAttribute("d")!));
    for (const dot of el.querySelectorAll<SVGCircleElement>(".yg-lc-dot")) {
      const center = dot.parentElement as unknown as SVGGElement;
      const point = center.transform.baseVal.getItem(0).matrix;
      ink.fillStyle = getComputedStyle(dot).fill;
      ink.beginPath();
      ink.arc(point.e, point.f, dot.r.baseVal.value, 0, 2 * Math.PI);
      ink.fill();
    }
    b.c.save();
    b.c.globalAlpha = Number(getComputedStyle(el).opacity);
    b.c.drawImage(sprite, x - side / 2, y - foot * radius - side / 2, side, side);
    b.c.restore();
  });
  const page = document.createElement("canvas");
  const border = plate.width * 0.048;
  page.width = plate.width + 2 * border;
  page.height = plate.height + 3 * border;
  const c = page.getContext("2d")!;
  c.fillStyle = b.paper;
  c.fillRect(0, 0, page.width, page.height);
  c.drawImage(plate, border, border);
  c.fillStyle = b.ink;
  c.font = "650 56px " + getComputedStyle(board.canvas).fontFamily;
  c.fillText("OpenBoa", border, page.height - border * 0.83);
  c.textAlign = "right";
  c.font = "500 48px " + getComputedStyle(board.canvas).fontFamily;
  c.fillText(OPENBOA_VISION.horizon, page.width - border, page.height - border * 0.83);
  const link = document.createElement("a");
  link.href = page.toDataURL("image/png");
  link.download = "OpenBoa-City.png";
  link.click();
}
