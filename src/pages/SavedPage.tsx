import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { catalogueByKey } from "@/registry/catalogue";
import { saved } from "@/lib/stored-list";
import { Container } from "@/components/ui/container/Container";
import { buttonVariants } from "@/components/ui/button/Button";
import { CopyButton } from "@/components/site/gallery/CopyButton";
import { ItemPreview } from "@/components/site/ItemPreview";
import { InstallBox } from "@/components/site/InstallBox";
import { SaveButton } from "@/components/site/SaveButton";
import type { ProjectItem } from "@/lib/project";

/** The visitor's own shortlist. A link with `?items=` shows somebody else's without touching yours. */
export default function SavedPage() {
  const [params, setParams] = useSearchParams();
  const mine = saved.use();
  const [undo, setUndo] = useState<string[] | null>(null);
  const shared = params.get("items");
  const keys = shared ? shared.split(",") : mine;
  const items = keys.flatMap((key) => catalogueByKey.get(key) ?? []);
  const wanted = items.filter((item) => item.kind !== "playground").map(({ kind, id }) => ({ kind, id }) as ProjectItem);
  const link = typeof window === "undefined" ? "" : `${window.location.origin}${import.meta.env.BASE_URL}saved?items=${items.map((item) => item.key).join(",")}`;

  return (
    <Container className="py-8 lg:py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-6xl">{shared ? "A shared list" : "Saved"}</h1>
          <p className="mt-3 max-w-xl leading-relaxed text-[var(--muted)]">
            {shared
              ? `Somebody picked these ${items.length} for you.`
              : items.length
                ? "Kept in this browser. Take them all at once, or send the list to somebody."
                : "Nothing here yet. Press the bookmark on anything you like, then take it all with one command."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {shared && items.length ? (
            <button
              type="button"
              onClick={() => {
                saved.set([...new Set([...items.map((item) => item.key), ...mine])]);
                setParams({}, { replace: true });
              }}
              className={buttonVariants({ size: "sm" })}
            >
              Add to my list
            </button>
          ) : null}
          {items.length ? <CopyButton label="Copy link to this list" text={link} /> : null}
          {!shared && items.length ? (
            <button type="button" onClick={() => { setUndo(mine); saved.set([]); }} className={buttonVariants({ variant: "ghost", size: "sm" })}>
              Clear
            </button>
          ) : null}
          {!shared && undo && !items.length ? (
            <button type="button" onClick={() => { saved.set(undo); setUndo(null); }} className={buttonVariants({ variant: "outline", size: "sm" })}>
              Bring them back
            </button>
          ) : null}
        </div>
      </header>

      {items.length ? (
        <>
          <InstallBox name="chaos-ui-saved" items={wanted} className="mt-8" />
          <ul className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-4">
            {items.map((item) => (
              <li key={item.key} className="group relative overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface)] transition-colors hover:border-[var(--muted)]">
                <ItemPreview item={item} />
                <div className="flex items-center justify-between gap-3 py-1 pr-1 pl-3">
                  <h2 className="min-w-0 truncate text-sm font-medium">
                    <Link to={`/${item.key}`} className="after:absolute after:inset-0 after:z-10">{item.name}</Link>
                  </h2>
                  <span className="flex items-center gap-1 text-xs text-[var(--muted)]">
                    {item.hint}
                    <SaveButton quiet id={item.key} name={item.name} className="relative z-20" />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/components" className={buttonVariants({})}>Browse components</Link>
          <Link to="/sections" className={buttonVariants({ variant: "outline" })}>Browse sections</Link>
        </div>
      )}
    </Container>
  );
}
