import { useState } from "react";
import { TemplatePage } from "../shared/TemplatePage";
import { Nights } from "./Nights";
import { Plug } from "./Plug";

const CALLS = [
  { id: "down", label: "It is down now", reply: "Ring me. I pick up day and night, and I start before we have talked about money.", action: "+44 1632 960 417", href: "tel:+441632960417" },
  { id: "slow", label: "It is getting slow", reply: "Send me the address and the time of day it is worst. You get a first answer the same day.", action: "Write to Ilse", href: "mailto:ilse@example.com?subject=It%20is%20getting%20slow" },
  { id: "soon", label: "It will break one day", reply: "Good time to ask. I spend two weeks switching your machines off on purpose, then write down what to fix first.", action: "Book the two weeks", href: "mailto:ilse@example.com?subject=Please%20break%20our%20site" },
];

function Call() {
  const [at, setAt] = useState(0);
  const call = CALLS[at];
  return (
    <section id="call" className="bg-[#ff8f78] px-5 pt-20 pb-32 sm:px-8 lg:pt-28">
      <fieldset>
        <legend className="text-xl">What is wrong with it?</legend>
        <div className="mt-4 flex flex-col items-start">
          {CALLS.map((item, i) => (
            <label key={item.id} className="cursor-pointer py-1 text-[clamp(2rem,6.4vw,6.2rem)] leading-[1.02] font-semibold tracking-[-0.06em] text-[#0b1f17]/65 transition-colors hover:text-[#0b1f17]/85 has-checked:text-[#0b1f17] has-focus-visible:outline-3 has-focus-visible:outline-offset-4">
              <input type="radio" name="call" checked={i === at} onChange={() => setAt(i)} className="sr-only" />
              {item.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-12 flex min-h-32 flex-wrap items-center justify-between gap-x-12 gap-y-6">
        <p aria-live="polite" className="max-w-[46ch] text-xl leading-snug">{call.reply}</p>
        <a href={call.href} className="rounded-lg bg-[#0b1f17] px-8 py-5 text-xl font-medium text-[#d9f7e8] hover:bg-black focus-visible:outline-3 focus-visible:outline-offset-4">{call.action}</a>
      </div>
      <p className="mt-20 text-base">Ilse Okonkwo, her clients and their bad nights are made up. The phone number is reserved for fiction.</p>
    </section>
  );
}

/** A reliability engineer whose opening is a small live website you are asked to break. */
export function DeveloperPortfolioTemplate() {
  return (
    <TemplatePage
      name="Developer Portfolio"
      fonts={["Red+Hat+Mono:wght@400..700"]}
      className="font-[Red_Hat_Mono,monospace] text-[17px] leading-relaxed tracking-[-0.02em]"
      theme={{ "--background": "#b9e5cf", "--foreground": "#0b1f17", "--border": "rgba(11,31,23,.3)", "--primary": "#0b1f17" }}
    >
      <main>
        <section className="flex flex-col lg:min-h-svh">
          <div className="flex flex-wrap items-start justify-between gap-x-12 gap-y-4 px-5 pt-6 sm:px-8">
            <h1 className="max-w-[24ch] text-[clamp(1.9rem,3.7vw,3.6rem)] leading-[1.05] font-semibold tracking-[-0.055em]">Ilse Okonkwo keeps websites up. Try to take this one down.</h1>
            <a href="#call" className="min-h-11 text-lg underline decoration-2 underline-offset-6 focus-visible:outline-2">Call me</a>
          </div>
          <Plug />
        </section>
        <Nights />
        <section className="px-5 py-20 sm:px-8 lg:py-32">
          <p className="max-w-[44ch] text-[clamp(1.35rem,2.7vw,2.6rem)] leading-[1.25] font-medium tracking-[-0.045em]">
            I spent nine years on call for other people’s systems. Now I visit for a few weeks, switch things off while
            everyone is awake, and leave when the team can fix it without me. Mostly Linux, Postgres and Go. The tool I
            use most is a whiteboard.
          </p>
        </section>
        <Call />
      </main>
    </TemplatePage>
  );
}

export default DeveloperPortfolioTemplate;
