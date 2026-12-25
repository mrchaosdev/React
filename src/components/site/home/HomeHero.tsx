import { Link } from "react-router-dom";
import { Github } from "lucide-react";
import { repoUrl } from "@/config/site";
import { cn } from "@/lib/cn";
import { counts } from "@/registry/components";
import { sections } from "@/registry/sections";
import { templates } from "@/registry/templates";
import { SplitText } from "@/components/text/split-text/SplitText";
import { buttonVariants } from "@/components/ui/button/Button";
import { Container } from "@/components/ui/container/Container";
import { HeroStage } from "./HeroStage";

export function HomeHero() {
  return (
    <section className="pt-5 pb-10 lg:pt-7 lg:pb-12">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10">
          <div className="flex flex-col gap-6">
            <h1 className="font-display text-[clamp(2.75rem,5.4vw,6.5rem)] leading-[0.98] font-extrabold tracking-[-0.02em]">
              <SplitText text="Build interfaces" stagger={0.018} />{" "}
              <SplitText text="worth staring at" stagger={0.018} delay={0.2} />
            </h1>
            <div>
            <p className="max-w-xl text-base leading-7 text-[var(--muted)] sm:text-lg sm:leading-8">
              {counts.total} React components, {sections.length} page sections and{" "}
              {templates.length} templates. Try one here, read its source, paste it into
              your project.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/components"
                className={cn(buttonVariants({ size: "lg" }), "text-on-primary shadow-none")}
              >
                Browse components
              </Link>
              <Link to="/templates" className={buttonVariants({ variant: "outline", size: "lg" })}>
                See templates
              </Link>
              {repoUrl ? (
                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(buttonVariants({ variant: "ghost", size: "lg" }))}
                >
                  <Github aria-hidden />
                  GitHub
                </a>
              ) : null}
            </div>
            </div>
          </div>
          <HeroStage />
        </div>
      </Container>
    </section>
  );
}
