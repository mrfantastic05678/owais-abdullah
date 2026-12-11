import React from "react";
import { Reveal } from "@/components/ui/Reveal";

interface SectionHeaderProps {
  eyebrow: string;
  title: React.ReactNode;
  /** Optional second line in muted ink (two-tone display heading). */
  muted?: React.ReactNode;
  description?: React.ReactNode;
  /** Optional right-hand slot (meta text, link). */
  aside?: React.ReactNode;
  className?: string;
}

/** Shared section intro: small accent label, display heading, short lede. */
export function SectionHeader({ eyebrow, title, muted, description, aside, className = "" }: SectionHeaderProps) {
  return (
    <Reveal className={`flex flex-col sm:flex-row sm:items-end justify-between gap-6 ${className}`}>
      <div className="max-w-4xl">
        <span className="text-sm font-medium text-accent-text">{eyebrow}</span>
        <h2 className="mt-3 text-[2.25rem] sm:text-5xl lg:text-[3.5rem] leading-[1.04] text-foreground">
          {title}
          {muted && (
            <>
              <br />
              <span className="text-muted-foreground">{muted}</span>
            </>
          )}
        </h2>
        {description && (
          <p className="mt-4 text-base text-muted-foreground leading-relaxed max-w-xl">{description}</p>
        )}
      </div>
      {aside && <div className="text-sm text-muted-foreground shrink-0">{aside}</div>}
    </Reveal>
  );
}
