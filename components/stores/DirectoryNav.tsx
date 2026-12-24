"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";

const LINKS = [
  { href: "/stores", label: "Directory" },
  { href: "/stores/category/fashion", label: "Fashion" },
  { href: "/stores/category/beauty", label: "Beauty" },
  { href: "/stores/category/home-living", label: "Home & Living" },
];

/** Secondary navigation for the store directory; marks the page you are on. */
export function DirectoryNav() {
  const pathname = usePathname();

  return (
    <div className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar border-b border-border pb-3 text-sm">
      <nav aria-label="Store directory" className="flex shrink-0 items-center gap-1">
        {LINKS.map(({ href, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                active ? "bg-accent-soft text-accent-text" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="flex shrink-0 items-center gap-2">
        <Link
          href="/stores/claim"
          aria-current={pathname === "/stores/claim" ? "page" : undefined}
          className="rounded-lg border border-border bg-card px-3.5 py-1.5 font-medium text-foreground transition-colors hover:bg-muted"
        >
          Claim Listing
        </Link>
        <Link
          href="/stores/submit"
          aria-current={pathname === "/stores/submit" ? "page" : undefined}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Submit Store
        </Link>
      </div>
    </div>
  );
}
