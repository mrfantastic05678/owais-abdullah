"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Bot, 
  Layers, 
  ArrowRight, 
  Menu, 
  X, 
  ChevronDown,
  ExternalLink,
  Sun,
  Moon,
  Search,
  Zap,
  Rocket,
  ShoppingCart,
  Lightbulb,
  Cpu,
  type LucideIcon
} from "lucide-react";
import { useTheme } from "next-themes";
import { allProjects } from "@/data/profile";
import { services, type Service } from "@/data/services";

const serviceIcons: Record<string, LucideIcon> = {
  Bot,
  Zap,
  Rocket,
  ShoppingCart,
  Lightbulb,
  Cpu,
};

const isActivePath = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/** Desktop nav item; the current section is tinted and announced to screen readers. */
const navItemClass = (active: boolean) =>
  `px-2.5 py-1.5 rounded-lg transition-colors ${
    active ? "text-accent-text bg-accent-soft" : "hover:text-foreground hover:bg-muted/50"
  }`;

const mobileItemClass = (active: boolean) =>
  `px-3 py-2 rounded-xl flex items-center justify-between ${
    active ? "bg-accent-soft text-accent-text" : "hover:bg-muted/50"
  }`;

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [servicesMenuOpen, setServicesMenuOpen] = useState(false);
  const [projectsMenuOpen, setProjectsMenuOpen] = useState(false);
  const servicesTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);
  const projectsTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleServicesEnter = () => {
    if (servicesTimeoutRef.current) clearTimeout(servicesTimeoutRef.current);
    if (projectsTimeoutRef.current) clearTimeout(projectsTimeoutRef.current);
    setProjectsMenuOpen(false);
    setServicesMenuOpen(true);
  };

  const handleServicesLeave = () => {
    servicesTimeoutRef.current = setTimeout(() => {
      setServicesMenuOpen(false);
    }, 280);
  };

  const handleProjectsEnter = () => {
    if (servicesTimeoutRef.current) clearTimeout(servicesTimeoutRef.current);
    if (projectsTimeoutRef.current) clearTimeout(projectsTimeoutRef.current);
    setServicesMenuOpen(false);
    setProjectsMenuOpen(true);
  };

  const handleProjectsLeave = () => {
    projectsTimeoutRef.current = setTimeout(() => {
      setProjectsMenuOpen(false);
    }, 280);
  };

  const [mounted, setMounted] = useState(false);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const pathname = usePathname();
  // Only the home page has the contact form in place; everywhere else, go to it.
  const contactHref = pathname === "/" ? "#contact" : "/contact";
  const isActive = (href: string) => isActivePath(pathname, href);
  const current = (href: string) => (isActive(href) ? ("page" as const) : undefined);

  useEffect(() => {
    return () => {
      if (servicesTimeoutRef.current) clearTimeout(servicesTimeoutRef.current);
      if (projectsTimeoutRef.current) clearTimeout(projectsTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menus on page route change
  useEffect(() => {
    setIsOpen(false);
    if (servicesTimeoutRef.current) clearTimeout(servicesTimeoutRef.current);
    if (projectsTimeoutRef.current) clearTimeout(projectsTimeoutRef.current);
    setServicesMenuOpen(false);
    setProjectsMenuOpen(false);
  }, [pathname]);

  // Featured projects for mega menu
  const featuredProjects = allProjects.slice(0, 3);
  const servicesList: Service[] = Object.values(services).slice(0, 4);

  return (
    <div 
      className={`fixed left-0 right-0 z-50 pointer-events-none transition-all duration-300 ${
        scrolled 
          ? "top-3 px-3 sm:px-6" 
          : "top-0 px-0"
      }`}
    >
      <header
        className={`pointer-events-auto transition-all duration-300 relative w-full ${
          scrolled
            ? "max-w-6xl mx-auto rounded-xl border border-border bg-card/95 backdrop-blur-2xl shadow-xl shadow-black/10 dark:shadow-black/60 py-2 px-3 sm:px-4"
            : "w-full border-b border-border bg-card/95 backdrop-blur-md py-3.5 px-4 sm:px-8"
        }`}
      >
        <div className="flex items-center justify-between">
          
          {/* Brand / Signature Logo */}
          <Link 
            href="/" 
            className="flex items-center gap-3.5 group shrink-0 pl-1"
            aria-label="Owais Abdullah - Home"
          >
            <div className="relative flex items-center">
              {/* Soft ambient teal aura behind signature logo */}
              <div className="absolute -inset-2 bg-teal-500/15 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              
              {/* Dark Logo (Light Theme) */}
              <Image
                src="/assets/Owais_logo_dark-160.webp"
                alt="Owais Abdullah"
                width={100}
                height={42}
                className="relative z-10 h-8 md:h-9 w-auto object-contain dark:hidden block transition-transform group-hover:scale-105"
                loading="eager"
                unoptimized
              />
              {/* Light Logo (Dark Theme) */}
              <Image
                src="/assets/owais_logo-160.webp"
                alt="Owais Abdullah"
                width={100}
                height={42}
                className="relative z-10 h-8 md:h-9 w-auto object-contain hidden dark:block transition-transform group-hover:scale-105"
                loading="eager"
                unoptimized
              />
            </div>

            {/* Editorial hairline divider + understated status descriptor (no redundant name) */}
            {!scrolled && (
              <div className="hidden sm:flex items-center gap-2.5 pl-1">
                <span className="h-3.5 w-px bg-slate-300/80 dark:bg-teal-900/60" aria-hidden="true" />
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                    AI Agent Architect
                  </span>
                </div>
              </div>
            )}
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-xs font-semibold text-muted-foreground">
            
            <Link 
              href="/about" 
              aria-current={current("/about")}
              className={navItemClass(isActive("/about"))}
            >
              About
            </Link>

            {/* SERVICES MEGA MENU */}
            <div 
              onMouseEnter={handleServicesEnter}
              onMouseLeave={handleServicesLeave}
            >
              <button 
                type="button"
                aria-current={isActive("/services") ? "true" : undefined}
                className={`${navItemClass(isActive("/services"))} inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap`}
                onClick={() => setServicesMenuOpen(!servicesMenuOpen)}
                aria-expanded={servicesMenuOpen}
              >
                <Bot className="w-3.5 h-3.5 shrink-0" />
                <span>Services</span>
                <ChevronDown className={`w-3 h-3 shrink-0 transition-transform duration-200 ${servicesMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {servicesMenuOpen && (
                <div 
                  onMouseEnter={handleServicesEnter}
                  onMouseLeave={handleServicesLeave}
                  className="absolute top-full left-1/2 -translate-x-1/2 pt-2 z-[100] w-[680px] before:absolute before:-top-3 before:left-0 before:right-0 before:h-5 before:content-['']"
                >
                  <div className="p-5 rounded-2xl border border-border bg-card shadow-2xl shadow-black/40 grid grid-cols-12 gap-5 animate-in fade-in slide-in-from-top-2 duration-150">
                    
                    {/* Left Spotlight: Digital FTE */}
                    <div className="col-span-5 p-4 rounded-xl border border-accent/25 bg-accent-soft flex flex-col justify-between">
                      <div className="space-y-2">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold border border-accent/30 bg-accent-soft text-accent-text">
                          Core innovation
                        </span>
                        <h4 className="text-sm font-extrabold text-foreground">
                          Digital FTEs (AI Employees)
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          Autonomous AI employees running business workflows 24/7 without supervision.
                        </p>
                      </div>
                      <Link 
                        href="/services/digital-fte" 
                        className="inline-flex items-center gap-1 text-xs font-bold text-accent-text hover:underline pt-3"
                      >
                        <span>Learn about Digital FTEs</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {/* Right Service Grid */}
                    <div className="col-span-7 grid grid-cols-1 gap-2">
                      {servicesList.map((svc) => {
                        const SvcIcon = serviceIcons[svc.icon] || Bot;
                        return (
                          <Link 
                            key={svc.slug}
                            href={`/services/${svc.slug}`}
                            className="p-2.5 rounded-xl hover:bg-muted border border-transparent hover:border-accent/25 transition-all flex items-start gap-2.5 group"
                          >
                            <div className="w-7 h-7 rounded-lg bg-accent-soft text-accent-text flex items-center justify-center shrink-0 mt-0.5">
                              <SvcIcon className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-bold text-xs text-foreground group-hover:text-accent-text flex items-center justify-between">
                                <span>{svc.title}</span>
                              </div>
                              <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                                {svc.tagline}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>

                  </div>
                </div>
              )}
            </div>

            {/* PROJECTS MEGA MENU */}
            <div 
              onMouseEnter={handleProjectsEnter}
              onMouseLeave={handleProjectsLeave}
            >
              <button 
                type="button"
                aria-current={isActive("/projects") ? "true" : undefined}
                className={`${navItemClass(isActive("/projects"))} inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap`}
                onClick={() => setProjectsMenuOpen(!projectsMenuOpen)}
                aria-expanded={projectsMenuOpen}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>Projects</span>
                <span className="hidden xl:inline-block text-xs text-muted-foreground tabular-nums shrink-0">
                  {allProjects.length}+
                </span>
                <ChevronDown className={`w-3 h-3 shrink-0 transition-transform duration-200 ${projectsMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {projectsMenuOpen && (
                <div 
                  onMouseEnter={handleProjectsEnter}
                  onMouseLeave={handleProjectsLeave}
                  className="absolute top-full left-1/2 -translate-x-1/2 pt-2 z-[100] w-[720px] before:absolute before:-top-3 before:left-0 before:right-0 before:h-5 before:content-['']"
                >
                  <div className="p-5 rounded-2xl border border-border bg-card shadow-2xl shadow-black/40 space-y-4 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="grid grid-cols-3 gap-3">
                      {featuredProjects.map((p) => (
                        <Link 
                          key={p.title}
                          href={p.slug ? `/projects/${p.slug}` : p.link}
                          target={p.slug ? undefined : "_blank"}
                          className="rounded-xl border border-border hover:border-accent/40 transition-all overflow-hidden bg-card group flex flex-col justify-between"
                        >
                          <div className="h-24 overflow-hidden relative bg-muted border-b border-border">
                            {p.image ? (
                              <Image 
                                src={p.image} 
                                alt={p.title} 
                                fill 
                                className="object-cover group-hover:scale-105 transition-transform duration-300"
                                unoptimized
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center font-mono text-[10px] text-muted-foreground">
                                {p.title}
                              </div>
                            )}
                            <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-card/95 text-accent-text border border-accent/30 backdrop-blur-xs">
                              {p.category}
                            </span>
                          </div>
                          <div className="p-2.5 space-y-0.5">
                            <div className="font-bold text-xs text-foreground group-hover:text-accent-text flex items-center justify-between">
                              <span>{p.title}</span>
                              {!p.slug && <ExternalLink className="w-3 h-3 opacity-50" />}
                            </div>
                            <p className="text-[10px] text-muted-foreground line-clamp-2">
                              {p.description}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>

                    <div className="p-2.5 rounded-xl border border-border bg-muted/50 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground font-medium text-xs">
                        Over {allProjects.length} web apps, AI tools &amp; stores shipped
                      </span>
                      <Link 
                        href="/projects" 
                        className="group font-bold text-accent-text hover:underline flex items-center gap-1.5"
                      >
                        <span>View All Projects</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link 
              href="/stack" 
              aria-current={current("/stack")}
              className={navItemClass(isActive("/stack"))}
            >
              Stack
            </Link>

            <Link 
              href="/journey" 
              aria-current={current("/journey")}
              className={navItemClass(isActive("/journey"))}
            >
              Journey
            </Link>

            <Link 
              href="/blog" 
              aria-current={current("/blog")}
              className={`${navItemClass(isActive("/blog"))} hidden xl:block`}
            >
              Blog
            </Link>

            <Link 
              href="/stores" 
              aria-current={current("/stores")}
              className={`${navItemClass(isActive("/stores"))} hidden xl:block`}
            >
              Stores
            </Link>

          </nav>

          {/* Right Action Button & Mobile Hamburger */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 pr-1">
            
            {/* Availability Pill (Desktop) */}
            <div className="hidden 2xl:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Available for Projects</span>
            </div>

            {/* Search Button */}
            <Link
              href="/search"
              className="hidden lg:flex w-9 h-9 rounded-xl border border-border bg-card/90 hover:bg-muted items-center justify-center text-foreground transition-all cursor-pointer shrink-0"
              aria-label="Search portfolio & articles"
              title="Search (Ctrl + K)"
            >
              <Search className="w-4 h-4 text-muted-foreground hover:text-foreground" />
            </Link>

            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="hidden lg:flex w-9 h-9 rounded-xl border border-border bg-card/90 hover:bg-muted items-center justify-center text-foreground transition-all cursor-pointer shrink-0"
              aria-label="Toggle theme"
              title={mounted ? (resolvedTheme === "dark" ? "Switch to light theme" : "Switch to dark theme") : "Toggle theme"}
            >
              {mounted ? (
                resolvedTheme === "dark" ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-teal-700" />
                )
              ) : (
                <div className="w-4 h-4" />
              )}
            </button>

            {/* Contact CTA */}
            <Link
              href={contactHref}
              className="group px-3.5 sm:px-4 py-2 rounded-xl text-[13px] font-semibold bg-accent text-accent-foreground hover:bg-accent-hover transition-colors duration-300 flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Start a project</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden w-9 h-9 rounded-xl border border-border/80 flex items-center justify-center bg-card text-foreground hover:border-accent/40 transition-colors cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {isOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

          </div>

        </div>

        {/* Mobile Navigation Drawer */}
        {isOpen && (
          <div className="lg:hidden border-t border-border/70 mt-3 pt-3 space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
            <nav className="flex flex-col gap-1 text-sm font-semibold text-foreground">
              <Link 
                href="/about" 
                onClick={() => setIsOpen(false)}
                aria-current={current("/about")}
                className={mobileItemClass(isActive("/about"))}
              >
                <span>About</span>
                <span className="text-xs text-muted-foreground">Spec-Driven</span>
              </Link>

              <Link 
                href="/services" 
                onClick={() => setIsOpen(false)}
                aria-current={current("/services")}
                className={mobileItemClass(isActive("/services"))}
              >
                <span>Services &amp; Capabilities</span>
                <span className="text-xs px-1.5 py-0.5 rounded bg-accent-soft text-accent-text font-bold">
                  6 Shipped
                </span>
              </Link>

              <Link 
                href="/projects" 
                onClick={() => setIsOpen(false)}
                aria-current={current("/projects")}
                className={mobileItemClass(isActive("/projects"))}
              >
                <span>Projects &amp; Case Studies</span>
                <span className="text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-bold">
                  {allProjects.length}+ Repos
                </span>
              </Link>

              <Link 
                href="/stack" 
                onClick={() => setIsOpen(false)}
                aria-current={current("/stack")}
                className={mobileItemClass(isActive("/stack"))}
              >
                <span>Tech Stack</span>
                <span className="text-xs px-1.5 py-0.5 rounded bg-accent-soft text-accent-text font-bold">
                  Full Stack
                </span>
              </Link>

              <Link 
                href="/journey" 
                onClick={() => setIsOpen(false)}
                aria-current={current("/journey")}
                className={mobileItemClass(isActive("/journey"))}
              >
                <span>Career Journey</span>
                <span className="text-xs text-muted-foreground">Since 2018</span>
              </Link>

              <Link 
                href="/blog" 
                onClick={() => setIsOpen(false)}
                aria-current={current("/blog")}
                className={mobileItemClass(isActive("/blog"))}
              >
                <span>Articles &amp; Deep-Dives</span>
                <span className="text-xs text-muted-foreground">Blog</span>
              </Link>

              <Link 
                href="/stores" 
                onClick={() => setIsOpen(false)}
                aria-current={current("/stores")}
                className={mobileItemClass(isActive("/stores"))}
              >
                <span>Pakistani Store Directory</span>
                <span className="text-xs text-muted-foreground">Public</span>
              </Link>

              <Link 
                href={contactHref} 
                onClick={() => setIsOpen(false)}
                className="mt-2 px-3.5 py-2.5 rounded-xl bg-accent-soft text-accent-text border border-accent/25 font-bold flex items-center justify-between"
              >
                <span>Start a project</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </nav>

            <div className="pt-3 border-t border-border/70 grid grid-cols-2 gap-2 text-sm">
              <Link
                href="/search"
                onClick={() => setIsOpen(false)}
                className="h-11 rounded-xl border border-border bg-card text-foreground flex items-center justify-center gap-2 font-medium"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </Link>
              <button
                type="button"
                onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                className="h-11 rounded-xl border border-border bg-card text-foreground flex items-center justify-center gap-2 cursor-pointer font-medium"
              >
                {resolvedTheme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-accent-text" />}
                <span>{resolvedTheme === "dark" ? "Light mode" : "Dark mode"}</span>
              </button>
            </div>
          </div>
        )}

      </header>
    </div>
  );
}
