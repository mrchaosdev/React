import { Aurora } from "./Aurora";

export default function AuroraDemo() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)]">
      <Aurora />
      <div className="relative grid h-full place-items-center">
        <p className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Aurora
        </p>
      </div>
    </div>
  );
}
