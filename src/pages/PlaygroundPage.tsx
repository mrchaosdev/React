import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
} from "react";
import { Link, useParams } from "react-router-dom";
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
        <span className="flex items-center justify-between font-mono text-[11px] text-[var(--muted)]">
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
          className="mt-2 h-1 w-full cursor-pointer appearance-none rounded-full bg-[var(--surface-3)] accent-[var(--primary)]"
        />
      </label>
    );
  }

  if (control.kind === "boolean") {
    return (
      <label className="flex cursor-pointer items-center justify-between gap-3">
        <span className="font-mono text-[11px] text-[var(--muted)]">{label}</span>
        <button
          type="button"
          role="switch"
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
        <span className="font-mono text-[11px] text-[var(--muted)]">{label}</span>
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
        <span className="font-mono text-[11px] text-[var(--muted)]">{label}</span>
        <select
          value={String(value)}
          onChange={(event) => onChange(event.target.value)}
          className="mt-2 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs outline-none"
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
      <span className="font-mono text-[11px] text-[var(--muted)]">{label}</span>
      <input
        value={String(value)}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1.5 text-xs outline-none"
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

  const [props, setProps] = useState<Record<string, unknown>>(() =>
    config ? defaultProps(config) : {},
  );
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!config) return;
    setProps(defaultProps(config));
    setNonce((n) => n + 1);
  }, [config]);

  const Component = useMemo<ComponentType<Record<string, unknown>> | null>(() => {
    if (!config) return null;
    return lazy(async () => {
      const module = await config.load();
      return { default: module[config.tag] };
    });
  }, [config]);

  const randomize = useCallback(() => {
    if (!config) return;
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

  if (!config || !Component) return <NotFoundPage />;

  const snippet = buildSnippet(config, props);
  const childProps = config.child
    ? { children: <StageChild kind={config.child} /> }
    : {};

  return (
    <div className="py-8 sm:py-10">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">
            Playground
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            {config.name}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[var(--muted)]">
            Drive the real component with real props, then copy the exact JSX.
          </p>
        </div>
        <Link
          to={`/components/${config.id}`}
          className="text-xs text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          Open {config.name} docs →
        </Link>
      </header>

      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-5">
          <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)]">
            <Suspense fallback={<RouteFallback label="loading" />}>
              {config.stage === "fill" ? (
                <div key={nonce} className="absolute inset-0">
                  <Component {...props} />
                </div>
              ) : (
                <div
                  key={nonce}
                  className={cn(
                    "relative z-10 flex flex-wrap items-center justify-center gap-4 p-10 text-center",
                    config.child === "tags" && "w-full",
                  )}
                >
                  <Component {...props} {...childProps} />
                </div>
              )}
            </Suspense>
            <FpsMeter className="absolute top-3 right-3 z-20" />
          </div>

          <CodeBlock code={snippet} filename="generated.tsx" maxHeight={260} />
        </div>

        <aside className="h-fit rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 xl:sticky xl:top-24">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-mono text-[11px] tracking-[0.2em] text-[var(--muted)] uppercase">
              Controls
            </h2>
            <div className="flex gap-1">
              <button
                onClick={randomize}
                aria-label="Randomize"
                className="grid size-7 place-items-center rounded-[6px] text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
              >
                <Dice5 className="size-3.5" />
              </button>
              <button
                onClick={() => {
                  setProps(defaultProps(config));
                  setNonce((n) => n + 1);
                }}
                aria-label="Reset"
                className="grid size-7 place-items-center rounded-[6px] text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)]"
              >
                <RotateCcw className="size-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-4">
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
