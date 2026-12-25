import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
} from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Bell, Dice5, RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  defaultProps,
  playgrounds,
  type Control,
  type PlaygroundConfig,
} from "@/registry/playground";
import { CodeBlock } from "@/components/site/CodeBlock";
import { RouteFallback } from "@/components/site/RouteFallback";
import { FpsMeter } from "@/components/site/FpsMeter";
import { CopyButton } from "@/components/site/gallery/CopyButton";
import { PreviewBoundary } from "@/components/site/gallery/PreviewBoundary";
import { readProps, writeProps } from "@/components/site/gallery/playgroundUrl";
import { getComponent } from "@/registry/components";
import { Button } from "@/components/ui/button/Button";
import NotFoundPage from "./NotFoundPage";

function StageChild({ kind }: { kind: PlaygroundConfig["child"] }) {
  if (kind === "button") {
    return (
      <Button size="lg" variant="gradient">
        Pull me
      </Button>
    );
  }
  if (kind === "icon") {
    // Big enough that a few degrees of wiggle are actually visible on stage.
    return <Bell className="size-12 text-[var(--primary)]" aria-hidden />;
  }
  if (kind === "tags") {
    return (
      <>
        {["motion", "canvas", "shaders", "scroll", "cursor", "webgl"].map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 font-mono text-xs"
          >
            {tag}
          </span>
        ))}
      </>
    );
  }
  return (
    <div className="w-64 p-8 text-center">
      <p className="text-sm font-semibold">Wrapped content</p>
      <p className="mt-2 text-xs text-[var(--muted)]">
        Anything can go inside the effect.
      </p>
    </div>
  );
}

function ControlRow({
  control,
  value,
  onChange,
}: {
  control: Control;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const label = control.label ?? control.name;

  if (control.kind === "number") {
    return (
      <label className="block">
        <span className="flex items-center justify-between text-xs text-[var(--muted)]">
          {label}
          <span className="text-[var(--foreground)]">{String(value)}</span>
        </span>
        <input
          type="range"
          min={control.min}
          max={control.max}
          step={control.step}
          value={Number(value)}
          onChange={(event) => onChange(Number(event.target.value))}
          className="mt-2 h-4 w-full cursor-pointer accent-[var(--primary)]"
        />
      </label>
    );
  }

  if (control.kind === "boolean") {
    return (
      <label className="flex cursor-pointer items-center justify-between gap-3">
        <span className="text-xs text-[var(--muted)]">{label}</span>
        <button
          type="button"
          role="switch"
          aria-label={label}
          aria-checked={Boolean(value)}
          onClick={() => onChange(!value)}
          className={cn(
            "relative h-5 w-9 rounded-full border transition-colors",
            value
              ? "border-[var(--primary)] bg-[color-mix(in_oklab,var(--primary)_35%,transparent)]"
              : "border-[var(--border-strong)] bg-[var(--surface-3)]",
          )}
        >
          <span
            className={cn(
              "absolute top-1/2 size-3.5 -translate-y-1/2 rounded-full bg-[var(--foreground)] transition-[left] duration-200",
              value ? "left-[18px]" : "left-0.5",
            )}
          />
        </button>
      </label>
    );
  }

  if (control.kind === "color") {
    return (
      <label className="flex items-center justify-between gap-3">
        <span className="text-xs text-[var(--muted)]">{label}</span>
        <span className="flex items-center gap-2">
          <span className="font-mono text-[11px]">{String(value)}</span>
          <input
            type="color"
            value={String(value)}
            onChange={(event) => onChange(event.target.value)}
            className="size-7 cursor-pointer rounded-[6px] border border-[var(--border)] bg-transparent"
          />
        </span>
      </label>
    );
  }

  if (control.kind === "select") {
    return (
      <label className="block">
        <span className="text-xs text-[var(--muted)]">{label}</span>
        <select
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          className="mt-2 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs"
        >
          {control.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <label className="block">
      <span className="text-xs text-[var(--muted)]">{label}</span>
      <input
        value={String(value)}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs"
      />
    </label>
  );
}

function formatProp(value: unknown) {
  if (typeof value === "string") return `"${value}"`;
  return `{${JSON.stringify(value)}}`;
}

function buildSnippet(config: PlaygroundConfig, props: Record<string, unknown>) {
  const defaults = defaultProps(config);
  const entries = Object.entries(props).filter(
    ([key, value]) => value !== defaults[key] && key !== "children",
  );

  const attrs = entries
    .map(([key, value]) =>
      typeof value === "boolean"
        ? value
          ? `  ${key}`
          : `  ${key}={false}`
        : `  ${key}=${formatProp(value)}`,
    )
    .join("\n");

  const children = props.children as string | undefined;

  if (config.child || children) {
    const inner = children ?? "  {/* your content */}";
    return attrs
      ? `<${config.tag}\n${attrs}\n>\n  ${inner}\n</${config.tag}>`
      : `<${config.tag}>\n  ${inner}\n</${config.tag}>`;
  }

  return attrs ? `<${config.tag}\n${attrs}\n/>` : `<${config.tag} />`;
}

export default function PlaygroundPage() {
  const { id = "" } = useParams();
  const config = playgrounds.find((item) => item.id === id);
  if (!config) return <NotFoundPage />;
  return <Playground key={config.id} config={config} />;
}

function Playground({ config }: { config: PlaygroundConfig }) {
  const [params, setParams] = useSearchParams();
  const [props, setProps] = useState(() => readProps(config, params));
  const [nonce, setNonce] = useState(0);
  const [link, setLink] = useState("");

  // Sliders fire on every pixel, so the URL follows once they settle.
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = writeProps(config, props);
      if (next.toString() !== window.location.search.slice(1)) {
        setParams(next, { replace: true });
      }
      const query = next.toString();
      setLink(
        `${window.location.origin}${window.location.pathname}${query ? `?${query}` : ""}`,
      );
    }, 250);
    return () => clearTimeout(timer);
  }, [config, props, setParams]);

  const Component = useMemo<ComponentType<Record<string, unknown>>>(
    () =>
      lazy(async () => {
        const module = await config.load();
        return { default: module[config.tag] };
      }),
    [config],
  );

  const randomize = useCallback(() => {
    const next: Record<string, unknown> = {};
    for (const control of config.controls) {
      if (control.kind === "number") {
        const steps = Math.round((control.max - control.min) / control.step);
        const value = control.min + Math.round(Math.random() * steps) * control.step;
        next[control.name] = Number(value.toFixed(2));
      } else if (control.kind === "boolean") {
        next[control.name] = Math.random() > 0.5;
      } else if (control.kind === "select") {
        next[control.name] =
          control.options[Math.floor(Math.random() * control.options.length)];
      } else {
        next[control.name] = control.value;
      }
    }
    setProps(next);
  }, [config]);

  const entry = getComponent(config.id);
  const importLine = entry
    ? `import { ${config.tag} } from "@/components/${entry.dir}/${entry.file.replace(".tsx", "")}";\n\n`
    : "";
  const snippet = importLine + buildSnippet(config, props);
  const childProps = config.child
    ? { children: <StageChild kind={config.child} /> }
    : {};

  return (
    <div className="pt-4 pb-10 lg:pt-5">
      <header className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            {config.name}
          </h1>
          <Link
            to={`/components/${config.id}`}
            className="text-[13px] text-[var(--muted)] underline underline-offset-4 hover:text-[var(--foreground)]"
          >
            Source and props
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyButton primary label="Copy JSX" text={snippet} />
          <CopyButton label="Copy link" text={link} disabled={!link} />
        </div>
      </header>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0 space-y-3">
          <div className="relative flex h-[min(62vh,640px)] min-h-[360px] items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] [contain:layout_paint]">
            <PreviewBoundary key={nonce}>
              <Suspense fallback={<RouteFallback label="loading" />}>
                {config.stage === "fill" ? (
                  <div className="absolute inset-0">
                    <Component {...props} />
                  </div>
                ) : (
                  <div
                    className={cn(
                      "relative z-10 flex flex-wrap items-center justify-center gap-4 p-6 text-center",
                      config.child === "tags" && "w-full",
                    )}
                  >
                    <Component {...props} {...childProps} />
                  </div>
                )}
              </Suspense>
            </PreviewBoundary>
            <FpsMeter className="absolute top-3 right-3 z-20" />
          </div>

          <CodeBlock code={snippet} filename="Generated JSX" maxHeight={260} />
        </div>

        <aside
          aria-label="Controls"
          className="h-fit rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] p-4 xl:sticky xl:top-20"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Controls</h2>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={randomize}
                className="flex items-center gap-1.5 rounded-[6px] px-2 py-1 text-xs text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
              >
                <Dice5 className="size-3.5" />
                Random
              </button>
              <button
                type="button"
                onClick={() => {
                  setProps(defaultProps(config));
                  setNonce((n) => n + 1);
                }}
                className="flex items-center gap-1.5 rounded-[6px] px-2 py-1 text-xs text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
              >
                <RotateCcw className="size-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            {config.controls.map((control) => (
              <ControlRow
                key={control.name}
                control={control}
                value={props[control.name]}
                onChange={(value) =>
                  setProps((prev) => ({ ...prev, [control.name]: value }))
                }
              />
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
