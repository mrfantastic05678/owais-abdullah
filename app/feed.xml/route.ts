import { client } from "@/sanity/lib/client";
import { urlFor } from "@/sanity/lib/image";

export const revalidate = 86400; // 24 hours ISR

interface SanitySpan {
  _type?: string;
  _key?: string;
  text?: string;
  marks?: string[];
}

interface SanityMarkDef {
  _key: string;
  _type: string;
  href?: string;
}

interface SanityBlock {
  _type: string;
  style?: string;
  listItem?: "bullet" | "number";
  level?: number;
  children?: SanitySpan[];
  markDefs?: SanityMarkDef[];
  language?: string;
  filename?: string;
  code?: string;
  alt?: string;
  caption?: string;
  asset?: { _ref?: string; _type?: string };
}

interface SanityPost {
  title: string;
  slug: { current: string };
  summary?: string;
  content?: SanityBlock[];
  _createdAt?: string;
  _updatedAt?: string;
  publishedAt?: string;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrapCdata(input: string): string {
  return input.replace(/]]>/g, "]]]]><![CDATA[>");
}

function renderSpanHtml(span: SanitySpan, markDefs: SanityMarkDef[]): string {
  let html = escapeHtml(span.text || "");
  if (!span.marks || span.marks.length === 0) return html;

  for (const mark of span.marks) {
    if (mark === "strong") {
      html = `<strong>${html}</strong>`;
    } else if (mark === "em") {
      html = `<em>${html}</em>`;
    } else if (mark === "code") {
      html = `<code>${html}</code>`;
    } else if (mark === "underline") {
      html = `<u>${html}</u>`;
    } else if (mark === "strike-through") {
      html = `<s>${html}</s>`;
    } else {
      const def = markDefs.find((d) => d._key === mark);
      if (def && def._type === "link" && def.href) {
        html = `<a href="${escapeHtml(def.href)}">${html}</a>`;
      }
    }
  }
  return html;
}

function blocksToHtml(blocks: SanityBlock[] | undefined): string {
  if (!blocks || !Array.isArray(blocks) || blocks.length === 0) return "";

  const parts: string[] = [];
  let openList: "ul" | "ol" | null = null;

  const closeList = () => {
    if (openList) {
      parts.push(`</${openList}>`);
      openList = null;
    }
  };

  for (const block of blocks) {
    if (block._type === "block") {
      const markDefs = block.markDefs || [];
      const inner = (block.children || [])
        .map((child) => renderSpanHtml(child, markDefs))
        .join("");

      if (block.listItem === "bullet" || block.listItem === "number") {
        const tag = block.listItem === "bullet" ? "ul" : "ol";
        if (openList !== tag) {
          closeList();
          parts.push(`<${tag}>`);
          openList = tag;
        }
        parts.push(`<li>${inner}</li>`);
        continue;
      }

      closeList();

      const style = block.style || "normal";
      if (style === "h1") {
        parts.push(`<h1>${inner}</h1>`);
      } else if (style === "h2") {
        parts.push(`<h2>${inner}</h2>`);
      } else if (style === "h3") {
        parts.push(`<h3>${inner}</h3>`);
      } else if (style === "h4") {
        parts.push(`<h4>${inner}</h4>`);
      } else if (style === "blockquote") {
        parts.push(`<blockquote><p>${inner}</p></blockquote>`);
      } else if (inner.trim().length > 0) {
        parts.push(`<p>${inner}</p>`);
      }
      continue;
    }

    closeList();

    if (block._type === "code") {
      const langClass = block.language
        ? ` class="language-${escapeHtml(block.language)}"`
        : "";
      const codeHtml = escapeHtml(block.code || "");
      parts.push(`<pre><code${langClass}>${codeHtml}</code></pre>`);
      continue;
    }

    if (block._type === "image" && block.asset?._ref) {
      try {
        const src = urlFor(block).url();
        const alt = escapeHtml(block.alt || "Article illustration");
        parts.push(`<figure><img src="${escapeHtml(src)}" alt="${alt}" />${block.caption ? `<figcaption>${escapeHtml(block.caption)}</figcaption>` : ""}</figure>`);
      } catch {
        // Skip malformed image references in RSS output
      }
    }
  }

  closeList();
  return parts.join("\n");
}

export async function GET() {
  const posts: SanityPost[] = await client.fetch(
    `*[_type == "post"] | order(_createdAt desc)[0...50]{
      title,
      slug,
      summary,
      content,
      _createdAt,
      _updatedAt,
      publishedAt
    }`
  );

  const baseUrl = "https://owaisabdullah.dev";

  const items = posts
    .map((post) => {
      const htmlContent = blocksToHtml(post.content) || escapeHtml(post.summary || "");
      return `    <item>
      <title><![CDATA[${wrapCdata(post.title)}]]></title>
      <link>${baseUrl}/blog/${post.slug.current}</link>
      <guid isPermaLink="true">${baseUrl}/blog/${post.slug.current}</guid>
      <description><![CDATA[${wrapCdata(post.summary || "")}]]></description>
      <content:encoded><![CDATA[${wrapCdata(htmlContent)}]]></content:encoded>
      <pubDate>${new Date(post._createdAt || post.publishedAt || Date.now()).toUTCString()}</pubDate>
    </item>`;
    })
    .join("\n");

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Owais Abdullah - Blog</title>
    <link>${baseUrl}</link>
    <description>Articles on AI agents, Next.js SaaS, Digital FTEs, and modern web development by Owais Abdullah.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(feed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
