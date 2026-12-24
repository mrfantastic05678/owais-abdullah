import React from "react";
import Link from "next/link";
import { DirectoryCategory } from "@/schema/directory";
import { Sparkles, Shirt, Home, ArrowUpRight, ShoppingBag, type LucideIcon } from "lucide-react";

interface CategoryCardProps {
  category: DirectoryCategory;
}

const ICONS: Record<string, LucideIcon> = {
  fashion: Shirt,
  beauty: Sparkles,
  "home-living": Home,
  home: Home,
};

export const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  const { name, slug, description, storeCount } = category;
  const Icon = ICONS[slug.toLowerCase()] ?? ShoppingBag;
  const count = storeCount || 0;

  return (
    <Link
      href={`/stores/category/${slug}`}
      className="group flex flex-col rounded-2xl border border-border bg-card p-6 text-card-foreground transition-colors duration-300 hover:border-accent/40"
    >
      <div className="flex items-center justify-between">
        <Icon className="h-6 w-6 text-accent-text" strokeWidth={1.75} aria-hidden="true" />
        <ArrowUpRight
          className="h-4 w-4 text-muted-foreground transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-text"
          aria-hidden="true"
        />
      </div>
      <h3 className="mt-6 text-xl font-semibold tracking-tight text-foreground">{name}</h3>
      {description && (
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-2">{description}</p>
      )}
      <p className="mt-4 text-sm font-medium tabular-nums text-accent-text">
        {count} {count === 1 ? "store" : "stores"}
      </p>
    </Link>
  );
};
