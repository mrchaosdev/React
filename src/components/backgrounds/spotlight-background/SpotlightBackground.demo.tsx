import { SpotlightBackground } from "./SpotlightBackground";

export default function SpotlightBackgroundDemo() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)]">
      <SpotlightBackground />
      <div className="relative grid h-full place-items-center px-6 text-center">
        <p className="text-2xl font-semibold tracking-tight sm:text-3xl">
          One beam, whole hero
        </p>
      </div>
    </div>
  );
}
