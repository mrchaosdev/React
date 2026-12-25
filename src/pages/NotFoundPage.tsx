import { Link } from "react-router-dom";
import { cn } from "@/lib/cn";
import { counts } from "@/registry/components";
import { ScrambleText } from "@/components/text/scramble-text/ScrambleText";
import { DotGrid } from "@/components/backgrounds/dot-grid/DotGrid";
import { buttonVariants } from "@/components/ui/button/Button";
import { Container } from "@/components/ui/container/Container";

export default function NotFoundPage() {
  return (
    <div className="relative isolate grid min-h-[70vh] items-center overflow-hidden py-16">
      <DotGrid className="-z-10" />
      <Container>
        <h1 className="font-display text-7xl font-extrabold tracking-tight sm:text-9xl">
          <ScrambleText text="404" trigger="mount" />
        </h1>
        <p className="mt-4 max-w-md text-[var(--muted)]">
          There is no page at this address. The {counts.total} components are all still
          where they were.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            to="/components"
            className={cn(buttonVariants(), "text-on-primary shadow-none")}
          >
            Browse components
          </Link>
          <Link to="/" className={buttonVariants({ variant: "outline" })}>
            Go to the home page
          </Link>
        </div>
      </Container>
    </div>
  );
}
