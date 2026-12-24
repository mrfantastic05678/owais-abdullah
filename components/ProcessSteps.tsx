"use client";

import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { titleCase } from "@/lib/title-case";

export interface ProcessStep {
  num: string;
  title: string;
  desc: string;
}

interface ProcessStepsProps {
  eyebrow?: string;
  heading: React.ReactNode;
  headingHighlight?: string[];
  description: string;
  steps: ProcessStep[];
}

/** "01 / SPEC" → { index: "01", phase: "Spec" } */
function splitNum(num: string) {
  const [index, phase = ""] = num.split("/").map((s) => s.trim());
  return { index, phase: phase.charAt(0) + phase.slice(1).toLowerCase() };
}

export default function ProcessSteps({
  eyebrow = "How I Work",
  heading,
  description,
  steps,
}: ProcessStepsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  const eyebrowText = titleCase(eyebrow.split("·")[0].trim());

  return (
    <section className="max-w-7xl mx-auto px-5 pb-14 sm:pb-24">
      <Reveal className="grid lg:grid-cols-12 gap-6 lg:gap-12 items-end">
        <div className="lg:col-span-7">
          <span className="text-sm font-medium text-accent-text">{eyebrowText}</span>
          <h2 className="mt-3 text-3xl sm:text-5xl leading-[1.05] text-foreground">{heading}</h2>
        </div>
        <p className="lg:col-span-5 text-base text-muted-foreground leading-relaxed">{description}</p>
      </Reveal>

      <div ref={ref} className="relative mt-10 sm:mt-20">
        {/* Track: a hairline that fills with the accent as the section scrolls by */}
        <div aria-hidden className="absolute left-0 right-0 top-[7px] hidden lg:block h-px bg-border">
          <motion.div
            className="h-full origin-left bg-accent"
            style={{ scaleX: reduce ? 1 : progress }}
          />
        </div>

        <RevealGroup as="ol" className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-10 gap-y-8 sm:gap-y-12" gap={0.12}>
          {steps.map((step) => {
            const { index, phase } = splitNum(step.num);
            return (
              <RevealItem as="li" key={step.num} className="relative">
                <span
                  aria-hidden
                  className="relative z-10 hidden sm:block w-[15px] h-[15px] rounded-full border-2 border-accent bg-background"
                />
                <div className="border-t border-border pt-4 sm:mt-7 sm:border-0 sm:pt-0 flex items-baseline gap-2.5 text-sm font-medium">
                  <span className="tabular-nums text-accent-text">{index}</span>
                  <span className="text-muted-foreground">{phase}</span>
                </div>
                <h3 className="mt-2 sm:mt-3 text-xl font-semibold tracking-tight text-foreground">{step.title}</h3>
                <p className="mt-2 sm:mt-3 text-[15px] text-muted-foreground leading-relaxed max-w-[30ch]">
                  {step.desc}
                </p>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </div>
    </section>
  );
}
