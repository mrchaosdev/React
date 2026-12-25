export type Station = { at: number; name: string; note: string; wave: OscillatorType; notes: number[]; beat: number };

/** Frequencies in Hz are worked out from these semitones above A2. */
export const STATIONS: Station[] = [
  { at: 89.4, name: "Harbour", note: "Slow organ, no talking", wave: "sine", notes: [0, 7, 12, 16, 12, 7], beat: 0.62 },
  { at: 93.1, name: "Kitchen", note: "Something to cook to", wave: "triangle", notes: [12, 15, 19, 22, 19, 24, 22, 15], beat: 0.21 },
  { at: 98.6, name: "Night Desk", note: "Low and late", wave: "sine", notes: [3, 10, 15, 14, 10, 7], beat: 0.44 },
  { at: 104.2, name: "Arcade", note: "Mostly bleeps", wave: "square", notes: [24, 31, 28, 36, 31, 24, 19, 28], beat: 0.13 },
];

/** How clearly a station comes in at this spot on the dial, 0 to 1. */
export const signal = (station: Station, at: number) => Math.exp(-(((at - station.at) / 0.38) ** 2));

export const tunedTo = (at: number) => STATIONS.find((station) => signal(station, at) > 0.5);

/** A tiny receiver: hiss everywhere, a looping tune on each station. Nothing is downloaded. */
export function createReceiver() {
  const ctx = new AudioContext();
  const out = ctx.createGain();
  out.gain.value = 0;
  // a small speaker has no bass and no sparkle
  const low = new BiquadFilterNode(ctx, { type: "highpass", frequency: 170 });
  const high = new BiquadFilterNode(ctx, { type: "lowpass", frequency: 3400 });
  low.connect(high).connect(out).connect(ctx.destination);

  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const hiss = new AudioBufferSourceNode(ctx, { buffer, loop: true });
  const hissGain = new GainNode(ctx, { gain: 0.1 });
  hiss.connect(hissGain).connect(low);
  hiss.start();

  const channels = STATIONS.map((station) => {
    const gain = new GainNode(ctx, { gain: 0 });
    gain.connect(low);
    return { station, gain, step: 0, next: ctx.currentTime };
  });
  const timer = window.setInterval(() => {
    for (const channel of channels) {
      const { station, gain } = channel;
      channel.next = Math.max(channel.next, ctx.currentTime);
      while (channel.next < ctx.currentTime + 0.25) {
        const start = channel.next;
        const pitch = 110 * 2 ** (station.notes[channel.step++ % station.notes.length] / 12);
        const osc = new OscillatorNode(ctx, { type: station.wave, frequency: pitch });
        const env = new GainNode(ctx, { gain: 0 });
        const peak = station.wave === "square" ? 0.1 : 0.34;
        env.gain.setValueAtTime(0, start);
        env.gain.linearRampToValueAtTime(peak, start + 0.02);
        env.gain.exponentialRampToValueAtTime(0.001, start + station.beat * 2.4);
        osc.connect(env).connect(gain);
        osc.start(start);
        osc.stop(start + station.beat * 2.5);
        channel.next += station.beat;
      }
    }
  }, 90);

  return {
    set(on: boolean, at: number, volume: number) {
      const now = ctx.currentTime;
      if (on) void ctx.resume();
      out.gain.setTargetAtTime(on ? volume * 0.5 : 0, now, 0.05);
      let best = 0;
      for (const { station, gain } of channels) {
        const level = signal(station, at);
        best = Math.max(best, level);
        gain.gain.setTargetAtTime(level, now, 0.04);
      }
      hissGain.gain.setTargetAtTime(0.1 * (1 - best * 0.97), now, 0.04);
    },
    close() {
      window.clearInterval(timer);
      void ctx.close();
    },
  };
}
