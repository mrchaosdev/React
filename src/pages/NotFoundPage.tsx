import { Link } from "react-router-dom";
import { ScrambleText } from "@/components/text/scramble-text/ScrambleText";
import { GridBackground } from "@/components/backgrounds/grid-background/GridBackground";
import { buttonVariants } from "@/components/ui/button/Button";

export default function NotFoundPage() {
  return (
    <div className="relative grid min-h-[70vh] place-items-center overflow-hidden px-6 text-center">
      <GridBackground />
      <div className="relative">
        <ScrambleText
          text="404"
          trigger="mount"
          className="text-6xl font-bold tracking-tight sm:text-8xl"
        />
        <p className="mt-4 text-sm text-[var(--muted)]">
          That route is not in the registry.
        </p>
        <Link
          to="/"
          className={buttonVariants({ variant: "outline", className: "mt-8" })}
        >
          Back to safety
        </Link>
      </div>
    </div>
  );
}
