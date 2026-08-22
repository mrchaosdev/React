import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Code2, Eye } from "lucide-react";
import { cn } from "@/lib/cn";
import { getSection, sections } from "@/registry/sections";
import { registryById } from "@/registry/components";
import { SECTION_GROUP_LABELS } from "@/registry/navigation";
import { PreviewFrame } from "@/components/site/PreviewFrame";
import { CodeBlock } from "@/components/site/CodeBlock";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import NotFoundPage from "./NotFoundPage";

export default function SectionDetailPage() {
  const { id = "" } = useParams();
  const section = getSection(id);
  const [mode, setMode] = useState<"preview" | "code">("preview");
  const [code, setCode] = useState<string | null>(null);

  useEffect(() => {
    setMode("preview");
    setCode(null);
  }, [id]);

  useEffect(() => {
    if (mode !== "code" || code !== null || !section) return;
    let alive = true;
    section.loadSource().then((files) => {
      if (alive) setCode(files[0]?.code ?? "");
    });
    return () => {
      alive = false;
    };
  }, [mode, code, section]);

  const load = useCallback(
    () => (section ? section.loadDemo() : Promise.resolve(() => null)),
    [section],
  );

  if (!section) return <NotFoundPage />;

  const index = sections.findIndex((item) => item.id === section.id);
  const prev = sections[index - 1];
  const next = sections[index + 1];
  const uses = (section.meta.uses ?? [])
    .map((componentId) => registryById.get(componentId))
    .filter(Boolean);

  const groupLabel = SECTION_GROUP_LABELS[section.group] ?? section.group;

  return (
    <div className="py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Sections", to: "/sections" },
          { label: groupLabel },
          { label: section.name },
        ]}
      />

      <header className="mt-6 mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {section.name}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            {section.description}
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-[var(--border)] p-1">
          {(
            [
              ["preview", Eye],
              ["code", Code2],
            ] as const
          ).map(([key, Icon]) => (
            <button
              key={key}
              onClick={() => setMode(key)}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition-colors",
                mode === key
                  ? "bg-[var(--surface-3)] text-[var(--foreground)]"
                  : "text-[var(--muted)] hover:text-[var(--foreground)]",
              )}
            >
              <Icon className="size-3.5" />
              {key}
            </button>
          ))}
        </div>
      </header>

      {mode === "preview" ? (
        <PreviewFrame load={load} minHeight={460} padded={false} />
      ) : code !== null ? (
        <CodeBlock code={code} filename={`${section.name}.tsx`} maxHeight={640} />
      ) : (
        <div className="h-64 animate-pulse rounded-[var(--radius-md)] bg-[var(--surface-2)]" />
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <h2 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">
            Tags
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {section.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[var(--surface-2)] px-2.5 py-1 font-mono text-[10px] text-[var(--muted)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {uses.length ? (
          <div>
            <h2 className="mb-3 font-mono text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">
              Built from
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {uses.map((entry) => (
                <Link
                  key={entry!.meta.id}
                  to={`/components/${entry!.meta.id}`}
                  className="rounded-full border border-[var(--border)] px-2.5 py-1 text-[11px] text-[var(--muted)] transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
                >
                  {entry!.meta.name}
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <nav className="mt-12 flex items-center justify-between gap-4 border-t border-[var(--border)] pt-6">
        {prev ? (
          <Link
            to={`/sections/${prev.id}`}
            className="group flex items-center gap-2 text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
            {prev.name}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            to={`/sections/${next.id}`}
            className="group flex items-center gap-2 text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
          >
            {next.name}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
