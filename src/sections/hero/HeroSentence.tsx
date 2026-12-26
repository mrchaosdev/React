import { Fragment, useState } from "react";
import { cn } from "@/lib/cn";

/** `focus` is the object-position of the crop, `zoom` enlarges a small subject, `after` is punctuation that hugs the picture. */
type Piece = string | { image: string; alt: string; focus?: string; zoom?: number; after?: string };
export type HeroSentenceProps = { pieces?: Piece[]; note?: string; cta?: string; href?: string };

const photo = (name: string) => `/images/photos/${name}.webp`;
const PIECES: Piece[] = [
  "We walk your dog", { image: photo("black-dog"), alt: "A black dog looking up from a wooden floor", focus: "68% 38%", after: "," },
  "pick up your bike", { image: photo("green-bicycle"), alt: "A green bicycle against a wooden wall", focus: "95% 92%", zoom: 1.35 },
  "and leave a coffee", { image: photo("coffee-red"), alt: "A coffee on a red table" },
  "on the step.",
];

/** One sentence that fills the screen, with the pictures standing in line like words. Press one to open it up. */
export function HeroSentence({
  pieces = PIECES,
  note = "Good Neighbour is four people and a van. You pay by the hour, and the first one is free.",
  cta = "Ask for a hand",
  href = "#ask",
}: HeroSentenceProps) {
  const [open, setOpen] = useState(1);
  return (
    <section className="flex min-h-[45rem] flex-col justify-between gap-14 bg-[#d8ccff] px-5 py-10 font-[Funnel_Display,sans-serif] text-[#211447] sm:px-10 sm:py-12 lg:min-h-svh">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400..800&display=swap" precedence="default" />
      <h1 className="text-[clamp(2.7rem,8.6vw,9.4rem)] leading-[1.04] font-semibold tracking-[-0.055em]">
        {pieces.map((piece, index) =>
          typeof piece === "string" ? (
            <Fragment key={index}>{piece} </Fragment>
          ) : (
            <Fragment key={index}>
              <button
                type="button"
                aria-label={`${piece.alt}. ${open === index ? "Open" : "Show more"}`}
                aria-pressed={open === index}
                onClick={() => setOpen(index)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(index)}
                className={cn(
                  "inline-block h-[0.8em] overflow-hidden rounded-[0.24em] align-[-0.08em] transition-[width] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#211447] motion-reduce:transition-none",
                  open === index ? "w-[2.3em]" : "w-[0.95em]",
                )}
              >
                <img src={piece.image} alt="" className="size-full object-cover" style={{ objectPosition: piece.focus, transform: piece.zoom ? `scale(${piece.zoom})` : undefined, transformOrigin: "66% 55%" }} />
              </button>{piece.after}{" "}
            </Fragment>
          ),
        )}
      </h1>
      <div className="flex flex-wrap items-end justify-between gap-8">
        <p className="max-w-[34ch] text-2xl leading-snug">{note}</p>
        <a href={href} className="border-b-4 border-current pb-1 text-3xl font-semibold tracking-tight hover:border-[#ff5c35] focus-visible:outline-3 focus-visible:outline-offset-6 sm:text-4xl">{cta}</a>
      </div>
    </section>
  );
}

export default HeroSentence;
