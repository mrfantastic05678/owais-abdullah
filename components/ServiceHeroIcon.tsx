"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { LucideIcon, CheckCircle2 } from "lucide-react";

interface ServiceHeroIconProps {
  icon: LucideIcon;
  gradient?: string;
}

const ServiceHeroIcon: React.FC<ServiceHeroIconProps> = ({ icon: Icon }) => {
  const ref = useRef<HTMLDivElement>(null);

  // Gentle 3D perspective tilt driven by scroll
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [0, 8]);
  const rotateY = useTransform(scrollYProgress, [0, 1], [0, -8]);

  return (
    <div className="relative w-full max-w-[380px] sm:max-w-[420px]" ref={ref}>
      {/* Ambient background glow */}
      <div className="absolute -inset-4 bg-gradient-to-r from-teal-500/20 via-emerald-500/15 to-teal-600/20 rounded-[2.5rem] blur-2xl opacity-60 pointer-events-none" />

      {/* Main Architectural Spec Card */}
      <motion.div
        style={{ rotateX, rotateY }}
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="relative rounded-3xl border border-border bg-card p-6 sm:p-7 shadow-2xl overflow-hidden"
      >
        {/* Subtle grid pattern background */}
        <div className="absolute inset-0 bg-dot-lattice opacity-50 pointer-events-none" />
        <div className="absolute top-0 right-0 w-48 h-48 bg-accent-soft rounded-full blur-3xl pointer-events-none" />

        {/* Top HUD Header */}
        <div className="relative z-10 flex items-center justify-between pb-5 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-emerald-500" />
            <span className="text-sm font-medium text-accent-text">
              Available for projects
            </span>
          </div>
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-accent-soft text-accent-text border border-accent/25">
            Spec-first
          </span>
        </div>

        {/* Center Illuminated Holographic Stage */}
        <div className="relative z-10 my-8 flex items-center justify-center">
          {/* Orbital pulse rings */}
          <div className="absolute w-40 h-40 sm:w-44 sm:h-44 rounded-full border border-accent/25 animate-ping opacity-20 pointer-events-none" />
          <div className="absolute w-36 h-36 sm:w-40 sm:h-40 rounded-full border border-accent/25 pointer-events-none" />

          {/* Central Holographic Icon Badge */}
          <motion.div
            className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-teal-500/20 via-teal-500/10 to-emerald-500/20 border border-accent/25 flex items-center justify-center shadow-xl shadow-teal-500/20"
            animate={{
              y: [-3, 3, -3],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Icon className="w-12 h-12 sm:w-14 sm:h-14 text-accent-text drop-shadow-md" />
          </motion.div>

          {/* Floating Telemetry Pill 1 (Top Left) */}
          <motion.div
            className="absolute -top-3 left-0 sm:left-2 flex items-center gap-1.5 px-3 py-1 rounded-full bg-card/95 border border-border shadow-md text-xs text-foreground backdrop-blur-md"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Type-Safe API</span>
          </motion.div>

        </div>

        {/* What every project includes */}
        <dl className="relative z-10 pt-5 border-t border-border grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Starts with</dt>
            <dd className="mt-0.5 font-semibold text-foreground">Written spec</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Ends with</dt>
            <dd className="mt-0.5 font-semibold text-foreground">Full code handover</dd>
          </div>
        </dl>
      </motion.div>
    </div>
  );
};

export default ServiceHeroIcon;
