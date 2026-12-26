import { useMemo, type KeyboardEvent, type PointerEvent } from "react";
import { quote, split, type Pool } from "./split";

const LOW = 4; // 10,000
const HIGH = 7; // 10,000,000
const TOP = 0.3;
const STEPS = 72;
const money = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const short = new Intl.NumberFormat("en-US", { notation: "compact" });
const W = 1000;
const H = 420;
const x = (amount: number) => ((Math.log10(amount) - LOW) / (HIGH - LOW)) * W;
const y = (share: number) => H - (Math.min(TOP, share) / TOP) * H;

/** Share of the order lost to price movement, with one pool and with the split. Drag the line to change the order. */
export function Cost({ pools, amount, setAmount }: { pools: Pool[]; amount: number; setAmount: (value: number) => void }) {
  const lost = useMemo(() => {
    const spot = Math.max(...pools.map((pool) => (pool.eth / pool.usdc) * (1 - pool.fee)));
    return (value: number) => {
      const one = Math.max(...pools.map((pool) => quote(pool, value)));
      const all = split(pools, value).reduce((sum, part, i) => sum + quote(pools[i], part), 0);
      return { one: Math.max(0, 1 - one / (value * spot)), all: Math.max(0, 1 - all / (value * spot)) };
    };
  }, [pools]);
  const curve = useMemo(() => Array.from({ length: STEPS + 1 }, (_, i) => {
    const value = 10 ** (LOW + (i / STEPS) * (HIGH - LOW));
    return { value, ...lost(value) };
  }), [lost]);
  const path = (key: "one" | "all") => curve.map((point, i) => `${i ? "L" : "M"}${x(point.value).toFixed(1)} ${y(point[key]).toFixed(1)}`).join("");

  const at = Math.min(10 ** HIGH, Math.max(10 ** LOW, amount || 0));
  const here = lost(at);
  const saved = (here.one - here.all) * at;
  const choose = (power: number) => {
    const value = 10 ** Math.min(HIGH, Math.max(LOW, power));
    const unit = 10 ** (Math.floor(Math.log10(value) + 1e-9) - 1);
    setAmount(Math.round(value / unit) * unit);
  };
  const point = (event: PointerEvent<HTMLDivElement>) => {
    if (event.type === "pointermove" && !event.buttons) return;
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture(event.pointerId);
    const box = event.currentTarget.getBoundingClientRect();
    choose(LOW + ((event.clientX - box.left) / box.width) * (HIGH - LOW));
  };
  const key = (event: KeyboardEvent) => {
    const move = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[event.key];
    if (!move) return;
    event.preventDefault();
    choose(Math.log10(at) + move);
  };

  return (
    <section className="bg-white px-5 py-16 text-[#0b0f2a] sm:px-8 lg:py-24">
      <h2 className="max-w-[22ch] text-[clamp(2rem,4.4vw,4.2rem)] leading-[1.03] font-semibold tracking-[-0.035em]" aria-live="polite">
        {saved >= 1 ? `On ${money.format(at)} USDC, splitting keeps ${money.format(saved)} in your pocket` : `On ${money.format(at)} USDC, splitting makes no difference`}
      </h2>
      <p className="mt-10 flex flex-wrap justify-between gap-x-8 gap-y-2 text-base">
        <span>Share of the order lost to the price moving</span>
        <span className="flex flex-wrap gap-x-6">
          <span><i aria-hidden className="mr-2 inline-block h-[3px] w-6 bg-[#d4490f] align-middle" />One pool, {(here.one * 100).toFixed(1)}%</span>
          <span><i aria-hidden className="mr-2 inline-block h-[3px] w-6 bg-[#1a2bdb] align-middle" />Split over three, {(here.all * 100).toFixed(1)}%</span>
        </span>
      </p>
      <div className="mt-4 pl-11">
        <div
          role="slider"
          tabIndex={0}
          aria-label="Order size in USDC"
          aria-valuemin={10 ** LOW}
          aria-valuemax={10 ** HIGH}
          aria-valuenow={at}
          aria-valuetext={`${money.format(at)} USDC. One pool loses ${(here.one * 100).toFixed(1)} percent, the split loses ${(here.all * 100).toFixed(1)} percent`}
          onPointerDown={point}
          onPointerMove={point}
          onKeyDown={key}
          className="relative h-72 cursor-ew-resize touch-pan-y select-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#1a2bdb] lg:h-[26rem]"
        >
          {[0, 0.1, 0.2, 0.3].map((share) => (
            <span key={share} aria-hidden className="absolute inset-x-0 border-t border-[#0b0f2a]/15" style={{ top: `${(1 - share / TOP) * 100}%` }}>
              <span className="absolute -top-3 -left-11 text-[15px] leading-6 tabular-nums">{share * 100}%</span>
            </span>
          ))}
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full overflow-visible">
            <path d={`${path("one")}${[...curve].reverse().map((p) => `L${x(p.value).toFixed(1)} ${y(p.all).toFixed(1)}`).join("")}Z`} fill="#ffd21f" opacity=".45" />
            <path d={path("one")} fill="none" stroke="#d4490f" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            <path d={path("all")} fill="none" stroke="#1a2bdb" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <span aria-hidden className="absolute inset-y-0 w-px bg-[#0b0f2a]" style={{ left: `${(x(at) / W) * 100}%` }}>
            {[[here.one, "#d4490f"], [here.all, "#1a2bdb"]].map(([share, tone]) => (
              <i key={tone} className="absolute left-0 size-4 -translate-1/2 rounded-full ring-2 ring-white" style={{ top: `${(y(share as number) / H) * 100}%`, background: tone as string }} />
            ))}
          </span>
        </div>
        <div aria-hidden className="relative mt-3 h-6 text-[15px] tabular-nums">
          {[10_000, 100_000, 1_000_000, 10_000_000].map((value, i) => (
            <span key={value} className="absolute" style={{ left: `${(i / 3) * 100}%`, transform: `translateX(${[0, -50, -50, -100][i]}%)` }}>{short.format(value)}</span>
          ))}
        </div>
      </div>
      <p className="mt-4 text-base">Drag across the chart to change the order. The swap at the top follows.</p>
    </section>
  );
}
