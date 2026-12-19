# Stagefit

**[Try the live MVP ↗](https://kittiborissza.github.io/Stagefit/) · [CFP Coach engine](https://github.com/KittiBorissza/cfp-coach) · MIT**

Good speakers don't necessarily write good proposals. My background in hosting and community programmes shaped this product: it asks better questions before suggesting better wording.

| Discover | Draft | Review | Interview | Refine | Compare |
| --- | --- | --- | --- | --- | --- |
| Find an event | Write a proposal | Check the rules | Surface evidence | Improve the draft | Export the result |

Built by **[Kitti Borissza](https://kitti.borissza.com)** · AI-assisted product · Local-first


**Turn your expertise into speaking opportunities.**

A free, account-free, local-first speaker coach built on the CFP Coach engine.

## Try it

Download the repo (or clone it) and open `index.html`. For optional on-device AI, serve the repository on HTTPS or localhost in a compatible browser. No backend or API key is required. To host on GitHub Pages, enable **Settings → Pages → Deploy from a branch → main / (root)**.

Start with **Find my stage**, **Review my proposal**, or **Try a sample journey** (fictional speaker material).

## Journey

1. **Discover** — filter the starter directory or import a local JSON array of events. Matching is keyword relevance, not semantic or acceptance prediction.
2. **Draft** — provide a title, abstract, audience and target event; record official CFP constraints and policy.
3. **Review** — deterministic priority checklist and sourced preflight; optional independent human rubric ratings.
4. **Interview** — the original CFP Coach industry context engine selects five questions for recognized industries (four in the standard fallback), orders by confirmed weak dimension where known, and gives status-dependent follow-ups.
5. **Refine** — assemble speaker-supplied evidence notes and edit wording; optionally ask an on-device model to suggest a title and abstract after explicit policy permission and consent. The review/rewrite prompt can also be copied if permitted.
6. **Compare** — original vs revised proposal, five independent rubric ratings, unknowns, sourced preflight, and local TXT or JSON export. Ratings only change when a human provides a rating and rationale.

No automatic submission. No published acceptance predictions, no aggregate score. AI suggestions are not verified facts. The organizer's rules override the coach.

## Event data

Ten starter records use official event links from earlier research. These are an illustrative source-linked directory, not a live CFP feed or full private conference database. Historical programme and CFP context may be incomplete or old; verify current edition. Import an array such as:

```json
[
  {
    "id": "my-event",
    "name": "Example conference",
    "vertical": "Marketing & PR",
    "country": "Example country",
    "cfpUrl": "https://example.org/cfp",
    "criteria": "Copy a verified current criterion in your own words",
    "programmeSource": "https://example.org/programme"
  }
]
```

The private 242-event research database, historical proposal samples, and reviewer data are intentionally not bundled. Only data you are entitled to use should be imported. Imported records and private drafts remain in browser storage; use JSON export to retain a copy. Anyone with access to the browser profile could access local storage. Do not enter confidential data.

## AI

The browser model and WebLLM adapters are reused from the CFP Coach prototype. Model files/CDN code may download from external hosts after opt-in; inference is intended to run locally. Compatibility, context length, RAM, download size and model licensing vary. No shared API key, hosted inference or maintainer inference billing. No live GPU/model-quality test yet. Manual workflow is independent of AI. The copyable prompt is external-service dependent, not guaranteed free.

## Testing

- `node test-logic.cjs` — dependency-free mock-DOM journey, all five industry mappings, preflight, draft preservation, manual rating delta, policy gate and persistence.
- `node --check app.js && node --check engine.js` — syntax checks.
- `npm install --no-save playwright` then `CHROMIUM=/path/to/chromium node test-journey.cjs` — real browser test (requires executable Chromium). The current development environment had a Chromium wrapper but not the executable, so browser/visual validation was blocked. The browser test is included for a later run.

The mock journey uses fictional inputs and illustrative manual ratings, not empirical proposal-quality improvement. Real speaker tests and blind independent ratings are still needed.

MIT license applies to original Stagefit code and docs, not third-party event content, downloaded libraries, or model weights.
