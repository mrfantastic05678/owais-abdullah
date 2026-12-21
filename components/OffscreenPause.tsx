"use client";

import { useEffect } from "react";

/**
 * Pauses CSS animations inside any `[data-pause-offscreen]` element while it is
 * outside the viewport. Infinite decorative loops (hero constellation, skill
 * marquee) otherwise keep the compositor and style engine busy for the whole
 * page, which is what makes scrolling stutter on phones.
 */
export default function OffscreenPause() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>("[data-pause-offscreen]");
    if (!targets.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.target.classList.toggle("is-offscreen", !e.isIntersecting);
      },
      { rootMargin: "80px 0px" }
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);
  return null;
}
