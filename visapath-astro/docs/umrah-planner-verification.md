# Pakistan Umrah planner verification

24 December 2026. Branch: `improve/pakistan-umrah-planner`.

Story: a visitor selects a Pakistan departure or land-only trip, describes travellers/rooms/nights, optionally calculates entered PKR quotes or applies a dated published-price allowance, then previews and copies an enquiry for an agent of their choosing.

| Boundary | Evidence |
| --- | --- |
| Static page and data | Astro production build generated 33 pages. Research tables and Roman Urdu content are present in generated HTML. Source URLs, dates, sample sizes, arithmetic means and limitations are visible. |
| Browser controls to calculation | Built site tested in Chrome through a loopback preview. Standard-date Lahore/double/14-night sample produced PKR 632,999 for two adults. Changing origin cleared the applied allowance. |
| Manual quote arithmetic | Land-only quotes of 8,000 × 8 + 6,000 × 6 + 40,000 + 20,000 produced 160,000. Two rooms produced 260,000. Package quotes for two adults at 300,000, one child at 200,000 and one infant at 50,000 produced 850,000. Missing age-specific quotes withheld the total. |
| Enquiry | Mouse activation shows the preview after fixing a too-tall sticky summary. Preview included the selected family ages, land-only scope and budget provenance. Copy button displayed a success message. No enquiry was sent. Print action implemented with print-specific styling; native print/save dialog was not exercised. |
| Mobile | 390 × 844 viewport override (375 CSS px content width with scrollbar): no document-level horizontal overflow; controls and enquiry preview readable and accessible by mouse. Override reset afterwards. |
| Errors | Browser error log empty for the tested flow. Initial sandbox loopback connection failed; an escalated loopback-only preview responded HTTP 200 and was stopped after verification. |
| API/external data | Not applicable: calculation and source data are bundled locally; no planner backend, external price requests, authentication, credentials or new dependencies. Clipboard is used only when the visitor clicks Copy. |

Automated checks: 18 tests pass, including package versus room-night arithmetic, group cost counting, land-only flight exclusion, unknown/family prices, invalid counts/dates/ages, occupancy checks, sample matching and 30-day expiry. Full generated-site audit passes 922 internal links/anchors, metadata/canonical/sitemap checks and 19 JSON-LD blocks. `git diff --check` passes.

The planner's compressed client component is approximately 7.2 kB plus the existing shared React runtime; route CSS is approximately 1.2 kB compressed. No Lighthouse performance score or production deployment verification is claimed. Price research is a limited advertised sample, not supplier-confirmed availability or a representative market mean.
