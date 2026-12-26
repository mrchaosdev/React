import { useEffect, useId, useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/cn";
import { createStoredList } from "@/lib/stored-list";
import { installUrl } from "@/registry/catalogue";
import { CopyButton } from "@/components/site/gallery/CopyButton";
import type { ProjectItem } from "@/lib/project";

const RUNNERS = { npm: "npx shadcn@latest", pnpm: "pnpm dlx shadcn@latest", yarn: "yarn dlx shadcn@latest", bun: "bunx --bun shadcn@latest" };
type Runner = keyof typeof RUNNERS;
const choice = createStoredList("chaos-runner", 1);

/** The address people see in the command is the one this site is open at, so it is always a real one. */
function useOrigin() {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  return origin;
}

export function DownloadProject({ name, items, label = "Download project", className }: { name: string; items: ProjectItem[]; label?: string; className?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  return (
    <button
      type="button"
      aria-busy={state === "busy"}
      onClick={async () => {
        if (state === "busy") return;
        setState("busy");
        try {
          await (await import("@/lib/project")).downloadProject(name, items);
          setState("idle");
        } catch {
          setState("failed");
        }
      }}
      className={cn(
        "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface)] px-3 text-[13px] font-medium transition-[background-color,transform] duration-[var(--dur-fast)] hover:bg-[var(--surface-2)] active:scale-[0.97]",
        className,
      )}
    >
      {state === "busy" ? <LoaderCircle aria-hidden className="size-3.5 animate-spin" /> : <Download aria-hidden className="size-3.5" />}
      <span aria-live="polite">{state === "busy" ? "Packing…" : state === "failed" ? "Did not work. Try again" : label}</span>
    </button>
  );
}

/** One command for a project you have, one download for when you do not have one. */
export function InstallBox({ name, items, className }: { name: string; items: ProjectItem[]; className?: string }) {
  const id = useId();
  const origin = useOrigin();
  const picked = choice.use()[0];
  const runner: Runner = picked && picked in RUNNERS ? (picked as Runner) : "npm";
  const installable = items.filter((item) => item.kind !== "templates");
  const command = `${RUNNERS[runner]} add ${installable.map((item) => installUrl(item, origin)).join(" ")}`;
  const local = /^https?:\/\/(localhost|127\.|\[::1\])/.test(origin);

  return (
    <section aria-labelledby={id} className={cn("rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 id={id} className="text-sm font-semibold">Add it to your project</h2>
        {installable.length ? (
          <div role="group" aria-label="Package manager" className="flex gap-0.5">
            {(Object.keys(RUNNERS) as Runner[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={key === runner}
                onClick={() => choice.set([key])}
                className="rounded-[6px] px-2.5 py-1 text-xs text-[var(--muted)] hover:text-[var(--foreground)] aria-pressed:bg-[var(--surface-3)] aria-pressed:text-[var(--foreground)]"
              >
                {key}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {installable.length ? (
        <div className="mt-3 flex items-start gap-2">
          <code className="no-scrollbar max-h-28 min-h-9 min-w-0 flex-1 overflow-auto rounded-[var(--radius-sm)] bg-[var(--background)] px-3 py-2.5 font-mono text-xs leading-relaxed break-all">{command}</code>
          <CopyButton primary label="Copy" text={command} />
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-prose text-[13px] leading-relaxed text-[var(--muted)]">
          {installable.length
            ? "For React projects with Tailwind 4 and shadcn set up. It brings the files, packages and colours. No project yet? The download runs on its own."
            : "Unzip, then npm install and npm run dev."}
          {installable.length && installable.length < items.length ? " Whole pages only come with the download." : ""}
          {local && installable.length ? " You are on localhost, so the command only works on this computer." : ""}
        </p>
        <DownloadProject name={name} items={items} />
      </div>
    </section>
  );
}
