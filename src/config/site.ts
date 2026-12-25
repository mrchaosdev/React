export const site = {
  name: "Chaos UI",
  tagline: "Creative components, motion and experiments for modern interfaces.",
  description:
    "A personal library of React components, effects, backgrounds, sections and templates. One effect, one component — composed up into whole pages.",
  version: "v0.1",
  /** Full repository URL. GitHub links stay hidden while this is empty. */
  repo: "",
  author: "Chaos",
};

export const repoUrl: string | null = /^https:\/\/github\.com\/[^/]+\/[^/]+/.test(
  site.repo,
)
  ? site.repo
  : null;

export const navigation = [
  { label: "Components", to: "/components" },
  { label: "Sections", to: "/sections" },
  { label: "Templates", to: "/templates" },
  { label: "Playground", to: "/playground" },
  { label: "Lab", to: "/lab" },
];

export const themePresets = [
  { id: "default", label: "Dark Minimal" },
  { id: "web3", label: "Web3" },
  { id: "cyber", label: "Cyber" },
  { id: "terminal", label: "Terminal" },
  { id: "ai-saas", label: "AI SaaS" },
  { id: "neon", label: "Neon" },
  { id: "monochrome", label: "Monochrome" },
  { id: "luxury", label: "Luxury" },
] as const;
