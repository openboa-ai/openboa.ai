import { clamp, ease, type Press } from "../slate/plate";
import { projects } from "../scene";
import type { Seat } from "./yard";

export const feet = [0.388, 0.611, 0.885];
type Cue = [resident: number, beat: number];

// The same score drives the actors and the contrast of the print. Keep
// neighbouring beats in focus together, then let the paper return to rest.
function respond(b: Press, t: number, cues: Cue[], width: number, power: number, seats?: Seat[]) {
  const depth = power * ease(t, 0, 0.22) * ease(t, 1, 0.74);
  b.canvas.style.opacity = depth ? String(1 - 0.24 * depth) : "";
  b.actors.forEach((a, i) => {
    let focus = 0;
    for (const [actor, beat] of cues) {
      if (actor !== i) continue;
      const distance = Math.abs(t - beat) / width;
      focus = Math.max(focus, ease(distance, 2.8, 0.65));
      const lift = ease(1 - distance) * power;
      if (!lift) continue;
      if (seats) seats[i][1] -= seats[i][2] * 0.58 * lift;
      else b.move(i, 1, a.x, a.y - a.size * 0.4 * lift, a.size, 0, 5 * lift);
    }
    a.el.style.setProperty("--ob-fade", depth && focus < 1 ? String(0.24 * depth * (1 - focus)) : "");
  });
}

export function shelfResponse(b: Press, kind: number, x: number, y: number, t: number, power: number) {
  if (!power || t === 1) return respond(b, 1, [], 1, 0);
  const lead = projects[kind].lead;
  const distance = (i: number) => {
    const a = b.actors[i];
    return i === lead ? Infinity : Math.hypot(a.x - b.w * x, a.y - a.size - b.h * y);
  };
  const near = b.actors.reduce((best, _, i) => (distance(i) < distance(best) ? i : best), 0);
  respond(b, t, [[near, 0.2], [lead, 0.75]], 0.21, power);
}

export function streetResponse(b: Press, seats: Seat[], kind: number, p: number, rally: number) {
  const lead = projects[kind].lead;
  if (p < 1.22) {
    // Let the cue settle as the camera leaves the lamp for the crossing.
    const power = ease(p, 0.8, 0.96) * ease(p, 1.22, 1);
    respond(b, rally, [[lead, 0.09], [0, 0.35], [3, 0.63], [4, 0.88]], 0.12, power, seats);
    return;
  }
  const t = clamp((p - 1.22) / 0.6);
  respond(b, t, [[lead, 0.1], [0, 0.47], [1, 0.68], [4, 0.87]], 0.1, 1, seats);
}

export function studioResponse(b: Press, crew: Seat[], kind: number, p: number) {
  const lead = projects[kind].lead;
  if (p < 3) {
    const t = clamp((p - 2.405) / 0.595);
    // The two workshop residents answer together before the roof rises.
    const partner = lead === 2 ? 5 : 2;
    respond(b, t, [[3, 0.28], [0, 0.52], [partner, 0.58], [lead, 0.82]], 0.115, 1, crew);
    return;
  }
  respond(b, clamp((p - 3.34) / 0.55), [[lead, 0.24], [4, 0.71]], 0.18, 1, crew);
}

export function takePlaces(seats: Seat[], kind: number) {
  const lead = projects[kind].lead;
  return seats.map((seat, id) => (id === 5 ? seats[lead] : id === lead ? seats[5] : seat));
}
