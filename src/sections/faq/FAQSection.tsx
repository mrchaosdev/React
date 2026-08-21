import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { Reveal } from "@/components/scroll/reveal/Reveal";
import { Section } from "@/components/ui/section/Section";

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

/** Accordion with height animation. One item open at a time. */
export function FAQSection({ items = DEFAULT_ITEMS }: { items?: FAQItem[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Section
      id="faq"
      align="center"
      eyebrow="FAQ"
      title="The questions that actually get asked"
    >
      <div className="mx-auto max-w-2xl divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {items.map((item, index) => {
          const isOpen = open === index;
          return (
            <Reveal key={item.question} delay={index * 0.05}>
              <div>
                <button
                  onClick={() => setOpen(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-6 py-5 text-left"
                >
                  <span className="text-sm font-medium sm:text-base">
                    {item.question}
                  </span>
                  <Plus
                    className={cn(
                      "size-4 shrink-0 text-[var(--muted)] transition-transform duration-300",
                      isOpen && "rotate-45 text-[var(--primary)]",
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-sm leading-relaxed text-[var(--muted)]">
                        {item.answer}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}

export default FAQSection;
