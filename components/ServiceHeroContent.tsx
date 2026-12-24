"use client";

import React from "react";
import Link from "next/link";
import { titleCase } from "@/lib/title-case";
import { motion } from "motion/react";
import { ChevronRight, ArrowRight } from "lucide-react";
import {
  Bot,
  Zap,
  Rocket,
  ShoppingCart,
  Lightbulb,
  Cpu,
  LucideIcon,
} from "lucide-react";
import ServiceHeroIcon from "./ServiceHeroIcon";

// Icon mapping inside client component
const iconMap: Record<string, LucideIcon> = {
  Bot,
  Zap,
  Rocket,
  ShoppingCart,
  Lightbulb,
  Cpu,
};

interface ServiceHeroContentProps {
  title: string;
  tagline: string;
  longDescription: string;
  iconName: string;
  gradient: string;
}

const ServiceHeroContent: React.FC<ServiceHeroContentProps> = ({
  title,
  tagline,
  longDescription,
  iconName,
  gradient,
}) => {
  const Icon = iconMap[iconName] || Lightbulb;

  return (
    <section className="relative overflow-hidden">
      {/* Background gradient blob */}
      <div
        className={`absolute -top-20 -right-20 w-96 h-96 bg-gradient-to-br ${gradient} rounded-full blur-3xl opacity-10`}
      />
      <div
        className={`absolute -bottom-20 -left-20 w-96 h-96 bg-gradient-to-br ${gradient} rounded-full blur-3xl opacity-5`}
      />

      <div className="max-w-7xl mx-auto px-5 pt-6 pb-14 sm:pb-24 md:pt-8 relative">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left side - Content */}
          <div className="order-2 md:order-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center gap-3 mb-4"
            >
              <Link
                href="/services"
                className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-accent-text transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5 mr-1 rotate-180" />
                Back to Services
              </Link>
              <span className="text-muted-foreground/40 text-xs">/</span>
              <span className="text-sm text-muted-foreground">Written spec included</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-5xl font-extrabold text-foreground tracking-tight mb-3"
            >
              {titleCase(title)}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg sm:text-xl text-accent-text font-semibold mb-4"
            >
              {titleCase(tagline)}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-muted-foreground text-base sm:text-lg leading-relaxed mb-6"
            >
              {longDescription}
            </motion.p>

            {/* Micro-specs telemetry pills */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="flex flex-wrap gap-2 sm:gap-2.5 mb-8 text-sm text-muted-foreground"
            >
              <span className="px-2.5 py-1 rounded-lg border border-border bg-card text-foreground font-medium">
                ✓ 100% Type-Safe
              </span>
              <span className="px-2.5 py-1 rounded-lg border border-border bg-card text-foreground font-medium">
                ✓ Written Spec Included
              </span>
              <span className="px-2.5 py-1 rounded-lg border border-border bg-card text-emerald-600 dark:text-emerald-400 font-medium">
                ✓ Production Ready
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap gap-4"
            >
              <Link href="#contact" className="group inline-flex items-center justify-center px-7 sm:px-8 py-3.5 text-accent-foreground bg-accent hover:bg-accent-hover rounded-md font-medium transition-all shadow-md cursor-pointer">
                <span>Get Started</span>
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="#pricing" className="group inline-flex items-center justify-center px-7 sm:px-8 py-3.5 text-foreground bg-card hover:bg-muted border border-border hover:border-accent/40 rounded-md font-medium transition-all cursor-pointer min-w-[10rem]">
                <span>View Pricing</span>
              </Link>
            </motion.div>
          </div>

          {/* Right side - Large Animated Icon */}
          <div className="order-1 md:order-2 flex justify-center">
            <ServiceHeroIcon icon={Icon} gradient={gradient} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServiceHeroContent;
