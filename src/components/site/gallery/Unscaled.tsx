import type { ReactNode } from "react";

/**
 * Canvas effects size themselves from `getBoundingClientRect`, which reports
 * the scaled card, not the 480px stage. This undoes the stage's scale so the
 * two agree and the canvas fills the thumbnail.
 */
export function Unscaled({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-[300px] w-[480px]">
      <div
        className="absolute top-0 left-0 origin-top-left overflow-hidden"
        style={{
          width: "calc(480px * var(--preview-scale, 0.65))",
          height: "calc(300px * var(--preview-scale, 0.65))",
          transform: "scale(calc(1 / var(--preview-scale, 0.65)))",
        }}
      >
        {children}
      </div>
    </div>
  );
}
