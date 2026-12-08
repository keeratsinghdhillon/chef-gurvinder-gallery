# Flows and states

## Flow 1 — Visitor sends an enquiry
1. Visitor taps "Place an enquiry" (hero or nav) → scrolls to the form.
2. Fills name, contact number, email, optional occasion/date, message. Inline checks run when a field is left (blur) and clear as soon as fixed.
3. Presses Send. Button disables and shows "Sending…" (double submit sends one request — verified).
4. Server validates, rate-limits (5/hour/IP), stores in Redis, emails via Resend.
5. Success screen: "Your enquiry has been sent." + WhatsApp fallback link.

Failure branches
- Empty/invalid fields → specific message under each field; focus moves to the first bad field.
- Server/network error → toast with the reason; typed data is kept; WhatsApp/email still shown on the page.
- Too many enquiries → "Too many enquiries. Please try again later."
- Email provider down or not configured → enquiry is still saved for admin; visitor sees success (they did send it). Check Vercel logs.
- Bot fills the hidden "company" field → silently ignored.

## Flow 2 — Admin signs in and manages the gallery
1. Footer → Admin → email + password. 2. Panel appears: upload photos, tick categories per photo, delete photos, restore removed, view/delete enquiries.
Failure branches: wrong credentials → "Incorrect email or password."; 8+ attempts/15 min → locked message; session expires (24h) → message + admin tools hidden; upload not an image / too large → message per file; Blob not connected → clear 503 message; delete needs a confirming second click.

## State inventory
| Screen | Initial | Loading | Empty | Error | Offline / API down |
|---|---|---|---|---|---|
| Gallery | Built-in 106 photos shown immediately | Tile placeholders (muted) until image loads | "No dishes in this category yet." | Broken image shows alt text on muted tile | Built-in photos still show; admin features unavailable |
| Enquiry form | Empty | "Sending…" | n/a | Field messages / toast | Toast "Can't reach the server…" |
| Admin enquiries | n/a | "Loading…" | "No enquiries yet." | Toast with reason | Toast |
| Viewer | Opens on the tapped dish | Image fades in | n/a | n/a | Neighbour images preloaded |
| Whole app | — | — | — | Error boundary: "Something went wrong" + Reload | — |
