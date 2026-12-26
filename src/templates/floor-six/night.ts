import { EDGE, H, T, W, deskList } from "./world";

const TONE: Record<string, string> = { k: "#1a1420", h: "#c98b3f", H: "#e0a955", s: "#f0b98a", S: "#cf8f5e", w: "#f4f4f8", W: "#c9cbd8", b: "#35507f", B: "#263b61", n: "#6b4226", r: "#c23a2b" };
/** The developer. White T-shirt, no sleep. */
const DEV = [
  "....hhhhh.....",
  "...hHHHHhh....",
  "...hsssssh....",
  "...skrskrs....",
  "...sssssss....",
  "....sskss.....",
  "...wwwwwww....",
  "..wwwwwwwwwss.",
  ".swwwwwwwwsss.",
  ".sswwwwwww....",
  ".s.wwwwwWw....",
  "...wWwwwWw....",
  "...bbbbbbb....",
  "...bbbbbbb....",
  "...bbb.bbB....",
  "...bbb.bbB....",
  "...bbB.bbB....",
  "...nnn.nnn....",
];
export type Boss = { x: number; y: number; left: boolean; step: number };
const chance = (x: number, y: number) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };

/** One corn plant, about two tiles high, standing on x, y. */
function corn(ink: CanvasRenderingContext2D, x: number, y: number, tall: number, dark: boolean) {
  const fill = (color: string, dx: number, dy: number, w: number, h: number) => { ink.fillStyle = color; ink.fillRect(x + dx, y + dy, w, h); };
  const [stem, leaf, light] = dark ? ["#17331f", "#1c4227", "#255532"] : ["#2f6b2e", "#3f8a39", "#66b04a"];
  fill(stem, 0, -tall, 2, tall);
  for (let i = 3; i < tall - 2; i += 5) { const side = i % 2 ? 1 : -1; fill(leaf, side > 0 ? 2 : -4, -i - 1, 4, 1); fill(light, side > 0 ? 5 : -5, -i, 2, 1); fill(leaf, side > 0 ? 6 : -6, -i + 1, 1, 2); }
  fill(dark ? "#6e5a2a" : "#e3c26a", 0, -tall - 3, 2, 3);
  if (!dark) { fill("#f5c93b", 2, -Math.round(tall * 0.55), 2, 4); fill("#fff0a3", 2, -Math.round(tall * 0.55), 1, 2); }
}

/** A cornfield at three in the morning. */
export function paintNight() {
  const canvas = document.createElement("canvas");
  canvas.width = (W + EDGE * 2) * T;
  canvas.height = (H + EDGE * 2) * T;
  const ink = canvas.getContext("2d")!;
  ink.translate(EDGE * T, EDGE * T);
  const fill = (color: string, x: number, y: number, w: number, h: number) => { ink.fillStyle = color; ink.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const [left, wide] = [-EDGE * T, (W + EDGE * 2) * T];

  // Soil in rows
  fill("#3d2b2f", left, 0, wide, (H + EDGE) * T);
  for (let y = 0; y < (H + EDGE) * 4; y++) for (let x = left / 8; x < (left + wide) / 8; x++) { const n = chance(x, y); if (y % 2) fill(n > 0.5 ? "#4a3437" : "#45303a", x * 8, y * 4, 8, 3); if (n > 0.93) fill("#5e4543", x * 8 + 2, y * 4 + 1, 2, 1); }
  // Sky, stars, moon
  fill("#131a3d", left, -EDGE * T, wide, (EDGE + 1.6) * T);
  for (let i = 0; i < 260; i++) fill(chance(i, 3) > 0.7 ? "#ffffff" : "#8b96d6", left + chance(i, 1) * wide, -EDGE * T + chance(i, 2) * (EDGE + 1) * T, 1, 1);
  for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (x * x + y * y < 40 && (x - 4) ** 2 + (y + 2) ** 2 > 28) fill("#fff3c4", 14.6 * T + x, 8 + y, 1, 1);
  // Far corn along the horizon, near corn round the edges
  for (let x = left / 5; x < (left + wide) / 5; x++) corn(ink, x * 5 + Math.floor(chance(x, 9) * 3), Math.round(1.7 * T), 9 + Math.floor(chance(x, 5) * 7), true);
  for (let row = 0; row < EDGE * 2; row++) for (let x = left / 7; x < (left + wide) / 7; x++) corn(ink, x * 7 + (row % 2) * 3, Math.round((H + 0.55 + row * 0.5) * T), 14 + Math.floor(chance(x, row) * 5), row > 0);
  for (let row = 4; row < H * 2; row++) for (let i = 1; i < EDGE * 2; i++) { corn(ink, -i * 8, row * 8 + 4, 15, true); corn(ink, W * T + i * 8 - 4, row * 8 + 4, 15, true); }
  // Chargers, for whoever has to wait
  for (let i = 0; i < 3; i++) { const x = (11 + i) * T + 3; fill("#0f1220", x, 12, 10, 14); fill("#5b6384", x + 1, 13, 8, 12); fill("#57e08a", x + 3, 15, 4, 2); fill("#0f1220", x + 3, 19, 1, 3); fill("#0f1220", x + 6, 19, 1, 3); }
  // Two crates with a laptop: the stand-up happens here
  fill("#1a1420", 8 * T - 1, 3 * T - 1, 3 * T + 2, 29);
  for (let i = 0; i < 2; i++) { const x = (8 + i * 1.5) * T; fill("#9a6a3c", x, 3 * T, 1.5 * T - 1, 20); fill("#6d4526", x, 3 * T + 20, 1.5 * T - 1, 7); for (let j = 1; j < 4; j++) fill("#7f5430", x, 3 * T + j * 5, 1.5 * T - 1, 1); }
  fill("#22263c", 9 * T, 3 * T + 2, 15, 9); fill("#8ff0ff", 9 * T + 1, 3 * T + 3, 13, 7); fill("#22263c", 9 * T + 3, 3 * T + 5, 6, 1); fill("#22263c", 9 * T + 3, 3 * T + 7, 8, 1); fill("#c9cbd8", 9 * T - 1, 3 * T + 11, 17, 4);
  fill("#f4f4f8", 10 * T + 4, 3 * T + 8, 5, 6); fill("#6b4226", 10 * T + 5, 3 * T + 8, 3, 1);
  // Way out
  fill("#ff5a36", 8 * T, H * T - 3, 2 * T, 3);
  // A row of corn each, in place of a desk
  for (const [, [x, y]] of deskList) {
    fill("#2b1d21", x * T - 2, y * T + 6, 2 * T + 4, 7);
    for (let i = 0; i < 5; i++) corn(ink, x * T + 2 + i * 7, y * T + 11 + (i % 2), 15 + (i % 3), false);
  }
  return canvas;
}

export function drawDev(ink: CanvasRenderingContext2D, boss: Boss, swing: number) {
  ink.save();
  // Drawn facing right; turned round for the other way.
  ink.translate(Math.round((boss.x + 0.5) * T), Math.round((boss.y - 0.3) * T) - (boss.step ? Math.floor(boss.step) % 2 : 0));
  if (boss.left) ink.scale(-1, 1);
  const [px, py] = [-7, 0];
  const stride = boss.step ? (Math.floor(boss.step) % 2 ? 1 : -1) : 0;
  DEV.forEach((row, j) => [...row].forEach((c, i) => { if (TONE[c]) { ink.fillStyle = TONE[c]; ink.fillRect(px + i + (j > 13 ? (i < 6 ? stride : -stride) * (j > 15 ? 2 : 1) : 0), py + j - (j > 15 && stride && i < 6 === stride > 0 ? 1 : 0), 1, 1); } }));
  if (swing < 0.45) { ink.fillStyle = TONE.s; ink.fillRect(px + 11, py + 1, 2, 7); ink.fillStyle = "#6b4226"; ink.fillRect(px + 11, py - 3, 2, 5); }
  // At rest the whip hangs from his hand.
  if (swing >= 1) { ink.fillStyle = "#8a5a33"; [[13, 7], [14, 8], [15, 10], [15, 12], [14, 14], [15, 16], [17, 17], [19, 16]].forEach(([x, y]) => ink.fillRect(px + x, py + y, 2, 2)); }
  ink.restore();
}

/** The whip flies out and cracks in the air beside them. It never touches anybody. */
export function drawWhip(ink: CanvasRenderingContext2D, boss: Boss, to: { x: number; y: number }, swing: number) {
  if (swing >= 1) return;
  const from = { x: (boss.x + (boss.left ? 0.15 : 0.85)) * T, y: (boss.y - 0.35) * T };
  const end = { x: (to.x + (to.x > boss.x ? -0.15 : 1.1)) * T, y: (to.y - 0.1) * T };
  const reach = swing < 0.45 ? swing / 0.45 : swing < 0.65 ? 1 : 1 - (swing - 0.65) / 0.35;
  const high = Math.min(from.y, end.y) - 26;
  const steps = 90;
  for (let i = 0; i <= steps * reach; i++) {
    const t = i / steps;
    const x = (1 - t) ** 2 * from.x + 2 * t * (1 - t) * ((from.x + end.x) / 2) + t * t * end.x;
    const y = (1 - t) ** 2 * from.y + 2 * t * (1 - t) * high + t * t * end.y;
    ink.fillStyle = t < 0.12 ? "#6b4226" : "#d9a066";
    const thick = t < 0.4 ? 3 : t < 0.85 ? 2 : 1;
    ink.fillRect(Math.round(x), Math.round(y), thick, thick);
  }
  if (swing > 0.42 && swing < 0.72) {
    const [x, y] = [Math.round(end.x), Math.round(end.y)];
    ink.fillStyle = "#ffe26b";
    for (const [dx, dy] of [[0, -6], [5, -4], [7, 0], [5, 4], [0, 6], [-5, 4], [-7, 0], [-5, -4]]) ink.fillRect(x + dx, y + dy, 2, 2);
    ink.fillStyle = "#ffffff";
    ink.fillRect(x - 1, y - 1, 4, 4);
  }
}

/** Agents have screens for heads. */
export function drawHead(ink: CanvasRenderingContext2D, color: string, face: "up" | "down" | "left" | "right", x: number, y: number, blink: boolean) {
  const [px, py] = [Math.round(x * T) + 2, Math.round(y * T)];
  const fill = (tone: string, dx: number, dy: number, w: number, h: number) => { ink.fillStyle = tone; ink.fillRect(px + dx, py + dy, w, h); };
  fill("#14101a", 0, 0, 12, 10); fill(color, 1, 1, 10, 8); fill("#14101a", 5, -3, 2, 3); fill("#ff5a36", 5, -4, 2, 2);
  if (face === "up") { fill("#14101a", 3, 3, 6, 1); fill("#14101a", 3, 5, 6, 1); return; }
  const shift = face === "left" ? -1 : face === "right" ? 1 : 0;
  fill("#14101a", 2, 2, 8, 6);
  const eye = blink ? 1 : 2;
  fill("#ffffff", 3 + shift, 4, 2, eye); fill("#ffffff", 7 + shift, 4, 2, eye);
}

/** The word itself, in big letters over everything else. */
export function drawBang(ink: CanvasRenderingContext2D, word: string, x: number, y: number, swing: number) {
  if (swing < 0.42 || swing >= 1) return;
  const size = 34 + Math.min(1, (swing - 0.42) / 0.12) * 18;
  ink.save();
  ink.translate(x, y);
  ink.rotate(-0.14);
  ink.globalAlpha = Math.min(1, (1 - swing) / 0.2);
  ink.font = `700 ${size}px Handjet, sans-serif`;
  ink.textAlign = "center";
  ink.lineJoin = "miter";
  ink.lineWidth = 9;
  ink.strokeStyle = "#14101a";
  ink.strokeText(word, 0, 0);
  ink.fillStyle = "#ffe26b";
  ink.fillText(word, 0, 0);
  ink.restore();
}

let audio: AudioContext | undefined;
/** A short swish and a crack, made on the spot. Only ever called from a click. */
export function playCrack() {
  audio ??= new AudioContext();
  void audio.resume();
  const at = audio.currentTime + 0.02;
  const noise = audio.createBuffer(1, audio.sampleRate * 0.5, audio.sampleRate);
  noise.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1; });
  const burst = (type: BiquadFilterType, from: number, to: number, start: number, length: number, loud: number) => {
    const source = audio!.createBufferSource();
    const filter = audio!.createBiquadFilter();
    const gain = audio!.createGain();
    source.buffer = noise;
    filter.type = type;
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(loud, start + length * (type === "bandpass" ? 0.9 : 0.02));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length * 1.1);
    source.connect(filter).connect(gain).connect(audio!.destination);
    source.start(start);
    source.stop(start + length * 1.2);
  };
  burst("bandpass", 500, 3200, at, 0.24, 0.12);
  burst("highpass", 1800, 900, at + 0.25, 0.14, 0.4);
}
