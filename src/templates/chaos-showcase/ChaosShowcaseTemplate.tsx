import { ArrowRight, Check, Code2, Layers3, MousePointer2, Sparkles, Zap } from "lucide-react";
import { TemplateChrome } from "@/components/site/TemplateChrome";
import { FloatingNavbar } from "@/sections/navbar/FloatingNavbar";
import { Container } from "@/components/ui/container/Container";
import { Button } from "@/components/ui/button/Button";
import { Badge } from "@/components/ui/badge/Badge";
import { Card3D } from "@/components/cards/card-3d/Card3D";
import { DepthCarousel } from "@/components/media/depth-carousel/DepthCarousel";
import { TrailCursor } from "@/components/cursor/trail-cursor/TrailCursor";
import { BeamSweep } from "@/components/effects/beam-sweep/BeamSweep";
import { PrismaticBorder } from "@/components/effects/prismatic-border/PrismaticBorder";
import { KineticGrid } from "@/components/effects/kinetic-grid/KineticGrid";
import { Reveal } from "@/components/scroll/reveal/Reveal";
import { FooterMinimal } from "@/sections/footer/FooterMinimal";

const features = [
  { icon: MousePointer2, title: "Cursor-ready", body: "Interactive cursor effects are isolated to surfaces where they actually improve the feel." },
  { icon: Layers3, title: "Composable", body: "Effects, cards and media primitives combine into page sections without one-off code." },
  { icon: Zap, title: "Production minded", body: "Heavy pieces stay lazy, visual hierarchy stays clean, and every block can be copied." },
];

const checklist = ["Fluid interaction zone", "3D asset card", "Depth media gallery", "Animated border primitives"];

const slides = [
  { image: "/images/chaosjpg.jpg", alt: "Chaos visual" },
  { image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='1000'%3E%3Crect width='800' height='1000' fill='%23070a13'/%3E%3Ccircle cx='250' cy='250' r='220' fill='%2322d3ee' opacity='.34'/%3E%3Ccircle cx='560' cy='680' r='280' fill='%238b5cf6' opacity='.36'/%3E%3Cpath d='M120 760h560' stroke='%23fff' stroke-opacity='.28' stroke-width='2'/%3E%3C/svg%3E", alt: "Gradient visual" },
  { image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='1000'%3E%3Crect width='800' height='1000' fill='%23050610'/%3E%3Cg stroke='%2367e8f9' stroke-opacity='.24'%3E%3Cpath d='M0 180H800M0 340H800M0 500H800M0 660H800M0 820H800'/%3E%3Cpath d='M160 0V1000M320 0V1000M480 0V1000M640 0V1000'/%3E%3C/g%3E%3C/svg%3E", alt: "Grid visual" },
];

function Panel({ title, body, index }: { title: string; body: string; index: number }) {
  return (
    <Reveal delay={index * 0.06}>
      <div className="rounded-[28px] border border-white/10 bg-white/[0.045] p-6 shadow-[0_24px_80px_-60px_rgba(103,232,249,0.6)] backdrop-blur-xl">
        <div className="mb-8 flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-[0.22em] text-cyan-200/70 uppercase">0{index + 1}</span>
          <span className="size-2 rounded-full bg-cyan-300 shadow-[0_0_20px_#67e8f9]" />
        </div>
        <h3 className="text-xl font-semibold tracking-tight text-white">{title}</h3>
        <p className="mt-3 text-sm leading-7 text-white/52">{body}</p>
      </div>
    </Reveal>
  );
}

export function ChaosShowcaseTemplate() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#05060b] text-white">
      <TemplateChrome name="Chaos Showcase" />
      <FloatingNavbar
        brand="Chaos Studio"
        cta="Use template"
        links={[
          { label: "Overview", href: "#overview" },
          { label: "System", href: "#system" },
          { label: "Gallery", href: "#gallery" },
        ]}
      />

      <section id="overview" className="relative pt-32 pb-20 sm:pt-40 sm:pb-28">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(103,232,249,0.18),transparent_38rem),radial-gradient(circle_at_82%_8%,rgba(167,139,250,0.14),transparent_26rem)]" />
        <Container className="relative">
          <div className="grid gap-12 lg:grid-cols-[1fr_460px] lg:items-center">
            <div>
              <Badge variant="primary" dot pulse className="mb-6 border-cyan-300/20 bg-cyan-300/10 text-cyan-100">
                <Sparkles className="size-3" /> Premium composition
              </Badge>
              <h1 className="max-w-4xl text-5xl font-black leading-[0.95] tracking-[-0.07em] text-balance sm:text-7xl">
                A cleaner product page built from your UI system.
              </h1>
              <p className="mt-7 max-w-2xl text-base leading-8 text-white/58 sm:text-lg">
                Less gimmick, more layout. Cursor and motion effects are used as controlled interaction layers instead of flooding the whole page.
              </p>
              <div className="mt-9 flex flex-wrap gap-4">
                <Button size="lg" variant="gradient" className="rounded-full px-7">Preview sections <ArrowRight /></Button>
                <Button size="lg" variant="outline" className="rounded-full border-white/12 bg-white/[0.06] px-7 text-white backdrop-blur"><Code2 /> Source</Button>
              </div>
            </div>

            <Card3D
              className="aspect-[4/5] w-full max-w-[460px] justify-self-center"
              max={10}
              depth={70}
              layers={[
                <div key="top" className="p-5"><span className="rounded-full border border-white/12 bg-black/30 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-white/70 uppercase backdrop-blur">live system</span></div>,
                <div key="copy" className="flex h-full flex-col justify-end p-6"><h2 className="text-3xl font-black tracking-[-0.06em]">Chaos UI</h2><p className="mt-2 max-w-56 text-sm leading-6 text-white/60">Curated effects, copied as sections.</p></div>,
              ]}
            >
              <div className="relative size-full overflow-hidden rounded-[32px] border border-white/10 bg-[#090b14] shadow-[0_40px_120px_-70px_rgba(103,232,249,0.8)]">
                <img src="/images/chaosjpg.jpg" alt="Chaos visual" className="size-full object-cover opacity-80 saturate-125" />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,11,0.08),rgba(5,6,11,0.88)),radial-gradient(circle_at_50%_20%,transparent,rgba(0,0,0,0.55))]" />
              </div>
            </Card3D>
          </div>
        </Container>
      </section>

      <section className="py-14 sm:py-20">
        <Container>
          <div className="grid gap-4 md:grid-cols-3">
            {features.map((item, index) => (
              <Panel key={item.title} index={index} title={item.title} body={item.body} />
            ))}
          </div>
        </Container>
      </section>

      <section id="system" className="py-16 sm:py-24">
        <Container>
          <KineticGrid className="relative min-h-[520px] rounded-[32px] border border-white/10 bg-white/[0.03]">
            <TrailCursor contained color="#67E8F9" secondaryColor="#A78BFA" trailLength={34} trailWidth={7} glowIntensity={1.7} />
            <div className="relative z-[4] grid min-h-[520px] gap-10 p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <p className="font-mono text-xs tracking-[0.22em] text-cyan-200/70 uppercase">Interaction zone</p>
                <h2 className="mt-4 text-4xl font-black leading-[0.98] tracking-[-0.06em] sm:text-6xl">Motion where it matters.</h2>
                <p className="mt-5 max-w-xl text-sm leading-7 text-white/56">This block uses a contained trail cursor over a technical grid, so the effect has a job: make the product surface feel alive.</p>
              </div>
              <PrismaticBorder radius={28} intensity={0.7}>
                <BeamSweep intensity={0.45}>
                  <div className="rounded-[27px] bg-[#070913]/90 p-6">
                    <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
                      <span className="font-mono text-xs text-white/50">component-stack.ts</span>
                      <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-xs text-emerald-200">ready</span>
                    </div>
                    <div className="space-y-3">
                      {checklist.map((item) => (
                        <div key={item} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.04] p-3">
                          <span className="grid size-6 place-items-center rounded-full bg-cyan-300/10 text-cyan-200"><Check className="size-3.5" /></span>
                          <span className="text-sm text-white/72">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </BeamSweep>
              </PrismaticBorder>
            </div>
          </KineticGrid>
        </Container>
      </section>

      <section id="gallery" className="py-16 sm:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[380px_1fr] lg:items-center">
            <div>
              <p className="font-mono text-xs tracking-[0.22em] text-cyan-200/70 uppercase">Gallery block</p>
              <h2 className="mt-4 text-4xl font-black leading-[0.98] tracking-[-0.06em] sm:text-5xl">Assets with depth, not random decoration.</h2>
              <p className="mt-5 text-sm leading-7 text-white/56">Your local image is used as the main visual. Extra slides are generated placeholders so this remains reusable.</p>
            </div>
            <DepthCarousel items={slides} autoplay autoplayDelay={2600} showControls showIndicators cardWidth={280} cardHeight={360} depth={180} spread={72} tilt={16} />
          </div>
        </Container>
      </section>

      <section className="py-20 sm:py-28">
        <Container>
          <div className="rounded-[32px] border border-white/10 bg-[linear-gradient(135deg,rgba(103,232,249,0.1),rgba(167,139,250,0.06),rgba(255,255,255,0.03))] p-8 text-center shadow-[0_40px_120px_-80px_rgba(103,232,249,0.8)] sm:p-14">
            <p className="font-mono text-xs tracking-[0.22em] text-cyan-200/70 uppercase">Ready section</p>
            <h2 className="mx-auto mt-4 max-w-3xl text-4xl font-black leading-[0.98] tracking-[-0.06em] sm:text-6xl">Turn this into a real landing template.</h2>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/56">The structure is now usable: hero, proof cards, interaction zone, media gallery and final CTA.</p>
            <div className="mt-8 flex justify-center"><Button size="lg" variant="gradient" className="rounded-full px-7">Use this layout <ArrowRight /></Button></div>
          </div>
        </Container>
      </section>

      <FooterMinimal brand="Chaos Studio" note="A cleaner template composed from Chaos UI primitives." />
    </div>
  );
}

export default ChaosShowcaseTemplate;
