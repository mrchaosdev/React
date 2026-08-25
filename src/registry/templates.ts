import type { TemplateEntry } from "@/types/registry";

/**
 * Templates are the only place a full page composition lives.
 * They are lazy by construction — a template is never in the shell bundle.
 */
export const templates: TemplateEntry[] = [
  {
    id: "web3-launch",
    name: "Web3 Launch",
    description:
      "Token or protocol launch page: aurora hero, metrics, ecosystem bento, roadmap and a community CTA.",
    stack: ["Aurora", "Split Text", "Border Beam", "Count Up", "Marquee"],
    sections: [
      "Floating navbar",
      "Hero",
      "Metrics",
      "Feature bento",
      "Testimonials",
      "CTA",
      "Footer",
    ],
    accent: "linear-gradient(135deg, #a855f7, #22d3ee)",
    load: () => import("@/templates/web3-launch/Web3LaunchTemplate"),
  },
  {
    id: "ai-saas",
    name: "AI SaaS",
    description:
      "Product landing page: spotlight hero, logo cloud, feature grid, pricing and FAQ.",
    stack: ["Spotlight", "Blur Text", "Grid Background", "Reveal", "Tilt"],
    sections: [
      "Floating navbar",
      "Hero",
      "Logo cloud",
      "Feature bento",
      "Metrics",
      "Pricing",
      "FAQ",
      "CTA",
      "Footer",
    ],
    accent: "linear-gradient(135deg, #6366f1, #14b8a6)",
    load: () => import("@/templates/ai-saas/AiSaasTemplate"),
  },
  {
    id: "developer-portfolio",
    name: "Developer Portfolio",
    description:
      "Personal portfolio page: animated intro, profile card, skills grid, selected work, timeline and contact CTA.",
    stack: ["Aurora", "Grid Background", "Gradient Text", "Spotlight", "Scramble Text"],
    sections: [
      "Floating navbar",
      "Intro hero",
      "Profile card",
      "Skills",
      "Selected work",
      "Timeline",
      "Contact CTA",
      "Footer",
    ],
    accent: "linear-gradient(135deg, #4ade80, #22d3ee)",
    load: () => import("@/templates/developer-portfolio/DeveloperPortfolioTemplate"),
  },
];

export function getTemplate(id: string) {
  return templates.find((template) => template.id === id);
}
