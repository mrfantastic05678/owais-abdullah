"use client";

import React from "react";
import ServicesGrid from "@/components/ServicesGrid";
import ProcessSteps from "@/components/ProcessSteps";
import { SectionHeader } from "@/components/ui/SectionHeader";

const PROCESS_STEPS = [
  { 
    num: "01 / SPEC", 
    title: "Write Specification", 
    desc: "We write down exactly what the system must do before code exists. Schemas, failure states, and interfaces." 
  },
  { 
    num: "02 / BUILD", 
    title: "Architect & Code", 
    desc: "Agents, apps, or automations, built against the verified spec, not around loose vibes." 
  },
  { 
    num: "03 / DEPLOY", 
    title: "Production Launch", 
    desc: "Production infrastructure, proactive health telemetry, error budgets, and complete handover docs." 
  },
  { 
    num: "04 / OPERATE", 
    title: "Autonomous Ops", 
    desc: "The system runs reliably 24/7; you get automated reports and briefings, not midnight surprises." 
  },
];

export default function Services() {
  return (
    <>
      <section id="services" className="max-w-7xl mx-auto px-5 py-14 sm:py-24 space-y-10 sm:space-y-12">
        <SectionHeader
          eyebrow="What I Offer"
          title="What I Build."
          muted="Systems That Hold Up In Production."
          description="From autonomous agents to full SaaS builds, each one starts as a written spec."
        />

        <ServicesGrid />
      </section>

      <ProcessSteps
        eyebrow="How I Work"
        heading="Spec First, Then Ship."
        description="Every system starts as a written spec, so you know what you're getting before a line of code exists."
        steps={PROCESS_STEPS}
      />
    </>
  );
}
