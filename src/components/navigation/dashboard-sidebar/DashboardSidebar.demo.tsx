import { BarChart3, Bell, Boxes, ChevronRight, Command, FileText, LayoutDashboard, Settings, Users } from "lucide-react";
import { DashboardSidebar } from "./DashboardSidebar";

const SECTIONS = [
  { label: "Workspace", items: [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "analytics", label: "Analytics", icon: BarChart3, badge: <span className="rounded-full bg-violet-400/15 px-2 py-0.5 font-mono text-[9px] text-violet-300">LIVE</span> },
    { id: "projects", label: "Projects", icon: Boxes, badge: <span className="text-[10px] text-white/25">12</span> },
  ]},
  { label: "Manage", items: [
    { id: "team", label: "Team members", icon: Users },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "notifications", label: "Notifications", icon: Bell, badge: <span className="size-1.5 rounded-full bg-rose-400" /> },
    { id: "settings", label: "Settings", icon: Settings },
  ]},
];

export default function DashboardSidebarDemo() {
  return (
    <div className="flex h-[500px] w-full max-w-4xl justify-center overflow-hidden rounded-[var(--radius-xl)] border border-white/10 bg-[#101014] shadow-2xl @sm:justify-start">
      <DashboardSidebar
        sections={SECTIONS}
        defaultValue="analytics"
        brand={<div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-500 text-white shadow-[0_0_24px_rgba(139,92,246,.35)]"><Command className="size-5" /></span><div className="w-36"><p className="text-sm font-semibold">Northstar</p><p className="text-[10px] text-white/35">Creative workspace</p></div></div>}
        footer={<button className="flex h-12 w-full items-center gap-3 overflow-hidden rounded-xl p-1.5 text-left hover:bg-white/[0.04]"><span className="grid size-9 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-amber-300 to-rose-400 text-xs font-bold text-black">AM</span><span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-white">Alex Morgan</span><span className="block truncate text-[10px] text-white/30">alex@north.studio</span></span><ChevronRight className="size-3.5 shrink-0 text-white/25" /></button>}
      />
      <main className="hidden min-w-0 flex-1 p-8 @sm:block">
        <div className="flex items-center justify-between"><div><p className="font-mono text-[9px] tracking-[0.22em] text-violet-300/65 uppercase">Workspace / Analytics</p><h3 className="mt-2 text-2xl font-medium tracking-[-0.04em] text-white">Good morning, Alex.</h3></div><span className="rounded-full border border-white/8 px-3 py-1.5 text-[10px] text-white/35">Last 30 days</span></div>
        <div className="mt-8 grid grid-cols-2 gap-4"><div className="h-32 rounded-2xl border border-white/8 bg-white/[0.025] p-4"><p className="text-xs text-white/35">Engagement</p><p className="mt-4 text-3xl text-white">84.2%</p></div><div className="h-32 rounded-2xl border border-white/8 bg-white/[0.025] p-4"><p className="text-xs text-white/35">Active projects</p><p className="mt-4 text-3xl text-white">12</p></div></div>
      </main>
    </div>
  );
}
