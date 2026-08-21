import type { SectionMeta } from "@/registry/sections";

export const floatingNavbarMeta: SectionMeta = {
  id: "floating-navbar",
  name: "Floating Navbar",
  description:
    "Pill navbar that goes glassy on scroll and hides itself when you scroll down.",
  group: "navbar",
  tags: ["navbar", "sticky", "glass", "hide-on-scroll"],
  uses: ["button"],
};
