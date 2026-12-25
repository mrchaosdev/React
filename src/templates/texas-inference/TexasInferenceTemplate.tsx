import { useState } from "react";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import { TemplatePage } from "../shared/TemplatePage";
import { cn } from "@/lib/cn";
import { Attest } from "./Attest";
import { CHIPS, FAQ, GUARDS, METRICS } from "./facts";
import { TEXAS } from "./outline";
import { Quote } from "./Quote";
import { Tour } from "./Tour";

const wide = "px-5 lg:px-[max(2.5rem,4vw)]";
const big = "text-[clamp(2.2rem,5.4vw,5.6rem)] leading-[0.95] font-black tracking-[-0.03em] text-balance [font-stretch:116%]";

function Compare() {
  const [id, setId] = useState<(typeof METRICS)[number]["id"]>("memory");
  const metric = METRICS.find((item) => item.id === id)!;
  const most = Math.max(...metric.values);
  return (
    <section id="compare" className={cn("bg-white py-20 lg:py-32", wide)}>
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <h2 className={cn(big, "max-w-[13ch]")}>B300 next to older NVIDIA GPUs</h2>
        <div role="group" aria-label="What to compare" className="flex flex-wrap">
          {METRICS.map((item) => (
            <button key={item.id} type="button" aria-pressed={item.id === id} onClick={() => setId(item.id)} className="h-12 px-4 font-semibold ring-1 ring-black/25 ring-inset aria-pressed:bg-[#160a05] aria-pressed:text-white">{item.label}</button>
          ))}
        </div>
      </div>
      <dl className="mt-12 space-y-2 lg:mt-16">
        {CHIPS.map((chip, i) => (
          <div key={chip} className="grid grid-cols-[4.5rem_1fr] items-center lg:grid-cols-[9rem_1fr]">
            <dt className="text-xl font-bold [font-stretch:110%] lg:text-3xl">{chip}</dt>
            <dd className="flex items-center gap-3 lg:gap-5">
              <motion.span initial={false} animate={{ width: `${(metric.values[i] / most) * 74}%` }} transition={{ type: "spring", stiffness: 150, damping: 24, delay: i * 0.03 }} className={cn("h-16 lg:h-24", i === 0 ? "bg-[#ff5b22]" : "bg-[#c3c7ca]")} />
              <span className="text-xl font-bold whitespace-nowrap tabular-nums lg:text-4xl">{metric.values[i]} <span className="text-sm font-semibold lg:text-lg">{metric.unit}</span></span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 max-w-2xl leading-relaxed">{metric.note} These are <a className="underline underline-offset-4" href="https://www.nvidia.com/en-us/data-center/hgx/">figures NVIDIA publishes</a>, not tests of this server.</p>
    </section>
  );
}

export default function TexasInferenceTemplate() {
  return (
    <TemplatePage
      name="Texas Inference"
      fonts={["Archivo:wdth,wght@62..125,400..900"]}
      className="font-[Archivo,sans-serif]"
      theme={{ "--background": "#ffffff", "--foreground": "#160a05", "--border": "#16060533" }}
    >
      <header className={cn("absolute inset-x-0 top-0 z-20 flex h-16 items-center justify-between gap-6 text-[#160a05]", wide)}>
        <a href="#inside" className="text-lg font-black [font-stretch:118%]">Texas Inference</a>
        <nav aria-label="Page" className="flex items-center gap-6 font-semibold">
          <a href="#fit" className="hover:underline max-md:hidden">Model size</a>
          <a href="#compare" className="hover:underline max-md:hidden">Compare</a>
          <a href="#security" className="hover:underline max-md:hidden">Security</a>
          <span className="bg-white px-2.5 py-1 text-sm">Concept page</span>
        </nav>
      </header>

      <Tour />
      <Compare />

      <section id="security" className={cn("bg-[#111214] py-20 text-white lg:py-32", wide)}>
        <h2 className={cn(big, "max-w-[16ch]")}>Where your data is protected</h2>
        <ol className="mt-14 border-t border-white/25 lg:mt-20">
          {GUARDS.map((guard, i) => (
            <li key={guard.title} className="group relative grid gap-x-10 gap-y-3 border-b border-white/25 py-7 lg:grid-cols-[1.1fr_1.5fr_12rem] lg:items-baseline lg:py-9">
              <motion.span aria-hidden="true" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, amount: 0.9 }} transition={{ duration: 0.9, delay: i * 0.05, ease: [0.2, 0.8, 0.2, 1] }} className="absolute inset-x-0 -top-0.5 h-1 origin-left bg-[#ff5b22]" />
              <h3 className="text-3xl font-extrabold [font-stretch:112%] lg:text-5xl">{guard.title}</h3>
              <p className="max-w-[52ch] text-lg leading-relaxed text-white/85">{guard.body}</p>
              <p className={cn("text-sm font-semibold lg:text-right", guard.status === "Announced" ? "text-[#ff8a5f]" : "text-white/75")}>{guard.status}</p>
            </li>
          ))}
        </ol>
        <div className="mt-20 grid gap-6 lg:mt-32 lg:grid-cols-2 lg:gap-16">
          <h2 className="max-w-[14ch] text-[clamp(2rem,4.2vw,4.2rem)] leading-[0.98] font-black tracking-[-0.02em] text-balance [font-stretch:114%]">Check the server before you trust it</h2>
          <p className="max-w-[50ch] self-end text-lg leading-relaxed text-white/85">At the start of each session the hardware signs a report of what it is running. You compare it with the report you expect, then send your keys. Below is a small working example in your browser.</p>
        </div>
        <div className="mt-10"><Attest /></div>
      </section>

      <section className="overflow-hidden bg-[#d5d8da]">
        <div className={cn("grid items-center gap-10 py-20 lg:grid-cols-[1fr_1.15fr] lg:py-28", wide)}>
          <div>
            <h2 className={big}>Your data is stored in Texas</h2>
            <p className="mt-6 max-w-[44ch] text-lg leading-relaxed font-medium">The company is in Austin. The servers and their drives are in Texas too, so your files do not leave the state while they are stored.</p>
          </div>
          <motion.svg initial="off" whileInView="on" viewport={{ once: true, amount: 0.3 }} viewBox="-8 -4 694 656" className="w-full lg:-my-10" role="img" aria-label="Outline of Texas with Austin marked">
            <motion.path d={TEXAS} fill="#ff5b22" variants={{ off: { clipPath: "inset(0 0 100% 0)" }, on: { clipPath: "inset(0 0 0% 0)" } }} transition={{ duration: 1.1, ease: [0.7, 0, 0.2, 1] }} />
            <g transform="translate(460.7 377)" fill="#160a05">
              <circle r="9" />
              <text x="-18" y="11" textAnchor="end" fontSize="34" fontWeight="800" style={{ fontStretch: "112%" }}>Austin</text>
            </g>
          </motion.svg>
        </div>
      </section>

      <Quote />

      <section className={cn("grid gap-10 bg-white py-20 lg:grid-cols-[1fr_1.6fr] lg:py-28", wide)}>
        <h2 className="text-4xl font-black tracking-[-0.02em] [font-stretch:114%] lg:text-6xl">Questions</h2>
        <div className="border-t-2 border-[#160a05]">
          {FAQ.map(([question, answer]) => (
            <details key={question} name="faq" className="group border-b-2 border-[#160a05]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl font-bold lg:text-2xl [&::-webkit-details-marker]:hidden">{question}<Plus className="size-6 shrink-0 transition-transform duration-200 group-open:rotate-45" /></summary>
              <p className="max-w-[60ch] pb-6 text-lg leading-relaxed">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <footer className={cn("overflow-hidden bg-[#111214] pt-14 pb-24 text-white", wide)}>
        <div className="flex flex-col justify-between gap-6 text-sm leading-relaxed text-white/80 md:flex-row">
          <p className="max-w-[62ch]">A marketing concept. The service is not open yet, and nothing here is an offer. Figures and the server model come from the <a className="text-white underline underline-offset-4" href="https://github.com/mrchaosdev/texas-inference">Texas Inference project</a>. NVIDIA, Intel and Palo Alto Networks own their names.</p>
          <a href="#quote" className="font-semibold text-white underline underline-offset-4">Ask for a quote</a>
        </div>
      </footer>
    </TemplatePage>
  );
}
