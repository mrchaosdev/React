export type Rule = "turn" | "drift" | "grow" | "vanish";
export type Inks = { name: string; paper: string; ink: [string, string, string] };
export type Poster = { number: number; chaos: number; rules: Record<Rule, boolean>; inks: Inks };

export const INKS: Inks[] = [
  { name: "Swimming pool", paper: "#f3f6f3", ink: ["#ff5a3c", "#12a594", "#ffc0dc"] },
  { name: "Night bus", paper: "#ffffff", ink: ["#1746d1", "#ffd23f", "#ff8fb3"] },
  { name: "Allotment", paper: "#eef4e6", ink: ["#2c8a3d", "#f28c28", "#a9d6ff"] },
  { name: "Newsprint", paper: "#f0f1f1", ink: ["#1b1b1b", "#e0301e", "#c3c9cd"] },
];
export const ALL: Record<Rule, boolean> = { turn: true, drift: true, grow: true, vanish: true };

/** The same three whole numbers always give the same list of random ones. */
function dice(number: number, column: number, row: number) {
  let state = (Math.imul(number + 11, 374761393) ^ Math.imul(column + 5, 668265263) ^ Math.imul(row + 3, 1274126177)) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One shape in a box from -0.5 to 0.5. */
const SHAPES: ((pen: CanvasRenderingContext2D) => void)[] = [
  (pen) => pen.arc(0, 0, 0.5, 0, Math.PI * 2),
  (pen) => pen.rect(-0.5, -0.5, 1, 1),
  (pen) => {
    pen.moveTo(-0.5, 0.5);
    pen.arc(-0.5, 0.5, 1, -Math.PI / 2, 0);
    pen.closePath();
  },
  (pen) => pen.arc(0, -0.5, 0.5, 0, Math.PI),
  (pen) => {
    pen.moveTo(-0.5, 0.5);
    pen.lineTo(0.5, 0.5);
    pen.lineTo(0.5, -0.5);
    pen.closePath();
  },
  (pen) => {
    for (let i = 0; i < 4; i++) pen.rect(-0.5, -0.5 + i * 0.25, 1, 0.125);
  },
  (pen) => {
    pen.arc(0, 0, 0.5, 0, Math.PI * 2);
    pen.arc(0, 0, 0.24, 0, Math.PI * 2, true);
  },
];

/** Prints a poster. Chaos at 0 is a plain grid; each rule pulls it apart as chaos goes up. */
export function print(canvas: HTMLCanvasElement, { number, chaos, rules, inks }: Poster) {
  const pen = canvas.getContext("2d");
  if (!pen) return;
  const { width: w, height: h } = canvas;
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.globalCompositeOperation = "source-over";
  pen.fillStyle = inks.paper;
  pen.fillRect(0, 0, w, h);
  pen.globalCompositeOperation = "multiply";

  const plan = dice(number, 0, 0);
  const wanted = 24 + Math.floor(plan() * 5) * 9;
  const columns = Math.max(3, Math.round(Math.sqrt((wanted * w) / h)));
  const cell = w / columns;
  const rows = Math.ceil(h / cell);
  // a poster keeps to three shapes, so it reads as one thing
  const kit = [0, 1, 2].map(() => Math.floor(plan() * SHAPES.length));
  const beat = 2 + Math.floor(plan() * 3);
  const lean = Math.floor(plan() * 4);

  for (let layer = 0; layer < 3; layer++) {
    pen.fillStyle = inks.ink[layer];
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const roll = dice(number + layer * 7919, column + 1, row + 1);
        const on = (column + row * lean + layer) % beat === 0 || roll() < 0.2;
        const [a, b, c, d, e, f] = [roll(), roll(), roll(), roll(), roll(), roll()];
        if (!on || (rules.vanish && f < chaos * 0.45)) continue;
        const shape = SHAPES[kit[(layer + (b < 0.25 ? 1 : 0)) % 3]];
        const quarter = ((column + row + layer + lean) % 4) * (Math.PI / 2);
        const drift = rules.drift ? chaos * chaos * cell * 2.2 : 0;
        const size = rules.grow ? 1 + chaos * chaos * (d < 0.16 ? 3.2 : (e - 0.6) * 1.1) : 1;
        pen.setTransform(1, 0, 0, 1, (column + 0.5) * cell + (a - 0.5) * drift, (row + 0.5) * cell + (c - 0.5) * drift);
        pen.rotate(quarter + (rules.turn ? (e - 0.5) * chaos * Math.PI * 1.5 : 0));
        pen.scale(cell * size, cell * size);
        pen.beginPath();
        shape(pen);
        pen.fill();
      }
    }
  }
  pen.setTransform(1, 0, 0, 1, 0, 0);
}
