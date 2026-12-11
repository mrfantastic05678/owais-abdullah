"use client";

import React from "react";
import { motion, stagger, type Variants } from "motion/react";

const EASE = [0.16, 1, 0.3, 1] as const; // out-expo: fast start, long soft landing

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

type Tag = "div" | "section" | "ul" | "ol" | "li" | "header" | "span";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Seconds before this element starts. */
  delay?: number;
  as?: Tag;
}

/**
 * Fades and lifts an element into place the first time it scrolls into view.
 * Use below the fold only (content starts hidden). Reduced motion is handled in
 * globals.css: [data-reveal] elements skip the lift and only fade.
 */
export function Reveal({ children, className, delay = 0, as = "div" }: RevealProps) {
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      data-reveal=""
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      variants={
        delay
          ? {
              ...itemVariants,
              visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE, delay } },
            }
          : itemVariants
      }
    >
      {children}
    </Comp>
  );
}

interface RevealGroupProps {
  children: React.ReactNode;
  className?: string;
  /** Seconds between children. */
  gap?: number;
  as?: Tag;
}

/** Parent that staggers its <RevealItem> children in when the group enters view. */
export function RevealGroup({ children, className, gap = 0.08, as = "div" }: RevealGroupProps) {
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      data-reveal=""
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      variants={{ hidden: {}, visible: { transition: { delayChildren: stagger(gap) } } }}
    >
      {children}
    </Comp>
  );
}

/** Child of RevealGroup; inherits the group's timing. */
export function RevealItem({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: Tag;
}) {
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp data-reveal="" className={className} variants={itemVariants}>
      {children}
    </Comp>
  );
}
