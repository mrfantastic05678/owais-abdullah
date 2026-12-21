# Refresh & Decay

## Refresh protocol
- **Major refresh** (angle outdated, intent shifted, big quality gap): improve content → republish at a **new URL** → 301 old → new.
- **Minor refresh** (stats stale, new section, light rewrite): update **in place**, bump `dateModified`.
- **Why:** Refreshes routinely **double traffic** on decaying pages. Wrong choice (minor when major was needed) wastes the effort.

## GSC decay loop
- **Tactic:** Monitor Search Console per page. **>30% click decay over 90 days** → generate a refresh brief automatically.
- **Why:** Decay is a leading indicator you can act on; waiting for "traffic dropped" post-mortems loses months.
- **ContentFTE wiring:** Decay job emits refresh briefs; brief agent picks major vs minor route.

## dateModified bumps
- Always update `dateModified` (and visible "Updated" date) on refresh.
- **Why:** Freshness signal for crawlers and a recency factor for LLM citations.

## SEO drift snapshots
- **Tactic:** Snapshot rankings, indexed pages, and key on-page facts to SQLite on a schedule; diff baseline vs current.
- **Why:** Catches silent regressions (lost schema, dropped pages, title rewrites) before they cost quarters.

## Recency as citation factor
- LLMs prefer fresh sources. A current page with 2026 data beats a better 2023 page for citations.
- **Rule:** Date-sensitive claims (stats, pricing, "best" lists) get a refresh SLA: review every 6–12 months.

## Honest recovery timelines
- **Site moves:** expect 1–3 months for rankings to settle (Illyes, via Search Central Live Deep Dive Barcelona recap, Oct 2026).
- **Core-update recovery:** typically 3–6 months, and only after genuine quality improvement — not tweaks.
- **Why this is in the pack:** set client expectations honestly at refresh/retainer pitch time. Promising "recovery in 2 weeks" after a core update is how agencies lose trust. The decay loop above finds problems fast; fixing them still takes calendar time.

## Core-update freeze rule (Nov 2026)
- The November 2026 core update began Nov 10 (third of 2026; Mar 27–Apr 8, May 21–Jun 2), rolling up to 2 weeks (~Nov 24). Google calls it a "regular update" with no stated systems changed.
- **Rule:** freeze refresh/decay decisions during a core-update rollout **and for at least 1 full week after completion** before judging impact. Reacting mid-rollout misreads rollout noise as signal — and the GSC Generative AI logging bug Nov 9–11 makes that window's data doubly unreliable.
- **Why:** a refresh triggered by rollout noise burns revision budget on pages that were never actually losing.
