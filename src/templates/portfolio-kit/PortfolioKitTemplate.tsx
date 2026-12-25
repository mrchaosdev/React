import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useSearchParams } from "react-router-dom";
import { Check, Copy, Pencil, RotateCcw } from "lucide-react";
import { TemplatePage } from "../shared/TemplatePage";
import { cn } from "@/lib/cn";
import { Architect } from "./Architect";
import { Designer } from "./Designer";
import { Developer } from "./Developer";
import { Filmmaker } from "./Filmmaker";
import { KitContext, type Kit } from "./kit";
import { Modeller } from "./Modeller";
import { Musician } from "./Musician";
import { JOBS, PEOPLE, type Job, type Page } from "./people";
import { Photographer } from "./Photographer";
import { Writer } from "./Writer";

const SAVED = "portfolio-kit";
const read = (): Record<Job, Page> => {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED) ?? "{}") as Partial<Record<Job, Page>>;
    return Object.fromEntries(JOBS.map(({ id }) => [id, { ...PEOPLE[id], ...saved[id], text: { ...PEOPLE[id].text, ...saved[id]?.text } }])) as Record<Job, Page>;
  } catch {
    return PEOPLE;
  }
};

/** Black or white, whichever is easier to read on the colour. */
const on = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => (Number.parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? "#0e0f11" : "#ffffff";
};

const CSS = `
@keyframes pk-pop { from { opacity: 0; transform: translateY(18px) scale(.98) } }
::view-transition-old(pk-page) { animation: none; z-index: 0 }
::view-transition-new(pk-page) { animation: pk-wipe .55s cubic-bezier(.7,0,.2,1); z-index: 1 }
@keyframes pk-wipe { from { clip-path: inset(0 0 100% 0) } to { clip-path: inset(0) } }
@keyframes pk-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
@media (prefers-reduced-motion: reduce) { ::view-transition-new(pk-page) { animation: none } }`;

export default function PortfolioKitTemplate() {
  const [params, setParams] = useSearchParams();
  const job = JOBS.find((item) => item.id === params.get("as"))?.id ?? "designer";
  const [pages, setPages] = useState(read);
  const [editing, setEditing] = useState(false);
  const [round, setRound] = useState(0);
  const [copied, setCopied] = useState(false);
  const page = pages[job];
  const ink = on(page.paper);
  const tabs = useRef<HTMLDivElement>(null);

  // on a phone the row of jobs is wider than the screen
  useEffect(() => {
    const tab = tabs.current!.querySelector<HTMLElement>("[aria-selected=true]")!;
    tabs.current!.scrollLeft = tab.offsetLeft - (tabs.current!.clientWidth - tab.offsetWidth) / 2;
  }, [job]);

  const save = useCallback((change: (page: Page) => Page) => {
    setCopied(false);
    setPages((all) => {
      const next = { ...all, [job]: change(all[job]) };
      try {
        localStorage.setItem(SAVED, JSON.stringify(next));
      } catch {
        // storage can be blocked; the changes still hold until the page closes
      }
      return next;
    });
  }, [job]);

  const go = (id: Job) => {
    if (id === job) return;
    const move = () => {
      setParams(id === "designer" ? {} : { as: id }, { replace: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    if (document.startViewTransition) document.startViewTransition(() => flushSync(move));
    else move();
  };

  const kit = useMemo<Kit>(() => ({ text: page.text, editing, round, write: (key, value) => value !== page.text[key] && save((now) => ({ ...now, text: { ...now.text, [key]: value } })) }), [editing, page.text, round, save]);
  const copy = () => navigator.clipboard.writeText(JSON.stringify({ [job]: page }, null, 2)).then(() => setCopied(true), () => setCopied(false));

  return (
    <TemplatePage
      name="Portfolio Kit"
      fonts={["Archivo+Narrow:wght@500..700", "Big+Shoulders+Display:wght@900", "Familjen+Grotesk:wght@400..700", "Martian+Mono:wght@400", "Schibsted+Grotesk:wght@400..700", "Literata:ital,opsz,wght@0,7..72,300..500;1,7..72,400", "Sora:wght@400..600", "Antonio:wght@700", "Hanken+Grotesk:wght@400..700", "Bowlby+One", "Albert+Sans:wght@400..600"]}
      scheme={ink === "#ffffff" ? "dark" : "light"}
      theme={{
        "--background": page.paper,
        "--foreground": ink,
        "--ink": ink,
        "--accent": page.accent,
        "--on-accent": on(page.accent),
        "--border": `color-mix(in oklab, ${ink} 28%, transparent)`,
        "--wash": `color-mix(in oklab, ${ink} 6%, transparent)`,
        "--sheet": `color-mix(in oklab, ${page.paper} 55%, ${ink === "#ffffff" ? "#444" : "#fff"})`,
      }}
    >
      <style>{CSS}</style>
      <div className="sticky top-0 z-50 flex h-14 items-center gap-3 bg-[#0e0f11] pr-2 pl-5 font-[Schibsted_Grotesk,sans-serif] text-sm text-white sm:pl-8">
        <div ref={tabs} role="tablist" aria-label="Kind of portfolio" className="relative -ml-3 flex h-full min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
          {JOBS.map((item) => (
            <button key={item.id} type="button" role="tab" aria-selected={item.id === job} onClick={() => go(item.id)} className={cn("h-full shrink-0 px-3 font-semibold transition-colors sm:px-4", item.id === job ? "bg-white text-black" : "text-white/80 hover:text-white")}>{item.label}</button>
          ))}
        </div>
        {editing && (
          <div className="flex shrink-0 items-center gap-1 max-md:fixed max-md:inset-x-0 max-md:top-14 max-md:justify-center max-md:bg-[#0e0f11] max-md:py-2">
            {([["paper", "Background"], ["accent", "Accent"]] as const).map(([key, label]) => (
              <label key={key} className="flex h-10 cursor-pointer items-center gap-2 px-2">
                <input type="color" value={page[key]} onChange={(event) => save((now) => ({ ...now, [key]: event.target.value }))} className="size-7 cursor-pointer border-0 bg-transparent p-0" />{label}
              </label>
            ))}
            <button type="button" onClick={() => { save(() => PEOPLE[job]); setRound(round + 1); }} aria-label="Put the sample text back" title="Put the sample text back" className="grid size-10 place-items-center hover:bg-white/15"><RotateCcw className="size-4" /></button>
            <button type="button" onClick={copy} className="flex h-10 items-center gap-2 px-3 hover:bg-white/15">{copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? "Copied" : "Copy settings"}</button>
          </div>
        )}
        <button type="button" aria-pressed={editing} onClick={() => setEditing(!editing)} className="flex h-10 shrink-0 items-center gap-2 bg-white/15 px-4 font-semibold hover:bg-white/25 aria-pressed:bg-[#ffcb1f] aria-pressed:text-black">
          <Pencil className="size-4" /><span className="max-sm:sr-only">{editing ? "Done" : "Edit this page"}</span>
        </button>
      </div>
      <div style={{ viewTransitionName: "pk-page" }} className="bg-[var(--background)]">
        <KitContext value={kit}>
          {job === "designer" && <Designer />}
          {job === "developer" && <Developer />}
          {job === "photographer" && <Photographer />}
          {job === "writer" && <Writer />}
          {job === "modeller" && <Modeller accent={page.accent} />}
          {job === "filmmaker" && <Filmmaker />}
          {job === "musician" && <Musician />}
          {job === "architect" && <Architect accent={page.accent} />}
        </KitContext>
      </div>
    </TemplatePage>
  );
}
