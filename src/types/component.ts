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
  | "form"
  | "overlay"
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
  /** Human-judged delivery facts; see {@link DeliveryMeta}. */
  delivery?: DeliveryMeta;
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

/**
 * How trustworthy one delivery path is.
 *
 * - `verified`     — evidence exists that this path works (a build, a typecheck,
 *                    a browser pass). Never granted to generated output.
 * - `in-review`    — the artefact exists but has not been checked end to end.
 * - `generated`    — produced by the site from metadata and source, unreviewed.
 * - `unavailable`  — this component has no such path.
 */
export type DeliveryStatus = "verified" | "in-review" | "generated" | "unavailable";

/**
 * The only delivery facts that cannot be derived from the filesystem.
 *
 * Everything else — which files a React package needs, which dependencies it
 * pulls in, whether a standalone HTML file exists — is read from the source
 * graph. A meta file declares only human judgements: a browser pass on the
 * HTML, a human read of a hand-written prompt. Omitting a key is the honest
 * default, not a downgrade.
 */
export type DeliveryMeta = {
  /** Set to "verified" only after desktop + mobile + reduced-motion browser passes. */
  html?: "verified" | "in-review";
  /** Set to "verified" only after a human has read the `.prompt.md` end to end. */
  ai?: "verified";
};
