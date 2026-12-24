"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUp, ArrowUpRight, Copy, Check } from "lucide-react";
import { FaLinkedin, FaGithub, FaWhatsapp, FaInstagram, FaFacebook } from "react-icons/fa";
import { FaSquareXTwitter } from "react-icons/fa6";
import type { IconType } from "react-icons";
import { profile } from "@/data/profile";
import { services } from "@/data/services";

const WHATSAPP_URL = "https://wa.me/923262283140";

const socials: { href: string; label: string; icon: IconType }[] = [
  { href: profile.linkedInUrl, label: "LinkedIn", icon: FaLinkedin },
  { href: profile.githubUrl, label: "GitHub", icon: FaGithub },
  { href: "https://twitter.com/MrOwaisAbdullah", label: "X (Twitter)", icon: FaSquareXTwitter },
  { href: WHATSAPP_URL, label: "WhatsApp", icon: FaWhatsapp },
  { href: "https://instagram.com/mrowaisabdullah", label: "Instagram", icon: FaInstagram },
  { href: "https://facebook.com/mrowaisabdullah", label: "Facebook", icon: FaFacebook },
];

const exploreLinks = [
  { href: "/#about", label: "Engineering philosophy" },
  { href: "/services", label: "Services" },
  { href: "/projects", label: "Projects" },
  { href: "/stack", label: "Tech stack" },
  { href: "/#experience", label: "Career timeline" },
  { href: "/blog", label: "Articles" },
  { href: "/#faq", label: "FAQ" },
];

const directoryLinks = [
  { href: "/stores", label: "Pakistani store directory" },
  { href: "/stores#categories", label: "Browse by category" },
  { href: "/stores#cities", label: "Browse by city" },
  { href: "/stores/claim", label: "Claim a listing" },
  { href: "/api/profile", label: "Profile API (JSON)", external: true },
];

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <nav aria-label={title} className="space-y-4">
      <h2 className="text-sm font-semibold text-foreground font-sans tracking-normal">{title}</h2>
      <ul className="space-y-2.5 text-sm text-muted-foreground">{children}</ul>
    </nav>
  );
}

const linkClass = "hover:text-foreground transition-colors";

export default function Footer() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(profile.contact.email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const servicesList = Object.values(services);

  return (
    <footer className="relative mt-12 border-t border-border bg-background text-muted-foreground">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        {/* Closing statement */}
        <div className="grid gap-8 py-16 sm:py-20 md:grid-cols-[1.4fr_1fr] md:items-end border-b border-border">
          <p className="text-[2rem] sm:text-5xl leading-[1.05] font-semibold tracking-[-0.01em] text-foreground font-heading [text-wrap:balance]">
            Have A Workflow Worth Automating?{" "}
            <span className="block text-muted-foreground">Let&apos;s Write The Spec.</span>
          </p>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Link
              href="/contact"
              className="group inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
            >
              Start a project
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-3.5 text-sm font-semibold text-foreground hover:border-accent/50 hover:bg-muted transition-colors"
            >
              <FaWhatsapp className="w-4 h-4" />
              WhatsApp
            </Link>
          </div>
        </div>

        {/* Directory */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-14 md:grid-cols-[1.5fr_1fr_1.2fr_1fr]">
          <div className="col-span-2 md:col-span-1 space-y-5">
            <Link href="/" className="inline-flex items-center" aria-label="Home">
              <Image
                src="/assets/Owais_logo_dark-160.webp"
                alt="Owais Abdullah"
                width={90}
                height={40}
                className="h-10 w-auto object-contain dark:hidden"
                unoptimized
              />
              <Image
                src="/assets/owais_logo-160.webp"
                alt="Owais Abdullah"
                width={90}
                height={40}
                className="h-10 w-auto object-contain hidden dark:block"
                unoptimized
              />
            </Link>
            <p className="text-sm leading-relaxed max-w-[36ch]">
              {profile.name} builds AI agents, Digital FTEs and production SaaS, written spec-first and shipped from Karachi to clients worldwide.
            </p>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="group inline-flex items-center gap-3 text-sm font-medium text-foreground cursor-pointer"
            >
              <span className="border-b border-border group-hover:border-accent transition-colors">
                {profile.contact.email}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground group-hover:text-accent-text transition-colors">
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy"}
              </span>
            </button>

            <ul className="flex flex-wrap items-center gap-2" aria-label="Social profiles">
              {socials.map(({ href, label, icon: Icon }) => (
                <li key={label}>
                  <Link
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-border text-muted-foreground hover:text-accent-text hover:border-accent/50 transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <FooterColumn title="Explore">
            {exploreLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={linkClass}>{l.label}</Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="Services">
            {servicesList.map((svc) => (
              <li key={svc.slug}>
                <Link href={`/services/${svc.slug}`} className={linkClass}>{svc.title}</Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="Directory">
            {directoryLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={`${linkClass} inline-flex items-center gap-1`}
                  {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  {l.label}
                  {l.external && <ArrowUpRight className="w-3.5 h-3.5" />}
                </Link>
              </li>
            ))}
          </FooterColumn>
        </div>

        {/* Base line */}
        <div className="flex flex-col-reverse items-start gap-4 border-t border-border py-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} {profile.name}. All rights reserved.{" "}
            <Link href="/privacy" className="ml-2 underline-offset-4 hover:text-foreground hover:underline">
              Privacy
            </Link>
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            Back to top
            <ArrowUp className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
