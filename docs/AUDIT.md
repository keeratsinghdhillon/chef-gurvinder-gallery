# Pre-ship audit (8 Dec 2026)

| # | Check | Result |
|---|---|---|
| 1 | Swap test | VERIFIED by reading: headline, role, About and form copy name this chef; remaining generic sentence is the footer tagline "Passion, Experience & Artistry" (owner's own tagline) |
| 2 | Cover-the-logo | ASSUMED weak: the double rule + numbered dishes are the only signature; real recognisability needs the owner's judgement |
| 3 | Five-second test | UNTESTED with people. First screen shows name, role, one-line offer and the main action (VERIFIED by screenshot) |
| 4 | Squint test | VERIFIED visually: one focal point per screen |
| 5 | Raw-HTML test | VERIFIED: h1, lead, About, contact, JSON-LD, OG tags in the built `index.html` (OG URLs absolute only when `SITE_URL`/Vercel domain is set at build) |
| 6 | Keyboard pass | VERIFIED (Playwright): skip link, Enter/Arrow/Escape in the viewer, focus returns; enquiry form fully keyboard-usable |
| 7 | Contrast | VERIFIED numerically for all token pairs, both themes (≥ 5.4:1). Text over photos (viewer caption) is white on near-black |
| 8 | Failure pass | VERIFIED against mocked API: empty form, server 500, double submit, expired admin session, API unreachable. UNTESTED against real services |
| 9 | Data pass | VERIFIED: admin endpoints return 401 without a valid cookie; cross-origin login blocked; tampered cookie rejected. No Supabase in this project |
| 10 | Mobile pass | PARTIAL: 390px viewport, no horizontal overflow, targets ≥ 32px (now ≥ 44px). UNTESTED on a real phone / throttled network |
| 11 | Placeholder sweep | VERIFIED: no lorem, no `#` links, default favicon replaced. Known gaps listed in BRIEF.md |
| 12 | Consistency | VERIFIED: one email (chefgurvinder99@gmail.com) and one phone (+91 82880 62636) across the site, JSON-LD and docs |

## Scorecard (evidence required; nothing scored 10)
| Area | Score | Evidence / fix list |
|---|---|---|
| Specificity | 7 | Real name/role/facts only; "precision nutritional logistics" unexplained |
| Proof honesty | 9 | Nothing invented; but no proof shown at all |
| Flows & failure handling | 8 | Mocked-API tests; real services untested |
| States | 8 | Inventory in FLOWS-AND-STATES.md |
| Accessibility | 7 | Keyboard + contrast verified; no screen-reader pass; alt text is generic |
| Responsive & network | 7 | Thumbnails 720px WebP; no real-device or throttled test |
| Performance | 7 | JS 135 kB gzip, images lazy; Lighthouse not run |
| Security & data | 8 | Signed cookie, rate limits, honeypot; privacy notice/retention missing |
| Discoverability | 8 | Static copy + JSON-LD + OG; needs `SITE_URL` or Vercel domain at build |
| Consistency & identity | 7 | Contact details now consistent; signature element still weak |
