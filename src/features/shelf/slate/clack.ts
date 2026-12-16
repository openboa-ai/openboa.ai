// The metal catch releases, the leaf seats against the frame and the
// stop returns once. Bake these impulses before the first roll.
function voice(ctx: AudioContext, n: number) {
  const rate = ctx.sampleRate;
  const b = ctx.createBuffer(1, Math.round(rate * 0.09), rate);
  const channel = b.getChannelData(0);
  const { sin, exp, PI } = Math;
  const spin = 2 * PI * (0.932 + n * 0.019);
  let noise = 0,
    last = 0;
  for (let i = 0; i < channel.length; i++) {
    const t = i / rate,
      u = t - 0.0041 - 0.00034 * n,
      v = u - 0.011 - 0.00021 * n;
    noise += 0.47 * (Math.random() * 2 - 1 - noise);
    const tick = noise - last;
    last = noise;
    const catchSound =
      (1.12 * tick + 0.31 * sin(t * spin * 2696) + 0.22 * sin(t * spin * 1593)) * exp(-t * 718);
    const snap =
      u < 0
        ? 0
        : (0.94 * noise + 0.49 * sin(u * spin * 1897) + 0.24 * sin(u * spin * 3675)) * exp(-u * 611) +
          0.61 * sin(u * spin * 848) * exp(-u * 302) +
          0.38 * sin(u * spin * 427) * exp(-u * 156) +
          0.16 * sin(u * spin * 228) * exp(-u * 89);
    const returnSound = v < 0 ? 0 : (0.45 * noise + 0.26 * sin(v * spin * 1214)) * exp(-v * 535);
    channel[i] = (catchSound + snap + returnSound) * 0.51;
  }
  return b;
}

export function clacker() {
  let ctx: AudioContext | undefined;
  let bank: AudioBuffer[] = [];
  let enabled = false,
    after = 0,
    seq = 0;
  function strike(count: number) {
    if (!enabled || !ctx || !count || ctx.currentTime < after || document.hidden) return;
    const now = ctx.currentTime;
    // Several leaves may seat within the same display frame. Give the
    // second impact its own delay so audio doesn't quantize to the display.
    const level = Math.min(0.49, 0.24 + 0.026 * count);
    const pair = count >= 5;
    for (let i = 0; i < (pair ? 2 : 1); i++) {
      const hit = ctx.createBufferSource(),
        gain = ctx.createGain();
      hit.buffer = bank[seq % bank.length];
      gain.gain.value = level * (i ? 0.58 : 1);
      hit.connect(gain).connect(ctx.destination);
      hit.start(now + (i ? 0.005 + 0.00085 * (seq % 6) : 0));
      seq += 3;
    }
    after = now + 0.013 + 0.0014 * (seq % 4);
  }
  return {
    enable(on: boolean) {
      if (on && !ctx) {
        if (!window.AudioContext) return false;
        ctx = new AudioContext();
        bank = Array.from({ length: 8 }, (_, n) => voice(ctx!, n));
      }
      enabled = on;
      if (on) void ctx?.resume();
      else void ctx?.suspend();
      return enabled;
    },
    strike,
    dispose() {
      void ctx?.close();
    },
  };
}
