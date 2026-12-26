import { useEffect, useRef } from "react";

export type HeroAuroraProps = { title?: string; description?: string; cta?: string; href?: string };

/** Curtains of light on a canvas: one tall gradient, stretched to a different height in every column. */
function Curtains() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const pen = canvas.getContext("2d");
    if (!pen) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const strips = [["#c8ff9e", "#2fe6a0"], ["#7df7e6", "#1fa8b8"], ["#ff9ed2", "#7a4fd0"]].map(([low, high]) => {
      const strip = document.createElement("canvas");
      strip.width = 1;
      strip.height = 256;
      const paint = strip.getContext("2d")!;
      const fade = paint.createLinearGradient(0, 0, 0, 256);
      fade.addColorStop(0, `${high}00`);
      fade.addColorStop(0.55, `${high}66`);
      fade.addColorStop(0.93, low);
      fade.addColorStop(1, `${low}00`);
      paint.fillStyle = fade;
      paint.fillRect(0, 0, 1, 256);
      return strip;
    });
    let raf = 0;
    let pull = 0.5;
    let eased = 0.5;
    const draw = (time: number) => {
      const w = (canvas.width = Math.round(canvas.clientWidth / 2));
      const h = (canvas.height = Math.round(canvas.clientHeight / 2));
      eased += (pull - eased) * 0.03;
      const t = still ? 40 : time / 1000;
      pen.globalCompositeOperation = "lighter";
      for (let layer = 0; layer < 3; layer++) {
        for (let x = 0; x < w; x += 2) {
          const u = x / w;
          const fold = Math.sin(u * (5 + layer * 2) + t * 0.13 + layer * 2) + Math.sin(u * 13 - t * 0.19 + layer) * 0.4;
          const ray = 0.55 + 0.45 * Math.sin(u * (90 + layer * 37) + Math.sin(u * 21 + t * 0.4) * 3 + t * 0.5);
          const near = Math.exp(-(((u - eased) * 2.6) ** 2));
          const foot = h * (0.5 + layer * 0.055 + fold * 0.085);
          const tall = h * (0.24 + 0.2 * near + 0.14 * ray);
          pen.globalAlpha = (0.14 + 0.34 * ray) * (0.45 + 0.75 * near) * [1, 0.7, 0.55][layer];
          pen.drawImage(strips[layer], x, foot - tall, 2, tall);
        }
      }
      if (!still && visible) raf = requestAnimationFrame(draw);
    };
    let visible = false;
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    watch.observe(canvas);
    const move = (event: PointerEvent) => {
      pull = event.clientX / window.innerWidth;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      watch.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="absolute inset-0 -z-20 size-full" />;
}

/** Northern lights that lean towards the pointer, over a dark ridge with one lit cabin. */
export function HeroAurora({
  title = "Sleep where the sky does the talking",
  description = "Six cabins above the tree line, with a glass roof over every bed. We ring your room when the lights begin.",
  cta = "See free nights",
  href = "#nights",
}: HeroAuroraProps) {
  return (
    <section className="relative isolate flex min-h-[45rem] flex-col justify-end overflow-hidden bg-[linear-gradient(#04101f,#0a2a3a_70%)] text-[#effcf4] lg:min-h-svh">
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Young+Serif&family=Mulish:wght@500;700&display=swap" precedence="default" />
      <Curtains />
      <svg aria-hidden viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 -z-10 h-[58%] w-full">
        <path d="M0 190 170 96 300 168 470 40 640 170 800 92 990 200 1180 78 1330 150 1440 110V420H0Z" fill="#0b2431" />
        <path d="M0 268Q220 190 460 250T900 232 1440 214V420H0Z" fill="#051420" />
        <g transform="translate(1090 178)">
          <path d="M-16 46 40 0 96 46Z" fill="#020a11" />
          <path d="M-4 44H84V84H-4Z" fill="#081b26" />
          <path d="M12 54H34V72H12ZM46 54H68V72H46Z" fill="#ffd27a" />
          <path d="M40 4 74 32H40Z" fill="#ffd27a" opacity=".55" />
        </g>
      </svg>
      <div className="px-5 pt-40 pb-14 font-[Mulish,sans-serif] sm:px-10 lg:pb-16">
        <h1 className="mx-auto max-w-[15ch] text-center font-[Young_Serif,serif] text-[clamp(2.9rem,7.6vw,7.4rem)] leading-[0.98] tracking-[-0.03em] text-balance">{title}</h1>
        <div className="mx-auto mt-9 flex max-w-3xl flex-wrap items-center justify-center gap-x-10 gap-y-6">
          <p className="max-w-md text-lg leading-relaxed">{description}</p>
          <a href={href} className="rounded-full bg-[#ffd27a] px-8 py-4 text-lg font-bold text-[#04101f] hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white">{cta}</a>
        </div>
      </div>
    </section>
  );
}

export default HeroAurora;
