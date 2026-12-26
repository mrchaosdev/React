import { useId, useState } from "react";

export type PricingSlicesProps = { title?: string; perSlice?: number; slices?: number; onChoose?: (slices: number, price: number) => void };

const point = (angle: number, radius: number) => `${(Math.sin(angle) * radius).toFixed(1)} ${(-Math.cos(angle) * radius).toFixed(1)}`;
/** Later slices cost less: from full price down to about two thirds. */
const cost = (count: number, each: number) => Array.from({ length: count }, (_, i) => each * (1 - 0.35 * (i / 11))).reduce((a, b) => a + b, 0);

/** One price instead of three plans. Take as many slices of the cheese as you have people. */
export function PricingSlices({ title = "Pay for the slices you eat", perSlice = 9, slices = 12, onChoose }: PricingSlicesProps) {
  const id = useId();
  const [taken, setTaken] = useState(5);
  const price = Math.round(cost(taken, perSlice));
  const wedge = (Math.PI * 2) / slices;
  return (
    <section className="grid min-h-[45rem] items-center gap-x-10 overflow-hidden bg-[#2747c7] px-5 py-12 font-[Nunito_Sans,sans-serif] text-[#fff4dc] sm:px-10 lg:grid-cols-[1.15fr_1fr]">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito+Sans:wght@500;700&display=swap" precedence="default" />
      <svg viewBox="-270 -270 540 540" className="mx-auto w-full max-w-[40rem]" aria-hidden>
        <circle r="250" fill="#1a2f8c" />
        {Array.from({ length: slices }, (_, i) => {
          const from = i * wedge;
          const mid = from + wedge / 2;
          const out = i < taken;
          const hole = (radius: number, turn: number, size: number) => <circle cx={Math.sin(from + wedge * turn) * radius} cy={-Math.cos(from + wedge * turn) * radius} r={size} fill="#eda51d" />;
          return (
            <g key={i} onClick={() => setTaken(i + 1)} className="cursor-pointer transition-[translate,opacity] duration-300 ease-[cubic-bezier(.3,1.5,.5,1)] motion-reduce:transition-none" style={{ translate: out ? `${Math.sin(mid) * 18}px ${-Math.cos(mid) * 18}px` : "0px 0px", opacity: out ? 1 : 0.3 }}>
              <path d={`M0 0L${point(from, 236)}A236 236 0 0 1 ${point(from + wedge, 236)}Z`} fill="#ffc93c" stroke="#2747c7" strokeWidth="4" strokeLinejoin="round" />
              <path d={`M${point(from + 0.01, 232)}A232 232 0 0 1 ${point(from + wedge - 0.01, 232)}`} fill="none" stroke="#f0a81f" strokeWidth="7" />
              {hole(178, 0.3 + (i % 3) * 0.16, 25 - (i % 2) * 8)}
              {hole(126, 0.62 - (i % 2) * 0.2, 14)}
              {hole(80, 0.5, 7)}
            </g>
          );
        })}
      </svg>
      <div>
        <h2 className="font-[Lilita_One,sans-serif] text-[clamp(3rem,6.4vw,6.4rem)] leading-[0.92] text-balance">{title}</h2>
        <p aria-live="polite" className="mt-8 text-2xl leading-snug font-medium">
          <span className="font-[Lilita_One,sans-serif] text-7xl text-[#ffd970] tabular-nums">£{price}</span> a month for {taken} {taken === 1 ? "person" : "people"}. That is £{(price / taken).toFixed(2)} each.
        </p>
        <label htmlFor={id} className="mt-8 block text-lg font-bold">How many of you?</label>
        <input id={id} type="range" min={1} max={slices} value={taken} onChange={(event) => setTaken(Number(event.target.value))} className="mt-1 block h-10 w-full max-w-md scheme-light accent-[#ffd970]" />
        <button type="button" onClick={() => onChoose?.(taken, price)} className="mt-6 rounded-2xl bg-[#fff4dc] px-8 py-4 text-xl font-bold text-[#1a2f8c] hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-4">Take {taken} {taken === 1 ? "slice" : "slices"}</button>
        <p className="mt-5 max-w-md text-lg">Everything is included, whatever you take. Each extra slice costs a little less.</p>
      </div>
    </section>
  );
}

export default PricingSlices;
