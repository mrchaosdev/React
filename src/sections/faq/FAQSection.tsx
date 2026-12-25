import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { Container } from "@/components/ui/container/Container";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type FAQItem = { question: string; answer: string };

const DEFAULT_ITEMS: FAQItem[] = [
  {
    question: "Is this a component library I install?",
    answer:
      "No. It is a source library — you copy the folder into your project and own the code from that point on. No versioned package to fight with.",
  },
  {
    question: "Why not just use one of the big animation kits?",
    answer:
      "Because most of them bundle an engine you do not need for the effect you want. Here a hover glow stays CSS, and only a globe is allowed to pull in WebGL.",
  },
  {
    question: "Does it respect reduced motion?",
    answer:
      "Every registry entry declares whether it does, and the ones that animate check the media query before they move anything.",
  },
  {
    question: "What about mobile?",
    answer:
      "Each component states full, reduced or disabled for mobile. Cursor effects turn themselves off on touch instead of running an idle RAF loop.",
  },
];

/** Accordion with height animation. One item open at a time; heading sits beside the list. */
export function FAQSection({ items = DEFAULT_ITEMS }: { items?: FAQItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();
  const reduced = useReducedMotion();

  return (
    <section id="faq" className="w-full py-10 md:py-16">
      <Container className="grid gap-8 md:grid-cols-[1fr_2fr] md:gap-12">
        <h2 className="font-display text-4xl font-bold tracking-tight text-balance break-words md:sticky md:top-24 md:self-start">
          Questions
        </h2>
        <div className="min-w-0 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {items.map((item, index) => {
            const isOpen = open === index;
            return (
              <div key={item.question}>
                <h3>
                  <button
                    type="button"
                    id={`${id}-q${index}`}
                    onClick={() => setOpen(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? `${id}-a${index}` : undefined}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left hover:text-[var(--primary)]"
                  >
                    <span className="min-w-0 font-medium break-words">{item.question}</span>
                    <Plus
                      aria-hidden
                      className={cn(
                        "size-4 shrink-0 text-[var(--muted)] transition-transform duration-[var(--dur-base)]",
                        isOpen && "rotate-45 text-[var(--primary)]",
                      )}
                    />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={`${id}-a${index}`}
                      role="region"
                      aria-labelledby={`${id}-q${index}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.22, ease: [0.23, 1, 0.32, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 max-w-2xl leading-relaxed break-words text-[var(--muted)]">{item.answer}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export default FAQSection;
