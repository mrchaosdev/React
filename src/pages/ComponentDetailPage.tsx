import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, FileCode2, Terminal } from "lucide-react";
import { cn } from "@/lib/cn";
import { buildUsageSource } from "@/lib/usage";
import { getComponent, registry } from "@/registry/components";
import { collectPackage, type PackageGraph } from "@/registry/source-graph";
import { categoryById } from "@/registry/categories";
import { Badge } from "@/components/ui/badge/Badge";
import { PreviewFrame } from "@/components/site/PreviewFrame";
import { DeliveryPanel } from "@/components/site/DeliveryPanel";
import { CodeBlock } from "@/components/site/CodeBlock";
import { MetaChips } from "@/components/site/MetaChips";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import NotFoundPage from "./NotFoundPage";

type SourceFile = { file: string; code: string; lang: string };
type SourceKind = "usage" | "tsx" | "css" | "meta" | "other";
type SourceTab = SourceFile & { label: string; kind: SourceKind };

/**
 * Files the delivery cards above already own. The HTML file is handed out by
 * the HTML card with its QA status attached, and the prompt by the AI card
 * with the target stack folded in — showing either one again here, stripped
 * of that context, is how a reader ends up trusting an unverified artefact.
 */
function ownedByDelivery(source: SourceFile) {
  return source.lang === "html" || source.file.endsWith(".prompt.md");
}

function sourceTab(source: SourceFile): SourceTab {
  if (source.lang === "css") return { ...source, label: "CSS", kind: "css" };
  if (source.lang === "tsx") return { ...source, label: "TSX", kind: "tsx" };
  if (source.file.endsWith(".meta.ts")) return { ...source, label: "Meta", kind: "meta" };
  return { ...source, label: source.lang.toUpperCase(), kind: "other" };
}

const sourceOrder: Record<SourceKind, number> = {
  usage: 0,
  tsx: 1,
  css: 2,
  other: 3,
  meta: 4,
};

export default function ComponentDetailPage() {
  const { id = "" } = useParams();
  const entry = getComponent(id);
  const [sources, setSources] = useState<SourceFile[]>([]);
  const [graph, setGraph] = useState<PackageGraph | null>(null);
  const [activeFile, setActiveFile] = useState(0);

  useEffect(() => {
    let alive = true;
    setSources([]);
    setGraph(null);
    setActiveFile(0);
    entry?.loadSource().then((files) => {
      if (alive) setSources(files);
    });
    // The import graph, not `meta.dependencies`, decides what the delivery
    // cards and the dependency list below can honestly claim.
    if (entry) {
      collectPackage(entry.dir, entry.file).then((next) => {
        if (alive) setGraph(next);
      });
    }
    return () => {
      alive = false;
    };
  }, [entry]);

  const loadDemo = useCallback(
    () => (entry ? entry.loadDemo() : Promise.resolve(() => null)),
    [entry],
  );

  if (!entry) return <NotFoundPage />;

  const { meta } = entry;
  const category = categoryById.get(meta.category);
  const siblings = registry.filter((e) => e.meta.category === meta.category);
  const siblingIndex = siblings.findIndex((e) => e.meta.id === meta.id);
  const prev = siblings[siblingIndex - 1];
  const next = siblings[siblingIndex + 1];
  const usageSource = buildUsageSource({ meta, dir: entry.dir, file: entry.file });
  const sourceTabs: SourceTab[] = [
    { file: "usage.tsx", code: usageSource, lang: "tsx", label: "Usage", kind: "usage" },
    ...sources.filter((source) => !ownedByDelivery(source)).map(sourceTab),
  ];
  sourceTabs.sort((a, b) => sourceOrder[a.kind] - sourceOrder[b.kind]);
  const activeSource = sourceTabs[activeFile] ?? sourceTabs[0];

  return (
    <div className="py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Components", to: "/components" },
          category
            ? { label: category.label, to: `/components?category=${meta.category}` }
            : { label: "All" },
          { label: meta.name },
        ]}
      />

      <header className="mt-6 mb-8 flex flex-col gap-4 border-b border-[var(--border)] pb-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {meta.name}
          </h1>
          <Badge variant={meta.status === "stable" ? "success" : "warning"} dot>
            {meta.status}
          </Badge>
          {meta.difficulty ? (
            <Badge variant="outline">{meta.difficulty}</Badge>
          ) : null}
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
          {meta.description}
        </p>
        <MetaChips meta={meta} />
        <div className="flex flex-wrap gap-1.5">
          {meta.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[var(--surface-2)] px-2.5 py-1 font-mono text-[10px] text-[var(--muted)]"
            >
              {tag}
            </span>
          ))}
        </div>
      </header>

      <PreviewFrame load={loadDemo} minHeight={340} />

      <DeliveryPanel
        meta={meta}
        dir={entry.dir}
        file={entry.file}
        sources={sources}
        graph={graph}
      />

      <section className="mt-12 grid gap-10 xl:grid-cols-[1fr_280px]">
        <div className="min-w-0 space-y-10">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold tracking-tight">
                <FileCode2 className="size-4 text-[var(--primary)]" /> Implementation details
              </h2>
              <div className="flex flex-wrap gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1">
                {sourceTabs.map((source, i) => (
                  <button
                    key={`${source.kind}-${source.file}`}
                    onClick={() => setActiveFile(i)}
                    className={cn(
                      "rounded-full px-3 py-1.5 font-mono text-[11px] transition-colors",
                      i === activeFile
                        ? "bg-[var(--primary)] text-white"
                        : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]",
                    )}
                  >
                    {source.label}
                  </button>
                ))}
              </div>
            </div>
            {activeSource ? (
              <CodeBlock
                code={activeSource.code}
                lang={activeSource.lang}
                filename={activeSource.file}
                className="rounded-[var(--radius-lg)]"
              />
            ) : (
              <div className="h-40 animate-pulse rounded-[var(--radius-md)] bg-[var(--surface-2)]" />
            )}
            <p className="mt-2 font-mono text-[11px] text-[var(--muted)]">
              Reference only — these are this repo&rsquo;s own files. Use the cards above to take the
              component with everything it needs.
            </p>
          </div>

          {meta.props?.length ? (
            <div>
              <h2 className="mb-3 text-sm font-semibold tracking-tight">Props</h2>
              <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border)]">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="bg-[var(--surface-2)] font-mono text-[11px] tracking-wider text-[var(--muted)] uppercase">
                    <tr>
                      <th className="px-4 py-2.5 font-normal">Prop</th>
                      <th className="px-4 py-2.5 font-normal">Type</th>
                      <th className="px-4 py-2.5 font-normal">Default</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {meta.props.map((prop) => (
                      <tr key={prop.name} className="align-top">
                        <td className="px-4 py-3 font-mono text-xs text-[var(--primary)]">
                          {prop.name}
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-mono text-xs text-[var(--muted)]">
                            {prop.type}
                          </span>
                          {prop.description ? (
                            <span className="mt-1 block text-xs text-[var(--muted)]">
                              {prop.description}
                            </span>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-[var(--muted)]">
                          {prop.default ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>

        <aside className="space-y-6 text-sm">
          <div className="rounded-[var(--radius-md)] border border-[var(--border)] p-5">
            <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase">
              <Terminal className="size-3.5" /> Dependencies
            </h3>
            {/* Everything the copied package needs installed, shared helpers
                included — not just what the component imports by name. */}
            {graph ? (
              graph.packages.length ? (
                <>
                  <ul className="mt-3 space-y-1.5">
                    {graph.packages.map((dep) => (
                      <li key={dep} className="font-mono text-xs text-[var(--muted)]">
                        {dep}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-[11px] leading-relaxed text-[var(--muted)]">
                    Everything the React package needs, including what shared helpers pull in.
                  </p>
                </>
              ) : (
                <p className="mt-3 text-xs text-[var(--muted)]">
                  None. Copy the files and go.
                </p>
              )
            ) : (
              <div className="mt-3 h-12 animate-pulse rounded-[var(--radius-sm)] bg-[var(--surface-2)]" />
            )}
          </div>

          {meta.notes?.length ? (
            <div className="rounded-[var(--radius-md)] border border-[var(--border)] p-5">
              <h3 className="text-xs font-semibold tracking-wider uppercase">
                Performance notes
              </h3>
              <ul className="mt-3 space-y-2">
                {meta.notes.map((note) => (
                  <li key={note} className="text-xs leading-relaxed text-[var(--muted)]">
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {meta.a11y?.length ? (
            <div className="rounded-[var(--radius-md)] border border-[var(--border)] p-5">
              <h3 className="text-xs font-semibold tracking-wider uppercase">
                Accessibility
              </h3>
              <ul className="mt-3 space-y-2">
                {meta.a11y.map((item) => (
                  <li key={item} className="text-xs leading-relaxed text-[var(--muted)]">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {meta.inspiredBy?.length ? (
            <div className="rounded-[var(--radius-md)] border border-[var(--border)] p-5">
              <h3 className="text-xs font-semibold tracking-wider uppercase">
                Inspired by
              </h3>
              <ul className="mt-3 space-y-2">
                {meta.inspiredBy.map((url) => (
                  <li key={url}>
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs break-all text-[var(--primary)] hover:underline"
                    >
                      {url}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </section>

      <nav className="mt-16 flex items-center justify-between gap-4 border-t border-[var(--border)] pt-6">
        {prev ? (
          <Link
            to={`/components/${prev.meta.id}`}
            className="group flex flex-col items-start gap-0.5"
          >
            <span className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
              Previous in {category?.label ?? "category"}
            </span>
            <span className="flex items-center gap-2 text-sm text-[var(--foreground)] transition-colors group-hover:text-[var(--primary)]">
              <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
              {prev.meta.name}
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            to={`/components/${next.meta.id}`}
            className="group flex flex-col items-end gap-0.5 text-right"
          >
            <span className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
              Next in {category?.label ?? "category"}
            </span>
            <span className="flex items-center gap-2 text-sm text-[var(--foreground)] transition-colors group-hover:text-[var(--primary)]">
              {next.meta.name}
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
