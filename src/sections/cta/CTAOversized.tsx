import { useEffect, useRef } from "react";

export type CTAOversizedProps = {
  /** Four to eight letters fill the screen best. */
  word?: string;
  description?: string;
  href?: string;
};

/** One word across the whole screen. Letters fatten under the pointer and their neighbours make room. */
export function CTAOversized({ word = "DANCE", description = "Beginners, Tuesdays at seven. Bring shoes you can slide in.", href = "#book" }: CTAOversizedProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const link = ref.current!;
    const letters = [...link.querySelectorAll<HTMLElement>("[data-letter]")];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let goal = 0.3;
    let at = 0.3;
    let held = false;
    let seen = false;
    const draw = (time: number) => {
      if (!held && !still) goal = 0.5 + Math.sin(time / 1500) * 0.42;
      at += (goal - at) * 0.1;
      letters.forEach((letter, index) => {
        const far = Math.abs((index + 0.5) / letters.length - at);
        const near = Math.exp(-((far * 3.1) ** 2));
        letter.style.flexGrow = String(0.35 + near * 1.9);
        letter.style.fontVariationSettings = `"wdth" ${25 + near * 126}, "wght" ${280 + near * 720}`;
      });
      if (seen && !still) raf = requestAnimationFrame(draw);
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (seen) raf = requestAnimationFrame(draw);
    });
    watch.observe(link);
    const move = (event: PointerEvent) => {
      held = true;
      const box = link.getBoundingClientRect();
      goal = (event.clientX - box.left) / box.width;
    };
    const leave = () => {
      held = false;
    };
    link.addEventListener("pointermove", move);
    link.addEventListener("pointerleave", leave);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(raf);
      link.removeEventListener("pointermove", move);
      link.removeEventListener("pointerleave", leave);
    };
  }, [word]);

  return (
    <section className="@container bg-[#ff3d8b] font-[Roboto_Flex,sans-serif] text-[#2a0014]">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wdth,wght@8..144,25..151,100..1000&display=swap" precedence="default" />
      <a ref={ref} href={href} className="flex min-h-[45rem] flex-col justify-between overflow-hidden px-4 pt-4 pb-8 focus-visible:outline-6 focus-visible:-outline-offset-8 focus-visible:outline-current sm:px-8">
        <h2 aria-label={word} className="flex flex-1 items-center text-[min(46cqw,33rem)] leading-[0.8]">
          {[...word].map((letter, index) => <span key={index} data-letter aria-hidden className="block min-w-0 basis-0 text-center" style={{ flexGrow: 1 }}>{letter}</span>)}
        </h2>
        <span className="flex flex-wrap items-end justify-between gap-6 text-2xl leading-tight font-medium sm:text-3xl">
          <span className="max-w-[26ch]">{description}</span>
          <span className="underline decoration-3 underline-offset-8">Save me a place</span>
        </span>
      </a>
    </section>
  );
}

export default CTAOversized;
