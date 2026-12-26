import { useState } from "react";
import { cn } from "@/lib/cn";

type Part = { from: number; to: number; kind: "unseen" | "broken" | "tidy"; text: string };
type Night = { name: string; client: string; after: string; parts: Part[] };

const NIGHTS: Night[] = [
  {
    name: "The ticket queue that ate itself", client: "Concert tickets, 2025", after: "Sales now wait in a line that lives outside the database.",
    parts: [
      { from: 0, to: 4, kind: "unseen", text: "Tickets went on sale at ten. Every phone that got an error tried again straight away, so the errors made more traffic than the fans did." },
      { from: 4, to: 31, kind: "broken", text: "I turned off retries at the front row, let in 200 people a second and put a plain waiting page in front of everyone else." },
      { from: 31, to: 58, kind: "tidy", text: "We raised the limit in steps and refunded the 312 people who had paid twice." },
    ],
  },
  {
    name: "A certificate nobody owned", client: "Pharmacy chain, 2024", after: "Certificates renew themselves, and a test fails a month early if one does not.",
    parts: [
      { from: 0, to: 38, kind: "unseen", text: "The certificate ran out at midnight. The alarm went to someone who had left in the spring." },
      { from: 38, to: 49, kind: "broken", text: "A pharmacist rang the front desk. Making a new certificate took eleven minutes, most of them spent finding the password." },
      { from: 49, to: 62, kind: "tidy", text: "I checked the other 40 certificates. Three more had less than a week left." },
    ],
  },
  {
    name: "The backup that was empty", client: "School timetables, 2023", after: "A copy is restored every night, and the restore is what gets checked.",
    parts: [
      { from: 0, to: 9, kind: "unseen", text: "A tidy-up script removed last year’s timetables, and this year’s along with them." },
      { from: 9, to: 86, kind: "broken", text: "The nightly backup had been saving an empty file since June. I rebuilt the week from the emails the system had sent to teachers." },
      { from: 86, to: 100, kind: "tidy", text: "Two schools checked the result by hand before the first bell." },
    ],
  },
  {
    name: "One slow disk", client: "Parcel tracking, 2022", after: "A machine that is slow for ten seconds is now treated as one that is off.",
    parts: [
      { from: 0, to: 17, kind: "unseen", text: "One machine in twelve was not broken, just very slow. Every check said it was fine." },
      { from: 17, to: 22, kind: "broken", text: "I drew the response times per machine instead of all together. One line stood apart, so I pulled the plug on it." },
      { from: 22, to: 27, kind: "tidy", text: "The other eleven took its share and nobody outside noticed the change." },
    ],
  },
];

const LOOK = {
  unseen: { label: "Nobody knew yet", className: "bg-[repeating-linear-gradient(135deg,#ff8f78_0_2px,transparent_2px_8px)] ring-2 ring-inset ring-[#ff8f78]" },
  broken: { label: "Broken, being fixed", className: "bg-[#ff8f78]" },
  tidy: { label: "Working, clearing up", className: "bg-[#b9e5cf]" },
};

/** Four bad nights on one ruler, so you can see which part of each was long. */
export function Nights() {
  const [open, setOpen] = useState<[number, number]>([0, 1]);
  return (
    <section id="nights" className="bg-[#0b1f17] px-5 py-20 text-[#d9f7e8] sm:px-8 lg:py-28">
      <h2 className="max-w-[18ch] text-[clamp(2.2rem,5.2vw,5rem)] leading-[1] font-semibold tracking-[-0.05em]">Four bad nights, minute by minute</h2>
      <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-base">
        {Object.values(LOOK).map((look) => <li key={look.label} className="flex items-center gap-3"><span aria-hidden className={cn("h-4 w-8", look.className)} />{look.label}</li>)}
      </ul>
      <div className="mt-14 space-y-14">
        {NIGHTS.map((night, n) => {
          const part = night.parts[open[0] === n ? open[1] : -1];
          return (
            <article key={night.name}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-8">
                <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{night.name}</h3>
                <p>{night.client}</p>
              </div>
              <div className="relative mt-4 h-14">
                {night.parts.map((item, p) => (
                  <button
                    key={item.kind}
                    type="button"
                    aria-expanded={open[0] === n && open[1] === p}
                    aria-label={`${LOOK[item.kind].label}, minute ${item.from} to ${item.to}`}
                    onClick={() => setOpen([n, p])}
                    onPointerEnter={(event) => event.pointerType === "mouse" && setOpen([n, p])}
                    style={{ left: `${item.from}%`, width: `calc(${item.to - item.from}% - 3px)` }}
                    className={cn("absolute inset-y-0 transition-opacity focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white", LOOK[item.kind].className, part && part !== item && "opacity-45")}
                  />
                ))}
                <span className="pointer-events-none absolute top-1/2 -translate-y-1/2 pl-3 whitespace-nowrap tabular-nums max-sm:hidden" style={{ left: `${night.parts[2].to}%` }}>{night.parts[2].to < 90 ? `${night.parts[2].to} minutes` : ""}</span>
              </div>
              <div className="mt-4 grid gap-x-12 gap-y-3 md:grid-cols-2">
                <p>{part ? <><b className="font-semibold">Minute {part.from} to {part.to}.</b> {part.text}</> : `Over in ${night.parts[2].to} minutes. Press a block to read what happened.`}</p>
                <p className="text-[#9fd3ba]">{night.after}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
