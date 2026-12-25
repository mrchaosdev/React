import type { ComponentType } from "react";
import type { ComponentMeta } from "./component";

export type RegistryEntry = {
  meta: ComponentMeta;
  /** folder path relative to src/components, e.g. "effects/glow-border" */
  dir: string;
  /** file name of the production component, e.g. "GlowBorder.tsx" */
  file: string;
  loadDemo: () => Promise<ComponentType>;
  /** Gallery thumbnail, from the optional `X.card.tsx`. */
  loadCard?: () => Promise<ComponentType>;
  loadSource: () => Promise<SourceFile[]>;
};

export type SourceFile = {
  file: string;
  code: string;
  lang: string;
  /** Lives outside the component folder, but the component imports it. */
  required?: boolean;
};

export type SectionEntry = {
  id: string;
  name: string;
  description: string;
  group: string;
  tags: string[];
  dir: string;
  loadDemo: () => Promise<ComponentType>;
  loadSource: () => Promise<{ file: string; code: string; lang: string }[]>;
};

export type TemplateEntry = {
  id: string;
  name: string;
  description: string;
  stack: string[];
  sections: string[];
  load: () => Promise<{ default: ComponentType }>;
};
