"use client";

import React from "react";
import { Check, Zap, Bot, Layers } from "lucide-react";
import StatusDot from "@/components/ui/StatusDot";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/Reveal";

const PILLARS = [
  {
    number: "01",
    title: "Spec-first engineering",
    description:
      "Before writing code, we define database schemas, agent loops, failure modes, and tool parameters. Zero improvisation.",
    icon: Zap,
  },
  {
    number: "02",
    title: "Digital FTEs in production",
    description:
      "Autonomous AI employees backed by Claude Code, OpenAI Agents SDK, and MCP tools that run business workflows 24/7.",
    icon: Bot,
  },
  {
    number: "03",
    title: "Full-stack SaaS architecture",
    description:
      "High-performance Next.js platforms with serverless Postgres, BetterAuth, Stripe payments, and Inngest queues.",
    icon: Layers,
  },
];

const COMPARISON = [
  { label: "Hours", human: "9–5, weekends off", fte: "24/7 continuous uptime" },
  { label: "Ramp-up", human: "Weeks of onboarding", fte: "Instant, pre-configured SOPs" },
  { label: "Cost", human: "Salary + benefits + overhead", fte: "Predictable API & compute costs" },
  { label: "Scaling", human: "Hire, interview, train", fte: "Duplicate the agent instantly" },
  { label: "Consistency", human: "Fatigue & variability", fte: "Deterministic, spec-checked output" },
  { label: "Supervision", human: "Active human management", fte: "Self-operating, exceptions only" },
];

export default function AboutSection() {
  return (
    <section id="about" className="relative max-w-6xl mx-auto px-5 sm:px-6 py-24 sm:py-32 space-y-20 sm:space-y-24">
      {/* Statement */}
      <RevealGroup className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-end" gap={0.12}>
        <RevealItem className="lg:col-span-8">
          <span className="text-sm font-medium text-accent-text">Engineering philosophy</span>
          <h2 className="mt-3 text-4xl sm:text-5xl lg:text-[3.5rem] leading-[1.05] text-foreground">
            Spec-driven developer.
            <br />
            <span className="text-muted-foreground">AI agent engineer.</span>
          </h2>
        </RevealItem>
        <RevealItem as="div" className="lg:col-span-4">
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            Most agencies bill for hours. I engineer autonomous software systems that keep working
            after everyone logs off.
          </p>
        </RevealItem>
      </RevealGroup>

      {/* Pillars: open editorial row, hairline above each */}
      <RevealGroup className="grid md:grid-cols-3 gap-10 md:gap-8 lg:gap-12" gap={0.1}>
        {PILLARS.map(({ number, title, description, icon: Icon }) => (
          <RevealItem key={title} className="group border-t border-border pt-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm text-accent-text">{number}</span>
              <Icon className="w-5 h-5 text-muted-foreground transition-colors duration-300 group-hover:text-accent-text" />
            </div>
            <h3 className="mt-6 text-xl font-semibold tracking-tight text-foreground">{title}</h3>
            <p className="mt-3 text-[15px] text-muted-foreground leading-relaxed">{description}</p>
          </RevealItem>
        ))}
      </RevealGroup>

      {/* Comparison */}
      <Reveal className="clean-glass-card rounded-2xl p-6 sm:p-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
              Human employee vs Digital FTE
            </h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-lg leading-relaxed">
              Why founders and operations teams hand repetitive manual workflows to spec-driven agents.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-accent-soft border border-accent/25 text-accent-text self-start sm:self-auto">
            <StatusDot size={6} />
            <span>Running in production</span>
          </div>
        </div>

        {/* Phones: one stacked row per metric, the agent's answer highlighted */}
        <dl className="mt-8 divide-y divide-border/60 sm:hidden">
          {COMPARISON.map(({ label, human, fte }) => (
            <div key={label} className="py-4 first:pt-0">
              <dt className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">{label}</dt>
              <dd className="mt-2 text-sm text-muted-foreground line-through decoration-muted-foreground/40">{human}</dd>
              <dd className="mt-1.5 flex items-start gap-2 text-[15px] font-medium text-foreground">
                <Check className="w-4 h-4 mt-0.5 text-accent-text shrink-0" strokeWidth={2.5} />
                {fte}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 overflow-x-auto hidden sm:block">
          <table className="w-full text-sm sm:text-[15px] border-collapse text-left min-w-[560px]">
            <thead>
              <tr className="text-xs text-muted-foreground">
                <th className="py-4 pr-4 font-medium w-1/5 align-bottom">Metric</th>
                <th className="py-4 px-4 font-medium w-2/5 align-bottom">Traditional hire</th>
                <th className="py-4 px-4 font-semibold w-2/5 align-bottom text-accent-text rounded-t-xl bg-accent-soft">
                  Digital FTE (AI agent)
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map(({ label, human, fte }, i) => {
                const isLast = i === COMPARISON.length - 1;
                return (
                  <tr key={label} className="border-t border-border/60">
                    <td className="py-4 pr-4 font-medium text-foreground">{label}</td>
                    <td className="py-4 px-4 text-muted-foreground">{human}</td>
                    <td className={`py-4 px-4 bg-accent-soft font-medium text-foreground ${isLast ? "rounded-b-xl" : ""}`}>
                      <span className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-accent-text shrink-0" strokeWidth={2.5} />
                        {fte}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Reveal>
    </section>
  );
}
