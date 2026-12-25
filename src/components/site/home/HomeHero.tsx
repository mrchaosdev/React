import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { themePresets } from "@/config/site";
import { useThemeContext } from "@/app/providers";
import { readToken } from "@/lib/colors";
import { counts } from "@/registry/components";
import { templates } from "@/registry/templates";
import { Container } from "@/components/ui/container/Container";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const PanelScene = lazy(() => import("./PanelScene").then((module) => ({ default: module.PanelScene })));

/** What the little screen says for each colour set. Eight letters at most. */
const SPELLED: Record<string, string> = { default: "CHAOS UI", web3: "WEB3", cyber: "CYBER", terminal: "TERMINAL", "ai-saas": "AI SAAS", neon: "NEON", monochrome: "MONO", luxury: "LUXURY" };

/** The site's own controls, as an object: the knob recolours it, the rocker flips the mode, the keys go places. */
export function HomeHero() {
  const { mode, preset, setPreset, toggleMode } = useThemeContext();
  const reduced = useReducedMotion();
  const navigate = useNavigate();
  const [accent, setAccent] = useState("#fbdd74");
  const [word, setWord] = useState("CHAOS UI");
  const first = useRef(true);
  const stop = Math.max(0, themePresets.findIndex((item) => item.id === preset));

  // the tokens change on <html>, in an effect further up, so read them a frame later
  useEffect(() => {
    const frame = requestAnimationFrame(() => setAccent(readToken("--primary", "#fbdd74")));
    return () => cancelAnimationFrame(frame);
  }, [mode, preset]);

  const say = (next: string) => setWord(next);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const back = window.setTimeout(() => setWord("CHAOS UI"), 2600);
    return () => window.clearTimeout(back);
  }, [word]);

  return (
    <section className="overflow-hidden bg-[var(--primary)] text-[var(--on-primary)] transition-colors duration-500">
      <Container>
        <div className="grid items-center lg:min-h-[calc(100svh-3.5rem)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div className="relative z-10 pt-10 lg:py-14">
            <h1 className="font-display text-[clamp(3rem,6vw,8rem)] text-balance leading-[0.92] font-extrabold tracking-[-0.03em]">
              React components you can press
            </h1>
            <p className="mt-6 max-w-md text-lg leading-snug sm:text-xl">
              {counts.total} components and {templates.length} full pages. Copy the source and it is yours. Turn the knob to recolour this site.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 text-base font-semibold">
              <Link to="/components" className="rounded-[var(--radius-md)] bg-[#141316] px-6 py-3.5 text-white transition-transform active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-current">
                Browse components
              </Link>
              <Link to="/templates" className="rounded-[var(--radius-md)] border-2 border-current px-6 py-3 transition-transform active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-current">
                See the pages
              </Link>
            </div>
          </div>
          {/* everything here is also in the header, which is how a keyboard reaches it */}
          <div
            role="img"
            aria-label="A control panel with a colour knob, a light and dark switch, and keys for search, components and templates"
            className="h-[min(78vw,30rem)] max-lg:-mx-3 lg:-mr-10 lg:-ml-20 lg:h-[min(46rem,calc(100svh-5rem))] xl:-mr-16"
          >
            <Suspense fallback={null}>
              <PanelScene
                dark={mode === "dark"}
                accent={accent}
                stop={stop}
                stops={themePresets.length}
                word={word}
                reduced={reduced}
                onStop={(next) => {
                  setPreset(themePresets[next].id);
                  say(SPELLED[themePresets[next].id]);
                }}
                onRocker={() => {
                  toggleMode();
                  say(mode === "dark" ? "LIGHT" : "DARK");
                }}
                onKey={(key) => {
                  if (key === "Search") window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
                  else navigate(key === "Components" ? "/components" : "/templates");
                }}
              />
            </Suspense>
          </div>
        </div>
      </Container>
    </section>
  );
}
