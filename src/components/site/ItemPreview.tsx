import { registryById } from "@/registry/components";
import { getTemplate } from "@/registry/templates";
import type { CatalogueItem } from "@/registry/catalogue";
import { CardPreview } from "./gallery/CardPreview";
import { SectionFrame } from "./sections/SectionFrame";
import { TemplatePreview } from "./TemplatePreview";

/** The right kind of live thumbnail for anything in the catalogue. */
export function ItemPreview({ item }: { item: CatalogueItem }) {
  if (item.kind === "sections") return <SectionFrame id={item.id} title={item.name} height={800} thumbnail />;
  const template = item.kind === "templates" ? getTemplate(item.id) : undefined;
  if (template) return <TemplatePreview template={template} className="aspect-[16/10]" />;
  const entry = registryById.get(item.id);
  return entry ? <CardPreview entry={entry} /> : <div className="aspect-[16/10]" />;
}
