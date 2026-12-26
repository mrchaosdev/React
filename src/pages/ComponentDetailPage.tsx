import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import { buildUsageSource } from "@/lib/usage";
import { getComponent, registry } from "@/registry/components";
import { collectPackage, type PackageGraph } from "@/registry/source-graph";
import { categories, categoryById } from "@/registry/categories";
import { playgrounds } from "@/registry/playground";
import { PreviewFrame } from "@/components/site/PreviewFrame";
import { DeliveryPanel } from "@/components/site/DeliveryPanel";
import { CodeBlock } from "@/components/site/CodeBlock";
import { MetaChips } from "@/components/site/MetaChips";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { ComponentCard } from "@/components/site/ComponentCard";
import { CopyButton } from "@/components/site/gallery/CopyButton";
import { PropTable } from "@/components/site/gallery/PropTable";
import { InstallBox } from "@/components/site/InstallBox";
import { SaveButton } from "@/components/site/SaveButton";
import { rememberOpened } from "@/lib/stored-list";
import NotFoundPage from "./NotFoundPage";
import type { RegistryEntry, SourceFile } from "@/types/registry";

/**
 * Files the delivery cards above already own. The HTML file is handed out by
 * the HTML card with its QA status attached, and the prompt by the AI card
 * with the target stack folded in — showing either one again here, stripped
 * of that context, is how a reader ends up trusting an unverified artefact.
 */
function ownedByDelivery(source: SourceFile) {
  return source.lang === "html" || source.file.endsWith(".prompt.md");
}

/** Same category first, then whatever shares the most tags. */
function relatedTo(entry: RegistryEntry) {
  return registry
    .filter((other) => other !== entry)
    .map((other) => ({
      other,
      score:
        (other.meta.category === entry.meta.category ? 2 : 0) +
        other.meta.tags.filter((tag) => entry.meta.tags.includes(tag)).length,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ other }) => other);
}

/** Every component in sidebar order, so previous/next walk the whole library. */
const ordered = categories.flatMap((category) =>
  registry.filter((entry) => entry.meta.category === category.id),
);

export default function ComponentDetailPage() {
  const { id = "" } = useParams();
  const entry = getComponent(id);
  if (!entry) return <NotFoundPage />;
  // Keyed, so no state (open tab, loaded demo) leaks into the next component.
  return <ComponentDetail key={entry.meta.id} entry={entry} />;
}

function ComponentDetail({ entry }: { entry: RegistryEntry }) {
  const [sources, setSources] = useState<SourceFile[]>([]);
  const [failed, setFailed] = useState(false);
  const [graph, setGraph] = useState<PackageGraph | null>(null);
  const [activeFile, setActiveFile] = useState(0);

  useEffect(() => {
    let alive = true;
    // The import graph, not `meta.dependencies`, decides what the delivery
    // cards and the install command below can honestly claim.
    Promise.all([entry.loadSource(), collectPackage(entry.dir, entry.file)]).then(
      ([files, next]) => {
        if (!alive) return;
        setSources(files);
        setGraph(next);
      },
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, [entry]);

  useEffect(() => rememberOpened(`components/${entry.meta.id}`), [entry]);

  const loadDemo = useCallback(() => entry.loadDemo(), [entry]);

  const { meta } = entry;
  const category = categoryById.get(meta.category);
  const index = ordered.indexOf(entry);
  const prev = ordered[index - 1];
  const next = ordered[index + 1];
  const related = relatedTo(entry);
  const playground = playgrounds.find((item) => item.id === meta.id);
  const usage: SourceFile = {
    file: "Usage",
    lang: "tsx",
    code: buildUsageSource({ meta, dir: entry.dir, file: entry.file }),
  };
  const main = sources[0];
  const tabs = [usage, ...sources.filter((source) => !ownedByDelivery(source))];
  const active = tabs[activeFile] ?? usage;
  const install = graph?.packages.length ? `npm install ${graph.packages.join(" ")}` : "";
  const required = sources.filter((file) => file.required);

  return (
    <div className="pt-4 pb-10 lg:pt-5">
      <Breadcrumbs
        items={[
          { label: "Components", to: "/components" },
          ...(category
            ? [{ label: category.label, to: `/components?category=${meta.category}` }]
            : []),
          { label: meta.name },
        ]}
      />

      <header className="mt-2 mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-[1_1_20rem]">
          <h1 className="font-display text-2xl font-semibold tracking-tight break-words sm:text-3xl">
            {meta.name}
          </h1>
          <p className="mt-1 max-w-prose text-sm text-[var(--muted)]">
            {meta.description}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyButton primary label="Copy code" text={main?.code ?? ""} disabled={!main} />
          <SaveButton id={`components/${meta.id}`} name={meta.name} />
          {playground ? (
            <Link
              to={`/playground/${meta.id}`}
              className="inline-flex h-9 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[13px] font-medium hover:bg-[var(--surface-2)]"
            >
              <SlidersHorizontal className="size-3.5" />
              Try controls
            </Link>
          ) : null}
        </div>
      </header>

      <PreviewFrame load={loadDemo} minHeight={420} />
      <MetaChips meta={meta} className="mt-2" />
      <InstallBox name={meta.id} items={[{ kind: "components", id: meta.id }]} className="mt-6" />

      {failed ? null : (
        <DeliveryPanel meta={meta} dir={entry.dir} file={entry.file} sources={sources} graph={graph} />
      )}

      <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-8">
          <section aria-labelledby="source-heading">
            <h2 id="source-heading" className="mb-2 font-display text-lg font-semibold">
              Source
            </h2>
            <div
              role="group"
              aria-label="Source file"
              className="no-scrollbar mb-2 flex gap-0.5 overflow-x-auto p-0.5"
            >
              {tabs.map((tab, i) => (
                <button
                  key={tab.file}
                  type="button"
                  aria-pressed={tab === active}
                  onClick={() => setActiveFile(i)}
                  className={cn(
                    "shrink-0 rounded-[6px] px-2.5 py-1 font-mono text-xs transition-colors",
                    tab === active
                      ? "bg-[var(--foreground)] text-[var(--background)]"
                      : "text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]",
                  )}
                >
                  {tab.file}
                </button>
              ))}
            </div>
            <CodeBlock code={active.code} lang={active.lang} filename={active.file} />
            {failed ? (
              <p role="alert" className="mt-2 text-sm text-[var(--muted)]">
                The source files did not load. Reload the page to try again.
              </p>
            ) : null}
          </section>

          {meta.props?.length ? (
            <section aria-labelledby="props-heading">
              <h2 id="props-heading" className="mb-2 font-display text-lg font-semibold">
                Props
              </h2>
              <PropTable props={meta.props} />
            </section>
          ) : null}
        </div>

        <aside className="min-w-0 space-y-6">
          <Note title="Copying by hand">
            {install ? (
              <CodeBlock code={install} lang="bash" filename="Terminal" />
            ) : (
              <p>No packages to install.</p>
            )}
            {required.length ? (
              <p className="mt-2">
                Also copy{" "}
                {required.map((file) => file.file).join(", ")} (tabs under Source).
              </p>
            ) : null}
          </Note>
          {meta.a11y?.length ? (
            <Note title="Accessibility">
              <List items={meta.a11y} />
            </Note>
          ) : null}
          {meta.notes?.length ? (
            <Note title="Notes">
              <List items={meta.notes} />
            </Note>
          ) : null}
          {meta.inspiredBy?.length ? (
            <Note title="Inspired by">
              <ul className="space-y-1">
                {meta.inspiredBy.map((url) => (
                  <li key={url} className="break-all">
                    {url.startsWith("http") ? (
                      <a href={url} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                        {url}
                      </a>
                    ) : (
                      url
                    )}
                  </li>
                ))}
              </ul>
            </Note>
          ) : null}
        </aside>
      </div>

      {related.length ? (
        <section aria-labelledby="related-heading" className="mt-10">
          <h2 id="related-heading" className="mb-3 font-display text-lg font-semibold">
            Related
          </h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3">
            {related.map((other) => (
              <ComponentCard key={other.meta.id} entry={other} />
            ))}
          </div>
        </section>
      ) : null}

      <nav
        aria-label="Previous and next component"
        className="mt-8 flex justify-between gap-4 border-t border-[var(--border)] pt-4 text-sm"
      >
        {prev ? (
          <Link to={`/components/${prev.meta.id}`} className="flex min-w-0 items-center gap-2 hover:underline">
            <ArrowLeft className="size-4 shrink-0" />
            <span className="truncate">{prev.meta.name}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/components/${next.meta.id}`} className="flex min-w-0 items-center gap-2 text-right hover:underline">
            <span className="truncate">{next.meta.name}</span>
            <ArrowRight className="size-4 shrink-0" />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}

function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-[var(--border)] pt-3 text-[13px] leading-relaxed text-[var(--muted)]">
      <h2 className="mb-1.5 text-sm font-semibold text-[var(--foreground)]">{title}</h2>
      {children}
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="max-w-prose space-y-1.5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
