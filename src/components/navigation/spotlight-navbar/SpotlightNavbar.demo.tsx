import { Bell, Command, Compass, Grid2X2, Search, Sparkles } from "lucide-react";
import { SpotlightNavbar } from "./SpotlightNavbar";

const ITEMS = [
  { id: "discover", label: "Discover", icon: Compass },
  { id: "library", label: "Library", icon: Grid2X2 },
  { id: "create", label: "Create", icon: Sparkles },
];

export default function SpotlightNavbarDemo() {
  return (
    <div className="grid min-h-[330px] w-full place-items-center overflow-hidden rounded-[var(--radius-xl)] border border-white/10 bg-[radial-gradient(circle_at_50%_0%,#24144a,#08080b_52%)] p-4">
      <div className="flex flex-col items-center gap-12">
        <p className="max-w-md text-center text-3xl font-light tracking-[-0.05em] text-white @sm:text-4xl">Navigation with its own <span className="text-violet-300">light field.</span></p>
        <SpotlightNavbar
          items={ITEMS}
          defaultValue="library"
          leading={<Command className="size-4 text-white/70" />}
          trailing={<div className="flex items-center"><button className="grid size-9 place-items-center rounded-full text-white/45 hover:text-white"><Search className="size-4" /></button><button className="grid size-9 place-items-center rounded-full bg-violet-500 text-white shadow-[0_0_22px_rgba(139,92,246,.55)]"><Bell className="size-4" /></button></div>}
        />
      </div>
    </div>
  );
}
