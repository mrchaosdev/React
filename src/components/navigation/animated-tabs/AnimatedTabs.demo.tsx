import { useState } from "react";
import { AnimatedTabs } from "./AnimatedTabs";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "usage", label: "Usage" },
  { id: "props", label: "Props" },
];

export default function AnimatedTabsDemo() {
  const [tab, setTab] = useState("overview");

  return (
    <div className="flex flex-col items-center gap-8">
      <AnimatedTabs tabs={TABS} value={tab} onChange={setTab} />
      <AnimatedTabs tabs={TABS} defaultValue="usage" variant="underline" />
      <p className="font-mono text-xs text-[var(--muted)]">
        active: <span className="text-[var(--primary)]">{tab}</span>
      </p>
    </div>
  );
}
