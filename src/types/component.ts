export type ComponentCategory =
  | "primitive"
  | "text"
  | "effects"
  | "background"
  | "cursor"
  | "scroll"
  | "card"
  | "navigation"
  | "button"
  | "media"
  | "loader"
  | "data"
  | "3d"
  | "experimental";

export type Engine =
  | "css"
  | "motion"
  | "gsap"
  | "svg"
  | "canvas"
  | "three"
  | "mixed";

export type Difficulty = "easy" | "medium" | "hard";

export type Status = "draft" | "experimental" | "stable" | "deprecated" | "lab";

export type PerformanceLevel = "light" | "medium" | "heavy";

export type MobileMode = "full" | "reduced" | "disabled";

export type PropDoc = {
  name: string;
  type: string;
  default?: string;
  description?: string;
};

export type ComponentMeta = {
  id: string;
  name: string;
  description: string;
  category: ComponentCategory;
  tags: string[];
  engine: Engine;
  difficulty: Difficulty;
  status: Status;
  performance: PerformanceLevel;
  mobile: MobileMode;
  reducedMotion: boolean;
  dependencies: string[];
  props?: PropDoc[];
  /**
   * JSX body for the generated Usage tab, in place of the default bare
   * `<Name />`. Needed whenever that default wouldn't actually work —
   * a required prop with no default, or a component that only renders
   * meaningfully inside a sized wrapper.
   */
  usage?: string;
  featured?: boolean;
  inspiredBy?: string[];
  a11y?: string[];
  notes?: string[];
};

/** Shared prop shape every effect should try to speak. See blueprint §38. */
export type EffectProps = {
  className?: string;
  speed?: number;
  intensity?: number;
  opacity?: number;
  color?: string;
  secondaryColor?: string;
  disabled?: boolean;
  pauseOnHover?: boolean;
  children?: React.ReactNode;
};
