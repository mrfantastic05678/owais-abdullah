"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import AboutSection from "@/components/AboutSection";
import Skill from "@/components/Skill";
import StatusDot from "@/components/ui/StatusDot";
import MagneticButton from "@/components/ui/MagneticButton";
import CharRevealHeading from "@/components/CharRevealHeading";

const AboutPageContent = () => {
  return (
    <div className="pt-2 pb-20">
      {/* Personal Bio Hero */}
      <section className="relative px-5 max-w-5xl mx-auto pt-6 pb-12">
        {/* Ambient Top Glow */}
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[70%] h-64 pointer-events-none blur-[90px] opacity-35 dark:opacity-20"
          style={{
            background:
              "radial-gradient(circle, color-mix(in srgb, var(--accent) 35%, transparent) 0%, transparent 70%)",
          }}
        />

        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
          <span>/</span>
          <span className="text-accent-text font-medium">About</span>
        </nav>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Avatar / Portrait Column */}
          <div className="lg:col-span-4 flex justify-center lg:justify-start">
            <div className="relative group">
              <div className="relative w-52 h-52 sm:w-60 sm:h-60 rounded-3xl overflow-hidden border border-border bg-muted">
                <Image
                  src="/assets/owais-abdullah.webp"
                  alt="Owais Abdullah - AI Agent Architect & Spec-Driven Developer"
                  fill
                  sizes="(max-width: 768px) 240px, 260px"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  priority
                />
              </div>
              <div className="absolute -bottom-3 -right-3 px-3 py-1 rounded-full bg-card border border-accent/25 shadow-md flex items-center gap-1.5 text-xs font-medium text-accent-text">
                <StatusDot size={6} />
                <span>Available</span>
              </div>
            </div>
          </div>

          {/* Bio Story Column */}
          <div className="lg:col-span-8 space-y-5 text-left">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-sm font-medium text-accent-text">About Owais Abdullah</span>
              <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="w-3 h-3 text-accent-text" />
                <span>Karachi, Pakistan. Clients worldwide.</span>
              </span>
            </div>

            <CharRevealHeading
              as="h1"
              className="text-3xl sm:text-4xl md:text-5xl font-heading font-semibold text-foreground tracking-tight"
              highlightWords={["Owais", "Architect"]}
            >
              Engineering Autonomous Systems.
            </CharRevealHeading>

            {/* The Short Bio Paragraph */}
            <p className="text-base sm:text-lg text-foreground/90 leading-relaxed font-normal">
              I&apos;m a spec-driven developer, AI agent engineer, and the founder of{" "}
              <Link href="https://octively.com" target="_blank" className="font-semibold text-accent-text hover:underline">
                Octively
              </Link>
              . I&apos;ve worked in IT, web and marketing since 2018 and have designed and delivered 65+ web platforms, SaaS products, and intelligent automations. Today, I build production-ready <strong className="font-semibold text-foreground">Digital FTEs (autonomous AI employees)</strong> using Next.js, Python, Claude Code, and the OpenAI Agents SDK. Every engagement begins with a deterministic technical brief, delivering clean architecture, zero guesswork, and predictable results for modern founders.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <MagneticButton>
                <Link
                  href="/contact"
                  className="group inline-flex items-center justify-center px-6 py-3 text-accent-foreground bg-accent hover:bg-accent-hover rounded-xl font-medium text-xs sm:text-sm transition-all shadow-md"
                >
                  <span>Work With Me</span>
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </MagneticButton>
              <Link
                href="/journey"
                className="group inline-flex items-center justify-center px-6 py-3 text-foreground bg-card hover:bg-muted border border-border hover:border-accent/40 rounded-xl font-medium text-xs sm:text-sm transition-colors duration-200"
              >
                <span>Career Journey</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Engineering Philosophy Pillars & Matrix */}
      <AboutSection />

      {/* Skills Matrix */}
      <div className="border-t border-border/40 pt-16">
        <Skill />
      </div>

      {/* Bottom CTA Card */}
      <section className="mt-16 px-5 sm:px-6 max-w-6xl mx-auto">
        <div className="rounded-2xl border border-border bg-card p-8 sm:p-12 grid lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <CharRevealHeading
              as="h2"
              className="text-3xl sm:text-4xl font-heading font-semibold text-foreground tracking-tight"
              highlightWords={["Autonomous"]}
            >
              Ready To Build Your Autonomous Systems?
            </CharRevealHeading>
            <p className="mt-4 text-base text-muted-foreground leading-relaxed max-w-xl">
              A Digital FTE, a Next.js SaaS, or a business process that should run by itself: tell me what you need and I&apos;ll write the spec.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap gap-3 lg:justify-end">
            <Link
              href="/contact"
              className="group inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-accent text-accent-foreground hover:bg-accent-hover text-sm font-semibold transition-colors"
            >
              <span>Start a project</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-sm font-semibold transition-colors"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPageContent;
