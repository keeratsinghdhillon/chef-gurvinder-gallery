# Brief — Chef Gurvinder site (locked 8 Dec 2026)

Status tags: **REAL** (from the owner / the existing site), **ASSUMPTION** (my choice, owner to confirm).

## One-sentence offer
Chef Gurvinder is an Executive Chef and nutritionist in Mumbai (20+ years of culinary experience) who cooks plant-forward "Vegetable Steakhouse" food; visitors see his plated dishes and can send him an enquiry. — role, 20+ years, Mumbai, concept: **REAL** (old site). "Visitors enquire about hiring/booking": **ASSUMPTION**.

## Audience (ASSUMPTION)
People looking for a chef for a private meal, event or menu, arriving mostly from WhatsApp/Instagram/LinkedIn links on a phone, in India, English-speaking. They are curious and sceptical: they want to see real food and a real person before contacting anyone.

## Point of view
Vegetables are cooked and plated as the main course (**REAL**: "Vegetable Steakhouse"). The site argues this only with real photographs and plain statements; it does not use superlatives.

## Actions and measures
- Primary action: send an enquiry. Secondary: browse the dishes. (ASSUMPTION)
- 90-day measures: enquiries received; WhatsApp taps. No baseline exists. (ASSUMPTION)
- After an enquiry: it is emailed to `ENQUIRY_TO_EMAIL` and saved in the admin table. **No reply time is promised on the site** because none was supplied.

## Tone and voice
Plain, factual, first person avoided (site speaks about "Chef Gurvinder" / "his team"). Short sentences. No superlatives ("elite", "unparalleled"), no "not just X but Y", no lists of three abstract nouns, no em-dash clusters. Every sentence must be something only this chef could say; delete it if a competitor could also say it.
- Names: "dish" (not "creation"), "enquiry" (not "request a quote"), "the dishes" (not "portfolio").
- Banned: seamless, tailored, elevate, curated, unparalleled, elite, passion-driven, journey.

## Asset ledger
| Item | Status |
|---|---|
| 106 dish photos | REAL (from the old site). Category tags: **unverified** — the old site assigned them in a repeating pattern; owner should re-tag in admin |
| Chef portrait, logo | REAL |
| Phone numbers (82880 62636, 98106 42310), LinkedIn | REAL (old site). Original brief listed 86997 50263 — **owner to confirm** |
| Email shown publicly | `chefgurvinder9@gmail.com` (original brief). Admin login uses `chefgurvinder99@gmail.com` — **owner to confirm which is public** |
| Testimonials, client names, stats, awards, prices | **None exist. None shown.** Do not add without a named, consented source |
| Plain-language explanation of "precision nutritional logistics" | **Missing.** The term appears in About with no explanation; owner to supply one sentence |
| Real alt text describing each dish | **Missing.** Alt text is "Dish N, categories". Owner (or a helper) can add captions later |
| Reply time / what happens after enquiry | Missing |
| Address / service area | Missing (only "Mumbai") |

## Risks
- **Security:** admin password lives only in Vercel env vars; login rate-limited; signed HttpOnly cookie; admin endpoints verified to reject anonymous calls. The password was previously public in the old repo — consider changing it.
- **Privacy:** enquiries contain names, phone numbers and emails (stored in Upstash Redis, emailed via Resend). India's DPDP Act may apply: add a short privacy notice and a retention rule (decide how long to keep enquiries) — **needs a lawyer's view; not done**.
- **Cannot verify here:** real Blob upload, Resend delivery, Upstash persistence, fonts loading on production, behaviour on a real phone and screen reader.
