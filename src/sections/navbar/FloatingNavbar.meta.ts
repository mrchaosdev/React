import type { SectionMeta } from "@/registry/sections";

export const floatingNavbarMeta: SectionMeta = {
  id: "floating-navbar",
  name: "Floating Navbar",
  description:
    "Flat full-width bar that hides on scroll down, returns on scroll up and has a menu on small screens.",
  group: "navbar",
  tags: ["navbar", "sticky", "hide-on-scroll"],
  uses: ["container", "button"],
};
