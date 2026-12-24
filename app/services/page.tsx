import { Metadata } from "next";
import Link from "next/link";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import JsonLdSchema from "@/components/JsonLdSchema";
import { ArrowRight } from "lucide-react";
import ServicesGrid from "@/components/ServicesGrid";
import ProcessSteps from "@/components/ProcessSteps";
import CharRevealHeading from "@/components/CharRevealHeading";
import StatusDot from "@/components/ui/StatusDot";
import MagneticButton from "@/components/ui/MagneticButton";

export const metadata: Metadata = {
  title: "AI Agent Development Services & Solutions",
  description:
    "AI agent development services by Owais Abdullah. Build autonomous Digital FTEs, intelligent n8n workflows, Next.js SaaS, and custom LLM tools. View pricing.",
  keywords: [
    "AI Agent Development Services",
    "Hire AI Agent Developer",
    "AI Chatbot Developer",
    "AI Workflow Automation",
    "Digital FTE Development",
    "AI Employee Development",
    "OpenAI Agents SDK",
    "n8n Automation",
    "Next.js SaaS Development",
    "Spec-Driven Development",
    "Technical Consulting",
    "MVP Development",
  ],
  openGraph: {
    title: "AI Agent Development Services & Solutions | Owais Abdullah",
    description:
      "AI agent development services by Owais Abdullah. Build autonomous Digital FTEs, intelligent n8n workflows, Next.js SaaS, and custom LLM tools. View pricing.",
    url: "https://owaisabdullah.dev/services",
    siteName: "Owais Abdullah Portfolio",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  alternates: {
    canonical: "https://owaisabdullah.dev/services",
  },
};

const WHY_WORK_WITH_ME = [
  {
    num: "01",
    title: "Spec-Driven Approach",
    desc: "Clear specifications before coding means fewer surprises, less rework, and a product that matches your brief.",
  },
  {
    num: "02",
    title: "AI-First Development",
    desc: "The OpenAI Agents SDK and modern automation tooling, applied where they actually save your team time.",
  },
  {
    num: "03",
    title: "Modern Tech Stack",
    desc: "Next.js, TypeScript, and Tailwind CSS, built for performance and easy to hand off to another engineer.",
  },
  {
    num: "04",
    title: "Full-Stack Expertise",
    desc: "Frontend, backend, APIs, and deployment: one person who understands the whole system, not just their slice.",
  },
];

const ENGAGEMENT_STEPS = [
  { num: "01", title: "Discovery", desc: "We discuss your project, goals, and constraints. I give you honest technical options, not a sales pitch." },
  { num: "02", title: "Specification", desc: "A written spec for your project. You review and approve it before any code exists." },
  { num: "03", title: "Development", desc: "Built against that spec, with regular check-ins so nothing drifts silently." },
  { num: "04", title: "Delivery", desc: "Deployed, tested, and handed off with documentation, so your team isn't locked to me." },
];

export default function ServicesPage() {
  return (
    <>
      <JsonLdSchema type="services" pageUrl="https://owaisabdullah.dev/services" />
      <div className="min-h-screen">
        {/* Hero */}
        <section className="relative pt-6 pb-20 md:pt-8 px-5 overflow-hidden">
          <div
            className="absolute -top-32 left-1/2 -translate-x-1/2 w-[70%] h-64 pointer-events-none blur-[80px] opacity-40 dark:opacity-25"
            style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 30%, transparent) 0%, transparent 70%)" }}
          ></div>

          <div className="max-w-4xl mx-auto text-center relative z-10">
            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <StatusDot size={7} />
              Available for AI Agent &amp; SaaS projects
            </span>

            <CharRevealHeading
              as="h1"
              className="text-4xl md:text-5xl font-heading font-semibold text-foreground mb-6"
              highlightWords={["Services"]}
            >
              Services
            </CharRevealHeading>
            <p className="text-xl text-muted-foreground leading-relaxed mb-8 max-w-2xl mx-auto">
              Digital FTEs, AI agent systems, and Next.js SaaS products, built spec-first,
              so you know what you&apos;re getting before a line of code exists.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <MagneticButton>
                <Link
                  href="#contact"
                  className="group inline-flex items-center justify-center px-7 sm:px-8 py-3.5 text-accent-foreground bg-accent hover:bg-accent-hover rounded-md font-medium transition-all shadow-md"
                >
                  <span>Start a project</span>
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </MagneticButton>
              <Link
                href="/contact"
                className="group inline-flex items-center justify-center px-7 sm:px-8 py-3.5 text-foreground bg-card hover:bg-muted border border-border hover:border-accent/40 rounded-md font-medium transition-colors duration-200 min-w-[9.5rem]"
              >
                <span>Contact Me</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Services Grid */}
        <section className="py-14 sm:py-20 px-5 border-t border-border/40">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-sm font-medium text-accent-text mb-2 block">What I Offer</span>
              <CharRevealHeading as="h2" className="text-3xl md:text-4xl font-semibold text-foreground" highlightWords={["Offer"]}>
                Every Engagement, Broken Down
              </CharRevealHeading>
            </div>
            <ServicesGrid />
          </div>
        </section>

        {/* Why Work With Me */}
        <section className="py-14 sm:py-20 px-5 border-t border-border/40">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-sm font-medium text-accent-text mb-2 block">Why Work With Me</span>
              <CharRevealHeading as="h2" className="text-3xl md:text-4xl font-semibold text-foreground" highlightWords={["Different"]}>
                What&apos;s Different
              </CharRevealHeading>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {WHY_WORK_WITH_ME.map(({ num, title, desc }) => (
                <div
                  key={title}
                  className="p-7 sm:p-8 rounded-2xl border border-border bg-card hover:border-accent/40 transition-all duration-300 shadow-sm flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-semibold tabular-nums px-2.5 py-1 rounded-md bg-accent-soft text-accent-text border border-accent/25">
                        {num}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-foreground mb-3 group-hover:text-accent-text transition-colors">
                      {title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed text-sm sm:text-base">
                      {desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Engagement process */}
        <ProcessSteps
          eyebrow="How We Work Together"
          heading="From Spec To Shipped"
          headingHighlight={["Shipped"]}
          description="The same four steps for every engagement, so you always know what's next."
          steps={ENGAGEMENT_STEPS}
        />

        {/* CTA */}
        <section id="contact" className="py-24 px-5 border-t border-border">
          <div className="max-w-3xl mx-auto text-center">
            <CharRevealHeading as="h2" className="text-3xl md:text-4xl font-semibold text-foreground mb-4" highlightWords={["Project"]}>
              Ready To Start Your Project?
            </CharRevealHeading>
            <p className="text-muted-foreground text-lg mb-8">
              Let&apos;s talk about what you&apos;re building.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <MagneticButton>
                <Link
                  href="/contact"
                  className="group inline-flex items-center justify-center px-7 sm:px-8 py-3.5 text-accent-foreground bg-accent hover:bg-accent-hover rounded-md font-medium transition-all shadow-md"
                >
                  <span>Get In Touch</span>
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </MagneticButton>
              <a
                href="mailto:mrowaisabdullah@gmail.com"
                className="group inline-flex items-center justify-center px-7 sm:px-8 py-3.5 text-foreground bg-card hover:bg-muted border border-border hover:border-accent/40 rounded-md font-medium transition-colors duration-200 min-w-[10rem]"
              >
                <span>Email Me</span>
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
