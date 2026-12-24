"use client";

import { useEffect, useRef } from "react";
import { animate, useInView } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

// power2.out, matching the previous GSAP ease
const EASE_OUT_QUAD: [number, number, number, number] = [0.25, 0.46, 0.45, 0.94];

const STATS = [
  { value: 3, suffix: "+ Years", label: "Production Engineering" },
  { value: 65, suffix: "+", label: "Projects Shipped Worldwide" },
  { value: 1, suffix: " Live SaaS", label: "Founded & Deployed (Octively)" },
  { value: 100, suffix: "% Spec", label: "Zero AI Vibe Coding" },
];

export default function StatsBand() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  // Fires when the band's top passes 85% of the viewport (IntersectionObserver,
  // no ScrollTrigger). Counts up on enter, resets when scrolled back above it.
  const inView = useInView(containerRef, { margin: "0px 0px -15% 0px" });

  useEffect(() => {
    const root = containerRef.current;
    if (reduced || !root) return;
    const nums = root.querySelectorAll<HTMLElement>("[data-count]");

    if (!inView) {
      // Only reset when the band is below the viewport (user scrolled back up)
      if (root.getBoundingClientRect().top > 0) {
        nums.forEach((el) => {
          el.textContent = `0${el.dataset.suffix || ""}`;
        });
      }
      return;
    }

    const controls = Array.from(nums).map((el) =>
      animate(0, Number(el.dataset.count || 0), {
        duration: 1.2,
        ease: EASE_OUT_QUAD,
        onUpdate: (n) => {
          el.textContent = `${Math.round(n)}${el.dataset.suffix || ""}`;
        },
      })
    );
    return () => controls.forEach((c) => c.stop());
  }, [inView, reduced]);

  return (
    <div 
      ref={containerRef} 
      className="my-6 sm:my-12 max-w-6xl mx-auto px-5 sm:px-6"
    >
      <div className="clean-glass-card p-5 sm:p-8 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center md:text-left">
        {STATS.map(({ value, suffix, label }, idx) => (
          <div 
            key={label} 
            className={`space-y-1 ${idx >= 2 ? "hidden md:block" : ""}`}
          >
            <span
              data-count={value}
              data-suffix={suffix}
              className={`block font-extrabold text-3xl sm:text-4xl tracking-tight tabular-nums ${
                idx === 1 
                  ? "text-teal-700 dark:text-teal-400"
                  : idx === 3
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-foreground"
              }`}
            >
              {value}
              {suffix}
            </span>
            <span className="block text-xs font-semibold text-muted-foreground">
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
