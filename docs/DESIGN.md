# DESIGN.md — tokens and never-list

Every value below traces to a line in `BRIEF.md`. No colour, font, radius or shadow may be used unless it is defined here. Tokens live in `src/index.css`.

## Colour (contrast measured; all text pairs ≥ 4.5:1)
| Token | Light | Dark | Why |
|---|---|---|---|
| background | #F6F1E9 | #15110E | Warm paper so food photos read true; dark only as a user choice (site follows system preference) |
| card | #FBF8F3 | #1C1713 | Enquiry section surface |
| foreground | #221A14 | #F2E9DC | 15.2:1 / 15.6:1 on background |
| muted-foreground | #5C5148 | #B3A596 | 6.9:1 / 7.8:1 |
| primary (copper) | #9A4D18 | #E0914F | Warm tone kept from the owner's existing palette (ASSUMPTION) — 5.4:1 / 7.5:1 as text; buttons 5.8:1 / 7.5:1 |
| destructive | #A32727 | #EE7B7B | Errors and delete; ≥ 6.4:1 |
| border | #D9CDBE | #34291F | Hairlines only |

## Type
- Display: Cormorant Garamond 300/400/600 — fine-dining tone (ASSUMPTION). Body/UI: DM Sans 300–600 — readable on phones. No monospace, no third family.
- English only, so no Indic-script coverage needed (ASSUMPTION; revisit if Hindi is added).
- Left-aligned headings. Body ≥ 16px.

## Shape, depth, spacing
- Radius: 2px on everything (photos, buttons, inputs) — flat, printed-menu feel. No pills, no rounded-2xl.
- Shadows: none. Depth comes from solid surfaces and hairline borders. No glassmorphism, blur or glows.
- Spacing: 4px base; section padding 80px (py-20) on desktop, 64px mobile.

## Signature element
The **printed-menu double rule** under every section heading, plus **numbered dishes** ("Dish 14 of 106") in the grid labels and viewer. (ASSUMPTION — owner may prefer another.)

## Motion
- Only functional: 200–250ms ease-out opacity fades when photos load and when the viewer opens; 2% image zoom on hover. No scroll-reveals, parallax, glows or pulsing. `prefers-reduced-motion` respected.

## Never-list (exact)
Indigo/violet; gradient text or backgrounds; coloured glows/shadows; coloured card borders; glassmorphism; pill badges; centred hero; identical icon-topped feature cards; stat rows; logo marquee; invented testimonials; all-caps tracked eyebrow labels; Inter, Space Grotesk, Instrument Serif, Geist; serif-italic accent word; placeholder text used as a label; default favicon.
