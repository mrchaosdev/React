import { useState } from "react";
import { cn } from "@/lib/cn";
import { compare } from "../demos/diff";
import { T } from "../kit";

const BOOKS = [
  { title: "Ordinary Weather", year: 2025, pages: 208, back: "#1f4b3f", ink: "#f3c9a5", text: "Thirty essays, one for each day of a month in which nothing happened. My mother says it is the best one because she is in it.", art: "rain" },
  { title: "The Spare Room", year: 2022, pages: 164, back: "#d95f3b", ink: "#fff3e2", text: "Who we put up for the night, and what they leave behind.", art: "door" },
  { title: "Small Change", year: 2019, pages: 132, back: "#efc94c", ink: "#20233a", text: "A first book, about money, by somebody who had none.", art: "coins" },
];

function Jacket({ book }: { book: (typeof BOOKS)[0] }) {
  return (
    <svg viewBox="0 0 300 440" role="img" aria-label={`Cover of ${book.title}`} className="block w-full shadow-[0_1.6rem_2.4rem_-1rem_rgb(0_0_0/.45)]">
      <rect width="300" height="440" fill={book.back} />
      <g stroke={book.ink} fill="none" strokeWidth="5" strokeLinecap="round">
        {book.art === "rain" && Array.from({ length: 56 }, (_, i) => <path key={i} d={`M${24 + (i % 8) * 36 + ((i >> 3) % 2) * 12} ${150 + (i >> 3) * 38}l-8 ${i === 29 ? 0 : 20}`} />)}
        {book.art === "door" && <><rect x="96" y="176" width="108" height="222" /><path d="M96 398L40 440M204 398l56 42" /><path d="M96 176l66 26v222l-66-26z" fill={book.ink} /><circle cx="148" cy="306" r="4" fill={book.back} stroke="none" /></>}
        {book.art === "coins" && Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={150 + Math.sin(i * 2.1) * 13} cy={392 - i * 24} rx="66" ry="17" fill={book.back} />)}
      </g>
      <text x="24" y="58" fill={book.ink} fontSize="42" fontWeight="500" style={{ letterSpacing: "-0.03em" }}>{book.title.split(" ").slice(0, -1).join(" ")}<tspan x="24" dy="42">{book.title.split(" ").at(-1)}</tspan></text>
      <text x="24" y="128" fill={book.ink} fontSize="15">Tomasz Wren</text>
    </svg>
  );
}
export function Books() {
  const [at, setAt] = useState(0);
  const book = BOOKS[at];
  return (
    <section className="bg-[#e7ecea]">
      <div className="mx-auto max-w-[92rem] px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid items-end gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-24">
          <div role="tablist" aria-label="Books" className="flex items-end gap-4 lg:gap-7">
            {BOOKS.map((item, i) => <button key={item.title} type="button" role="tab" aria-selected={i === at} aria-label={item.title} onClick={() => setAt(i)} className={cn("transition-[width] duration-500 ease-[cubic-bezier(.2,.8,.2,1)]", i === at ? "w-[52%]" : "w-[24%]")}><Jacket book={item} /></button>)}
          </div>
          <div aria-live="polite">
            <h2 className="text-[clamp(2.4rem,5vw,5rem)] leading-none font-light tracking-[-0.04em]">{book.title}</h2>
            <T k={`book${at}`} as="p" className="mt-6 block max-w-[34ch] text-xl leading-relaxed">{book.text}</T>
            <p className="mt-6">{book.year}, {book.pages} pages</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const DRAFT = "In order to be able to make a start on the project, it was necessary for all of the members of the team to have a meeting on the subject of the budget, which was very extremely limited.";
const CLEAN = "Before the team could start, everyone had to meet about the budget, which was tiny.";
export function Editing() {
  const [draft, setDraft] = useState(DRAFT);
  const [clean, setClean] = useState(CLEAN);
  const count = (text: string) => text.split(/\s+/).filter(Boolean).length;
  const [before, after] = [count(draft), count(clean)];
  const less = before ? Math.round((1 - after / before) * 100) : 0;
  return (
    <section className="mx-auto max-w-[92rem] px-5 py-20 sm:px-8 lg:py-28">
      <div className="grid gap-6 md:grid-cols-[1fr_24rem] md:items-end">
        <T k="editing" as="h2" className="block max-w-[15ch] text-[clamp(2.4rem,5.4vw,5.4rem)] leading-[0.98] font-light tracking-[-0.045em]">What I do to other people’s sentences</T>
        <T k="editingtext" as="p" className="text-xl leading-relaxed">A real edit, with my marks. You can type in both boxes and try to beat me.</T>
      </div>
      <p className="mt-14 border-y border-current py-10 text-[clamp(1.5rem,3vw,2.9rem)] leading-[1.45]">
        {compare(draft, clean).map((change, i) => change.kind === "same" ? <span key={i}>{change.text}</span> : change.kind === "gone" ? <del key={i} className="text-[var(--accent)] decoration-2">{change.text}</del> : <ins key={i} className="font-medium text-[var(--accent)] decoration-2 underline-offset-8">{change.text}</ins>)}
      </p>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <label className="text-lg">Before, {before} words<textarea rows={4} maxLength={900} value={draft} onChange={(event) => setDraft(event.target.value)} className="mt-2 block w-full resize-y border border-current bg-transparent p-4 leading-relaxed" /></label>
        <label className="text-lg">After, {after} words{less > 0 && `, ${less}% shorter`}<textarea rows={4} maxLength={900} value={clean} onChange={(event) => setClean(event.target.value)} className="mt-2 block w-full resize-y border border-current bg-transparent p-4 leading-relaxed" /></label>
      </div>
    </section>
  );
}

const DATES = [["14 Jan", "Reading and questions", "Bookshop on the Bridge, Kraków"], ["3 Feb", "Workshop: your first page", "Online, 12 places"], ["21 Feb", "Radio essay, “Keys”", "Channel Two, 21:30"], ["9 Mar", "Reading with Lena Aas", "City Library, Oslo"]];
export function Dates() {
  return (
    <section className="bg-[var(--accent)] text-[var(--on-accent)]">
      <div className="mx-auto max-w-[92rem] px-5 py-20 sm:px-8 lg:py-24">
        <T k="dates" as="h2" className="block text-[clamp(2.4rem,5.4vw,5.4rem)] leading-none font-light tracking-[-0.045em]">Come and listen</T>
        <ul className="mt-12">
          {DATES.map(([date, what, where], i) => <li key={date} className="grid gap-x-8 border-t border-current py-5 text-xl md:grid-cols-[9rem_1fr_24rem] lg:text-2xl"><span>{date}</span><T k={`date${i}`} className="font-medium">{what}</T><T k={`date${i}where`}>{where}</T></li>)}
        </ul>
      </div>
    </section>
  );
}
