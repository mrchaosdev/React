import type { ComponentType } from "react";
import type { ComponentMeta } from "./component";

export type RegistryEntry = {
  meta: ComponentMeta;
  /** folder path relative to src/components, e.g. "effects/glow-border" */
  dir: string;
  /** file name of the production component, e.g. "GlowBorder.tsx" */
  file: string;
  loadDemo: () => Promise<ComponentType>;
  loadSource: () => Promise<{ file: string; code: string; lang: string }[]>;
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
  accent: string;
  load: () => Promise<{ default: ComponentType }>;
};
