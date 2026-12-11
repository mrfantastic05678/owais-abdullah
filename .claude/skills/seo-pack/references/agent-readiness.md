# Agent Readiness

The site must be consumable by crawlers, LLMs, and autonomous agents — not just human browsers.

## llms.txt
- Per-site `llms.txt` at root: what the site is, what it offers, key pages, contact/structured facts.
- **Honest framing (Oct 2026 evidence check):** an SE Ranking study across ~300k domains found **no citation correlation** from llms.txt, and Google's AI optimization guide (2026-07) states Search ignores it. Keep it — it's cheap, harmless, and may matter as agent conventions evolve — but **do not present it as a citation driver**. The Markdown alternates and quotable structure below move the needle more.

## AI crawler discovery
- AI crawlers discover content through **standard sitemap.xml and RSS/Atom feeds** (John Mueller, Search Off the Record, Oct 2026) — no special AI-crawler plumbing required.
- **Rule:** keep sitemap.xml complete and fresh, and expose a full-content RSS/Atom feed per site. This *is* the AI discovery path; a stale sitemap starves both Googlebot and AI crawlers equally.

## Markdown alternates
- Publish a `.md` version of every article at a predictable URL (e.g. `/blog/slug.md`).
- **Why:** Agents and LLMs prefer clean markdown over parsed HTML. Cheap to generate, nobody does it yet.

## Image provenance
- Write IPTC `TrainedAlgorithmicMedia` tags on every AI-generated image.
- **Why:** Forward-looking provenance signal as engines start handling AI imagery distinctly. Zero cost at generation time.

## WebMCP readiness
- Expose key site actions/content via WebMCP-compatible endpoints where the platform supports it.
- **Why:** Lets AI agents interact with the site, not just read it.

## Lighthouse Agentic Browsing checks
- Run the agentic-browsing category checks: can an agent navigate, extract, and act on the page?
- **Why:** Scores the site the way agent-driven traffic will experience it.

## Structured data
- Article + FAQPage JSON-LD on every post. Entity `sameAs` links (Wikidata, Wikipedia, official profiles) on about/service pages.
- **Why:** Schema is how machines confirm what the page is; sameAs anchors the entity in the Knowledge Graph.

## Agentic commerce readiness (Oct 2026)
- Google's **Universal Cart** (UCP-based, live in US since Oct 15) lets AI surfaces complete purchases natively or hand off the cart. Shopify Direct Checkout is default-on for eligible US stores.
- **Checklist:** product feed complete and current; structured product data valid; checkout reachable by the cart handoff; store eligibility confirmed.
- **Analytics warning:** GA/pixels do **not** fire on Universal Cart direct checkouts — revenue from agentic surfaces is invisible to standard analytics. Track it separately or it looks like traffic that doesn't convert.
- **Why:** Agentic checkout is a new conversion surface; being absent from it is the 2026 version of not being mobile-friendly.

## Meta crawler directives (Oct 2026)
- Meta's Commercial Terms (effective Oct 30) split crawlers: **Meta-ExternalAgent** (training data) vs **Meta-WebIndexer** (AI citations/answers).
- **Rule:** block ExternalAgent, allow WebIndexer in robots.txt — you want citations without donating training data. Note the legal gray area to the client; this is unsettled territory.
- **Why:** Training crawlers and citation crawlers are now different robots with different business consequences.
