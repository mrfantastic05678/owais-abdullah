import React from "react";

interface DirectoryHeadingProps {
  title: string;
  description?: string;
}

/** Section heading used across the store directory. */
export function DirectoryHeading({ title, description }: DirectoryHeadingProps) {
  return (
    <div>
      <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">{title}</h2>
      {description && <p className="mt-2 text-[15px] text-muted-foreground">{description}</p>}
    </div>
  );
}
