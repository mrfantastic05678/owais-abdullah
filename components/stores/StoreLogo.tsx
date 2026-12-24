"use client";

import { useState } from "react";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";

interface StoreLogoProps {
  src?: string | null;
  name: string;
  sizes: string;
  className?: string;
  iconClassName?: string;
  priority?: boolean;
}

/** Store logo that falls back to a bag icon when there is no image or it fails to load. */
export function StoreLogo({ src, name, sizes, className = "", iconClassName = "h-6 w-6", priority }: StoreLogoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return <ShoppingBag className={`${iconClassName} text-muted-foreground/60`} aria-hidden="true" />;
  }

  return (
    <Image
      // An image can fail before React attaches onError, so check it on mount too.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailedSrc(src);
      }}
      src={src}
      alt={`${name} logo`}
      fill
      className={`object-cover ${className}`}
      sizes={sizes}
      priority={priority}
      unoptimized
      onError={() => setFailedSrc(src)}
    />
  );
}
