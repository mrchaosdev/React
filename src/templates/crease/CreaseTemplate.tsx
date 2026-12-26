import { useEffect, useRef, useState, type FormEvent } from "react";
import { Menu, Minus, Plus, X } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";
import { TemplatePage } from "../shared/TemplatePage";
import { Folder } from "./Folder";
import { PAPERS, SIZES, WEIGHTS, each } from "./papers";
import { Plane } from "./Plane";
import { Throw } from "./Throw";

const LINKS = [["papers", "Papers"], ["folds", "Fold"], ["throw", "Throw"], ["order", "Sizes and prices"], ["questions", "Questions"]];
const WIDE = ["Coloured paper", "worth folding"];
const NARROW = ["Coloured", "paper", "worth", "folding"];
const STEPS = ["This page is a sheet of paper", "Corners to the middle", "Once more, for the nose", "Fold it in half", "Wings down", "Let go"];
const ASKED = [
  ["Is it really a different colour on each side?", "Yes. Two thin sheets are pressed together before drying, so there is no white line on the edge."],
  ["Will it go through my printer?", "Up to 160 g it will. Feed one sheet at a time, and print the dark side with white ink or not at all."],
  ["Does the colour fade?", "In a window, after a summer or two. In a drawer it will outlast you."],
  ["Can I see it before I buy?", "Order a single sheet of anything. It costs the same as it would in a pile."],
  ["What is it made from?", "Half cotton rags, half paper that was already something else."],
];

const CSS = `
.cr{font-family:"Special Gothic",sans-serif;--muted:#57545f}
.cr-big{font-family:"Special Gothic Expanded One",sans-serif;font-weight:400;line-height:.98;letter-spacing:-.02em;text-wrap:balance}
.cr :is(a,button,input,summary):focus-visible{outline:3px solid var(--text);outline-offset:3px;border-radius:4px}
.cr-button{background:var(--front);color:var(--on);border-radius:6px;padding:.8rem 1.5rem;font-size:1.125rem;font-weight:600;transition:background-color .2s,color .2s}
.cr-button:hover{background:var(--foreground);color:#fff}
.cr-button:disabled{opacity:.5}
.cr-range{accent-color:var(--text);height:28px}
.cr-swatch{--c:22%;position:relative;display:block;aspect-ratio:5/6;filter:drop-shadow(0 6px 8px rgb(29 27 32/.16))}
.cr-swatch i{position:absolute;inset:0;transition:clip-path .35s cubic-bezier(.2,.8,.2,1)}
.cr-swatch i:first-child{clip-path:polygon(0 0,calc(100% - var(--c)*1.2) 0,100% var(--c),100% 100%,0 100%)}
.cr-swatch i:last-child{clip-path:polygon(calc(100% - var(--c)*1.2) 0,100% var(--c),calc(100% - var(--c)*1.2) var(--c))}
button:hover>.cr-swatch{--c:40%}
[aria-checked=true]>.cr-swatch{--c:58%}
@media (prefers-reduced-motion:reduce){.cr-swatch i{transition:none}}
`;

const dark = (hex: string) => parseInt(hex.slice(1, 3), 16) * 0.3 + parseInt(hex.slice(3, 5), 16) * 0.59 + parseInt(hex.slice(5, 7), 16) * 0.11 < 130;

/** A shop for two-colour paper. The first screen folds itself into an aeroplane and flies down the page. */
export function CreaseTemplate() {
  const host = useRef<HTMLDivElement>(null);
  const folding = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const still = useReducedMotion() ?? false;
  const wide = useMediaQuery("(min-width: 700px)");
  const [pick, setPick] = useState(0);
  const [weight, setWeight] = useState(120);
  const [size, setSize] = useState(1);
  const [count, setCount] = useState(20);
  const [step, setStep] = useState(0);
  const [onSheet, setOnSheet] = useState(true);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const paper = PAPERS[pick];
  const price = each(SIZES[size], weight) * count;

  useEffect(() => {
    const read = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const run = Math.max(1, (folding.current?.offsetHeight ?? 1) - vh);
      const p = y / run;
      if (intro.current) {
        const fade = Math.max(0, 1 - y / (vh * 0.14));
        intro.current.style.opacity = String(fade);
        intro.current.style.visibility = fade ? "visible" : "hidden";
      }
      setOnSheet(y < vh * 0.16);
      setStep(p < 0.17 ? -1 : [0.2, 0.36, 0.52, 0.68, 0.86].filter((at) => p > at).length);
      setActive(LINKS.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? 1e6) < vh * 0.5).at(-1)?.[0] ?? "");
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { window.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, []);

  const submit = (event: FormEvent) => { event.preventDefault(); setSent(true); };
  const light = onSheet && !open;

  return (
    <TemplatePage
      name="Crease"
      fonts={["Special+Gothic+Expanded+One", "Special+Gothic:wght@400..700"]}
      className="cr relative text-[17px] leading-relaxed"
      theme={{
        "--background": "#e6eaf0", "--surface": "#ffffff", "--foreground": "#1d1b20", "--muted": "#57545f",
        "--border": "rgba(29,27,32,.2)", "--border-strong": "rgba(29,27,32,.5)", "--primary": paper.front,
        "--front": paper.front, "--back": paper.back, "--on": paper.on, "--on-back": dark(paper.back) ? "#ffffff" : "#1d1b20", "--text": paper.text,
      }}
    >
      <style>{CSS}</style>
      <Plane host={host} lines={wide ? WIDE : NARROW} paper={paper} still={still} />

      <header className={cn("fixed inset-x-0 top-0 z-40 transition-colors duration-200", light ? "text-[var(--on)]" : "bg-[var(--background)]")}>
        <div className="flex h-[68px] items-center gap-6 px-5 sm:px-10">
          <a href="#top" className="cr-big mr-auto text-2xl">Crease</a>
          <nav aria-label="Crease" className="hidden items-center gap-7 font-semibold lg:flex">
            {LINKS.map(([id, label]) => (
              <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined} className={cn("decoration-2 underline-offset-8 hover:underline", active === id && "underline")}>{label}</a>
            ))}
          </nav>
          <a href="#order" className={cn("rounded-md px-4 py-2 font-semibold whitespace-nowrap transition-colors", light ? "bg-[var(--on)] text-[var(--front)]" : "bg-[var(--front)] text-[var(--on)]")}>Order paper</a>
          <button type="button" aria-expanded={open} aria-controls="cr-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)} className="-mr-2 -ml-3 grid size-11 place-items-center lg:hidden">{open ? <X /> : <Menu />}</button>
        </div>
        {open ? (
          <nav id="cr-menu" aria-label="Pages" className="grid px-5 pb-6 sm:px-10 lg:hidden">
            {LINKS.map(([id, label]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)} className="cr-big py-3 text-3xl">{label}</a>)}
          </nav>
        ) : null}
      </header>

      <div id="top" ref={folding} className="relative z-10 h-[560svh]">
        <h1 className="sr-only">Coloured paper worth folding</h1>
        <div className="sticky top-0 h-svh overflow-hidden">
          <div ref={intro} className="absolute inset-x-5 bottom-24 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 text-[var(--on)] sm:inset-x-10 sm:bottom-20">
            <p className="max-w-[34ch] text-xl leading-snug sm:text-2xl">One colour on the front and another on the back. Eight pairs, five weights, sold by the sheet.</p>
            <a href="#papers" className="rounded-md bg-[var(--on)] px-6 py-3.5 text-lg font-semibold text-[var(--front)]">See the papers</a>
          </div>
          <p aria-hidden className="cr-big absolute inset-x-5 bottom-[15%] text-[clamp(2.4rem,4.5vw,5rem)] transition-opacity duration-200 sm:inset-x-10 min-[900px]:top-1/2 min-[900px]:bottom-auto min-[900px]:max-w-[30vw] min-[900px]:-translate-y-1/2" style={{ opacity: step < 0 ? 0 : 1 }}>
            {STEPS[Math.max(0, step)]}
          </p>
        </div>
      </div>

      <main className="relative z-10">
        <section id="papers" className="scroll-mt-16 px-5 pt-16 pb-24 sm:px-10 lg:pb-36">
          <h2 className="cr-big max-w-[14ch] text-[clamp(2.4rem,6vw,6rem)]">Pick a front, get a back</h2>
          <p className="mt-6 max-w-[46ch] text-xl">Choose a pair and this whole page is printed on it, aeroplane included.</p>
          <div role="radiogroup" aria-label="Paper" className="mt-12 grid grid-cols-2 gap-x-5 gap-y-9 sm:gap-x-8 md:grid-cols-4">
            {PAPERS.map((item, i) => (
              <button key={item.id} type="button" role="radio" aria-checked={i === pick} onClick={() => setPick(i)} className="text-left">
                <span className="cr-swatch"><i style={{ background: item.front }} /><i style={{ background: item.back }} /></span>
                <span className={cn("mt-4 block text-lg leading-tight font-semibold decoration-[3px] underline-offset-4", i === pick && "underline")}>{item.name}</span>
              </button>
            ))}
          </div>
        </section>

        <section id="folds" className="scroll-mt-16 px-5 py-16 sm:px-10 lg:py-28">
          <h2 className="cr-big mb-8 max-w-[16ch] text-[clamp(2.4rem,6vw,6rem)]">Three folds to know by heart</h2>
          <Folder paper={paper} />
        </section>

        <section id="throw" className="scroll-mt-16 px-5 py-16 sm:px-10 lg:py-28">
          <h2 className="cr-big text-[clamp(2.4rem,6vw,6rem)]">Pick a weight by throwing it</h2>
          <p className="mt-6 mb-4 max-w-[46ch] text-xl">Pull the aeroplane back and let go. Then do it again with heavier paper.</p>
          <Throw paper={paper} weight={weight} onWeight={setWeight} still={still} />
        </section>

        <section id="order" className="scroll-mt-16 bg-white px-5 py-20 sm:px-10 lg:py-32">
          <h2 className="cr-big max-w-[15ch] text-[clamp(2.4rem,6vw,6rem)]">Sold by the sheet, not the box</h2>
          <p className="mt-6 text-xl">The sheets below are in proportion. Sizes are in millimetres.</p>
          <div className="mt-14 grid gap-x-16 gap-y-14 lg:grid-cols-[1.5fr_1fr]">
            <div role="radiogroup" aria-label="Sheet size" className="flex items-end gap-[1.6%]">
              {SIZES.map((item, i) => (
                <button key={item.id} type="button" role="radio" aria-checked={i === size} onClick={() => { setSize(i); setSent(false); }} style={{ flexGrow: item.w, flexBasis: 0 }} className="min-w-0 text-left">
                  <span className={cn("block w-full transition-colors", i === size ? "bg-[var(--front)]" : "bg-[#d5dbe4] hover:bg-[var(--back)]")} style={{ aspectRatio: `${item.w}/${item.h}` }} />
                  <span className="mt-3 block font-semibold whitespace-nowrap max-sm:text-sm">{item.id}</span>
                  <span className="hidden text-[15px] text-[var(--muted)] tabular-nums md:block">{item.w} × {item.h}</span>
                </button>
              ))}
            </div>
            {sent ? (
              <div role="status" className="self-end">
                <p className="cr-big text-4xl">That is {count} {count === 1 ? "sheet" : "sheets"}.</p>
                <p className="mt-4 max-w-[36ch] text-lg">This is a sample page, so nothing was ordered. Connect the button to your own shop.</p>
                <button type="button" onClick={() => setSent(false)} className="mt-5 text-lg font-semibold underline decoration-2 underline-offset-4">Change it</button>
              </div>
            ) : (
              <form onSubmit={submit} className="self-end">
                <div className="flex items-center gap-4 border-b border-[var(--border)] pb-5">
                  <span className="size-12 shrink-0" style={{ background: `linear-gradient(135deg, ${paper.front} 50%, ${paper.back} 50%)` }} />
                  <a href="#papers" className="text-lg font-semibold underline decoration-2 underline-offset-4">{paper.name}</a>
                </div>
                <label className="flex items-center justify-between border-b border-[var(--border)] py-4 text-lg">Weight
                  <select value={weight} onChange={(event) => setWeight(Number(event.target.value))} className="bg-transparent text-right font-semibold">{WEIGHTS.map((grams) => <option key={grams} value={grams}>{grams} g</option>)}</select>
                </label>
                <div className="flex items-center justify-between border-b border-[var(--border)] py-3 text-lg">Sheets of {SIZES[size].id}
                  <span className="flex items-center gap-2 font-semibold tabular-nums">
                    <button type="button" aria-label="Fewer sheets" disabled={count <= 1} onClick={() => setCount(count <= 10 ? count - 1 : count - 10)} className="grid size-10 place-items-center rounded-md bg-[var(--background)] disabled:opacity-40"><Minus size={18} /></button>
                    <output className="w-11 text-center">{count}</output>
                    <button type="button" aria-label="More sheets" disabled={count >= 500} onClick={() => setCount(count < 10 ? count + 1 : count + 10)} className="grid size-10 place-items-center rounded-md bg-[var(--background)] disabled:opacity-40"><Plus size={18} /></button>
                  </span>
                </div>
                <p className="flex items-baseline justify-between py-5"><span className="text-lg">Total</span><span className="cr-big text-5xl tabular-nums">${price.toFixed(2)}</span></p>
                <button type="submit" className="cr-button w-full">Order {count} {count === 1 ? "sheet" : "sheets"}</button>
              </form>
            )}
          </div>
        </section>

        <section id="questions" className="grid scroll-mt-16 gap-x-16 gap-y-10 px-5 py-20 sm:px-10 lg:grid-cols-[1fr_1.5fr] lg:py-32">
          <h2 className="cr-big text-[clamp(2.4rem,4.6vw,4.6rem)]">Paper questions</h2>
          <div>
            {ASKED.map(([question, answer]) => (
              <details key={question} className="group border-b border-[var(--border-strong)]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl font-semibold [&::-webkit-details-marker]:hidden">{question}<Plus className="shrink-0 transition-transform group-open:rotate-45" /></summary>
                <p className="max-w-[56ch] pb-6 text-lg">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative z-10 flex min-h-svh flex-col justify-end px-5 pb-28 sm:px-10">
        <p className="cr-big max-w-[9ch] text-[clamp(2.9rem,10.5vw,11rem)]">Go and fold something</p>
        <div className="mt-12 grid gap-8 border-t-2 border-[var(--foreground)] pt-6 sm:grid-cols-3">
          <address className="not-italic">Crease, 8 Sample Yard<br />Open Tuesday to Saturday, 10 to 5<br /><a href="mailto:hello@example.com" className="underline underline-offset-4">hello@example.com</a></address>
          <nav aria-label="Footer"><ul className="columns-2 gap-8">{LINKS.map(([id, label]) => <li key={id}><a href={`#${id}`} className="underline-offset-4 hover:underline">{label}</a></li>)}<li><a href="#top" className="underline-offset-4 hover:underline">Unfold the page</a></li></ul></nav>
          <p className="text-[var(--muted)] sm:text-right">Crease is a made-up shop.<br />The aeroplane is real, if you fold along.</p>
        </div>
      </footer>
    </TemplatePage>
  );
}

export default CreaseTemplate;
