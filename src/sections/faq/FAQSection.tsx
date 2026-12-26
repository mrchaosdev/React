import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type FAQItem = { question: string; answer: string };
export type FAQSectionProps = { title?: string; items?: FAQItem[] };

const ITEMS: FAQItem[] = [
  { question: "Do you cut children’s hair?", answer: "Yes, from the first haircut on. We have a chair shaped like a fire engine and a jar of biscuits." },
  { question: "Can I just turn up?", answer: "Before eleven, usually. After that it is safer to send a message and ask how long the wait is." },
  { question: "What if I hate it?", answer: "Tell us within a week and we fix it for free. It happens about twice a year and we do not sulk." },
  { question: "Do you take cards?", answer: "Cards, cash and, once, a very good cheese." },
  { question: "Is there somewhere to park?", answer: "Behind the bakery, free for an hour. Tell the baker you are with us." },
];

/** Questions as a text conversation. Press one to send it, and the shop writes back. */
export function FAQSection({ title = "Ask Gino’s Barber Shop", items = ITEMS }: FAQSectionProps) {
  const [asked, setAsked] = useState([0]);
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!typing) return;
    const wait = setTimeout(() => setTyping(false), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900);
    return () => clearTimeout(wait);
  }, [typing]);
  useEffect(() => {
    const box = end.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [asked, typing]);
  const left = items.map((_, index) => index).filter((index) => !asked.includes(index));
  const bubble = "w-fit max-w-[88%] rounded-[1.7rem] px-6 py-4 text-xl leading-snug sm:max-w-[34rem] sm:text-2xl";

  return (
    <section className="flex min-h-[45rem] flex-col bg-[#ffc8a8] px-4 py-10 font-[Varela_Round,sans-serif] text-[#3a1220] sm:px-10">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Varela+Round&display=swap" precedence="default" />
      <h2 className="text-center text-3xl sm:text-4xl">{title}</h2>
      <div aria-live="polite" className="mx-auto mt-8 flex h-[27rem] w-full max-w-4xl flex-col overflow-y-auto pb-4" tabIndex={0} role="log" aria-label="Conversation">
        <div className="mt-auto space-y-3">
          {asked.map((index, order) => (
            <div key={index} className="space-y-3">
              <p className={cn(bubble, "ml-auto rounded-br-md bg-[#7a1f3d] text-white")}>{items[index].question}</p>
              {typing && order === asked.length - 1 ? (
                <p className={cn(bubble, "flex h-[4.1rem] items-center gap-2 rounded-bl-md bg-white")}>
                  <span className="sr-only">Writing</span>
                  {[0, 1, 2].map((dot) => <i key={dot} className="size-3 animate-bounce rounded-full bg-[#c98a9c]" style={{ animationDelay: `${dot * 120}ms` }} />)}
                </p>
              ) : <p className={cn(bubble, "rounded-bl-md bg-white")}>{items[index].answer}</p>}
            </div>
          ))}
        </div>
        <div ref={end} />
      </div>
      <div className="mx-auto mt-6 flex min-h-32 w-full max-w-4xl flex-wrap content-start justify-end gap-2.5">
        {left.map((index) => (
          <button key={index} type="button" disabled={typing} onClick={() => { setAsked([...asked, index]); setTyping(true); }} className="min-h-12 rounded-full border-2 border-[#7a1f3d] px-5 py-2.5 text-lg text-[#7a1f3d] hover:bg-[#7a1f3d] hover:text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#7a1f3d]">{items[index].question}</button>
        ))}
        {left.length ? null : <p className="text-lg">That was everything. For the rest, ring 01632 960 233.</p>}
      </div>
    </section>
  );
}

export default FAQSection;
