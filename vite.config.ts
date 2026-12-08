import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { CONTENT } from "./src/content";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Writes the headline, About text and contact links into the static HTML (inside #root; React replaces it on load)
 *  so AI crawlers and link-preview bots, which do not run JavaScript, can read the page. Also adds JSON-LD. */
function staticContent(): Plugin {
  return {
    name: "static-content",
    transformIndexHtml(html) {
      const c = CONTENT;
      const fallback = `<div class="static-fallback">
<h1>${esc(c.name)}</h1>
<p>${esc(c.role)} · ${esc(c.city)}</p>
<p>${esc(c.lead)}</p>
<nav aria-label="Sections"><a href="#gallery">The dishes</a> · <a href="#about">About</a> · <a href="#enquiry">Place an enquiry</a></nav>
<h2 id="gallery">The dishes</h2>
<p>A gallery of plated dishes by ${esc(c.name)}. JavaScript is required to browse the photos.</p>
<h2 id="about">About</h2>
${c.about.map((p) => `<p>${esc(p)}</p>`).join("\n")}
<p>${c.whatsapp.map((w) => `<a href="${w.href}">WhatsApp ${esc(w.label)}</a>`).join(" · ")} · <a href="${esc(c.linkedin)}">LinkedIn</a> · <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>
<h2 id="enquiry">Place an enquiry</h2>
<p>${esc(c.enquiryIntro)} Without JavaScript, please email <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>.</p>
</div>`;
      const ld = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Person",
        name: c.name,
        jobTitle: c.role,
        description: c.lead,
        address: { "@type": "PostalAddress", addressLocality: c.city },
        telephone: c.whatsapp.map((w) => w.tel),
        email: c.email,
        sameAs: [c.linkedin],
      });
      // Link previews need absolute URLs. Vercel provides the production domain at build time; SITE_URL overrides it.
      const host = process.env.SITE_URL?.replace(/\/$/, "") ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");
      let out = html;
      if (host) {
        out = out
          .replace(/content="\/og\.jpg"/g, `content="${host}/og.jpg"`)
          .replace("</head>", `    <link rel="canonical" href="${host}/" />\n    <meta property="og:url" content="${host}/" />\n  </head>`);
      }
      return out
        .replace('<div id="root"></div>', `<div id="root">${fallback}</div>`)
        .replace("</head>", `    <script type="application/ld+json">${ld}</script>\n  </head>`);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), staticContent()],
  build: { outDir: "dist", sourcemap: false, chunkSizeWarningLimit: 700 },
});
