import { Link } from "react-router-dom";
import { Github } from "lucide-react";
import { site, navigation } from "@/config/site";
import { counts } from "@/registry/components";
import { Container } from "@/components/ui/container/Container";

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] py-10">
      <Container>
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <Link to="/" className="flex items-center gap-2 text-sm font-semibold">
              <span className="grid size-6 place-items-center rounded-[6px] bg-[linear-gradient(135deg,var(--primary),var(--secondary))] text-[11px] font-black text-white">
                C
              </span>
              {site.name}
            </Link>
            <p className="font-mono text-[11px] text-[var(--muted)]">
              {counts.total} components · {counts.stable} stable · {site.version}
            </p>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-xs text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
              >
                {item.label}
              </Link>
            ))}
            <a
              href={site.repo}
              target="_blank"
              rel="noreferrer"
              className="text-[var(--muted)] transition-colors hover:text-[var(--foreground)]"
              aria-label="GitHub"
            >
              <Github className="size-4" />
            </a>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
