import type { ReactNode } from "react";

type Logo = { name: string; color: string; ink: string; mark: ReactNode; font: string };
export type LogoCloudProps = { label?: string; logos?: Logo[] };

/** Invented companies, so nothing here implies a real one endorses you. Swap in logos you have permission to show. */
const LOGOS: Logo[] = [
  { name: "Marrow", color: "#f4442e", ink: "#ffe8d6", font: "Rammetto One", mark: <path d="M10 26a9 9 0 1 1 8-13L46 41a9 9 0 1 1 8 13 9 9 0 1 1-13-8L13 18a9 9 0 0 1-3 8Z" /> },
  { name: "tidewell", color: "#bfe3f2", ink: "#0c3c60", font: "Comfortaa", mark: <path d="M4 16q7-10 14 0t14 0 14 0 14 0M4 34q7-10 14 0t14 0 14 0 14 0M4 52q7-10 14 0t14 0 14 0 14 0" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" /> },
  { name: "NINE PINS", color: "#17131f", ink: "#f7d64a", font: "Monoton", mark: <path d="M32 2c8 0 9 8 6 15-2 5 8 14 8 27 0 9-3 16-6 18H24c-3-2-6-9-6-18 0-13 10-22 8-27-3-7-2-15 6-15Z" /> },
  { name: "Halfmoon", color: "#e6d7f5", ink: "#5a2a82", font: "Gloock", mark: <path d="M40 4a28 28 0 1 0 20 44A24 24 0 0 1 40 4Z" /> },
  { name: "OKTOPOD", color: "#ff9f1c", ink: "#3a1300", font: "Rubik Mono One", mark: <path d="M32 4c13 0 20 9 20 20 0 8 2 12 8 16-6 4-11 2-13-2 0 10 3 14 6 20-9 1-13-8-14-14-1 8-3 12-7 18-4-6-6-10-7-18-1 6-5 15-14 14 3-6 6-10 6-20-2 4-7 6-13 2 6-4 8-8 8-16C12 13 19 4 32 4Z" /> },
  { name: "Fern & Fold", color: "#1f6b4a", ink: "#d9f5c8", font: "Italiana", mark: <path d="M32 62C30 40 30 20 32 2c2 18 2 38 0 60ZM30 20C22 20 14 14 12 6c10 0 17 5 18 14ZM34 20c8 0 16-6 18-14-10 0-17 5-18 14ZM30 40C20 40 10 34 7 24c12 0 21 6 23 16ZM34 40c10 0 20-6 23-16-12 0-21 6-23 16Z" /> },
];

/** A wall of shop signs instead of a grey row: every company keeps its own colour and lettering. */
export function LogoCloud({ label = "Six companies buy their bread from us", logos = LOGOS }: LogoCloudProps) {
  const families = logos.map((logo) => `family=${logo.font.replace(/ /g, "+")}`).join("&");
  return (
    <section className="bg-white text-[#17131f]">
      <link rel="stylesheet" href={`https://fonts.googleapis.com/css2?${families}&family=Urbanist:wght@600&display=swap`} precedence="default" />
      <h2 className="px-5 py-8 text-center font-[Urbanist,sans-serif] text-2xl font-semibold tracking-tight sm:text-3xl">{label}</h2>
      <ul className="grid grid-cols-2 lg:grid-cols-3">
        {logos.map((logo) => (
          <li key={logo.name} style={{ background: logo.color, color: logo.ink }} className="group grid min-h-44 place-content-center justify-items-center gap-4 overflow-hidden p-5 sm:min-h-[18rem]">
            <svg viewBox="0 0 64 64" aria-hidden className="size-14 fill-current transition-transform duration-500 ease-[cubic-bezier(.3,1.6,.5,1)] group-hover:scale-125 group-hover:-rotate-12 motion-reduce:transition-none sm:size-24">{logo.mark}</svg>
            <span translate="no" style={{ fontFamily: `"${logo.font}", sans-serif` }} className="text-xl leading-none sm:text-4xl">{logo.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default LogoCloud;
