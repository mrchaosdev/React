import { Link } from "react-router-dom";
import { Github } from "lucide-react";
import { site, navigation, repoUrl } from "@/config/site";
import { counts } from "@/registry/components";
import { Container } from "@/components/ui/container/Container";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] py-10">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link to="/" className="font-display text-lg font-bold">
              {site.name}
            </Link>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {counts.total} components, {counts.stable} stable. {site.version}
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-1">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="py-1 text-sm text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
              >
                {item.label}
              </Link>
            ))}
            {repoUrl ? (
              <a
                href={repoUrl}
                target="_blank"
                rel="noreferrer"
                className="py-1 text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
                aria-label="GitHub"
              >
                <Github aria-hidden className="size-4" />
              </a>
            ) : null}
          </nav>
        </div>
      </Container>
    </footer>
  );
}
