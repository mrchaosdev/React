/** A small single-cylinder engine and the wind, both driven by the speed of the ride. */
export function startSound(speed: () => number) {
  const context = new AudioContext();
  const out = new GainNode(context, { gain: 0 });
  out.gain.linearRampToValueAtTime(0.5, context.currentTime + 0.4);
  out.connect(context.destination);

  const wave = context.createPeriodicWave(new Float32Array([0, 0.5, 1, 0.55, 0.7, 0.2, 0.3, 0.1]), new Float32Array(8));
  const thump = new OscillatorNode(context, { type: "custom", periodicWave: wave, frequency: 24 });
  const pipe = new BiquadFilterNode(context, { type: "lowpass", frequency: 260, Q: 2 });
  const engine = new GainNode(context, { gain: 0.22 });
  thump.connect(pipe).connect(engine).connect(out);

  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const air = new AudioBufferSourceNode(context, { buffer, loop: true });
  const tone = new BiquadFilterNode(context, { type: "bandpass", frequency: 500, Q: 0.5 });
  const wind = new GainNode(context, { gain: 0.02 });
  air.connect(tone).connect(wind).connect(out);

  thump.start();
  air.start();
  const timer = window.setInterval(() => {
    const fast = Math.min(1, speed() / 130);
    const now = context.currentTime;
    thump.frequency.setTargetAtTime(24 + fast * 62, now, 0.12);
    pipe.frequency.setTargetAtTime(240 + fast * 700, now, 0.12);
    engine.gain.setTargetAtTime(0.16 + fast * 0.14, now, 0.12);
    tone.frequency.setTargetAtTime(400 + fast * 900, now, 0.2);
    wind.gain.setTargetAtTime(0.02 + fast * 0.16, now, 0.2);
  }, 60);
  return () => {
    window.clearInterval(timer);
    out.gain.setTargetAtTime(0, context.currentTime, 0.08);
    window.setTimeout(() => void context.close(), 500);
  };
}
