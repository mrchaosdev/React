import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import { getComponent, importSpecifiers, registry } from "@/registry/components";
import { categories, categoryById } from "@/registry/categories";
import { playgrounds } from "@/registry/playground";
import { PreviewFrame } from "@/components/site/PreviewFrame";
import { CodeBlock } from "@/components/site/CodeBlock";
import { MetaChips } from "@/components/site/MetaChips";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { ComponentCard } from "@/components/site/ComponentCard";
import { CopyButton } from "@/components/site/gallery/CopyButton";
import { PropTable } from "@/components/site/gallery/PropTable";
import NotFoundPage from "./NotFoundPage";
import type { PropDoc } from "@/types/component";
import type { RegistryEntry, SourceFile } from "@/types/registry";

function guessPropValue(prop: PropDoc): string {
  if (/=>/.test(prop.type)) return `${prop.name}={() => {}}`;
  if (/boolean/.test(prop.type)) return prop.name;
  if (/\[\]/.test(prop.type)) return `${prop.name}={[]}`;
  if (/\bnumber\b/.test(prop.type)) return `${prop.name}={0}`;
  if (/^"[^"]*"(\s*\|\s*"[^"]*")*$/.test(prop.type.trim())) {
    const first = prop.type.split("|")[0].trim().replace(/"/g, "");
    return `${prop.name}="${first}"`;
  }
  if (/\bstring\b/.test(prop.type)) return `${prop.name}="..."`;
  // ReactNode, callbacks, or anything else unguessable — a placeholder
  // string is a valid value for all of these (ReactNode includes string;
  // an unused callback prop is harmless), and unlike a bare comment inside
  // `{}`, it's never invalid JSX in attribute position.
  return `${prop.name}="..."`;
}

/**
 * Fallback when a component's meta has no `usage` override: bare `<Name />`
 * only compiles when every prop is optional or defaulted. `meta.props`
 * already tracks which ones have a `default` — anything without one is
 * required, so this fills those in with a type-guessed placeholder instead
 * of shipping a Usage tab that doesn't actually work.
 */
function buildFallbackUsage(name: string, props: PropDoc[] = []): string {
  const required = props.filter((p) => p.default === undefined && p.name !== "children");
  const hasChildren = props.some((p) => p.name === "children" && p.default === undefined);

  const attrs = required.map(guessPropValue);
  const attrsBlock = attrs.length ? `\n      ${attrs.join("\n      ")}\n    ` : "";

  if (hasChildren) {
    return `  return (\n    <${name}${attrsBlock}>\n      Content\n    </${name}>\n  );`;
  }
  if (attrs.length) {
    return `  return (\n    <${name}${attrsBlock}/>\n  );`;
  }
  return `  return <${name} />;`;
}

/** npm packages the listed files import, plus what the meta declares. */
function packagesFor(files: SourceFile[], declared: string[]) {
  const names = new Set(declared);
  for (const { code } of files) {
    for (const specifier of importSpecifiers(code)) {
      if (specifier.startsWith(".") || specifier.startsWith("@/")) continue;
      const parts = specifier.split("/");
      names.add(specifier.startsWith("@") ? `${parts[0]}/${parts[1]}` : parts[0]);
    }
  }
  names.delete("react");
  names.delete("react-dom");
  return [...names].sort();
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
  const [activeFile, setActiveFile] = useState(0);

  useEffect(() => {
    let alive = true;
    entry.loadSource().then(
      (files) => alive && setSources(files),
      () => alive && setFailed(true),
    );
    return () => {
      alive = false;
    };
  }, [entry]);

  const loadDemo = useCallback(() => entry.loadDemo(), [entry]);

  const { meta } = entry;
  const category = categoryById.get(meta.category);
  const index = ordered.indexOf(entry);
  const prev = ordered[index - 1];
  const next = ordered[index + 1];
  const related = relatedTo(entry);
  const playground = playgrounds.find((item) => item.id === meta.id);
  const componentName = entry.file.replace(".tsx", "");
  const importPath = `@/components/${entry.dir}/${componentName}`;
  const usageBody = meta.usage ?? buildFallbackUsage(componentName, meta.props);
  const usage: SourceFile = {
    file: "Usage",
    lang: "tsx",
    code: `import { ${componentName} } from "${importPath}";\n\nexport default function Demo() {\n${usageBody}\n}`,
  };
  const main = sources[0];
  const tabs = main ? [usage, ...sources] : [usage];
  const active = tabs[activeFile] ?? usage;
  const packages = packagesFor(sources, meta.dependencies);
  const install = packages.length ? `npm install ${packages.join(" ")}` : "";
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
          {install ? <CopyButton label="Copy install" text={install} /> : null}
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
          <Note title="Install">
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
