import { KineticGrid } from "./KineticGrid";

export default function KineticGridDemo() {
  return (
    <KineticGrid className="aspect-[8/5] w-full max-w-xl bg-[var(--background)]" columns={16} rows={10} />
  );
}
