# Eval Gates

## The 90+ gate
- Nothing publishes below **90/100**. Sub-scores: accuracy, depth, SEO, voice, originality, **citability**.
- **Hard rule:** no article publishes if **any sub-score < 80**, even when the overall score is 90+.
- **Zero P0 issues** (broken links, false claims, missing schema) — P0s block regardless of score.

## Main-content effort check (Oct 2026)
- Google's updated guidance rates **main content** — anything directly serving the page's purpose (body, headings, reviews, tools) — on **effort, originality, talent/skill, and accuracy**. Low-effort scaled AI text is explicitly called out.
- **Rule:** the eval agent scores main-content effort as part of the originality sub-score. Thin rewrites, template-filled boilerplate, and paraphrased competitors fail even if grammar and structure are clean. Every article must contain at least one element a template couldn't produce: original data, a worked example, a real opinion, a tested claim.
- **Why:** the 90+ gate is meaningless if it passes polished fluff. This check is what makes the gate a quality gate.

## Falsifiable guidance
- Every critic recommendation must carry: (a) the observation it rests on, (b) **"how would we know this failed?"**, (c) a leading indicator to watch.
- **Why:** Vague feedback ("make it more engaging") is unactionable. Falsifiable feedback tells the revision agent exactly what to change and how to verify it.
- **Rule:** Guidance without a fail-check is rejected and regenerated.

## Fact-check BEFORE eval
- Fact-checking is a **discrete gate before** the frontier eval: extract every stat/claim → verify against cited sources → fix or cut.
- **Why:** The critic should never waste tokens scoring unverified claims. Draft → fact-check → eval, in that order.

## Brand files auto-loaded
- Brand DNA is injected at the **system-prompt level** for brief, draft, eval, and image-prompt agents — never an optional parameter.
- **Why:** Voice drift happens when voice is "available" but not mandatory.

## Revision loop
- Eval → revision → re-eval, up to **3 iterations**. Below 90 after 3 rounds: escalate to human, don't publish.
- Log every run: model IDs, costs, scores, revision count, publish decision.

## Core-update freeze (Nov 2026)
- **Rule:** do not re-score or re-prioritize the corpus on core-update-week data. Wait **at least 1 full week after the update completes** before judging impact or changing eval priorities (see refresh-decay.md freeze rule).
- **Why:** rollout-week scores measure the update's turbulence, not the content's quality.

## Date honesty: fake dates rate Low (Dec 2026)
- Search Quality Rater Guidelines updated Dec 10, 2026 (first in ~15 months): **fake dates = Low/Lowest**; old pages can still rate High if clearly dated and purpose-met; mildly misleading content = Low.
- **Rule:** the eval agent checks date honesty — visible date, `dateModified`, and content freshness must agree. A bumped date on unchanged content fails the gate.

## Logo-swap and two-scroll tests (Dec 2026)
- November 2026 core-update patterns (Haynes, 30+ sites): commodity/logo-swap content and templated/scaled blog content lost; core service pages, utility/tools, and front-loaded main content gained.
- **Rules:** (1) **Logo-swap test** — if the article could run unchanged under a competitor's logo, it fails originality. (2) **Two-scroll test** — the main content's value must be evident within two scrolls; front-load the answer, don't bury it under intro.
- **Why:** these are the two cheapest screens for exactly what the November update demoted.
