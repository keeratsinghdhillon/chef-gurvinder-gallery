# Decision log

| # | Decision | Brief line / reason |
|---|---|---|
| 1 | Removed the click-through entrance gate; hero is the top of the page | First screen must say who/what and offer the main action; a gate hides the content from visitors and crawlers (Part 6, 16). **Reversible.** |
| 2 | Hero headline is the chef's name + role, not a slogan | "Cooked with purpose." failed the swap test |
| 3 | Rewrote About using only supplied facts | Old copy used "elite", "unparalleled", "science meets artistry" |
| 4 | Dropped glows, orbit rings, noise, pulsing icons, pill button, hover shadows, scroll-reveals, mono labels | Slop signs (Parts 5, 6, 10); none supported by the brief |
| 5 | Default theme follows system preference | Dark was "a look", and `brightness(.92)` dimmed the food photos |
| 6 | Photo tiles are real buttons; viewer traps/returns focus | Tiles were mouse-only divs (Part 8) |
| 7 | Static copy + JSON-LD written into index.html at build; absolute OG URLs | AI crawlers/WhatsApp don't run JS (Part 16). Raw-HTML test passes |
| 8 | Admin can edit each photo's categories | Existing tags were placeholders; the filter was misleading |
| 9 | Added optional "Occasion and date" field | Chef needs it to quote (ASSUMPTION) |
| 10 | Removed the "team will contact you shortly" promise | No reply time supplied |
| 11 | Error boundary, session-expiry handling, inline validation | Part 9 |
| 12 | Nav shows text labels; touch targets ≥ 44px | Icon-only controls were cryptic; phone use |
