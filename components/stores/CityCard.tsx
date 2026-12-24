import React from "react";
import Link from "next/link";
import { DirectoryCity } from "@/schema/directory";
import { ArrowUpRight } from "lucide-react";

interface CityCardProps {
  city: DirectoryCity;
}

/** One hairline row per city. */
export const CityCard: React.FC<CityCardProps> = ({ city }) => {
  const { name, slug, storeCount } = city;
  const count = storeCount || 0;

  return (
    <Link
      href={`/stores/city/${slug}`}
      className="group flex items-center justify-between gap-4 border-t border-border py-5 transition-colors hover:border-accent/40"
    >
      <h3 className="text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-accent-text">
        {name}
      </h3>
      <span className="flex items-center gap-2 text-sm tabular-nums text-muted-foreground">
        {count} {count === 1 ? "store" : "stores"}
        <ArrowUpRight
          className="h-4 w-4 transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-text"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
};
