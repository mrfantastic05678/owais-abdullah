import React from "react";
import ProjectsTab from "@/components/ProjectsTab";
import { pageTitle } from "@/lib/seo";
import JsonLdSchema from "@/components/JsonLdSchema";
import type { Metadata } from "next";
import { projectsByCategory, allProjects } from "@/data/profile";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: pageTitle("Projects: AI Agents, SaaS & Web Apps"),
  description:
    "65+ projects by Owais Abdullah: Next.js SaaS products, AI agents and Digital FTEs built with TypeScript, Python and the OpenAI Agents SDK.",
  authors: [{ name: "Owais Abdullah", url: "https://owaisabdullah.dev" }],
  keywords: [
    "Owais Abdullah Projects",
    "Spec-Driven Development Projects",
    "AI Agent Developer Projects",
    "AI-Driven Development Projects",
    "Next.js SaaS Projects",
    "Full Stack Digital FTE",
    "OpenAI Agents SDK Projects",
    "TypeScript Projects",
    "SaaS Architecture Projects",
    "AI Automation Projects",
    "Production-Ready Applications",
    "Scalable Web Applications",
  ],
  openGraph: {
    title: "Projects | Owais Abdullah - Spec-Driven Developer & AI Engineer",
    description:
      "Explore Owais Abdullah's portfolio of spec-driven SaaS products, AI agents, and Digital FTEs (AI employees). Featuring Next.js, TypeScript, OpenAI Agents SDK, and production-ready architectures.",
    url: "https://owaisabdullah.dev/projects",
    siteName: "Owais Abdullah Portfolio",
    type: "website",
    images: [
      {
        url: "/assets/owais-abdullah-og.jpg",
        width: 1200,
        height: 630,
        alt: "Projects by Owais Abdullah - Spec-Driven Developer & AI Engineer",
      },
    ],
  },
  twitter: {
    title: "Projects | Owais Abdullah - Spec-Driven Developer & AI Engineer",
    description:
      "Explore Owais Abdullah's portfolio of spec-driven SaaS products, AI agents, and Digital FTEs (AI employees). Featuring Next.js, TypeScript, OpenAI Agents SDK, and production-ready architectures.",
    card: "summary_large_image",
    images: ["/assets/owais-abdullah-og.jpg"],
  },
  alternates: {
    canonical: "https://owaisabdullah.dev/projects",
  },
};

const projects = () => {
  return (
    <>
      <JsonLdSchema
        type="projects"
        pageUrl="https://owaisabdullah.dev/projects"
      />
      <h1 className="sr-only">Projects By Owais Abdullah: Spec-Driven SaaS, AI Agents &amp; Digital FTEs</h1>
      <ProjectsTab projectsByCategory={projectsByCategory} allProjects={allProjects} />
    </>
  );
};

export default projects;
