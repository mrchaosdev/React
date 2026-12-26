import { Link } from "react-router-dom";
import { ArrowLeft, LayoutGrid } from "lucide-react";
import { templates } from "@/registry/templates";
import { DownloadProject } from "./InstallBox";

/**
 * Floating exit affordance over a full-page template preview. Two segments
 * on purpose — templates render with no site header at all (they're meant
 * to read as a real, standalone page), so this is the only way out, and a
 * single small link to just "/templates" was easy to miss on a long scroll.
 *
 * Colours are hardcoded, not theme tokens: this has to read as chrome sitting
 * ON TOP of the template, not as part of it. Using `var(--surface)` made it
 * nearly disappear into the page underneath, since presets only ever touch
 * brand colour — surface stays whatever the site's own light/dark mode set,
 * so the pill just blended in either way.
 */
export function TemplateChrome({ name }: { name: string }) {
  const template = templates.find((item) => item.name === name);
  return (
    <div className="fixed bottom-3 left-1/2 z-[90] w-[calc(100%-1.5rem)] max-w-max -translate-x-1/2 sm:bottom-5 sm:w-auto">
      <div className="flex w-full items-center justify-center gap-1 overflow-hidden rounded-full border border-white/10 bg-black/85 p-1 text-xs text-white shadow-2xl shadow-black/40 backdrop-blur-xl">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full py-1.5 pr-3 pl-2.5 font-medium transition-colors hover:bg-white/10"
        >
          <ArrowLeft className="size-3.5" />
          Chaos UI
        </Link>
        <span className="h-4 w-px bg-white/15" />
        <Link
          to="/templates"
          className="flex min-w-0 items-center gap-1.5 rounded-full py-1.5 pr-3 pl-2.5 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LayoutGrid className="size-3.5 shrink-0" />
          <span className="truncate whitespace-nowrap">{name}</span>
        </Link>
        {template ? (
          <DownloadProject
            name={template.id}
            items={[{ kind: "templates", id: template.id }]}
            label="Get the code"
            className="h-8 rounded-full border-0 bg-white text-xs text-black hover:bg-white/85"
          />
        ) : null}
      </div>
    </div>
  );
}
