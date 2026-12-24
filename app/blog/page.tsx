import React from "react";
import BlogArchive from "@/components/BlogArchive";
import { pageTitle } from "@/lib/seo";
import JsonLdSchema from "@/components/JsonLdSchema";
import { Metadata } from "next";

// ISR: prerendered HTML with posts, refreshed every 24h (on-demand revalidated on publish)
export const revalidate = 86400;

export const metadata: Metadata = {
  title: pageTitle("Blog: Spec-Driven Development & AI Agents"),
  description:
    "Practical articles on spec-driven development, AI agents, SaaS architecture and Next.js, written from production work by Owais Abdullah.",
  keywords: [
    "Owais Abdullah Blog",
    "Spec-Driven Development Blog",
    "AI Agent Development Blog",
    "AI-Driven Engineering Blog",
    "Next.js SaaS Blog",
    "OpenAI Agents SDK Blog",
    "TypeScript Development Blog",
    "SaaS Architecture Blog",
    "AI Automation Blog",
    "Full Stack Development Blog",
    "Technology Tips",
    "AI Tools",
    "Web Development Best Practices",
  ],
  openGraph: {
    title: "Blog | Owais Abdullah - Spec-Driven Developer & AI Engineer",
    description:
      "Get the latest insights on spec-driven development, AI agents, SaaS architecture, and Next.js best practices. Sharing practical tips on AI-driven engineering and production-ready web development.",
    url: "https://owaisabdullah.dev/blog",
    siteName: "Owais Abdullah Portfolio",
    type: "website",
    images: [
      {
        url: "/assets/owais-abdullah-og.jpg",
        width: 1200,
        height: 630,
        alt: "Blog by Owais Abdullah - Spec-Driven Developer & AI Engineer",
      },
    ],
  },
  twitter: {
    title: "Blog | Owais Abdullah - Spec-Driven Developer & AI Engineer",
    description:
      "Get the latest insights on spec-driven development, AI agents, SaaS architecture, and Next.js best practices. Sharing practical tips on AI-driven engineering and production-ready web development.",
    card: "summary_large_image",
    images: ["/assets/owais-abdullah-og.jpg"],
  },
  alternates: {
    canonical: "https://owaisabdullah.dev/blog",
  },
};

const page = () => {
  return (
    <>
      <JsonLdSchema type="blog" pageUrl="https://owaisabdullah.dev/blog" />
      <div className="min-h-screen mt-2 mb-20 ">
        <h1 className="sr-only">Blog: Owais Abdullah On Spec-Driven Development &amp; AI</h1>
        <BlogArchive />
      </div>
    </>
  );
};

export default page;
