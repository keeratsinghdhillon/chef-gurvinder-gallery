import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Eye, Mail, MessageCircle, Moon, Music, Sun, Trash2, X } from "lucide-react";
import Hero from "./components/Hero";
import Lightbox from "./components/Lightbox";
import EnquiryForm from "./components/EnquiryForm";
import { AdminPanel, LoginModal } from "./components/Admin";
import { Toasts, useToasts } from "./components/Toasts";
import { api, setUnauthorizedHandler } from "./lib/api";
import { ambientMusic } from "./lib/audio";
import { CONTENT } from "./content";
import seed from "./data/gallery.json";
import { TAGS, type GalleryImage, type GalleryState } from "./lib/types";

const FILTERS = ["All", ...TAGS];
const PAGE = 24;

const LinkedInIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.73V1.73C24 .77 23.21 0 22.23 0z" /></svg>
);

export default function App() {
  const { toasts, notify } = useToasts();
  const [theme, setTheme] = useState<"dark" | "light">(() => (document.documentElement.classList.contains("dark") ? "dark" : "light"));
  const [readingMode, setReadingMode] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [server, setServer] = useState<GalleryState>({ added: [], hidden: [], tags: {} });
  const [filter, setFilter] = useState("All");
  const [visible, setVisible] = useState(PAGE);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [admin, setAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.gallery().then(setServer);
    api.session().then(setAdmin);
    setUnauthorizedHandler(() => {
      setAdmin(false);
      notify("Your admin session has expired. Please log in again.", "error");
    });
  }, [notify]);

  const gallery = useMemo<GalleryImage[]>(() => {
    const hidden = new Set(server.hidden);
    const builtIn = (seed as GalleryImage[]).filter((i) => !hidden.has(i.id)).map((i) => ({ ...i, tags: server.tags[i.id] ?? i.tags }));
    return [...server.added, ...builtIn];
  }, [server]);

  const numberOf = useMemo(() => new Map(gallery.map((g, i) => [g.id, i + 1])), [gallery]);
  const label = useCallback((img: GalleryImage) => `Dish ${numberOf.get(img.id)} of ${gallery.length}${img.tags.length ? ` · ${img.tags.join(", ")}` : ""}`, [numberOf, gallery.length]);

  const filtered = useMemo(() => (filter === "All" ? gallery : gallery.filter((i) => i.tags.includes(filter))), [gallery, filter]);
  const shown = filtered.slice(0, visible);

  useEffect(() => {
    if (!sentinel.current) return;
    const io = new IntersectionObserver((e) => e[0].isIntersecting && setVisible((v) => v + PAGE), { rootMargin: "800px" });
    io.observe(sentinel.current);
    return () => io.disconnect();
  }, [filtered.length, visible]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try { localStorage.setItem("theme", next); } catch { /* storage unavailable */ }
  };
  const toggleMusic = () => { if (musicOn) ambientMusic.stop(); else ambientMusic.start(); setMusicOn(!musicOn); };
  const pickFilter = (f: string) => { setFilter(f); setVisible(PAGE); };

  const removeImage = useCallback(async (img: GalleryImage) => {
    if (confirmDelete !== img.id) { setConfirmDelete(img.id); return; }
    try {
      await api.deleteImage(img.id);
      setServer((s) => (s.added.some((a) => a.id === img.id) ? { ...s, added: s.added.filter((a) => a.id !== img.id) } : { ...s, hidden: [...s.hidden, img.id] }));
      notify("Photo removed");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not remove the photo.", "error");
    }
    setConfirmDelete(null);
  }, [confirmDelete, notify]);

  const toggleTag = async (img: GalleryImage, tag: string) => {
    const next = TAGS.filter((t) => (t === tag ? !img.tags.includes(t) : img.tags.includes(t)));
    const before = server;
    const apply = (tags: string[]) => setServer((s) => (s.added.some((a) => a.id === img.id) ? { ...s, added: s.added.map((a) => (a.id === img.id ? { ...a, tags } : a)) } : { ...s, tags: { ...s.tags, [img.id]: tags } }));
    apply([...next]);
    try { await api.setTags(img.id, [...next]); } catch (err) { setServer(before); notify(err instanceof Error ? err.message : "Could not save the categories.", "error"); }
  };

  const logout = async () => { await api.logout().catch(() => undefined); setAdmin(false); notify("Logged out"); };

  const navLink = "flex min-h-11 items-center px-2 text-sm underline-offset-4 hover:underline";
  const ctl = "flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-sm px-2.5 text-sm text-foreground/80 transition-colors hover:bg-muted hover:text-foreground";

  return (
    <div className="min-h-[100dvh] w-full overflow-x-hidden bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <a href="#gallery" className="skip-link">Skip to the dishes</a>

      <header className={`fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-2 border-b border-border bg-background px-4 py-2.5 md:px-8 ${readingMode ? "hidden" : ""}`}>
        <a href="#top" className="flex shrink-0 items-center gap-3" aria-label={`${CONTENT.name} — back to top`}>
          <img src="/brand/logo.webp" alt="" width={36} height={36} className="h-9 w-9 rounded-full" />
          <span className="hidden font-serif text-xl lg:block">{CONTENT.name}</span>
        </a>
        <nav aria-label="Sections" className="flex items-center">
          <a href="#gallery" className={navLink}>Gallery</a>
          <a href="#about" className={`${navLink} hidden sm:flex`}>About</a>
          <a href="#enquiry" className={navLink}>Enquiry</a>
        </nav>
        <div className="flex items-center">
          <button onClick={toggleMusic} className={ctl} aria-pressed={musicOn} aria-label={musicOn ? "Turn music off" : "Turn ambient music on"}>
            <Music size={18} /> <span className="hidden xl:inline">{musicOn ? "Music on" : "Music"}</span>
          </button>
          <button onClick={() => setReadingMode(true)} className={ctl} aria-label="Gallery-only mode">
            <Eye size={18} /> <span className="hidden xl:inline">Gallery only</span>
          </button>
          <button onClick={toggleTheme} className={ctl} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />} <span className="hidden xl:inline">{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
        </div>
      </header>

      {readingMode && (
        <button onClick={() => setReadingMode(false)} className="fixed right-4 top-4 z-50 flex items-center gap-2 border border-border bg-card px-4 py-2.5 text-sm font-medium hover:text-primary">
          <X size={16} /> Exit gallery-only mode
        </button>
      )}

      <main id="main">
        {!readingMode && <Hero />}

        <section id="gallery" aria-labelledby="gallery-h" className={`mx-auto max-w-[1800px] px-4 pb-24 md:px-8 ${readingMode ? "pt-20" : ""}`}>
          {!readingMode && (
            <>
              <h2 id="gallery-h" className="font-serif text-4xl md:text-5xl">The dishes</h2>
              <hr className="menu-rule mb-6 mt-5 max-w-xs" />
              <div className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-2" role="group" aria-label="Filter dishes by category">
                {FILTERS.map((f) => (
                  <button key={f} aria-pressed={filter === f} onClick={() => pickFilter(f)} className={`border-b-2 py-1 text-base transition-colors ${filter === f ? "border-primary font-medium text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{f}</button>
                ))}
                <span className="ml-auto text-sm text-muted-foreground" aria-live="polite">{filtered.length} {filtered.length === 1 ? "dish" : "dishes"}</span>
              </div>
            </>
          )}

          {admin && !readingMode && (
            <AdminPanel hiddenCount={server.hidden.length} onUploaded={(img) => setServer((s) => ({ ...s, added: [img, ...s.added] }))} onRestored={() => setServer((s) => ({ ...s, hidden: [] }))} onLogout={logout} notify={notify} />
          )}

          <ul key={filter} className="columns-1 gap-4 sm:columns-2 md:gap-6 lg:columns-3 2xl:columns-4">
            {shown.map((img, i) => (
              <li key={img.id} className="tile relative mb-4 break-inside-avoid overflow-hidden md:mb-6" style={{ aspectRatio: `${img.w} / ${img.h}` }}>
                <button className="absolute inset-0 block h-full w-full" onClick={() => setLightbox(i)} aria-label={`Open ${label(img)}`}>
                  <img
                    src={img.thumb}
                    alt={`Dish ${numberOf.get(img.id)}${img.tags.length ? `, ${img.tags.join(", ")}` : ""}`}
                    width={img.w}
                    height={img.h}
                    loading={i < 4 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-full object-cover"
                    ref={(el) => { if (el?.complete && el.naturalWidth) el.classList.add("loaded"); }}
                    onLoad={(e) => e.currentTarget.classList.add("loaded")}
                    onError={(e) => e.currentTarget.classList.add("failed")}
                  />
                </button>
                {admin && (
                  <>
                    <div className="absolute inset-x-0 bottom-0 z-10 flex flex-wrap gap-1.5 bg-black/75 p-2" role="group" aria-label={`Categories for dish ${numberOf.get(img.id)}`}>
                      {TAGS.map((t) => (
                        <button key={t} aria-pressed={img.tags.includes(t)} onClick={() => toggleTag(img, t)} className={`px-2 py-1 text-xs ${img.tags.includes(t) ? "bg-primary text-primary-foreground" : "bg-white/15 text-white"}`}>{t}</button>
                      ))}
                    </div>
                    <button onClick={() => removeImage(img)} onBlur={() => setConfirmDelete(null)} aria-label={`Delete dish ${numberOf.get(img.id)}`} className="absolute right-2 top-2 z-10 flex items-center gap-1 bg-destructive px-2.5 py-2 text-destructive-foreground">
                      <Trash2 size={14} /> {confirmDelete === img.id && <span className="text-xs">Confirm delete?</span>}
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
          {shown.length < filtered.length && <div ref={sentinel} className="h-10" aria-hidden="true" />}
          {filtered.length === 0 && <p className="py-20 text-muted-foreground">No dishes in this category yet.</p>}
        </section>

        {!readingMode && (
          <>
            <section id="about" aria-labelledby="about-h" className="mx-auto max-w-7xl border-t border-border px-5 py-20 md:px-8">
              <div className="grid gap-12 md:grid-cols-[.8fr_1.2fr] md:gap-20">
                <div>
                  <h2 id="about-h" className="font-serif text-4xl md:text-5xl">About</h2>
                  <hr className="menu-rule mt-5 max-w-xs" />
                </div>
                <div className="max-w-2xl space-y-6">
                  {CONTENT.about.map((p) => <p key={p} className="text-xl leading-relaxed">{p}</p>)}
                  <ul className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:flex-wrap sm:gap-x-8">
                    {CONTENT.whatsapp.map((w) => (
                      <li key={w.href}><a href={w.href} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2.5 underline-offset-4 hover:text-primary hover:underline"><MessageCircle size={18} aria-hidden="true" /> WhatsApp {w.label}</a></li>
                    ))}
                    <li><a href={CONTENT.linkedin} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2.5 underline-offset-4 hover:text-primary hover:underline"><LinkedInIcon /> LinkedIn</a></li>
                    <li><a href={`mailto:${CONTENT.email}`} className="flex min-h-11 items-center gap-2.5 underline-offset-4 hover:text-primary hover:underline"><Mail size={18} aria-hidden="true" /> {CONTENT.email}</a></li>
                  </ul>
                </div>
              </div>
            </section>

            <section id="enquiry" aria-labelledby="enq-h" className="border-t border-border bg-card px-5 py-20 md:px-8">
              <div className="mx-auto max-w-2xl">
                <h2 id="enq-h" className="font-serif text-4xl md:text-5xl">Place an enquiry</h2>
                <hr className="menu-rule mb-6 mt-5 max-w-xs" />
                <p className="mb-8 text-lg text-muted-foreground">{CONTENT.enquiryIntro}</p>
                <EnquiryForm notify={notify} />
              </div>
            </section>
          </>
        )}
      </main>

      {!readingMode && (
        <footer className="border-t border-border px-5 py-10 text-center">
          <p className="font-serif text-2xl">{CONTENT.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">{CONTENT.tagline}</p>
          <p className="mt-6 text-sm text-muted-foreground">© {new Date().getFullYear()} {CONTENT.name}. All rights reserved.</p>
          <button onClick={() => (admin ? logout() : setShowLogin(true))} className="mt-5 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">{admin ? "Log out" : "Admin"}</button>
        </footer>
      )}

      <AnimatePresence>
        {lightbox !== null && <Lightbox images={filtered} index={lightbox} caption={label} onIndex={setLightbox} onClose={() => setLightbox(null)} />}
      </AnimatePresence>
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} onSuccess={() => { setShowLogin(false); setAdmin(true); api.gallery().then(setServer); }} notify={notify} />}
      <Toasts toasts={toasts} />
    </div>
  );
}
