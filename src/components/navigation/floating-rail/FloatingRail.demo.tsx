import { Bell, Box, Compass, Gem, Home, Search, Settings, Sparkles } from "lucide-react";
import { FloatingRail } from "./FloatingRail";

const ITEMS = [
  { id: "home", label: "Home", icon: Home },
  { id: "discover", label: "Discover", icon: Compass },
  { id: "assets", label: "Assets", icon: Box },
  { id: "generate", label: "AI Generate", icon: Sparkles, notice: true },
];

export default function FloatingRailDemo() {
  return (
    <div className="relative flex h-[470px] w-full max-w-4xl items-stretch justify-center gap-5 overflow-hidden rounded-[var(--radius-xl)] border border-white/10 bg-[#07080b] p-4 @sm:justify-start @sm:p-6">
      <div className="absolute -top-24 -left-24 size-72 rounded-full bg-cyan-500/10 blur-[90px]" />
      <FloatingRail
        items={ITEMS}
        footerItems={[{ id: "search", label: "Search", icon: Search }, { id: "settings", label: "Settings", icon: Settings }]}
        defaultValue="generate"
        brand={<><span className="grid size-8 shrink-0 place-items-center rounded-xl bg-cyan-300 text-[#061013]"><Gem className="size-4" /></span><span className="whitespace-nowrap text-sm font-semibold text-white">Luma Space</span></>}
        profile={<button className="flex h-12 w-full items-center gap-3 overflow-hidden rounded-2xl px-2 hover:bg-white/[0.04]"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-cyan-300 to-violet-500 text-[10px] font-bold text-black">MK</span><span className="min-w-0 flex-1 truncate text-left text-xs text-white">Mika Kobayashi</span><Bell className="size-3.5 shrink-0 text-white/30" /></button>}
      />
      <div className="relative hidden min-w-0 flex-1 flex-col rounded-[22px] border border-white/8 bg-white/[0.025] p-6 @sm:flex">
        <div className="flex items-center justify-between"><div><p className="font-mono text-[9px] tracking-[0.22em] text-cyan-200/55 uppercase">Generative workspace</p><h3 className="mt-2 text-2xl font-medium tracking-[-0.04em] text-white">Create something new</h3></div><span className="size-2 rounded-full bg-emerald-300 shadow-[0_0_14px_#6ee7b7]" /></div>
        <div className="mt-auto grid grid-cols-2 gap-3"><div className="h-28 rounded-2xl border border-white/8 bg-gradient-to-br from-cyan-400/15 to-transparent" /><div className="h-28 rounded-2xl border border-white/8 bg-gradient-to-br from-violet-400/15 to-transparent" /></div>
      </div>
    </div>
  );
}
