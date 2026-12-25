import { Link } from "react-router-dom";
import { TemplatePreview } from "@/components/site/TemplatePreview";
import { Container } from "@/components/ui/container/Container";
import { registry } from "@/registry/components";
import { templates } from "@/registry/templates";
import { cn } from "@/lib/cn";

const ring = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--foreground)]";
const componentId = new Map(registry.map((entry) => [entry.meta.name, entry.meta.id]));

export default function TemplatesPage() {
  return (
    <Container className="py-8 lg:py-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-5xl font-bold tracking-tight sm:text-7xl">Templates</h1>
        <p className="max-w-md text-base leading-relaxed text-[var(--muted)]">
          {templates.length} whole pages built from the library. Each opens on its own, with its own colours, and every
          brand in them is invented.
        </p>
      </header>

      <ul className="grid gap-x-4 gap-y-10 lg:grid-cols-2">
        {templates.map((template, index) => {
          const used = template.stack.filter((name) => componentId.has(name));
          // an odd count would leave a hole at the end, so the first one takes a whole row
          const wide = index === 0 && templates.length % 2 === 1;
          return (
            <li key={template.id} className={cn("min-w-0", wide && "lg:col-span-2")}>
              <Link
                to={`/templates/${template.id}`}
                aria-label={`Open ${template.name}`}
                className={cn(
                  "group block overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border-strong)] transition-colors duration-[var(--dur-base)] hover:border-[var(--foreground)]",
                  ring,
                )}
              >
                <TemplatePreview
                  template={template}
                  className={cn("aspect-[16/10]", wide && "lg:aspect-[21/9]")}
                />
              </Link>

              <div className="mt-4">
                <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  <Link to={`/templates/${template.id}`} className={cn("hover:underline", ring)}>
                    {template.name}
                  </Link>
                </h2>
                <div>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
                    {template.description}
                  </p>
                  {used.length ? (
                    <p className="mt-2 text-sm">
                      Uses{" "}
                      {used.map((name, i) => (
                        <span key={name}>
                          <Link
                            to={`/components/${componentId.get(name)}`}
                            className={cn("underline decoration-[var(--border-strong)] underline-offset-4 hover:decoration-[var(--foreground)]", ring)}
                          >
                            {name}
                          </Link>
                          {i < used.length - 1 ? ", " : ""}
                        </span>
                      ))}
                    </p>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
