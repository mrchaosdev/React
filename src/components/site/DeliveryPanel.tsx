import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Check,
  ChevronDown,
  CircleDashed,
  Clock3,
  Copy,
  Download,
  FileCode2,
  Monitor,
  Package,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import type { PackageGraph } from "@/registry/source-graph";
import {
  buildReactPackage,
  getDelivery,
  htmlCopyResult,
  promptCopyResult,
  reactCopyResult,
  STATUS_LABEL,
  type CopyResult,
  type SourceFile,
} from "@/lib/delivery";
import {
  buildComponentPrompt,
  DEFAULT_PROMPT_OPTIONS,
  DEPENDENCIES_LABEL,
  OUTPUT_LABEL,
  promptDeliverySection,
  promptTargetRequirements,
  referenceSources,
  STYLING_LABEL,
  TARGET_LABEL,
  type PromptOptions,
} from "@/lib/component-prompt";
import { CodeBlock } from "./CodeBlock";
import type { ComponentMeta, DeliveryStatus } from "@/types/component";

const STATUS_ICON: Record<DeliveryStatus, typeof ShieldCheck> = {
  verified: ShieldCheck,
  "in-review": Clock3,
  generated: Sparkles,
  unavailable: CircleDashed,
};

/** Status is never carried by colour alone — every pill has an icon and a word. */
const STATUS_STYLE: Record<DeliveryStatus, string> = {
  verified: "bg-emerald-500/15 text-[color-mix(in_oklab,#10b981_50%,var(--foreground))]",
  "in-review": "bg-amber-500/15 text-[color-mix(in_oklab,#f59e0b_50%,var(--foreground))]",
  generated:
    "bg-[color-mix(in_oklab,var(--primary)_18%,transparent)] text-[var(--primary-text)]",
  unavailable: "bg-[var(--surface-3)] text-[var(--muted)]",
};

function StatusPill({ status }: { status: DeliveryStatus }) {
  const Icon = STATUS_ICON[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-wide",
        STATUS_STYLE[status],
      )}
    >
      <Icon className="size-3" aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}

type ActionProps = {
  onClick: () => void;
  children: ReactNode;
  variant?: "primary" | "ghost";
  disabled?: boolean;
  expanded?: boolean;
};

function Action({ onClick, children, variant = "ghost", disabled, expanded }: ActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-expanded={expanded}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-[var(--radius-sm)] px-3 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary"
          ? "bg-[var(--primary)] text-[var(--on-primary)] hover:opacity-90"
          : "border border-[var(--border)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]",
      )}
    >
      {children}
    </button>
  );
}

function Card({
  icon: Icon,
  title,
  status,
  facts,
  evidence,
  children,
}: {
  icon: typeof Package;
  title: string;
  status: DeliveryStatus;
  facts: string;
  evidence: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold tracking-tight">
          <Icon className="size-4 text-[var(--primary)]" aria-hidden />
          {title}
        </h3>
        <StatusPill status={status} />
      </div>
      <p className="font-mono text-[11px] text-[var(--muted)]">{facts}</p>
      <p className="min-h-[2.5rem] text-xs leading-relaxed text-[var(--muted)]">{evidence}</p>
      <div className="mt-auto flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Select<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
}) {
  const id = `delivery-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5">
      <span className="font-mono text-[10px] tracking-wider text-[var(--muted)] uppercase">
        {label}
      </span>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-2 text-xs text-[var(--foreground)]"
      >
        {(Object.entries(options) as [T, string][]).map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * Renders a standalone HTML file the way a stranger's page would: an isolated
 * frame, no site CSS, no site tokens, nothing but the file itself. Whether the
 * body has a background at all is the file's own token fallback doing its job,
 * which is exactly the thing worth checking before calling one verified.
 */
function HtmlPreview({ code, title }: { code: string; title: string }) {
  const [narrow, setNarrow] = useState(false);
  const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  html { color-scheme: dark; }
  body {
    margin: 0;
    padding: 24px;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    background: var(--background, #181818);
    color: var(--foreground, #fffffe);
  }
</style>
</head>
<body>
${code}
</body>
</html>`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[var(--muted)]">
          The file on its own — no Chaos UI stylesheet, no site tokens.
        </p>
        <div className="flex gap-2">
          <Action onClick={() => setNarrow(false)}>
            <Monitor className="size-3.5" aria-hidden /> Full width
          </Action>
          <Action onClick={() => setNarrow(true)}>
            <Smartphone className="size-3.5" aria-hidden /> 390px
          </Action>
        </div>
      </div>
      <div
        className="mx-auto overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] transition-[max-width] duration-300"
        style={{ maxWidth: narrow ? 390 : "100%" }}
      >
        <iframe
          title={`${title} — standalone HTML preview`}
          srcDoc={page}
          sandbox="allow-scripts"
          className="block h-[420px] w-full bg-white"
        />
      </div>
      <p className="text-xs text-[var(--muted)]">
        Reduced motion cannot be toggled from here — check that one with the setting on in your
        OS before marking the file verified.
      </p>
    </div>
  );
}

function download(filename: string, code: string, type: string) {
  const url = URL.createObjectURL(new Blob([code], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

type Panel = "react" | "html" | "html-preview" | "ai" | null;

export type DeliveryPanelProps = {
  meta: ComponentMeta;
  /** Folder under src/components, e.g. `3d/chaos-sphere`. */
  dir: string;
  /** Production file name, e.g. `ChaosSphere.tsx`. */
  file: string;
  sources: SourceFile[];
  /** Resolved import graph, or `null` while it loads. */
  graph: PackageGraph | null;
};

/**
 * "Use this component" — the three ways out of this page, each with its own
 * honest status, its own file and dependency count, and one action that
 * produces everything needed rather than one file out of three.
 *
 * Panels expand inline rather than opening a dialog: nothing here is modal,
 * and an inline disclosure keeps focus order, Escape and back-navigation
 * behaving the way the rest of the page already does.
 */
export function DeliveryPanel({ meta, dir, file, sources, graph }: DeliveryPanelProps) {
  const [open, setOpen] = useState<Panel>(null);
  const [result, setResult] = useState<CopyResult | null>(null);
  const [options, setOptions] = useState<PromptOptions>(DEFAULT_PROMPT_OPTIONS);
  const { copy } = useCopyToClipboard();

  // A different component behind the same route means everything below is
  // about something else now.
  useEffect(() => {
    setOpen(null);
    setResult(null);
    setOptions(DEFAULT_PROMPT_OPTIONS);
  }, [dir, file]);

  // Both inputs have to be in before any status is drawn: with the file list
  // still empty, a component that ships HTML would flash "Not available".
  const delivery = useMemo(
    () =>
      graph && sources.length ? getDelivery({ meta, dir, file, graph, sources }) : null,
    [graph, meta, dir, file, sources],
  );

  const authoredPrompt = sources.find((source) => source.file.endsWith(".prompt.md"));
  const references = useMemo(() => referenceSources(sources), [sources]);

  /**
   * A hand-written `.prompt.md` is the better description of the component,
   * but it was written without knowing where the code is going — so the
   * chosen stack is prepended rather than the file being thrown away.
   */
  const composePrompt = useCallback(
    (includeSource: boolean) => {
      const selected: PromptOptions = { ...options, includeSource };
      if (!authoredPrompt) {
        return buildComponentPrompt({
          meta,
          componentDir: dir,
          componentFile: file,
          sources,
          options: selected,
        });
      }
      const attached = includeSource
        ? `\n## Reference implementation\n\n${references
            .map(
              (source) =>
                `### ${source.file}\n\n\`\`\`${source.lang}\n${source.code.trimEnd()}\n\`\`\``,
            )
            .join("\n\n")}\n`
        : "";
      return `${promptDeliverySection(selected)}\n${promptTargetRequirements(
        selected,
      )}\n${authoredPrompt.code.trimEnd()}\n${attached}`;
    },
    [authoredPrompt, references, meta, dir, file, sources, options],
  );

  const prompt = useMemo(() => composePrompt(false), [composePrompt]);

  if (!delivery) {
    return (
      <section className="mt-10">
        <h2 className="mb-3 text-sm font-semibold tracking-tight">Use this component</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-[var(--radius-md)] bg-[var(--surface-2)]"
            />
          ))}
        </div>
      </section>
    );
  }

  const { react, html, ai } = delivery;
  const packageText = buildReactPackage({ meta, dir, file, react });

  return (
    <section className="mt-10">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight">Use this component</h2>
        <p className="text-xs text-[var(--muted)]">
          Each path carries its own status. Nothing here is marked verified because it was generated.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card
          icon={Package}
          title="React"
          status={react.status}
          facts={[
            `${react.files.length} file${react.files.length === 1 ? "" : "s"}`,
            react.packages.length
              ? `${react.packages.length} dep${react.packages.length === 1 ? "" : "s"}`
              : "no dependencies",
            react.clientOnly ? "client-only" : "server-safe",
          ].join(" · ")}
          evidence={react.evidence}
        >
          <Action
            variant="primary"
            onClick={() => {
              copy(packageText);
              setResult(reactCopyResult(meta, react));
            }}
          >
            <Copy className="size-3.5" aria-hidden /> Copy package
          </Action>
          <Action
            expanded={open === "react"}
            onClick={() => setOpen(open === "react" ? null : "react")}
          >
            <ChevronDown
              className={cn("size-3.5 transition-transform", open === "react" && "rotate-180")}
              aria-hidden
            />
            View files
          </Action>
        </Card>

        <Card
          icon={FileCode2}
          title="HTML"
          status={html.status}
          facts={
            html.file
              ? "No build step · No dependencies"
              : "Use the AI path with an HTML target"
          }
          evidence={html.evidence}
        >
          {html.file ? (
            <>
              <Action
                variant={html.status === "verified" ? "primary" : "ghost"}
                onClick={() => {
                  copy(html.file!.code);
                  setResult(htmlCopyResult(meta));
                }}
              >
                <Copy className="size-3.5" aria-hidden /> Copy HTML
              </Action>
              <Action
                onClick={() => download(`${meta.id}.html`, html.file!.code, "text/html")}
              >
                <Download className="size-3.5" aria-hidden /> Download
              </Action>
              <Action
                expanded={open === "html-preview"}
                onClick={() => setOpen(open === "html-preview" ? null : "html-preview")}
              >
                <Monitor className="size-3.5" aria-hidden /> Preview
              </Action>
              <Action
                expanded={open === "html"}
                onClick={() => setOpen(open === "html" ? null : "html")}
              >
                <ChevronDown
                  className={cn("size-3.5 transition-transform", open === "html" && "rotate-180")}
                  aria-hidden
                />
                View source
              </Action>
            </>
          ) : (
            <Action
              onClick={() => {
                setOptions((current) => ({ ...current, target: "html", dependencies: "none" }));
                setOpen("ai");
              }}
            >
              <Sparkles className="size-3.5" aria-hidden /> Build HTML with AI
            </Action>
          )}
        </Card>

        <Card
          icon={Sparkles}
          title="Build with AI"
          status={ai.status === "verified" ? "verified" : "generated"}
          facts={`${TARGET_LABEL[options.target]} · ${STYLING_LABEL[options.styling]}`}
          evidence={ai.evidence}
        >
          <Action
            variant="primary"
            expanded={open === "ai"}
            onClick={() => setOpen(open === "ai" ? null : "ai")}
          >
            <ChevronDown
              className={cn("size-3.5 transition-transform", open === "ai" && "rotate-180")}
              aria-hidden
            />
            Create prompt
          </Action>
        </Card>
      </div>

      <div aria-live="polite" className="mt-4">
        {result ? (
          <div className="rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--surface)] p-4">
            <p className="flex items-center gap-2 text-sm font-medium">
              <Check className="size-4 text-emerald-400" aria-hidden />
              {result.title}
            </p>
            <p className="mt-1 font-mono text-[11px] text-[var(--muted)]">{result.summary}</p>
            <ol className="mt-3 space-y-1.5 text-xs text-[var(--muted)]">
              {result.steps.map((step, i) => (
                <li key={step} className="flex gap-2">
                  <span className="font-mono text-[var(--primary)]">{i + 1}.</span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>

      {open === "react" ? (
        <div className="mt-4 space-y-3">
          {react.unresolved.length ? (
            <p className="rounded-[var(--radius-sm)] bg-amber-500/10 p-3 text-xs text-amber-400">
              These imports are not in the package and have to be resolved by hand:{" "}
              {react.unresolved.map((u) => u.specifier).join(", ")}
            </p>
          ) : null}
          {react.usesAlias ? (
            <p className="text-xs text-[var(--muted)]">
              Files import through <code className="font-mono">@/</code>, which maps to{" "}
              <code className="font-mono">src/</code>. Keep the alias or rewrite those imports.
            </p>
          ) : null}
          {react.files.map((packageFile) => (
            <CodeBlock
              key={packageFile.path}
              code={packageFile.code}
              lang={packageFile.lang}
              filename={packageFile.path}
              maxHeight={320}
            />
          ))}
          <Action onClick={() => download(`${meta.id}-react-package.md`, packageText, "text/markdown")}>
            <Download className="size-3.5" aria-hidden /> Download package as Markdown
          </Action>
        </div>
      ) : null}

      {open === "html-preview" && html.file ? (
        <div className="mt-4">
          <HtmlPreview code={html.file.code} title={meta.name} />
        </div>
      ) : null}

      {open === "html" && html.file ? (
        <div className="mt-4 space-y-3">
          {html.status === "in-review" ? (
            <p className="rounded-[var(--radius-sm)] bg-amber-500/10 p-3 text-xs text-amber-400">
              This file has no recorded browser pass yet. Read it before shipping it — it is not
              advertised as production-ready.
            </p>
          ) : null}
          <CodeBlock
            code={html.file.code}
            lang="html"
            filename={html.file.file}
            maxHeight={420}
          />
        </div>
      ) : null}

      {open === "ai" ? (
        <div className="mt-4 space-y-4 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Select
              label="Target"
              value={options.target}
              options={TARGET_LABEL}
              onChange={(target) => setOptions((current) => ({ ...current, target }))}
            />
            <Select
              label="Styling"
              value={options.styling}
              options={STYLING_LABEL}
              onChange={(styling) => setOptions((current) => ({ ...current, styling }))}
            />
            <Select
              label="Output"
              value={options.output}
              options={OUTPUT_LABEL}
              onChange={(output) => setOptions((current) => ({ ...current, output }))}
            />
            <Select
              label="Dependencies"
              value={options.dependencies}
              options={DEPENDENCIES_LABEL}
              onChange={(dependencies) => setOptions((current) => ({ ...current, dependencies }))}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Action
              variant="primary"
              onClick={() => {
                copy(composePrompt(false));
                setResult(promptCopyResult(TARGET_LABEL[options.target], 0));
              }}
            >
              <Copy className="size-3.5" aria-hidden /> Copy prompt
            </Action>
            <Action
              onClick={() => {
                copy(composePrompt(true));
                setResult(promptCopyResult(TARGET_LABEL[options.target], references.length));
              }}
            >
              <Copy className="size-3.5" aria-hidden /> Copy prompt + source
            </Action>
          </div>

          <CodeBlock code={prompt} lang="markdown" filename="prompt.md" maxHeight={360} />
        </div>
      ) : null}
    </section>
  );
}
