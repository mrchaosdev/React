import { ClipReveal } from "./ClipReveal";

const layer = "flex size-full justify-center py-10 font-display text-6xl font-bold tracking-tight";

export default function ClipRevealCard() {
  return (
    <ClipReveal
      className="w-full"
      height={300}
      shape="blinds"
      progress={0.55}
      before={<div className={`${layer} items-start`} style={{ background: "var(--surface-2)", color: "var(--foreground)" }}>Before</div>}
      after={<div className={`${layer} items-end`} style={{ background: "var(--foreground)", color: "var(--background)" }}>After</div>}
    />
  );
}
