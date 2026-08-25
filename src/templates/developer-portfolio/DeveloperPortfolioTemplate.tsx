import { useEffect } from "react";
import { ArrowRight, Code2, Github, Mail, MapPin, Sparkles } from "lucide-react";
import { TemplateChrome } from "@/components/site/TemplateChrome";
import { FloatingNavbar } from "@/sections/navbar/FloatingNavbar";
import { Aurora } from "@/components/backgrounds/aurora/Aurora";
import { GridBackground } from "@/components/backgrounds/grid-background/GridBackground";
import { GradientText } from "@/components/text/gradient-text/GradientText";
import { ScrambleText } from "@/components/text/scramble-text/ScrambleText";
import { Reveal } from "@/components/scroll/reveal/Reveal";
import { Spotlight } from "@/components/effects/spotlight/Spotlight";
import { Magnetic } from "@/components/effects/magnetic/Magnetic";
import { BorderBeam } from "@/components/effects/border-beam/BorderBeam";
import { Button } from "@/components/ui/button/Button";
import { Badge } from "@/components/ui/badge/Badge";
import { Container } from "@/components/ui/container/Container";
import { FooterMinimal } from "@/sections/footer/FooterMinimal";

const skills = ["React", "TypeScript", "Motion", "GSAP", "Three.js", "Tailwind", "Design System", "Performance"];

const projects = [
  {
    name: "Chaos UI",
    type: "Component Library",
    description: "A private frontend system for effects, sections, source previews and reusable templates.",
  },
  {
    name: "Nova Landing",
    type: "Web3 Interface",
    description: "A launch page with animated backgrounds, stats, bento features and conversion-focused sections.",
  },
  {
    name: "Vector App",
    type: "AI SaaS",
    description: "A clean SaaS landing page composed from reusable sections and token-driven visual primitives.",
  },
];

const timeline = [
  { year: "2026", title: "Building Chaos UI", body: "Turning repeatable frontend patterns into a personal library." },
  { year: "2025", title: "Motion-heavy interfaces", body: "Focused on animation systems, landing pages and interaction polish." },
  { year: "2024", title: "Frontend foundations", body: "React, TypeScript, design tokens, responsive UI and performance." },
];

export function DeveloperPortfolioTemplate() {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.getAttribute("data-preset");
    root.setAttribute("data-preset", "terminal");
    return () => {
      if (previous) root.setAttribute("data-preset", previous);
      else root.removeAttribute("data-preset");
    };
  }, []);

  return (
    <div id="top" className="min-h-screen bg-[var(--background)]">
      <TemplateChrome name="Developer Portfolio" />
      <FloatingNavbar
        brand="Chao.dev"
        cta="Contact"
        links={[
          { label: "Work", href: "#work" },
          { label: "Skills", href: "#skills" },
          { label: "Timeline", href: "#timeline" },
        ]}
      />

      <section className="relative isolate overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-28">
        <Aurora intensity={0.42} speed={20} />
        <GridBackground size={52} color="color-mix(in oklab, var(--foreground) 6%, transparent)" />
        <Container className="relative">
          <div className="grid gap-10 lg:grid-cols-[1fr_360px] lg:items-end">
            <div>
              <Reveal direction="down" distance={12}>
                <Badge variant="primary" dot pulse className="mb-6">
                  <Sparkles className="size-3" /> Available for frontend work
                </Badge>
              </Reveal>
              <h1 className="max-w-4xl text-5xl leading-[0.98] font-black tracking-[-0.06em] text-balance sm:text-7xl">
                Frontend developer building <GradientText>animated product interfaces</GradientText>
              </h1>
              <p className="mt-7 max-w-2xl text-base leading-8 text-[var(--muted)] sm:text-xl">
                I design and ship React interfaces with strong visual direction, reusable component systems and motion that feels intentional.
              </p>
              <div className="mt-9 flex flex-wrap gap-4">
                <Magnetic>
                  <Button size="lg" variant="gradient" className="rounded-full px-7">
                    View work
                    <ArrowRight />
                  </Button>
                </Magnetic>
                <Magnetic strength={0.25}>
                  <Button size="lg" variant="outline" className="rounded-full px-7 backdrop-blur-xl">
                    <Mail /> Contact me
                  </Button>
                </Magnetic>
              </div>
            </div>

            <Reveal delay={0.18} direction="left">
              <div className="relative rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[color-mix(in_oklab,var(--surface)_78%,transparent)] p-4 shadow-[var(--shadow-md)] backdrop-blur-2xl">
                <BorderBeam duration={9} />
                <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--background)] p-5">
                  <div className="flex items-center gap-3">
                    <div className="grid size-14 place-items-center rounded-2xl bg-[linear-gradient(135deg,var(--primary),var(--secondary))] text-xl font-black text-white">C</div>
                    <div>
                      <p className="font-semibold">Chao Nguyen</p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--muted)]"><MapPin className="size-3" /> Vietnam / Remote</p>
                    </div>
                  </div>
                  <div className="mt-6 rounded-[var(--radius-md)] bg-[var(--surface)] p-4 font-mono text-xs leading-7 text-[var(--muted)]">
                    <p><span className="text-[var(--primary)]">const</span> focus = [</p>
                    <p>  "motion", "systems", "polish"</p>
                    <p>]</p>
                  </div>
                  <div className="mt-5 flex gap-2">
                    <Button size="sm" variant="secondary" className="flex-1"><Github /> GitHub</Button>
                    <Button size="sm" variant="secondary" className="flex-1"><Code2 /> Resume</Button>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section id="skills" className="py-16 sm:py-24">
        <Container>
          <div className="mb-10 flex flex-col gap-3 text-center">
            <p className="font-mono text-xs tracking-[0.18em] text-[var(--primary)] uppercase">Skills</p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Stack for modern frontend work</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {skills.map((skill, index) => (
              <Reveal key={skill} delay={index * 0.035}>
                <Spotlight>
                  <div className="p-5">
                    <p className="font-semibold">{skill}</p>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">Reusable, responsive and token-driven.</p>
                  </div>
                </Spotlight>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section id="work" className="py-16 sm:py-24">
        <Container>
          <div className="mb-10 flex flex-col gap-3">
            <p className="font-mono text-xs tracking-[0.18em] text-[var(--primary)] uppercase">Selected work</p>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Projects with reusable systems behind them</h2>
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            {projects.map((project, index) => (
              <Reveal key={project.name} delay={index * 0.07}>
                <div className="group h-full rounded-[var(--radius-xl)] border border-[var(--border)] bg-[linear-gradient(180deg,var(--surface),color-mix(in_oklab,var(--surface-2)_78%,transparent))] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--primary)] hover:shadow-[0_24px_70px_-34px_var(--primary)]">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[var(--primary)] uppercase">{project.type}</p>
                  <h3 className="mt-4 text-xl font-semibold tracking-tight">{project.name}</h3>
                  <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{project.description}</p>
                  <span className="mt-8 inline-flex items-center gap-2 text-sm text-[var(--foreground)] transition-colors group-hover:text-[var(--primary)]">
                    Case study <ArrowRight className="size-4" />
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section id="timeline" className="py-16 sm:py-24">
        <Container size="md">
          <div className="mb-10 text-center">
            <p className="font-mono text-xs tracking-[0.18em] text-[var(--primary)] uppercase">Timeline</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"><ScrambleText text="Built through iteration" /></h2>
          </div>
          <div className="space-y-4">
            {timeline.map((item) => (
              <div key={item.year} className="grid gap-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 sm:grid-cols-[90px_1fr]">
                <p className="font-mono text-sm text-[var(--primary)]">{item.year}</p>
                <div>
                  <h3 className="font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-20 sm:py-28">
        <Container>
          <div className="rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center sm:px-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">Need a frontend that feels sharp?</h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[var(--muted)] sm:text-base">Send the brief, product idea or landing page goal. I will turn it into a focused interface with reusable pieces.</p>
            <div className="mt-8 flex justify-center">
              <Button size="lg" variant="gradient" className="rounded-full px-7">Start a project <ArrowRight /></Button>
            </div>
          </div>
        </Container>
      </section>

      <FooterMinimal brand="Chao.dev" note="Frontend systems, motion and product polish." />
    </div>
  );
}

export default DeveloperPortfolioTemplate;
