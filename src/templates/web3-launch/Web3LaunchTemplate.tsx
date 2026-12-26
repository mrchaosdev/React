import { useMemo, useState } from "react";
import { CodeBlock } from "@/components/site/CodeBlock";
import { cn } from "@/lib/cn";
import { TemplatePage } from "../shared/TemplatePage";
import { Cost } from "./Cost";
import { quote, split, type Pool } from "./split";
import splitSource from "./split.ts?raw";

const POOLS: Pool[] = [
  { name: "Deep", usdc: 41_200_000, eth: 13_290, fee: 0.0005 },
  { name: "Middle", usdc: 12_600_000, eth: 4_071, fee: 0.003 },
  { name: "Thin", usdc: 2_900_000, eth: 941, fee: 0.0005 },
];
const TONES = ["#ffffff", "#ffd21f", "#ff7a45"];
const PRESETS = [1_000, 50_000, 1_000_000, 8_000_000];

const usd = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const eth = new Intl.NumberFormat("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

function useQuote(amount: number) {
  return useMemo(() => {
    const sent = split(POOLS, amount);
    const out = sent.reduce((sum, part, index) => sum + quote(POOLS[index], part), 0);
    const single = Math.max(...POOLS.map((pool) => quote(pool, amount)));
    const spot = Math.max(...POOLS.map((pool) => (pool.eth / pool.usdc) * (1 - pool.fee)));
    return { sent, out, single, impact: amount ? Math.max(0, 1 - out / (amount * spot)) : 0 };
  }, [amount]);
}

function Swap({ text, setText, result }: { text: string; setText: (value: string) => void; result: ReturnType<typeof useQuote> }) {
  const [done, setDone] = useState(false);
  const set = (value: string) => {
    setDone(false);
    setText(value.replace(/[^\d]/g, "").slice(0, 9));
  };
  const row = "flex items-baseline justify-between gap-4";
  return (
    <div className="bg-white p-5 text-[#0b0f2a] sm:p-7">
      <label htmlFor="pay" className="text-[15px]">You pay</label>
      <div className={cn(row, "border-b-2 border-[#0b0f2a] pb-2")}>
        <input
          id="pay"
          inputMode="numeric"
          value={text ? usd.format(Number(text)) : ""}
          placeholder="0"
          onChange={(event) => set(event.target.value)}
          className="w-full min-w-0 bg-transparent font-mono text-[clamp(2rem,3.4vw,3.25rem)] font-medium tracking-tight tabular-nums outline-none"
        />
        <span className="text-xl font-semibold">USDC</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
        {PRESETS.map((value) => (
          <button key={value} type="button" onClick={() => set(String(value))} aria-pressed={text === String(value)} className={cn("py-1 font-mono text-sm underline decoration-transparent underline-offset-4 hover:decoration-current aria-pressed:decoration-current", focus)}>
            {usd.format(value)}
          </button>
        ))}
      </div>
      <p className="mt-6 text-[15px]">You get</p>
      <div className={cn(row, "border-b-2 border-[#0b0f2a] pb-2")} aria-live="polite">
        <output htmlFor="pay" className="truncate font-mono text-[clamp(2rem,3.4vw,3.25rem)] font-medium tracking-tight tabular-nums">{eth.format(result.out)}</output>
        <span className="text-xl font-semibold">ETH</span>
      </div>
      <dl className="mt-5 space-y-1.5 text-[15px]">
        <div className={row}><dt>Best single pool</dt><dd className="font-mono tabular-nums">{eth.format(result.single)}</dd></div>
        <div className={row}><dt>Extra from splitting</dt><dd className="font-mono tabular-nums">+{eth.format(Math.max(0, result.out - result.single))}</dd></div>
        <div className={row}><dt>Price impact</dt><dd className={cn("font-mono tabular-nums", result.impact > 0.05 && "font-semibold text-[#c4230f]")}>{(result.impact * 100).toFixed(2)}%</dd></div>
      </dl>
      <button
        type="button"
        disabled={!Number(text)}
        onClick={() => setDone(true)}
        className={cn("mt-6 w-full bg-[#0b0f2a] py-4 text-lg font-semibold text-white hover:bg-black disabled:opacity-40", focus)}
      >
        {done ? "Demo only, nothing was signed" : Number(text) ? "Review swap" : "Enter an amount"}
      </button>
    </div>
  );
}

function Routes({ amount, sent }: { amount: number; sent: number[] }) {
  const share = sent.map((part) => (amount ? part / amount : 0));
  const total = 190;
  let left = 205;
  return (
    <figure className="flex min-h-full flex-col">
      <svg viewBox="0 0 900 600" className="mt-5 aspect-[3/2] w-full lg:mt-0 lg:aspect-auto lg:flex-1" role="img" aria-label={`Order split: ${POOLS.map((pool, i) => `${pool.name} ${Math.round(share[i] * 100)} percent`).join(", ")}`}>
        {POOLS.map((pool, index) => {
          const thick = share[index] * total;
          const y0 = left + thick / 2;
          left += thick;
          const y = [110, 330, 510][index];
          return (
            <g key={pool.name}>
              <path d={`M0 ${y0} C170 ${y0} 190 ${y} 380 ${y} H520 C710 ${y} 730 ${y0} 900 ${y0}`} fill="none" stroke={TONES[index]} strokeWidth={Math.max(1.5, thick)} />
              <text x="450" y={y - thick / 2 - 16} textAnchor="middle" fill="#fff" fontSize="32" fontWeight="600">
                {pool.name} {(share[index] * 100).toFixed(1)}%
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

/** A swap page that opens on the working swap. Quotes come from real pool maths on sample reserves. */
export function Web3LaunchTemplate() {
  const [text, setText] = useState("1000000");
  const amount = Number(text) || 0;
  const result = useQuote(amount);

  return (
    <TemplatePage
      name="Web3 Launch"
      scheme="dark"
      fonts={["Instrument+Sans:wght@400..700"]}
      className="font-[Instrument_Sans,sans-serif] text-lg leading-relaxed"
      theme={{
        "--background": "#1a2bdb",
        "--surface": "#0b0f2a",
        "--surface-2": "#141a40",
        "--surface-3": "#232b5c",
        "--foreground": "#ffffff",
        "--muted": "#d3d8ff",
        "--border": "rgba(255,255,255,.28)",
        "--border-strong": "#ffffff",
        "--primary": "#ffd21f",
        "--secondary": "#9fd0ff",
        "--accent": "#ffb08a",
      }}
    >
      <header className="flex items-center gap-6 border-b border-[var(--border)] px-5 py-4 sm:px-8">
        <a href="#swap" className={cn("mr-auto text-2xl font-bold tracking-tight", focus)}>nova</a>
        <a href="#pools" className={cn("hover:underline", focus)}>Pools</a>
        <a href="#code" className={cn("hover:underline", focus)}>Code</a>
      </header>
      <main>
        <section id="swap" className="grid lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-[minmax(22rem,30rem)_1fr]">
          <Swap text={text} setText={setText} result={result} />
          <div className="flex min-w-0 flex-col px-5 pt-8 pb-8 sm:px-0 lg:pb-0">
            <h1 className="max-w-2xl text-[clamp(1.75rem,3vw,2.9rem)] leading-[1.1] font-semibold tracking-tight text-balance sm:pl-10">
              Big orders move the price. Nova splits yours so it moves less.
            </h1>
            <Routes amount={amount} sent={result.sent} />
          </div>
        </section>

        <Cost pools={POOLS} amount={amount} setAmount={(value) => setText(String(value))} />

        <section id="pools" className="overflow-x-auto bg-[var(--surface)] px-5 py-12 sm:px-8 lg:py-16" tabIndex={0} aria-label="Pools">
          <table className="w-full min-w-[46rem] text-left tabular-nums">
            <caption className="mb-6 text-left text-2xl font-semibold">Where this order goes</caption>
            <thead className="text-base text-[var(--muted)]">
              <tr>{["Pool", "USDC held", "ETH held", "Fee", "You send", "You get"].map((head, i) => <th key={head} scope="col" className={cn("border-b border-[var(--border)] py-3 font-normal", i && "text-right")}>{head}</th>)}</tr>
            </thead>
            <tbody>
              {POOLS.map((pool, index) => (
                <tr key={pool.name} className="border-b border-[var(--border)]">
                  <th scope="row" className="py-4 text-xl font-semibold"><span aria-hidden className="mr-3 inline-block h-5 w-2 align-[-0.15em]" style={{ background: TONES[index] }} />{pool.name}</th>
                  <td className="text-right font-mono text-base">{usd.format(pool.usdc)}</td>
                  <td className="text-right font-mono text-base">{usd.format(pool.eth)}</td>
                  <td className="text-right font-mono text-base">{(pool.fee * 100).toFixed(2)}%</td>
                  <td className="text-right font-mono text-base">{usd.format(result.sent[index])}</td>
                  <td className="text-right font-mono text-base">{eth.format(quote(pool, result.sent[index]))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section id="code" className="grid gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_1.5fr] lg:py-20">
          <div>
            <h2 className="text-4xl leading-tight font-semibold tracking-tight">This is all of it</h2>
            <p className="mt-4 max-w-md">
              The file on this page is the one doing the sums above. It cuts your order into 400 slices and hands each
              one to whichever pool pays most for it.
            </p>
            <p className="mt-4 max-w-md">On chain you would also pay gas for each pool you touch, which this sample leaves out.</p>
          </div>
          <div className="min-w-0"><CodeBlock code={splitSource} filename="split.ts" maxHeight={620} /></div>
        </section>
      </main>
      <footer className="border-t border-[var(--border)] px-5 pt-5 pb-24 text-base sm:px-8">
        <p>Nova is not a real protocol. Pool sizes are samples, and nothing here connects to a wallet.</p>
      </footer>
    </TemplatePage>
  );
}

export default Web3LaunchTemplate;
