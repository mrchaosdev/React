import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type Food = { name: string; note: string; price: number; draw: ReactNode };
export type FeatureBentoProps = { title?: string; note?: string; boxes?: { area: string; foods: Food[] }[] };

const many = (count: number, draw: (index: number) => ReactNode) => Array.from({ length: count }, (_, index) => draw(index));
const svg = (children: ReactNode) => <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden className="absolute inset-0 size-full">{children}</svg>;

const BOXES: { area: string; foods: Food[] }[] = [
  {
    area: "sm:col-span-4 sm:row-span-2",
    foods: [
      { name: "Rice with a plum", note: "Cooked at eleven, so it is still warm", price: 2, draw: svg(<><rect width="400" height="260" fill="#fbfaf5" />{many(90, (i) => <ellipse key={i} cx={(i * 83) % 400} cy={(i * 47) % 260} rx="11" ry="5" transform={`rotate(${(i * 71) % 180} ${(i * 83) % 400} ${(i * 47) % 260})`} fill="#fff" stroke="#dcd9cc" strokeWidth="2" />)}<circle cx="200" cy="130" r="36" fill="#c81e3a" /><path d="M178 116q14-16 34-10" stroke="#f0798c" strokeWidth="6" fill="none" strokeLinecap="round" /></>) },
      { name: "Cold noodles", note: "With a small bottle of sauce", price: 3, draw: svg(<><rect width="400" height="260" fill="#8a6a4a" />{many(16, (i) => <path key={i} d={`M-20 ${i * 18 - 10}Q80 ${i * 18 - 50 + (i % 3) * 22} 190 ${i * 18}T420 ${i * 18 + (i % 4) * 9}`} fill="none" stroke={i % 2 ? "#b8936b" : "#a47f58"} strokeWidth="12" />)}{many(11, (i) => <circle key={i} cx={90 + ((i * 61) % 230)} cy={70 + ((i * 37) % 130)} r="9" fill="none" stroke="#7fbf4d" strokeWidth="6" />)}</>) },
    ],
  },
  {
    area: "sm:col-span-5",
    foods: [
      { name: "Salmon", note: "Grilled on the skin side only", price: 5, draw: svg(<><rect width="400" height="260" fill="#ff8552" />{many(8, (i) => <path key={i} d={`M${i * 62 - 60} 270Q${i * 62 + 10} 130 ${i * 62 - 60} -10`} fill="none" stroke="#ffc9ab" strokeWidth="9" />)}<rect y="226" width="400" height="34" fill="#5c6a70" /></>) },
      { name: "Fried tofu", note: "Pressed overnight, fried this morning", price: 4, draw: svg(<><rect width="400" height="260" fill="#6d3f16" />{many(6, (i) => <g key={i} transform={`translate(${70 + (i % 3) * 130} ${70 + Math.floor(i / 3) * 122}) rotate(${[-7, 4, 9, 6, -5, 3][i]})`}><rect x="-54" y="-48" width="108" height="96" rx="12" fill="#e0a043" /><rect x="-40" y="-34" width="80" height="68" rx="8" fill="#f6e3b8" /></g>)}</>) },
    ],
  },
  { area: "sm:col-span-3 sm:row-span-2", foods: [{ name: "Pickled radish", note: "Four days in the jar", price: 1, draw: svg(<><rect width="400" height="260" fill="#8d1846" />{many(15, (i) => <g key={i} transform={`translate(${40 + ((i * 97) % 330)} ${30 + ((i * 59) % 210)})`}><circle r="46" fill="#ff5d95" /><circle r="38" fill="#ffd3e2" /><circle r="10" fill="#ff9dbf" /></g>)}</>) }] },
  { area: "sm:col-span-2", foods: [{ name: "Soy beans", note: "You eat the inside", price: 1, draw: svg(<><rect width="400" height="260" fill="#2f5a1c" />{many(7, (i) => <g key={i} transform={`translate(${60 + ((i * 113) % 300)} ${40 + ((i * 71) % 190)}) rotate(${i * 37})`}><path d="M-92 0Q-46-34 0-26T92 0Q46 34 0 26T-92 0Z" fill="#86c443" />{[-42, 0, 42].map((x) => <circle key={x} cx={x} r="17" fill="#a9dd68" />)}</g>)}</>) }] },
  {
    area: "sm:col-span-3",
    foods: [
      { name: "Rolled egg", note: "Seven thin layers", price: 2, draw: svg(<><rect width="400" height="260" fill="#8b5a14" />{many(3, (i) => <g key={i} transform={`translate(${75 + i * 125} 130)`}><rect x="-54" y="-86" width="108" height="172" rx="34" fill="#ffd54a" />{[1, 2, 3].map((n) => <rect key={n} x={-54 + n * 13} y={-86 + n * 19} width={108 - n * 26} height={172 - n * 38} rx={34 - n * 7} fill="none" stroke="#e8a81f" strokeWidth="5" />)}</g>)}</>) },
      { name: "Mushrooms", note: "Cooked in butter and soy", price: 2, draw: svg(<><rect width="400" height="260" fill="#3a2417" />{many(8, (i) => <g key={i} transform={`translate(${56 + (i % 4) * 96} ${84 + Math.floor(i / 4) * 112}) rotate(${(i * 23) % 40 - 20})`}><rect x="-14" y="0" width="28" height="46" rx="10" fill="#f0dcc0" /><path d="M-48 8A48 48 0 0 1 48 8Z" fill="#b87945" /></g>)}</>) },
    ],
  },
];

/** A real lunch box. Every compartment is one thing you get, and pressing it swaps what is inside. */
export function FeatureBento({ title = "Lunch, packed the way you like it", note = "Press a compartment to swap it", boxes = BOXES }: FeatureBentoProps) {
  const [picked, setPicked] = useState(() => boxes.map(() => 0));
  const total = boxes.reduce((sum, box, i) => sum + box.foods[picked[i]].price, 0);
  return (
    <section className="flex min-h-[45rem] flex-col justify-center gap-8 bg-[#cfe3d4] px-4 py-10 font-[Zen_Maru_Gothic,sans-serif] text-[#1d2a20] sm:px-10">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap" precedence="default" />
      <div className="mx-auto w-full max-w-6xl rounded-[1.8rem] bg-[#161110] p-3 shadow-[0_10px_0_#000,0_40px_60px_-20px_rgb(20_50_30/.55)] sm:p-4">
        <ul className="grid gap-2.5 sm:h-[27rem] sm:grid-cols-12 sm:grid-rows-2 sm:gap-3">
          {boxes.map((box, i) => {
            const food = box.foods[picked[i]];
            const swap = box.foods.length > 1;
            return (
              <li key={i} className={cn("relative min-h-32 overflow-hidden rounded-2xl bg-[#b3261e]", box.area)}>
                <button type="button" disabled={!swap} onClick={() => setPicked((all) => all.map((n, j) => (j === i ? (n + 1) % box.foods.length : n)))} className="group absolute inset-0 size-full text-left focus-visible:outline-4 focus-visible:-outline-offset-6 focus-visible:outline-white enabled:cursor-pointer">
                  <span key={food.name} className="absolute inset-0 transition-transform duration-300 group-enabled:group-hover:scale-[1.05] motion-reduce:transition-none">{food.draw}</span>
                  <span className="absolute inset-x-2 bottom-2 rounded-xl bg-white px-3 py-2 leading-tight">
                    <span className="block font-bold">{food.name}</span>
                    <span className="block text-sm">{food.note}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <h2 className="text-3xl leading-tight font-black tracking-tight text-balance sm:text-5xl">{title}</h2>
        <p aria-live="polite" className="text-lg font-medium">{note}. This box is <b className="font-black">€{total}</b>.</p>
      </div>
    </section>
  );
}

export default FeatureBento;
