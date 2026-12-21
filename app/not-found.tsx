import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Page Not Found | Owais Abdullah",
  description: "The page you are looking for does not exist or has been moved.",
  robots: { index: false, follow: true },
};

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Services", href: "/services" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export default function NotFound() {
  return (
    <main className="min-h-[68vh] max-w-3xl mx-auto px-4 sm:px-6 py-20 sm:py-28 flex flex-col items-center justify-center text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent mb-4">
        Error 404
      </p>

      <h1
        className="font-heading text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-foreground mb-4"
        style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
      >
        Page not found
      </h1>

      <p className="text-sm sm:text-base text-muted-foreground max-w-md leading-relaxed mb-9">
        The link may be outdated or the page may have been moved. Use one of the links below to continue exploring.
      </p>

      <nav aria-label="Helpful links" className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        {QUICK_LINKS.map((item) => {
          const isHome = item.href === "/";
          return (
            <Link
              key={item.href}
              href={item.href}
              className={
                isHome
                  ? "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-accent-foreground hover:bg-accent-hover text-xs sm:text-sm font-semibold transition-colors shadow-xs"
                  : "inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-border bg-card text-foreground hover:border-accent hover:text-accent text-xs sm:text-sm font-medium transition-colors"
              }
            >
              {isHome && <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{item.label}</span>
              {!isHome && <ArrowUpRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />}
            </Link>
          );
        })}
      </nav>
    </main>
  );
}
