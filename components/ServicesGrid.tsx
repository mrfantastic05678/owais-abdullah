"use client";

import React from "react";
import Link from "next/link";
import { services } from "@/data/services";
import { ArrowRight, Bot, Zap, Rocket, ShoppingCart, Lightbulb, Cpu } from "lucide-react";
import { RevealGroup, RevealItem } from "@/components/ui/Reveal";
import { titleCase } from "@/lib/title-case";

// Icon mapping
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Bot: Bot,
  Zap: Zap,
  Rocket: Rocket,
  ShoppingCart: ShoppingCart,
  Lightbulb: Lightbulb,
  Cpu: Cpu,
};

// Context-rich action button labels per service (eliminating repetitive "Learn More" slop)
const actionLabels: Record<string, { primary: string; secondary: string }> = {
  "digital-fte": { primary: "Explore Digital FTEs", secondary: "System Architecture" },
  "ai-agents": { primary: "View Agent Workflows", secondary: "Multi-Model Pipelines" },
  "saas-development": { primary: "Inspect SaaS Blueprint", secondary: "Next.js & TypeScript" },
  "cms-ecommerce": { primary: "View Headless Stores", secondary: "Shopify & Sanity" },
  "consulting-mvp": { primary: "Read Spec Process", secondary: "Zero Vibe Coding" },
  "api-development": { primary: "Explore API Specs", secondary: "FastAPI & Pipelines" },
};

const featuredBadge: Record<string, { label: string; live?: boolean }> = {
  "digital-fte": { label: "Autonomous FTE", live: true },
  "ai-agents": { label: "Multi-model swarms" },
};

export default function ServicesGrid() {
  const servicesList = Object.values(services);

  return (
    <RevealGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-6" gap={0.07}>
      {servicesList.map((service, index) => {
        const Icon = iconMap[service.icon] || Lightbulb;
        const isDigitalFte = index === 0;
        const featured = index < 2;
        const badge = featuredBadge[service.slug] ?? (featured ? { label: "Capability" } : null);
        const action = actionLabels[service.slug]?.primary ?? "Explore";

        // Bento: row 1 = 7 + 5 columns, row 2 = 3 + 3 + 3 + 3
        const colSpanClass = isDigitalFte
          ? "md:col-span-2 lg:col-span-7"
          : featured
            ? "md:col-span-2 lg:col-span-5"
            : "md:col-span-1 lg:col-span-3";

        return (
          <RevealItem key={service.slug} className={colSpanClass}>
            <Link
              href={`/services/${service.slug}`}
              className={`clean-glass-card group h-full rounded-2xl flex flex-col justify-between transition-[border-color,transform] duration-300 ease-out-expo hover:-translate-y-0.5 hover:border-accent/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                featured ? "p-6 sm:p-9" : "p-5 sm:p-7"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-accent-soft border border-accent/20 flex items-center justify-center text-accent-text">
                    <Icon className="w-5 h-5" />
                  </div>
                  {badge && (
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${
                        badge.live ? "border-accent/30 bg-accent-soft text-accent-text" : "border-border text-muted-foreground"
                      }`}
                    >
                      {badge.live && <span className="w-1.5 h-1.5 rounded-full bg-accent" />}
                      {badge.label}
                    </span>
                  )}
                </div>

                <h3
                  className={`mt-4 sm:mt-6 font-semibold tracking-tight text-foreground ${
                    isDigitalFte ? "text-2xl sm:text-[28px] leading-tight" : featured ? "text-xl sm:text-2xl leading-tight" : "text-lg leading-snug"
                  }`}
                >
                  {titleCase(service.title)}
                </h3>
                <p className={`text-muted-foreground leading-relaxed mt-3 ${featured ? "text-[15px] max-w-xl" : "text-sm line-clamp-3"}`}>
                  {service.description}
                </p>

                {featured && (
                  <ul className={`mt-5 sm:mt-6 text-sm text-muted-foreground ${isDigitalFte ? "grid sm:grid-cols-2 gap-x-6 gap-y-2.5" : "space-y-2.5"}`}>
                    {service.features.slice(0, isDigitalFte ? 4 : 3).map((feat, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-2 w-1 h-1 rounded-full bg-accent shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-5 sm:mt-8 flex items-end justify-between gap-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {service.techStack.slice(0, featured ? 3 : 2).join(" · ")}
                </p>
                <span className="shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-text">
                  {featured ? action : "Explore"}
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          </RevealItem>
        );
      })}
    </RevealGroup>
  );
}
