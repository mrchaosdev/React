import { useState } from "react";
import { cn } from "@/lib/cn";
import { DiffDemo, LimiterDemo, RouteDemo } from "./demos/Demos";
import diffCode from "./demos/diff.ts?raw";
import limiterCode from "./demos/limiter.ts?raw";
import routeCode from "./demos/route.ts?raw";
import { Mail, T } from "./kit";
import { Notes, Snippets, Tools } from "./more/DeveloperMore";

const PROJECTS = [
  { name: "Shortest way", what: "Plans a van’s route round closed roads. Draw walls, or drag A and B.", Demo: RouteDemo, file: "route.ts", code: routeCode },
  { name: "What changed", what: "Compares two versions of a text, word by word. Type in either box.", Demo: DiffDemo, file: "diff.ts", code: diffCode },
  { name: "Slow down", what: "Stops one busy client from taking a whole API. Hold the button.", Demo: LimiterDemo, file: "limiter.ts", code: limiterCode },
];

export function Developer() {
  const [open, setOpen] = useState(0);
  const [code, setCode] = useState(false);
  const project = PROJECTS[open];
  return (
    <div className="font-[Familjen_Grotesk,sans-serif]">
      <div className="lg:grid lg:h-[calc(100dvh-3.5rem)] lg:min-h-[42rem] lg:grid-cols-[minmax(20rem,27rem)_1fr]">
        <div className="flex flex-col justify-between gap-10 px-5 py-8 sm:px-8 lg:overflow-y-auto lg:py-9 lg:pr-6">
          <div>
            <T k="name" as="h1" className="block text-5xl leading-[0.95] font-bold tracking-[-0.03em] lg:text-6xl" />
            <T k="intro" as="p" className="mt-5 max-w-[38ch] text-lg leading-snug" />
          </div>
          <div role="tablist" aria-label="Projects" aria-orientation="vertical">
            {PROJECTS.map((item, i) => (
              <button key={item.name} type="button" role="tab" aria-selected={i === open} onClick={() => setOpen(i)} className={cn("block w-full border-t-2 border-current py-3.5 text-left transition-[padding,background-color,color] duration-200 last:border-b-2", i === open ? "bg-[var(--accent)] px-4 text-[var(--on-accent)]" : "hover:bg-[var(--sheet)] hover:px-4")}>
                <span className="block text-2xl font-bold">{item.name}</span>
                <span className="mt-0.5 block leading-snug">{item.what}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex h-[36rem] flex-col border-current px-5 pb-6 max-lg:border-y-2 sm:px-8 lg:h-auto lg:border-l-2 lg:pb-20">
          <div className="-mx-5 flex h-14 shrink-0 items-center justify-between border-b-2 border-current px-5 sm:-mx-8 sm:px-8">
            <h2 className="text-lg font-bold">{project.name}</h2>
            <div className="flex h-full" role="group" aria-label="View">
              {["Try it", "Read the code"].map((label, i) => (
                <button key={label} type="button" aria-pressed={code === (i === 1)} onClick={() => setCode(i === 1)} className="h-full px-4 font-semibold aria-pressed:bg-[var(--foreground)] aria-pressed:text-[var(--background)]">{label}</button>
              ))}
            </div>
          </div>
          <div className="min-h-0 flex-1 pt-5">
            {code ? (
              <pre tabIndex={0} aria-label={project.file} className="h-full overflow-auto font-[Martian_Mono,monospace] text-xs leading-[1.75] lg:text-[13px]">
                {project.code.trimEnd().split("\n").map((line, i) => (
                  <span key={i} className={cn("block", /^\s*(\/\/|\/\*|\*)/.test(line) && "text-[var(--accent)]")}><span aria-hidden="true" className="mr-5 inline-block w-6 text-right opacity-50 select-none">{i + 1}</span>{line || " "}</span>
                ))}
              </pre>
            ) : <project.Demo />}
          </div>
        </div>
      </div>

      <Snippets />
      <Notes />
      <Tools />
      <section className="border-t-2 border-current px-5 py-16 sm:px-8 lg:py-24">
        <h2 className="text-4xl font-bold tracking-[-0.02em] lg:text-5xl">Where I have worked</h2>
        <dl className="mt-10 max-w-5xl">
          {[1, 2, 3].map((n) => (
            <div key={n} className="grid gap-1 border-t-2 border-current py-5 text-xl md:grid-cols-[16rem_1fr] lg:text-2xl">
              <T k={`job${n}`} as="dt" className="font-bold" />
              <T k={`job${n}text`} as="dd" />
            </div>
          ))}
        </dl>
      </section>
      <section className="bg-[var(--accent)] px-5 pt-16 pb-32 text-[var(--on-accent)] sm:px-8 lg:pt-24">
        <T k="hire" as="h2" className="block text-[clamp(2.4rem,7vw,7rem)] leading-[0.95] font-bold tracking-[-0.04em] text-balance" />
        <p className="mt-6 text-2xl lg:text-4xl"><Mail className="underline decoration-2 underline-offset-8" /></p>
      </section>
    </div>
  );
}
