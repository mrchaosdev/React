import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useThemeContext } from "@/app/providers";
import { DotGrid } from "@/components/backgrounds/dot-grid/DotGrid";
import { Particles } from "@/components/backgrounds/particles/Particles";
import { Starfield } from "@/components/backgrounds/starfield/Starfield";
import { TopographicLines } from "@/components/backgrounds/topographic-lines/TopographicLines";

// stable reference: Particles restarts its loop when `size` changes identity
const PARTICLE_SIZE: [number, number] = [1, 2.4];

const TILES: { id: string; name: string; render: (light: boolean) => ReactNode }[] = [
  {
    id: "particles",
    name: "Particles",
    render: () => <Particles connect repel count={60} size={PARTICLE_SIZE} />,
  },
  {
    id: "dot-grid",
    name: "Dot Grid",
    render: () => <DotGrid spotlight color="var(--primary)" dotSize={1.6} />,
  },
  {
    id: "topographic-lines",
    name: "Topographic Lines",
    render: (light) => (
      <TopographicLines
        className="absolute inset-0 h-full"
        color="var(--primary)"
        secondaryColor="var(--secondary)"
        accentColor="var(--surface-3)"
        // the shader adds light, so it needs a dark ground in either mode
        backgroundColor={light ? "var(--foreground)" : "var(--background)"}
      />
    ),
  },
  {
    id: "starfield",
    name: "Starfield",
    render: () => <Starfield count={420} speed={0.6} />,
  },
];

/** The hero's one set piece: four library backgrounds, running. */
export function HeroStage() {
  const { mode, preset } = useThemeContext();
  const [themeKey, setThemeKey] = useState("initial");

  // canvas backgrounds read colour tokens on mount, so remount them one frame
  // after the theme attributes have landed on <html>
  useEffect(() => {
    const frame = requestAnimationFrame(() => setThemeKey(`${mode}-${preset}`));
    return () => cancelAnimationFrame(frame);
  }, [mode, preset]);

  return (
    <ul className="grid min-w-0 grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--border)]">
      {TILES.map((tile) => (
        <li key={tile.id} className="relative h-40 bg-[var(--background)] sm:h-52 xl:h-60">
          <div key={themeKey} className="absolute inset-0 isolate overflow-hidden">
            {tile.render(mode === "light")}
          </div>
          <Link
            to={`/components/${tile.id}`}
            className="absolute bottom-0 left-0 rounded-tr-[var(--radius-sm)] bg-[var(--background)] px-3 py-1.5 text-xs font-medium underline-offset-4 hover:underline focus-visible:-outline-offset-2"
          >
            {tile.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
