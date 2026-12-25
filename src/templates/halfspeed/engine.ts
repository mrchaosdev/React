import { random, shape, type Style, type Track } from "./library";

/**
 * Plays the library without a single audio file. Every track is written on the fly from its seed:
 * chords, bass, drums and a short tune, one sixteenth at a time, a little ahead of the clock.
 */

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const MAJOR_WALKS = [[0, 4, 5, 3], [0, 5, 1, 4], [0, 2, 3, 4], [3, 4, 0, 5]];
const MINOR_WALKS = [[0, 5, 2, 6], [0, 3, 5, 4], [0, 6, 5, 6], [0, 2, 5, 3]];
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);

type Song = {
  track: Track;
  bars: number;
  level: number[];
  perBar: number;
  stepSeconds: number;
  walk: number[];
  tune: (number | null)[];
  swing: number;
};

function compose(track: Track): Song {
  const { album } = track;
  const next = random(track.seed);
  const { bars, level } = shape(track);
  const perBar = album.style === "waltz" ? 12 : 16;
  const walks = album.minor ? MINOR_WALKS : MAJOR_WALKS;
  const busy = { bossa: 0.42, synth: 0.5, ambient: 0.14, house: 0.34, dub: 0.2, techno: 0.3, tape: 0.3, waltz: 0.5, choir: 0.1 }[album.style];
  let degree = Math.floor(next() * 5);
  const phrase = Array.from({ length: perBar }, (_, step) => {
    const strong = step % 4 === 0;
    if (next() > busy + (strong ? 0.25 : step % 2 ? -0.22 : 0)) return null;
    degree = Math.max(-2, Math.min(9, degree + Math.round((next() - 0.5) * 5)));
    return degree;
  });
  // two bars: the second answers the first with its last notes changed
  const answer = phrase.map((note, step) => (step > perBar / 2 && note !== null ? note + (next() > 0.5 ? 1 : -2) : note));
  return {
    track, bars, level, perBar,
    stepSeconds: track.seconds / (bars * perBar),
    walk: walks[Math.floor(next() * walks.length)],
    tune: [...phrase, ...answer],
    swing: { tape: 0.3, bossa: 0.1, dub: 0.16, house: 0.08, waltz: 0, synth: 0, ambient: 0, techno: 0, choir: 0 }[album.style],
  };
}

type Voice = { to: AudioNode; at: number; note: number; length: number; gain: number };

export class Engine {
  private context?: AudioContext;
  private master?: GainNode;
  private bus?: GainNode;
  private room?: GainNode;
  private echo?: GainNode;
  private noise?: AudioBuffer;
  private timer = 0;
  private song?: Song;
  private step = 0;
  private stepAt = 0;
  private startedAt = 0;
  private offset = 0;
  private volume = 0.8;
  /** True for the first note after play or a jump, so a held chord starts at once instead of at the next change. */
  private fresh = false;
  analyser?: AnalyserNode;
  playing = false;
  onEnd?: () => void;

  private open() {
    if (this.context) return this.context;
    const context = new AudioContext();
    const squash = new DynamicsCompressorNode(context, { threshold: -16, ratio: 5, attack: 0.004, release: 0.18 });
    this.master = new GainNode(context, { gain: this.volume });
    this.analyser = new AnalyserNode(context, { fftSize: 256, smoothingTimeConstant: 0.78 });
    squash.connect(this.master).connect(this.analyser).connect(context.destination);

    this.noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
    const hiss = this.noise.getChannelData(0);
    for (let i = 0; i < hiss.length; i++) hiss[i] = Math.random() * 2 - 1;

    const tail = context.createBuffer(2, context.sampleRate * 2.6, context.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = tail.getChannelData(c);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3.2;
    }
    this.room = new GainNode(context, { gain: 1 });
    this.room.connect(new ConvolverNode(context, { buffer: tail })).connect(new GainNode(context, { gain: 0.5 })).connect(squash);

    this.echo = new GainNode(context, { gain: 1 });
    const delay = new DelayNode(context, { delayTime: 0.36, maxDelayTime: 1.5 });
    const back = new GainNode(context, { gain: 0.46 });
    const dull = new BiquadFilterNode(context, { type: "lowpass", frequency: 1900 });
    this.echo.connect(delay).connect(dull).connect(back).connect(delay);
    dull.connect(new GainNode(context, { gain: 0.5 })).connect(squash);

    this.context = context;
    this.squash = squash;
    return context;
  }
  private squash?: AudioNode;

  get time() {
    if (!this.song) return 0;
    if (!this.playing || !this.context) return this.offset;
    return Math.min(this.song.track.seconds, Math.max(0, this.offset + this.context.currentTime - this.startedAt));
  }

  setVolume(value: number) {
    this.volume = value * value;
    if (this.context && this.master) this.master.gain.setTargetAtTime(this.volume, this.context.currentTime, 0.02);
  }

  load(track: Track, from = 0) {
    this.song = compose(track);
    this.offset = from;
  }

  /** Must first be called from a click: browsers keep audio off until then. */
  play() {
    if (!this.song) return;
    const context = this.open();
    void context.resume();
    this.hush();
    this.bus = new GainNode(context, { gain: 0 });
    this.bus.gain.setTargetAtTime(1, context.currentTime, 0.015);
    this.bus.connect(this.squash!);
    this.startedAt = context.currentTime + 0.06;
    this.step = Math.ceil(this.offset / this.song.stepSeconds - 0.001);
    this.stepAt = this.startedAt + this.step * this.song.stepSeconds - this.offset;
    this.playing = true;
    this.fresh = true;
    window.clearInterval(this.timer);
    this.timer = window.setInterval(() => this.pump(), 40);
    this.pump();
  }

  pause() {
    this.offset = this.time;
    this.playing = false;
    window.clearInterval(this.timer);
    this.hush();
  }

  seek(seconds: number) {
    this.offset = seconds;
    if (this.playing) this.play();
  }

  close() {
    this.pause();
    void this.context?.close();
    this.context = undefined;
  }

  private hush() {
    const old = this.bus;
    if (!old || !this.context) return;
    old.gain.cancelScheduledValues(this.context.currentTime);
    old.gain.setTargetAtTime(0, this.context.currentTime, 0.02);
    window.setTimeout(() => old.disconnect(), 200);
    this.bus = undefined;
  }

  private pump() {
    const { song, context } = this;
    if (!song || !context) return;
    // hidden tabs only wake once a second, so write further ahead there
    const ahead = context.currentTime + (document.hidden ? 1.6 : 0.2);
    while (this.stepAt < ahead) {
      if (this.step >= song.bars * song.perBar) {
        if (this.time >= song.track.seconds - 0.05) {
          this.pause();
          this.onEnd?.();
        }
        return;
      }
      if (this.stepAt >= context.currentTime - 0.02) this.write(song, this.step, this.stepAt + (this.step % 2 ? song.swing * song.stepSeconds : 0));
      this.fresh = false;
      this.step++;
      this.stepAt += song.stepSeconds;
    }
  }

  // ---------------------------------------------------------------- sounds

  private tone(type: OscillatorType, { to, at, note, length, gain }: Voice, attack = 0.004, release = 0.08, detune = 0) {
    const context = this.context!;
    const osc = new OscillatorNode(context, { type, frequency: hz(note), detune });
    const env = new GainNode(context, { gain: 0 });
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(gain, at + attack);
    env.gain.setValueAtTime(gain, Math.max(at + attack, at + length - release));
    env.gain.linearRampToValueAtTime(0, at + length + release);
    osc.connect(env).connect(to);
    osc.start(at);
    osc.stop(at + length + release + 0.02);
  }

  /** Two-operator FM: glassy for keys, short and woody for plucks. */
  private bell({ to, at, note, length, gain }: Voice, ratio: number, bite: number) {
    const context = this.context!;
    const carrier = new OscillatorNode(context, { frequency: hz(note) });
    const wobble = new OscillatorNode(context, { frequency: hz(note) * ratio });
    const depth = new GainNode(context, { gain: hz(note) * bite });
    depth.gain.setValueAtTime(hz(note) * bite, at);
    depth.gain.exponentialRampToValueAtTime(1, at + length * 0.5);
    const env = new GainNode(context, { gain: 0 });
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(gain, at + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0004, at + length);
    wobble.connect(depth).connect(carrier.frequency);
    carrier.connect(env).connect(to);
    for (const osc of [carrier, wobble]) {
      osc.start(at);
      osc.stop(at + length + 0.02);
    }
  }

  private pad(notes: number[], at: number, length: number, gain: number, bright: number) {
    const context = this.context!;
    const filter = new BiquadFilterNode(context, { type: "lowpass", frequency: bright * 0.5, Q: 0.6 });
    filter.frequency.setValueAtTime(bright * 0.45, at);
    filter.frequency.linearRampToValueAtTime(bright, at + length * 0.5);
    filter.frequency.linearRampToValueAtTime(bright * 0.45, at + length);
    filter.connect(this.bus!);
    filter.connect(this.room!);
    for (const note of notes) for (const detune of [-7, 6]) this.tone("sawtooth", { to: filter, at, note, length, gain }, Math.min(0.7, length * 0.3), Math.min(0.8, length * 0.35), detune);
  }

  private hit(at: number, gain: number, length: number, type: BiquadFilterType, frequency: number, wet = 0) {
    const context = this.context!;
    const source = new AudioBufferSourceNode(context, { buffer: this.noise });
    const filter = new BiquadFilterNode(context, { type, frequency, Q: type === "bandpass" ? 1.4 : 0.7 });
    const env = new GainNode(context, { gain });
    env.gain.setValueAtTime(gain, at);
    env.gain.exponentialRampToValueAtTime(0.0005, at + length);
    source.connect(filter).connect(env).connect(this.bus!);
    if (wet) env.connect(new GainNode(context, { gain: wet })).connect(this.echo!);
    source.start(at, (at * 7.13) % 0.8);
    source.stop(at + length + 0.01);
  }

  private kick(at: number, gain: number, low = 46) {
    const context = this.context!;
    const osc = new OscillatorNode(context, { frequency: 150 });
    osc.frequency.setValueAtTime(160, at);
    osc.frequency.exponentialRampToValueAtTime(low, at + 0.09);
    const env = new GainNode(context, { gain });
    env.gain.setValueAtTime(gain, at);
    env.gain.exponentialRampToValueAtTime(0.001, at + 0.34);
    osc.connect(env).connect(this.bus!);
    osc.start(at);
    osc.stop(at + 0.36);
  }

  // ---------------------------------------------------------------- arrangement

  private write(song: Song, step: number, at: number) {
    const { album } = song.track;
    const style: Style = album.style;
    const bar = Math.floor(step / song.perBar);
    const beat = step % song.perBar;
    const full = song.level[bar];
    const scale = album.minor ? MINOR : MAJOR;
    const degree = (index: number) => scale[((index % 7) + 7) % 7] + 12 * Math.floor(index / 7);
    const slow = style === "ambient" || style === "choir" || style === "dub";
    const chordRoot = song.walk[Math.floor(bar / (slow ? 2 : 1)) % 4];
    const chord = [0, 2, 4, 6].map((n) => album.root + degree(chordRoot + n));
    const bass = album.root - (album.root > 50 ? 24 : 12) + degree(chordRoot) - (chordRoot > 4 ? 12 : 0);
    const s = song.stepSeconds;
    const barLength = s * song.perBar;
    const bus = this.bus!;
    const tune = song.tune[step % song.tune.length];
    const lead = tune === null ? null : album.root + 12 + degree(tune);

    const swell = this.fresh || (beat === 0 && bar % 2 === 0);
    const held = barLength * 2 - (step % (song.perBar * 2)) * s;

    if (style === "ambient") {
      if (swell) {
        this.pad([...chord, chord[0] + 12], at, held, 0.04, 500 + full * 1500);
        this.tone("sine", { to: bus, at, note: bass + 12, length: held * 0.9, gain: 0.2 }, Math.min(0.8, held * 0.3), 1);
      }
      if (lead !== null && full > 0.3) for (const to of [this.room!, this.echo!]) this.bell({ to, at, note: lead, length: 2.4, gain: 0.07 }, 3.01, 0.7);
      return;
    }
    if (style === "choir") {
      if (swell) {
        const vowel = new BiquadFilterNode(this.context!, { type: "bandpass", frequency: 640 + full * 420, Q: 0.9 });
        vowel.connect(bus);
        vowel.connect(this.room!);
        for (const note of [chord[0] - 12, ...chord.slice(0, 3), ...(full > 0.6 ? [chord[1] + 12, chord[2] + 12] : [])])
          for (const detune of [-9, 1, 8]) this.tone("sawtooth", { to: vowel, at, note, length: held * 0.95, gain: 0.085 }, Math.min(0.9, held * 0.3), 1.1, detune);
      }
      if (lead !== null && full > 0.45) this.tone("triangle", { to: this.room!, at, note: lead, length: s * 5, gain: 0.12 }, 0.2, 0.5);
      return;
    }
    if (style === "waltz") {
      const key = (note: number, gain: number, length = 1.5) => {
        this.bell({ to: bus, at, note, length, gain }, 1, 0.9);
        this.bell({ to: this.room!, at, note, length, gain: gain * 0.5 }, 1, 0.5);
      };
      if (beat === 0) key(bass + 12, 0.24, 1.9);
      if (beat === 4 || beat === 8) for (const note of chord.slice(0, 3)) key(note, 0.075 + full * 0.03, 0.7);
      if (lead !== null && full > 0.28 && beat % 2 === 0) key(lead, 0.17);
      if (full > 0.8 && lead !== null && beat % 4 === 0) key(lead + 12, 0.07);
      return;
    }

    const drums = full > 0.32;
    if (style === "house" || style === "techno") {
      const hard = style === "techno";
      if (drums && beat % 4 === 0) this.kick(at, hard ? 0.95 : 0.8, hard ? 42 : 48);
      if (full > 0.45 && beat % 4 === 2) this.hit(at, hard ? 0.1 : 0.13, hard ? 0.05 : 0.14, "highpass", 8000);
      if (full > 0.6 && beat % 2 === 1) this.hit(at, 0.04, 0.03, "highpass", 9500);
      if (full > 0.55 && (beat === 4 || beat === 12)) this.hit(at, 0.26, 0.16, "bandpass", 1500, hard ? 0.3 : 0.1);
      if (hard) {
        const filter = new BiquadFilterNode(this.context!, { type: "lowpass", frequency: 260 + full * 1500 + 500 * Math.sin(step / 37), Q: 9 });
        filter.connect(bus);
        const riff = [0, null, 0, 12, null, 0, 7, null, 0, null, 3, 0, null, 12, 0, null][beat];
        if (riff !== null) this.tone("sawtooth", { to: filter, at, note: bass + 12 + riff, length: s * 0.7, gain: 0.17 }, 0.003, 0.03);
        if (beat === 0 && bar % 4 === 0 && full > 0.5) this.pad(chord.slice(0, 3), at, barLength * 4, 0.018, 900);
        if (lead !== null && full > 0.9) this.bell({ to: this.echo!, at, note: lead, length: 0.3, gain: 0.12 }, 2, 2);
      } else {
        if (beat % 4 === 2 || beat === 15) this.tone("triangle", { to: bus, at, note: bass + 12, length: s * 1.6, gain: 0.34 }, 0.006, 0.05);
        if ([0, 3, 6, 10, 13].includes(beat) && full > 0.4) for (const note of chord) this.bell({ to: beat === 13 ? this.echo! : bus, at, note, length: 0.34, gain: 0.055 }, 1, 1.6);
        if (lead !== null && full > 0.75) this.bell({ to: this.echo!, at, note: lead, length: 0.5, gain: 0.13 }, 2, 0.8);
      }
      return;
    }
    if (style === "dub") {
      if (drums && beat === 8) this.kick(at, 0.95, 40);
      if (drums && beat === 8) this.hit(at, 0.2, 0.09, "bandpass", 1900, 0.6);
      if (full > 0.4 && beat % 2 === 0) this.hit(at, 0.05, 0.04, "highpass", 7500);
      if ([0, 3, 6, 11].includes(beat)) this.tone("sine", { to: bus, at, note: bass + (beat === 11 ? 7 : beat === 6 ? 3 : 0) + 12, length: s * 2.2, gain: 0.5 }, 0.01, 0.07);
      if (beat === 4 || beat === 12) for (const note of chord.slice(0, 3)) for (const to of [bus, this.echo!]) this.bell({ to, at, note, length: 0.16, gain: 0.1 }, 1, 2.4);
      if (lead !== null && full > 0.7) this.tone("triangle", { to: this.echo!, at, note: lead, length: s * 2, gain: 0.13 }, 0.03, 0.1);
      return;
    }
    if (style === "bossa") {
      if (drums && [0, 6, 8, 14].includes(beat)) this.kick(at, 0.4, 55);
      if (drums && [0, 3, 6, 10, 12].includes(beat)) this.hit(at, 0.14, 0.035, "bandpass", 2400);
      if (full > 0.45) this.hit(at, beat % 4 === 0 ? 0.045 : 0.024, 0.04, "highpass", 6800);
      if (beat === 0 || beat === 8) this.tone("triangle", { to: bus, at, note: bass + 12 + (beat ? 7 : 0), length: s * 5, gain: 0.3 }, 0.01, 0.1);
      if ([0, 3, 6, 10, 13].includes(beat)) for (const [i, note] of chord.entries()) this.bell({ to: bus, at: at + i * 0.009, note, length: 0.55, gain: 0.075 }, 2, 0.6);
      if (lead !== null && full > 0.5) for (const to of [bus, this.room!]) this.tone("sine", { to, at, note: lead, length: s * 2.4, gain: 0.1 }, 0.03, 0.09);
      return;
    }
    if (style === "tape") {
      if (drums && [0, 7, 10].includes(beat)) this.kick(at, 0.75, 50);
      if (drums && (beat === 4 || beat === 12)) this.hit(at, 0.28, 0.18, "bandpass", 1100);
      if (full > 0.4 && beat % 2 === 0) this.hit(at, 0.05, 0.05, "highpass", 6000);
      this.hit(at, 0.006, s, "highpass", 3000);
      if (beat === 0 || beat === 10) for (const [i, note] of chord.entries()) this.bell({ to: bus, at: at + i * 0.014, note, length: 1.7, gain: 0.085 }, 1, 0.9);
      if ([0, 6, 10].includes(beat)) this.tone("sine", { to: bus, at, note: bass + 12, length: s * 3, gain: 0.42 }, 0.012, 0.09);
      if (lead !== null && full > 0.5) this.bell({ to: this.echo!, at, note: lead, length: 0.9, gain: 0.12 }, 3, 0.4);
      return;
    }
    // synth pop
    if (drums && (beat === 0 || beat === 8 || (beat === 10 && bar % 2))) this.kick(at, 0.85);
    if (drums && (beat === 4 || beat === 12)) {
      this.hit(at, 0.34, 0.2, "bandpass", 1700);
      this.hit(at, 0.12, 0.3, "highpass", 3000);
    }
    if (full > 0.45 && beat % 2 === 0) this.hit(at, 0.055, 0.04, "highpass", 8500);
    if (beat % 2 === 0) this.tone("sawtooth", { to: this.soft(700 + full * 700), at, note: bass + 12 + (beat % 4 === 2 ? 12 : 0), length: s * 1.4, gain: 0.17 }, 0.004, 0.04);
    if (beat === 0) this.pad(chord.slice(0, 3), at, barLength, 0.024, 1200 + full * 1400);
    if (lead !== null && full > 0.4) {
      const to = this.soft(2600);
      this.tone("square", { to, at, note: lead, length: s * 1.7, gain: 0.07 }, 0.008, 0.06);
      this.tone("square", { to: this.echo!, at, note: lead, length: s, gain: 0.035 }, 0.008, 0.06, 6);
    }
  }

  private soft(frequency: number) {
    const filter = new BiquadFilterNode(this.context!, { type: "lowpass", frequency, Q: 1.5 });
    filter.connect(this.bus!);
    return filter;
  }
}
