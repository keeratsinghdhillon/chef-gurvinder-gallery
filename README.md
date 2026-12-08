# Chef Gurvinder — Gallery

Single-page gallery site (React + Vite + Tailwind) with a small Vercel serverless backend for the admin panel and enquiry form.

- **106 dish photos** served as WebP (`public/gallery/` full size, `public/gallery/thumbs/` for the grid)
- **Admin mode** (footer → *Admin*): add photos (auto-resized to WebP), delete photos, view/delete client enquiries
- **Enquiry form** → emailed to the chef via [Resend](https://resend.com) and stored for the admin table
- Light/dark (follows system preference), gallery-only mode, ambient jazz toggle, keyboard-accessible viewer, endless scroll, admin-editable photo categories

## Deploy on Vercel

1. Push this repo to GitHub, then **Add New → Project** in Vercel and import it (framework: Vite — auto-detected).
2. In the project's **Storage** tab, create and connect:
   - **Blob** (stores photos you upload) → adds `BLOB_READ_WRITE_TOKEN`
   - **Upstash Redis** from the Marketplace (stores the gallery list + enquiries) → adds `KV_REST_API_URL` / `KV_REST_API_TOKEN`
3. In **Settings → Environment Variables** add (optional: `SITE_URL` = your final https domain so link previews use absolute URLs): `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `RESEND_API_KEY`, `ENQUIRY_TO_EMAIL` (see `.env.example`).
4. **Redeploy** (env vars only apply to new deployments).

## Local development

```bash
npm install
npm run dev          # frontend only (photos show; admin/enquiry need the API)
# for the full stack locally: npm i -g vercel && vercel link && vercel env pull .env.local && vercel dev
```

## Docs

`docs/` holds the locked brief, design tokens + never-list, flows/states, decision log and pre-ship audit. Read `docs/BRIEF.md` first.

## Notes

- Built-in photos live in `src/data/gallery.json`. Deleting a built-in photo in admin *hides* it (use "Restore removed photos"); photos you upload are deleted from storage.
- Contact numbers/email shown in the About section: `src/config.ts`.
- `npm run images -- <src-dir> <manifest.json>` regenerates the WebP set from original photos.
- Security: credentials only exist as Vercel env vars; login is rate-limited; sessions are signed HttpOnly cookies; enquiry form has a honeypot + rate limit.
