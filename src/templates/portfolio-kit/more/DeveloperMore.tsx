import { useState } from "react";
import { cn } from "@/lib/cn";
import { T } from "../kit";

const SNIPPETS = [
  {
    name: "Wait until typing stops",
    code: `export function later(run, ms = 250) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(run, ms, ...args)
  }
}`,
  },
  {
    name: "Try again, more slowly each time",
    code: `export async function retry(run, times = 4) {
  for (let i = 0; ; i++) {
    try {
      return await run()
    } catch (error) {
      if (i === times - 1) throw error
      const wait = 2 ** i * 200 * (0.5 + Math.random())
      await new Promise((done) => setTimeout(done, wait))
    }
  }
}`,
  },
  {
    name: "Split a bill without losing a cent",
    code: `export function split(cents, people) {
  const share = Math.floor(cents / people)
  const left = cents - share * people
  return Array.from({ length: people }, (_, i) =>
    i < left ? share + 1 : share)
}
// split(1000, 3) -> [334, 333, 333]`,
  },
];

export function Snippets() {
  const [done, setDone] = useState(-1);
  const [bill, setBill] = useState(1000);
  const [people, setPeople] = useState(3);
  const share = Math.floor(bill / people);
  const extra = bill - share * people;
  return (
    <section className="border-t-2 border-current px-5 py-16 sm:px-8 lg:py-24">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <T k="snippets" as="h2" className="text-4xl font-bold tracking-[-0.02em] lg:text-5xl">Code I keep rewriting</T>
        <T k="snippetstext" as="p" className="max-w-[40ch] text-lg leading-snug">Small enough to copy, so nobody has to install a package for it.</T>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.25fr]">
        {SNIPPETS.map((item, i) => (
          <article key={item.name} className={cn("flex min-w-0 flex-col bg-[var(--foreground)] text-[var(--background)]", i === 1 && "lg:row-span-2")}>
            <div className="flex items-center justify-between gap-4 pl-5">
              <h3 className="font-bold">{item.name}</h3>
              <button type="button" onClick={() => navigator.clipboard.writeText(item.code).then(() => setDone(i), () => {})} className="h-12 px-5 font-semibold hover:bg-[var(--accent)] hover:text-[var(--on-accent)]">{done === i ? "Copied" : "Copy"}</button>
            </div>
            <pre className="flex-1 overflow-x-auto px-5 pt-2 pb-6 font-[Martian_Mono,monospace] text-xs leading-[1.8] lg:text-[13px]">{item.code}</pre>
            {i === 2 && (
              <div className="flex flex-wrap items-end gap-5 bg-[var(--accent)] p-5 text-[var(--on-accent)]">
                <label className="font-semibold">Cents<input type="number" min={1} max={999999} value={bill} onChange={(event) => setBill(Math.max(0, Math.min(999999, Math.floor(Number(event.target.value)))))} className="mt-1 block h-11 w-28 bg-white px-3 text-black" /></label>
                <label className="font-semibold">People<input type="number" min={1} max={8} value={people} onChange={(event) => setPeople(Math.max(1, Math.min(8, Math.floor(Number(event.target.value)))))} className="mt-1 block h-11 w-20 bg-white px-3 text-black" /></label>
                <p className="py-2 text-xl font-bold tabular-nums" aria-live="polite">{Array.from({ length: people }, (_, n) => (n < extra ? share + 1 : share)).join(" + ")}</p>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

const NOTES = [
  { title: "Store money as whole numbers", date: "March 2026", text: ["In most languages 0.1 + 0.2 is not 0.3. It is off by a tiny amount, and in a shop with a million orders the tiny amounts add up to a meeting with the accountant.", "So keep cents, not euros. Give the column a name that says so, like amount_cents. Turn it into a price only when you show it to somebody."] },
  { title: "Every retry needs a name tag", date: "November 2025", text: ["A phone loses its signal just after it sends a payment. It never hears the answer, so it sends the payment again. Without help, your server charges twice.", "Let the phone invent a random id for each payment and send it both times. The server writes the id down before it does the work. If the id is already there, it returns the first answer."] },
  { title: "Delete the config option", date: "June 2025", text: ["We had 61 settings. I looked at what customers had changed, and it was nine. The other 52 had one value everywhere, and each of them still had two paths in the code to test.", "We removed them over a month, a few at a time. Nobody wrote in."] },
];
export function Notes() {
  return (
    <section className="border-t-2 border-current px-5 py-16 sm:px-8 lg:grid lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:py-24">
      <T k="notes" as="h2" className="block text-4xl font-bold tracking-[-0.02em] lg:text-5xl">Notes from work</T>
      <div className="mt-8 border-t-2 border-current lg:mt-0">
        {NOTES.map((note, i) => (
          <details key={note.title} name="notes" className="group border-b-2 border-current" open={i === 0}>
            <summary className="flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-x-6 py-5 [&::-webkit-details-marker]:hidden"><span className="text-2xl font-bold group-hover:text-[var(--accent)] lg:text-3xl"><T k={`note${i}`}>{note.title}</T></span><span>{note.date}</span></summary>
            <div className="max-w-[58ch] space-y-4 pb-8 text-lg leading-relaxed">{note.text.map((line, n) => <T key={n} k={`note${i}text${n}`} as="p">{line}</T>)}</div>
          </details>
        ))}
      </div>
    </section>
  );
}

const TOOLS = [["Go", 9], ["PostgreSQL", 9], ["TypeScript", 7], ["Redis", 6], ["Terraform", 4], ["Rust", 2]] as const;
export function Tools() {
  return (
    <section className="grid gap-12 border-t-2 border-current px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:py-24">
      <div>
        <T k="tools" as="h2" className="block text-4xl font-bold tracking-[-0.02em] lg:text-5xl">Years with each tool</T>
        <T k="toolstext" as="p" className="mt-4 max-w-[34ch] text-lg leading-snug">Counted from the first time I had to fix it on a Sunday.</T>
      </div>
      <dl className="space-y-1.5">
        {TOOLS.map(([name, years]) => (
          <div key={name} className="grid grid-cols-[8.5rem_1fr] items-center text-lg font-semibold">
            <dt>{name}</dt>
            <dd className="flex gap-1.5">{Array.from({ length: years }, (_, i) => <span key={i} aria-hidden="true" className="h-10 w-full max-w-16 bg-[var(--accent)] lg:h-12" />)}<span className="ml-2 self-center tabular-nums">{years}</span></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
