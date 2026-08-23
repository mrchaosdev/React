import { SwarmCursor } from "./SwarmCursor";
import { readToken } from "@/lib/colors";

export default function SwarmCursorDemo() {
  const primary = readToken("--primary", "#994ff3");
  const secondary = readToken("--secondary", "#4fc4cf");

  return (
    <div className="w-full max-w-lg">
      <div className="relative h-72 w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]">
        <SwarmCursor
          color={primary}
          accentColor={secondary}
          count={12}
          size={11}
          speed={2.5}
          spread={110}
          wander={0.25}
          trail={0.75}
          scatterOnClick
        >
          <p className="font-mono text-[11px] tracking-wider text-[var(--muted)] uppercase">
            move the pointer here
          </p>
        </SwarmCursor>
      </div>
    </div>
  );
}
