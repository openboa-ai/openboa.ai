import { clamp, ease, mix } from "./slate/plate";

const { abs, round } = Math;

// One continuous position drives the camera, caption, shutters and sound.
// The time to cross each interval is expressed in Yogurt sweep durations.
const beats = [3.18, 7.25, 5.65, 7.92];
export const bridgeStart = 1.32;
const rideStart = 1.7;
const rideDuration = 0.3;
const depart = 0.021;
const arrive = 0.942;

export const buildProgress = (t: number) => clamp((t - bridgeStart) / (rideStart - bridgeStart));
export const rideProgress = (t: number) => clamp((t - rideStart) / rideDuration);
export const travel = (ride: number) => ease(ride, depart, arrive);

// Invert the same smoothstep used to draw the car so it stays under the pointer.
export function positionAtCar(fraction: number) {
  const progress = 0.5 - Math.sin(Math.asin(1 - 2 * fraction) / 3);
  return rideStart + mix(depart, arrive, progress) * rideDuration;
}

export function advance(t: number, goal: number, dt: number, sweep: number, retarget: boolean) {
  if (goal === t) return goal;
  const interval = goal > t ? Math.floor(t) : Math.ceil(t) - 1;
  const distance = abs(t - goal);
  const duration = retarget ? sweep * 2.92 : (sweep * beats[interval]) / (distance > 1.05 ? 3.7 : 1);
  return t + Math.sign(goal - t) * Math.min(distance, dt / duration);
}

export function follow(value: number, target: number, dt: number, duration: number, tolerance: number) {
  return abs(value - target) < tolerance ? target : mix(value, target, 1 - Math.exp(-dt / duration));
}

// One release per shutter wave, then one per pair of deck plates.
export function shutterStep(t: number) {
  return (
    round(20 * clamp(t / 0.56)) +
    round(12 * ease(buildProgress(t), 0.035, 0.834)) +
    round(12 * ease(t, 2.08, 2.84)) +
    round(3 * ease(t, 3.08, 3.27)) +
    round(12 * ease(t, 3.38, 3.91))
  );
}

export function captionAt(t: number) {
  if (t <= 0.68) return { phase: 0, opacity: ease(t, 0.36, 0) };
  if (t < 1.25) return { phase: 1, opacity: ease(t, 0.68, 0.98) * ease(t, 1.25, 1) };
  if (t < 2.43) return { phase: 2, opacity: ease(t, 1.25, 1.51) * ease(t, 2.43, 2.08) };
  if (t < 3.32) return { phase: 3, opacity: ease(t, 2.43, 2.8) * ease(t, 3.31, 3.02) };
  return { phase: 4, opacity: ease(t, 3.76, 3.975) };
}
