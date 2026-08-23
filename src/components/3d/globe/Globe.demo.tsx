import { Globe } from "./Globe";

export default function GlobeDemo() {
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="relative aspect-square w-full max-w-sm">
        <Globe className="absolute inset-0" />
      </div>
      <p className="font-mono text-[11px] tracking-wider text-[var(--muted)] uppercase">
        drag to spin
      </p>
    </div>
  );
}
