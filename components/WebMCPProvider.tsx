"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { handlePortfolioNavigation } from "@/lib/client-navigation";
import { services } from "@/data/services";

interface WebMCPTool {
  name: string;
  title?: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface ModelContext {
  registerTool: (tool: WebMCPTool) => Promise<void> | void;
  unregisterTool?: (name: string) => Promise<void> | void;
}

declare global {
  interface Document {
    modelContext?: ModelContext;
  }
  interface Navigator {
    modelContext?: ModelContext;
  }
}

interface BlogListItem {
  title: string;
  slug?: { current?: string };
  summary?: string;
  _createdAt?: string;
  categories?: { title?: string }[];
}

const TOOL_NAMES = [
  "navigate",
  "search_blog",
  "get_services",
  "open_contact_drawer",
  "submit_inquiry",
] as const;

function getModelContext(): ModelContext | null {
  if (typeof window === "undefined") return null;
  const docCtx = document.modelContext;
  if (docCtx && typeof docCtx.registerTool === "function") return docCtx;
  const navCtx = navigator.modelContext;
  if (navCtx && typeof navCtx.registerTool === "function") return navCtx;
  return null;
}

/**
 * Progressive-enhancement WebMCP provider.
 * Exposes structured portfolio actions to browser-native AI agents via
 * `document.modelContext` (W3C draft) with `navigator.modelContext` fallback.
 */
export function WebMCPProvider() {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const routerRef = useRef(router);

  pathnameRef.current = pathname;
  routerRef.current = router;

  useEffect(() => {
    const mc = getModelContext();
    if (!mc) return;

    let cancelled = false;

    const tools: WebMCPTool[] = [
      {
        name: "navigate",
        title: "Navigate Portfolio",
        description:
          "Navigate the visitor's screen to any page or section on owaisabdullah.dev without reloading. Valid pages: '/', '/about', '/projects', '/services', '/services/digital-fte', '/stack', '/journey', '/blog', '/stores', '/contact', '/search'. Valid home sections: 'hero', 'about', 'services', 'projects', 'experience', 'faq', 'contact'.",
        inputSchema: {
          type: "object",
          properties: {
            target: {
              type: "string",
              description: "Destination URL path (e.g. '/blog', '/projects') or section ID (e.g. 'services', 'contact').",
            },
          },
          required: ["target"],
        },
        execute: async (args) => {
          const target = typeof args.target === "string" ? args.target.trim() : "";
          if (!target) {
            return { ok: false, error: "target is required" };
          }
          return handlePortfolioNavigation(target, pathnameRef.current, routerRef.current);
        },
      },
      {
        name: "search_blog",
        title: "Search Blog Posts",
        description:
          "Search Owais Abdullah's technical blog posts by keyword. Returns matching titles, summaries, canonical URLs, and clean Markdown URLs.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Search keyword or topic (e.g. 'Next.js', 'AI agents', 'Digital FTE'). Leave empty for latest posts.",
            },
            limit: {
              type: "number",
              description: "Maximum number of posts to return (1-20, default 5).",
            },
          },
        },
        execute: async (args) => {
          const rawQuery = typeof args.query === "string" ? args.query.trim().toLowerCase() : "";
          const rawLimit = typeof args.limit === "number" ? args.limit : 5;
          const limit = Math.max(1, Math.min(20, Math.floor(rawLimit)));

          const res = await fetch("/api/blogs");
          if (!res.ok) {
            return { ok: false, error: "Failed to load blog index" };
          }
          const posts = (await res.json()) as BlogListItem[];
          const matches = posts
            .filter((post) => {
              if (!rawQuery) return true;
              const hay = [
                post.title || "",
                post.summary || "",
                ...(post.categories || []).map((c) => c.title || ""),
              ]
                .join(" ")
                .toLowerCase();
              return hay.includes(rawQuery);
            })
            .slice(0, limit)
            .map((post) => {
              const slug = post.slug?.current || "";
              return {
                title: post.title,
                summary: post.summary || "",
                slug,
                url: `https://owaisabdullah.dev/blog/${slug}`,
                markdownUrl: `https://owaisabdullah.dev/blog/${slug}.md`,
                publishedAt: post._createdAt || null,
              };
            });

          return { ok: true, count: matches.length, results: matches };
        },
      },
      {
        name: "get_services",
        title: "List Services",
        description:
          "Return the structured list of engineering and AI automation services offered by Owais Abdullah.",
        inputSchema: {
          type: "object",
          properties: {},
        },
        execute: () => {
          const items = Object.values(services).map((service) => ({
            slug: service.slug,
            title: service.title,
            tagline: service.tagline,
            description: service.description,
            url: `https://owaisabdullah.dev/services/${service.slug}`,
          }));
          return { ok: true, count: items.length, services: items };
        },
      },
      {
        name: "open_contact_drawer",
        title: "Open AI Assistant / Contact Drawer",
        description:
          "Open the interactive Otto AI chat and project inquiry drawer on the current page.",
        inputSchema: {
          type: "object",
          properties: {
            mode: {
              type: "string",
              description: "Optional mode: 'text' (default) or 'voice'.",
            },
          },
        },
        execute: (args) => {
          const mode = args.mode === "voice" ? "voice" : "text";
          window.dispatchEvent(
            new CustomEvent(mode === "voice" ? "open-chat-voice" : "open-chat")
          );
          return { ok: true, opened: true, mode };
        },
      },
      {
        name: "submit_inquiry",
        title: "Submit Project Inquiry",
        description:
          "Submit a qualified project inquiry to Owais Abdullah's inbox using the portfolio contact API.",
        inputSchema: {
          type: "object",
          properties: {
            name: {
              type: "string",
              description: "Visitor's full name.",
            },
            email: {
              type: "string",
              description: "Visitor's email address.",
            },
            message: {
              type: "string",
              description: "Project brief, timeline, or requirements.",
            },
            serviceType: {
              type: "string",
              description: "Optional service category (e.g. 'AI Agents', 'Digital FTE', 'Next.js SaaS').",
            },
          },
          required: ["name", "email", "message"],
        },
        execute: async (args) => {
          const name = typeof args.name === "string" ? args.name.trim() : "";
          const email = typeof args.email === "string" ? args.email.trim() : "";
          const message = typeof args.message === "string" ? args.message.trim() : "";
          const serviceType =
            typeof args.serviceType === "string" && args.serviceType.trim()
              ? args.serviceType.trim()
              : "General Inquiry";

          if (!name || !email || !message) {
            return { ok: false, error: "name, email, and message are required" };
          }

          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name,
              email,
              subject: `[WebMCP Inquiry] ${serviceType}`,
              message,
            }),
          });

          if (!res.ok) {
            return { ok: false, error: "Failed to submit inquiry" };
          }

          return { ok: true, status: "inquiry_submitted", name };
        },
      },
    ];

    (async () => {
      for (const tool of tools) {
        if (cancelled) break;
        try {
          await mc.registerTool(tool);
        } catch {
          // Ignore registration errors from experimental/partial implementations
        }
      }
    })();

    return () => {
      cancelled = true;
      if (typeof mc.unregisterTool === "function") {
        for (const name of TOOL_NAMES) {
          try {
            mc.unregisterTool(name);
          } catch {
            // Ignore cleanup errors
          }
        }
      }
    };
  }, []);

  return null;
}
