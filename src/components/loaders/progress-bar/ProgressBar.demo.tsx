import { useEffect, useState } from "react";
import { ProgressBar } from "./ProgressBar";

export default function ProgressBarDemo() {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setValue((v) => (v >= 100 ? 0 : v + 8));
    }, 400);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="w-full max-w-xs space-y-6">
      <div>
        <p className="mb-2 font-mono text-[10px] text-[var(--muted)]">
          determinate — {value}%
        </p>
        <ProgressBar value={value} />
      </div>
      <div>
        <p className="mb-2 font-mono text-[10px] text-[var(--muted)]">indeterminate</p>
        <ProgressBar indeterminate color="var(--accent)" />
      </div>
    </div>
  );
}
