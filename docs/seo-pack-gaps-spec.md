# SPEC: SEO pack gap fixes

Source: audit of the project against `.claude/skills/seo-pack/` (technical-foundations, agent-readiness, onpage-aeo, refresh-decay).
Status: T0 done. T1 to T6 open. T7 awaits a decision.

## Goal

Close the technical SEO and agent-readiness gaps found in the audit without changing visible design or copy. No em dashes in any copy (see project rule).

## Out of scope

- More `llms.txt` investment (pack: no citation effect; v2.1 format only).
- Local SEO, WordPress and Cloudflare items (not applicable).
- Editing Sanity content.

## Tasks

### T0. llms.txt to v2.1 (DONE)
- Relative links plus a `Base URL` line, H3 subheadings for the project list, no Optional section.
- File: `public/llms.txt`.
- Accept: no `https://owaisabdullah.dev` links remain except Base URL and the Website contact line; 0 em dashes.

### T1. Fix robots.txt group scoping (high)
- Problem: the `Disallow` and `Crawl-delay` lines follow the last `User-agent: Applebot-Extended` group, so `User-agent: *` has only `Allow: /` and `/api/`, `/admin`, `/studio`, `/insights-0786`, `/private/` are crawlable by everyone else.
- Change `public/robots.txt`:
  - Put the Disallow rules in a `User-agent: *` group (Googlebot and the named bots get the same rules, since a bot uses only its most specific group).
  - Remove `Disallow: /_next/` (blocks the JS and CSS needed for rendering). Keep `/api/`, `/admin`, `/studio`, `/insights-0786`, `/private/`.
  - Remove `Crawl-delay` (Google ignores it) and the redundant asset `Allow` lines.
  - Keep all Sitemap lines.
- Accept: a robots parser (e.g. Google's robots checker or `robots-parser`) reports `/admin` and `/api/chat` disallowed and `/blog` and `/_next/static/...` allowed, for `*`, Googlebot, Bingbot and GPTBot.

### T2. Correct dateModified (high)
- `components/JsonLdBlog.tsx` sets `dateModified: blog._createdAt`. Fetch `_updatedAt` in the blog post GROQ query, pass it through, and use it for `dateModified`. Also output the visible "Updated" date only when it differs from the published date.
- Accept: a post edited after publish shows a later `dateModified` than `datePublished` in the page JSON-LD.

### T3. Custom 404 (medium)
- Add `app/not-found.tsx` in the site's editorial style: short heading, one line of copy, links to Home, Projects, Services, Blog, Contact. Return a real 404 status (default Next behaviour). Add `robots: noindex`.
- Accept: `/this-does-not-exist` returns 404 with the custom page; Lighthouse accessibility 100.

### T4. Noindex utility pages (medium)
- Add `robots: { index: false, follow: true }` metadata to `app/stores/claim/page.tsx` and `app/stores/submit/page.tsx`. Remove them from the sitemap if present.
- Accept: both pages emit `<meta name="robots" content="noindex">`; not listed in `/sitemap/stores.xml` or `/sitemap/pages.xml`.

### T5. Full-content RSS (medium)
- In `app/feed.xml/route.ts`, add `<content:encoded>` with the post body as HTML (reuse the markdown converter from `app/blog/[slug]/raw/route.ts` or render Portable Text to HTML), declare the `xmlns:content` namespace, and keep `<description>` as the summary.
- Accept: feed validates (W3C feed validator); newest post body present in `content:encoded`.

### T6. Verify and ship
- `npx tsc --noEmit`, `npm run build`, render check of `/robots.txt`, `/feed.xml`, a blog post's JSON-LD, `/404`.
- Commit and push to both remotes (`origin`, `client`) when asked.

### T7. AI crawler policy (needs a decision)
- Today every AI crawler is allowed. Options: (a) keep allow-all (best for citations; recommended for a portfolio); (b) block training-only crawlers (e.g. `Meta-ExternalAgent`, `CCBot`, `Bytespider`) and allow citation crawlers; (c) adopt the shared `__usage_ai-training` opt-out when it ships.
- Fold the chosen policy into T1's robots.txt.

## Order

T1, T2, T4, T3, T5, then T6. T7 can land with T1 if decided first.
