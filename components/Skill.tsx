"use client";

import type React from "react";
import { motion } from "motion/react";
import SkillCard from "../components/ui/SkillCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import Link from "next/link";
import { BiLogoTypescript, BiLogoPython } from "react-icons/bi";
import { SiNextdotjs, SiOpenai, SiTailwindcss, SiPostgresql, SiAstro, SiDocker } from "react-icons/si";
import { ArrowRight, Cpu } from "lucide-react";

const skills = [
  {
    icon: <SiOpenai />,
    title: "OpenAI Agents SDK & Claude Code",
    description: "Architecting autonomous AI agents, Digital FTEs, multi-agent swarms, and self-correcting execution loops.",
  },
  {
    icon: <SiNextdotjs />,
    title: "Next.js (App Router)",
    description: "Building production SaaS platforms, dynamic API routes, server actions, and high-conversion web apps.",
  },
  {
    icon: <BiLogoTypescript />,
    title: "TypeScript",
    description: "Ensuring end-to-end type safety, strict Zod schema validation, and maintainable enterprise-grade architecture.",
  },
  {
    icon: <BiLogoPython />,
    title: "Python & AI Automations",
    description: "Developing automated background processes, event-driven watchers, data scrapers, and custom LLM toolkits.",
  },
  {
    icon: <Cpu />,
    title: "Model Context Protocol (MCP)",
    description: "Standardized tool calling, external database & filesystem integration, and cross-platform agent execution.",
  },
  {
    icon: <SiPostgresql />,
    title: "PostgreSQL & pgvector",
    description: "Serverless relational data modeling with Neon, vector embeddings, and persistent semantic agent memory.",
  },
  {
    icon: <SiAstro />,
    title: "Astro",
    description: "Building ultra-fast, zero-JS content-driven websites with Island architecture for optimal SEO and performance.",
  },
  {
    icon: <SiTailwindcss />,
    title: "Tailwind CSS & Smooth UI",
    description: "60FPS responsive interface engineering, GPU layer compositing, mobile touch responsiveness, and design systems.",
  },
  {
    icon: <SiDocker />,
    title: "Docker & Cloud Infrastructure",
    description: "Containerized agent runtimes, Cloudflare R2 object storage, FastAPIs, and resilient production deployments.",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const Skill: React.FC = () => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="py-14 sm:py-16 px-5 sm:px-6"
    >
      <div className="max-w-6xl mx-auto">
        <SectionHeader
          eyebrow="Core Expertise"
          title="Skills &"
          muted="Technologies."
          description="Nine capabilities behind the agents, SaaS products, and web apps I build."
          className="mb-10 sm:mb-12"
        />

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {skills.map((skill, index) => (
            <motion.div key={index} variants={itemVariants} className="h-full">
              <SkillCard icon={skill.icon} title={skill.title} description={skill.description} />
            </motion.div>
          ))}
        </motion.div>

        {/* Button to go to The Agent Stack */}
        <div className="mt-10 flex">
          <Link
            href="/stack"
            className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-sm font-semibold transition-colors"
          >
            <span>Explore The Full Agent Stack</span>
            <ArrowRight className="w-4 h-4 text-accent-text group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </motion.section>
  );
};

export default Skill;
