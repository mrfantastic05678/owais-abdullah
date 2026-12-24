import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import Experience from "@/components/Experience";
import CharRevealHeading from "@/components/CharRevealHeading";
import MagneticButton from "@/components/ui/MagneticButton";
import { JsonLd } from "@/components/JsonLd";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Career Journey & Timeline",
  description:
    "Owais Abdullah's path from full-stack web developer to AI agent architect: an interactive timeline of milestones from 2018 to 2026.",
  keywords: [
    "Owais Abdullah Journey",
    "Developer Career Timeline",
    "AI Agent Architect Experience",
    "Spec-Driven Development Journey",
    "Software Engineer Career",
    "AI Automation Founder",
  ],
  openGraph: {
    title: "Career Journey & Timeline | Owais Abdullah",
    description:
      "Interactive timeline of milestones from 2018 to 2026. From full-stack web development to autonomous AI employees.",
    url: "https://owaisabdullah.dev/journey",
    siteName: "Owais Abdullah Portfolio",
    type: "website",
    images: [
      {
        url: "/assets/owais-abdullah-og.jpg",
        width: 1200,
        height: 630,
        alt: "Owais Abdullah Career Journey & Timeline",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Career Journey & Timeline | Owais Abdullah",
    description:
      "Interactive timeline of milestones from 2018 to 2026. From full-stack web development to autonomous AI employees.",
    images: ["/assets/owais-abdullah-og.jpg"],
  },
  alternates: {
    canonical: "https://owaisabdullah.dev/journey",
  },
};

export default function JourneyPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      "@id": "https://owaisabdullah.dev/journey#profilepage",
      url: "https://owaisabdullah.dev/journey",
      name: "Career Journey & Timeline of Owais Abdullah",
      description: "Milestones and career progression of AI Agent Architect Owais Abdullah from 2018 to 2026.",
      mainEntity: {
        "@id": "https://owaisabdullah.dev/#person",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: "https://owaisabdullah.dev",
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Journey",
          item: "https://owaisabdullah.dev/journey",
        },
      ],
    },
  ];

  return (
    <>
      {jsonLd.map((schema, idx) => (
        <JsonLd key={idx} data={schema} />
      ))}

      <div className="min-h-screen pb-20">
        {/* Hero Section */}
        <section className="relative pt-6 pb-12 md:pt-8 md:pb-16 px-5 overflow-hidden">
          <div
            className="absolute -top-32 left-1/2 -translate-x-1/2 w-[70%] h-64 pointer-events-none blur-[80px] opacity-35 dark:opacity-20"
            style={{
              background:
                "radial-gradient(circle, color-mix(in srgb, var(--accent) 30%, transparent) 0%, transparent 70%)",
            }}
          />

          <div className="max-w-4xl mx-auto text-center relative z-10">
            {/* Breadcrumb Navigation */}
            <nav className="inline-flex items-center gap-2 text-sm text-muted-foreground mb-6" aria-label="Breadcrumb">
              <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
              <span>/</span>
              <span className="text-accent-text font-semibold">Journey</span>
            </nav>

            <p className="mb-3 text-sm font-medium text-accent-text">
              Working since 2018 in IT, web and marketing
            </p>

            <CharRevealHeading
              as="h1"
              className="text-4xl md:text-5xl lg:text-6xl font-heading font-semibold text-foreground mb-6 tracking-tight"
              highlightWords={["Journey", "Evolution"]}
            >
              The Engineering Journey
            </CharRevealHeading>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-8 max-w-2xl mx-auto">
              From building responsive web apps with vanilla JavaScript to architecting autonomous Digital FTEs and multi-agent systems with Next.js and Python.
            </p>

            <div className="flex flex-wrap justify-center gap-3.5">
              <MagneticButton>
                <Link
                  href="/projects"
                  className="group inline-flex items-center justify-center px-6 py-3 text-accent-foreground bg-accent hover:bg-accent-hover rounded-xl font-medium text-xs sm:text-sm transition-all shadow-md"
                >
                  <span>View Shipped Projects</span>
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </MagneticButton>
              <Link
                href="/about"
                className="group inline-flex items-center justify-center px-6 py-3 text-foreground bg-card hover:bg-muted border border-border hover:border-accent/40 rounded-xl font-medium text-xs sm:text-sm transition-colors duration-200"
              >
                <span>About Philosophy</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Timeline Section */}
        <section className="max-w-6xl mx-auto border-t border-border/40">
          <Experience />
        </section>

        {/* CTA Footer */}
        <section className="mt-8 px-5 text-center">
          <div className="max-w-2xl mx-auto p-8 rounded-3xl border border-border bg-card shadow-sm">
            <h2 className="text-2xl font-bold text-foreground mb-3">Want To Collaborate?</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Let&apos;s build an autonomous AI agent, custom SaaS, or streamline your engineering team.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent text-accent-foreground font-bold text-xs hover:bg-accent-hover transition-all shadow-sm"
            >
              <span>Get in Touch</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
