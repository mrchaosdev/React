import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { Mail, T } from "./kit";
import { Books, Dates, Editing } from "./more/WriterMore";

type Essay = { first: string; title: string; year: number; rest: string[] };
const ESSAYS: Essay[] = [
  {
    first: "My father kept every key he was ever given.",
    title: "Keys",
    year: 2025,
    rest: [
      "They lived in a biscuit tin, and there were about ninety of them. None had labels. When I asked what they opened he would pick one out, turn it over and tell me: the garage in Leszno, the office with the bad heater, a bicycle that was stolen in 1981.",
      "I used to think the tin was a mess. After he died I sat at the kitchen table and understood that it was a very good diary, written in a language only he could read. I tried each key in every lock in the house. Two of them fitted. One was for the back door, and one was for the cupboard where he kept the tin.",
      "I have started my own. It has six keys in it so far. I have not written labels for them either, and I notice that I am already forgetting one.",
    ],
  },
  {
    first: "Nobody on the night bus is going anywhere good.",
    title: "The N7",
    year: 2024,
    rest: [
      "That is what I believed when I started taking it, the winter I worked at the bakery. The N7 left the square at ten past three. The passengers were the same most nights: two cleaners, a man in a hotel uniform, a student who slept standing up.",
      "Then in February the heating broke, and the driver, who had never spoken, passed a flask of tea down the bus. It went from hand to hand to the back seat and came forward again empty. After that people said good morning, although it was the middle of the night.",
      "I left the bakery in spring. I have a job now with daylight in it. Sometimes when I cannot sleep I look at the clock, and if it is ten past three I think: there they go.",
    ],
  },
  {
    first: "The best soup I ever ate was a mistake.",
    title: "Too much lemon",
    year: 2024,
    rest: [
      "My neighbour Hania makes chicken soup on Sundays and sends some across the landing in a jar. One week her hand slipped and the juice of a whole lemon went in. She brought it over anyway, with an apology written on the lid.",
      "It was so sharp that it woke up everything else in the bowl. I told her so. The next week she made it the normal way, and it was good, and we both ate it a little sadly.",
      "She has tried to repeat the mistake many times. It is never right. She measures now, and the thing about a slip is that nobody measured it.",
    ],
  },
  {
    first: "You can hear a house being empty.",
    title: "Viewing",
    year: 2023,
    rest: [
      "We looked at eleven flats that summer. The agents talked about light and storage. I listened. In a home that people live in, sound lands on things: coats, bread, a chair pulled out. In an empty one it goes to the far wall and comes back to check who you are.",
      "The one we chose was the loudest of them all. For a week our voices followed us around. Then we put down a rug, and hung up our coats, and one evening I dropped a spoon and it made only the noise a spoon makes.",
    ],
  },
];

const words = (essay: Essay) => [essay.first, ...essay.rest].join(" ").split(/\s+/).length;

export function Writer() {
  const calm = useReducedMotion();
  const [open, setOpen] = useState<number | null>(null);
  const [size, setSize] = useState(1);
  const [reading, setReading] = useState<number | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      window.speechSynthesis?.cancel();
    };
  }, []);

  const listen = (index: number) => {
    window.speechSynthesis.cancel();
    if (reading === index) {
      setReading(null);
      return;
    }
    const speech = new SpeechSynthesisUtterance([ESSAYS[index].first, ...ESSAYS[index].rest].join(" "));
    speech.lang = "en-GB";
    speech.rate = 0.95;
    speech.onend = () => alive.current && setReading((now) => (now === index ? null : now));
    setReading(index);
    window.speechSynthesis.speak(speech);
  };

  return (
    <div className="font-[Literata,serif]">
      <header className="mx-auto grid max-w-[92rem] gap-6 px-5 pt-14 pb-14 sm:px-8 md:grid-cols-[1fr_24rem] md:items-end lg:pt-20 lg:pb-20">
        <T k="name" as="h1" className="block text-3xl font-medium tracking-[-0.02em] lg:text-4xl" />
        <T k="intro" as="p" className="text-xl leading-relaxed" />
      </header>

      <main>
        {ESSAYS.map((essay, i) => {
          const on = open === i;
          return (
            <article key={essay.title} className={cn("border-t border-current transition-colors duration-300", on && "bg-[var(--wash)]")}>
              <div className="mx-auto max-w-[92rem] px-5 sm:px-8">
                <h2>
                  <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : i)} className="group grid w-full gap-4 py-8 text-left md:grid-cols-[1fr_24rem] lg:py-11">
                    <span className={cn("max-w-[17ch] text-[clamp(2.2rem,6.2vw,6.6rem)] leading-[0.98] font-light tracking-[-0.045em] transition-colors duration-200 group-hover:text-[var(--accent)]", on && "text-[var(--accent)]")}>{essay.first}</span>
                    <span className="flex gap-6 self-end text-lg md:justify-between md:pb-3"><span><i>{essay.title}</i>, {essay.year}</span><span>{words(essay)} words</span></span>
                  </button>
                </h2>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: calm ? 0 : 0.42, ease: [0.2, 0.8, 0.2, 1] }} className="overflow-hidden">
                      <div className="grid gap-8 pb-16 md:grid-cols-[1fr_24rem]">
                        <div className="max-w-[36em] space-y-[1.1em] leading-[1.65]" style={{ fontSize: `${1.2 * size}rem` }}>
                          {essay.rest.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                        </div>
                        <div className="flex items-start gap-2 text-lg md:flex-col">
                          {"speechSynthesis" in window && <button type="button" onClick={() => listen(i)} className="h-11 border border-current px-5 hover:bg-[var(--accent)] hover:text-[var(--on-accent)]">{reading === i ? "Stop reading" : "Read it to me"}</button>}
                          <span className="flex" role="group" aria-label="Text size">
                            <button type="button" aria-label="Smaller text" onClick={() => setSize(Math.max(0.85, size - 0.15))} className="grid size-11 place-items-center border border-current text-base hover:bg-[var(--accent)] hover:text-[var(--on-accent)]">A</button>
                            <button type="button" aria-label="Larger text" onClick={() => setSize(Math.min(1.6, size + 0.15))} className="-ml-px grid size-11 place-items-center border border-current text-2xl hover:bg-[var(--accent)] hover:text-[var(--on-accent)]">A</button>
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </article>
          );
        })}
        <Books />
        <Editing />
        <Dates />
      </main>

      <footer>
        <div className="mx-auto grid max-w-[92rem] gap-6 px-5 pt-16 pb-32 sm:px-8 md:grid-cols-[1fr_24rem] lg:pt-24">
          <T k="about" as="p" className="max-w-[30em] text-2xl leading-relaxed lg:text-3xl" />
          <p className="self-end text-xl"><Mail className="text-[var(--accent)] underline underline-offset-4" /></p>
        </div>
      </footer>
    </div>
  );
}
