export type Paper = { id: string; name: string; front: string; back: string; /** Text that reads on the front. */ on: string; /** The front, dark enough for text on the page. */ text: string };

export const PAPERS: Paper[] = [
  { id: "tomato", name: "Tomato and pink", front: "#ee3f24", back: "#ffb3cd", on: "#ffffff", text: "#c22a12" },
  { id: "cobalt", name: "Cobalt and sky", front: "#2146e0", back: "#9fd4ff", on: "#ffffff", text: "#2146e0" },
  { id: "forest", name: "Forest and mint", front: "#0d6447", back: "#a4ebc5", on: "#ffffff", text: "#0d6447" },
  { id: "marigold", name: "Marigold and plum", front: "#ffb200", back: "#6a2152", on: "#1d1b20", text: "#6a2152" },
  { id: "lilac", name: "Lilac and forest", front: "#c8adff", back: "#0d6447", on: "#1d1b20", text: "#0d6447" },
  { id: "black", name: "Black and lime", front: "#1d1b20", back: "#c8f03f", on: "#ffffff", text: "#1d1b20" },
  { id: "sky", name: "Sky and tomato", front: "#8fccff", back: "#ee3f24", on: "#1d1b20", text: "#c22a12" },
  { id: "plum", name: "Plum and marigold", front: "#6a2152", back: "#ffb200", on: "#ffffff", text: "#6a2152" },
];

export type Size = { id: string; w: number; h: number; price: number };

/** Millimetres, and the price of one sheet at 120 grams. */
export const SIZES: Size[] = [
  { id: "A5", w: 148, h: 210, price: 0.12 },
  { id: "A4", w: 210, h: 297, price: 0.2 },
  { id: "A3", w: 297, h: 420, price: 0.42 },
  { id: "A2", w: 420, h: 594, price: 0.95 },
  { id: "50 × 70", w: 500, h: 700, price: 1.3 },
];

export const WEIGHTS = [60, 80, 120, 160, 240];
export const WEIGHT_NOTE: Record<number, string> = {
  60: "Thin as a receipt. It floats, wobbles and changes its mind.",
  80: "Copier paper. Folds easily, and forgets it was folded.",
  120: "The one for folding. The crease stays where you put it.",
  160: "Stiff. Run a spoon along the crease or it will crack.",
  240: "Card. Lovely for a cover, and a brick in the air, unless you throw it hard.",
};

export const each = (size: Size, weight: number) => size.price * (0.6 + weight / 300);

const DT = 1 / 120;

/**
 * A glider in still air: gravity, lift and drag, nothing else.
 * Returns where it is every 1/120 s, in metres, with the way it points.
 */
export function flight(weight: number, speed: number, degrees: number) {
  // Folding halves the area, so each square metre of wing carries two of paper.
  const load = (weight / 1000) * 2;
  const air = 1.2 / 2 / load;
  const [lift, drag] = [air * 0.3, air * 0.052];
  let v = speed;
  let a = (degrees * Math.PI) / 180;
  let [x, y] = [0, 1.7];
  const path = [{ x, y, a }];
  while (y > 0 && path.length < 120 * 20) {
    const dv = -9.81 * Math.sin(a) - drag * v * v;
    const da = (lift * v * v - 9.81 * Math.cos(a)) / Math.max(0.6, v);
    v = Math.max(0.3, v + dv * DT);
    a += da * DT;
    x += v * Math.cos(a) * DT;
    y += v * Math.sin(a) * DT;
    path.push({ x, y: Math.max(0, y), a });
  }
  return path;
}
