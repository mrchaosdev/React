import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Copy, ExternalLink, RotateCcw } from "lucide-react";
import { getSection, sections } from "@/registry/sections";
import { registryById } from "@/registry/components";
import { SECTION_GROUP_LABELS } from "@/registry/navigation";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { CodeBlock } from "@/components/site/CodeBlock";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { SectionFrame, frameSrc } from "@/components/site/sections/SectionFrame";
import { InstallBox } from "@/components/site/InstallBox";
import { SaveButton } from "@/components/site/SaveButton";
import { rememberOpened } from "@/lib/stored-list";
import NotFoundPage from "./NotFoundPage";

const DEVICES = {
  desktop: { label: "Desktop", width: 1280, height: 800 },
  tablet: { label: "Tablet", width: 768, height: 960 },
  mobile: { label: "Mobile", width: 390, height: 760 },
};
type Device = keyof typeof DEVICES;

const TOOL =
  "inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-3 py-1.5 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--foreground)] aria-pressed:bg-[var(--surface-3)] aria-pressed:text-[var(--foreground)]";

export default function SectionDetailPage() {
  const { id = "" } = useParams();
  const section = getSection(id);

  if (!section) return <NotFoundPage />;
  return <Detail key={section.id} id={section.id} />;
}

function Detail({ id }: { id: string }) {
  const section = getSection(id)!;
  const [device, setDevice] = useState<Device>(() =>
    typeof window !== "undefined" && window.innerWidth < 640 ? "mobile" : "desktop",
  );
  const [nonce, setNonce] = useState(0);
  const [view, setView] = useState({ width: 1280, height: 800, scale: 1 });
  const [code, setCode] = useState<string | null>(null);
  const [file, setFile] = useState("Section.tsx");
  const [failed, setFailed] = useState(false);
  const { copied, copy } = useCopyToClipboard();

  useEffect(() => rememberOpened(`sections/${id}`), [id]);

  useEffect(() => {
    let alive = true;
    section
      .loadSource()
      .then((files) => {
        if (!alive) return;
        setCode(files[0]?.code ?? "");
        setFile(files[0]?.file ?? "Section.tsx");
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [section]);

  const index = sections.findIndex((item) => item.id === section.id);
  const prev = sections[index - 1];
  const next = sections[index + 1];
  const uses = (section.meta.uses ?? []).flatMap((componentId) => registryById.get(componentId) ?? []);
  const { width, height } = DEVICES[device];

  return (
    <div className="py-6 sm:py-8">
      <Breadcrumbs
        items={[
          { label: "Sections", to: "/sections" },
          {
            label: SECTION_GROUP_LABELS[section.group] ?? section.group,
            to: `/sections?family=${section.group}`,
          },
          { label: section.name },
        ]}
      />

      <header className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-4xl font-bold tracking-tight break-words">{section.name}</h1>
          <p className="mt-2 max-w-xl leading-relaxed text-[var(--muted)]">{section.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
        <SaveButton id={`sections/${section.id}`} name={section.name} className="h-10" />
        <button
          type="button"
          disabled={code === null}
          onClick={() => code !== null && copy(code)}
          className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] px-4 text-sm font-medium transition-colors hover:border-[var(--primary)] disabled:opacity-50"
        >
          {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy source"}</span>
        </button>
        </div>
      </header>

      <div className="mt-6 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] p-2">
          <div role="group" aria-label="Preview width" className="flex gap-1">
            {(Object.keys(DEVICES) as Device[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={key === device}
                onClick={() => setDevice(key)}
                className={TOOL}
              >
                {DEVICES[key].label}
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            <button type="button" onClick={() => setNonce((n) => n + 1)} className={TOOL}>
              <RotateCcw aria-hidden className="size-3.5" />
              Replay
            </button>
            <a href={frameSrc(section.id)} target="_blank" rel="noreferrer" className={TOOL}>
              <ExternalLink aria-hidden className="size-3.5" />
              Full page
            </a>
          </div>
        </div>
        <SectionFrame
          key={`${device}-${nonce}`}
          id={section.id}
          title={`${section.name} preview`}
          width={width}
          height={height}
          fill={device === "desktop"}
          onResize={setView}
          className="bg-[var(--surface-2)]"
        />
      </div>
      <p className="mt-2 text-xs text-[var(--muted)] tabular-nums">
        A real {view.width} × {view.height}px viewport, shown at {Math.round(view.scale * 100)}%. Breakpoints apply as
        on a screen that size; scroll inside the frame.
      </p>

      <InstallBox name={section.id} items={[{ kind: "sections", id: section.id }]} className="mt-6" />

      {uses.length ? (
      <section aria-labelledby="built-from" className="mt-10">
        <h2 id="built-from" className="font-display text-2xl font-bold tracking-tight">
          Library components used
        </h2>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
            {uses.map((entry) => (
              <li key={entry.meta.id}>
                <Link
                  to={`/components/${entry.meta.id}`}
                  className="text-sm underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--primary)]"
                >
                  {entry.meta.name}
                </Link>
              </li>
            ))}
          </ul>
      </section>
      ) : null}

      <section aria-labelledby="source" className="mt-10">
        <h2 id="source" className="mb-3 font-display text-2xl font-bold tracking-tight">
          Source
        </h2>
        {code !== null ? (
          <CodeBlock code={code} filename={file} maxHeight={480} />
        ) : (
          <p className="text-sm text-[var(--muted)]">
            {failed ? "The source did not load. Reload the page to try again." : "Loading source…"}
          </p>
        )}
      </section>

      <nav
        aria-label="More sections"
        className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] pt-6 text-sm"
      >
        {prev ? (
          <Link to={`/sections/${prev.id}`} className="flex items-center gap-2 hover:text-[var(--primary)]">
            <ArrowLeft aria-hidden className="size-4" />
            {prev.name}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/sections/${next.id}`} className="flex items-center gap-2 hover:text-[var(--primary)]">
            {next.name}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
