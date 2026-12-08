import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, Mail, MessageCircle, Moon, Music, Sun, Trash2, X } from "lucide-react";
import Hero from "./components/Hero";
import Lightbox from "./components/Lightbox";
import EnquiryForm from "./components/EnquiryForm";
import { AdminPanel, LoginModal } from "./components/Admin";
import { Toasts, useToasts } from "./components/Toasts";
import { api } from "./lib/api";
import { ambientMusic } from "./lib/audio";
import { CONTACT } from "./config";
import seed from "./data/gallery.json";
import type { GalleryImage, GalleryState } from "./lib/types";

const FILTERS = ["All", "Plating Style", "Textures", "Vibrant Hues"];
const PAGE = 24;

const LinkedInIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.73V1.73C24 .77 23.21 0 22.23 0z" /></svg>
);

export default function App() {
  const { toasts, notify } = useToasts();
  const [entered, setEntered] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(() => (document.documentElement.classList.contains("dark") ? "dark" : "light"));
  const [readingMode, setReadingMode] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [musicTouched, setMusicTouched] = useState(false);
  const [server, setServer] = useState<GalleryState>({ added: [], hidden: [] });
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
  }, []);

  const gallery = useMemo<GalleryImage[]>(() => {
    const hidden = new Set(server.hidden);
    return [...server.added, ...(seed as GalleryImage[]).filter((i) => !hidden.has(i.id))];
  }, [server]);

  const filtered = useMemo(() => (filter === "All" ? gallery : gallery.filter((i) => i.tags.includes(filter))), [gallery, filter]);
  const shown = filtered.slice(0, visible);

  // endless scroll
  useEffect(() => {
    if (!entered || !sentinel.current) return;
    const io = new IntersectionObserver((entries) => entries[0].isIntersecting && setVisible((v) => v + PAGE), { rootMargin: "800px" });
    io.observe(sentinel.current);
    return () => io.disconnect();
  }, [entered, filtered.length, visible]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try { localStorage.setItem("theme", next); } catch { /* storage unavailable */ }
  };

  const toggleMusic = () => {
    if (musicOn) ambientMusic.stop(); else ambientMusic.start();
    setMusicOn(!musicOn);
    setMusicTouched(true);
  };

  const pickFilter = (f: string) => { setFilter(f); setVisible(PAGE); };

  const removeImage = useCallback(async (img: GalleryImage) => {
    if (confirmDelete !== img.id) { setConfirmDelete(img.id); return; }
    try {
      await api.deleteImage(img.id);
      setServer((s) => (s.added.some((a) => a.id === img.id) ? { ...s, added: s.added.filter((a) => a.id !== img.id) } : { ...s, hidden: [...s.hidden, img.id] }));
      notify("Photo removed");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not remove photo.", "error");
    }
    setConfirmDelete(null);
  }, [confirmDelete, notify]);

  const logout = async () => {
    await api.logout().catch(() => undefined);
    setAdmin(false);
    notify("Logged out");
  };

  const iconBtn = "rounded-full p-2 text-muted-foreground transition-colors hover:text-foreground";

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      <AnimatePresence>
        {!entered && (
          <motion.div key="hero" initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.03 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} className="hero-preloader fixed inset-0 z-50 overflow-y-auto overflow-x-hidden">
            <Hero onEnter={() => setEntered(true)} />
          </motion.div>
        )}
      </AnimatePresence>

      {entered && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
          <nav className={`fixed inset-x-0 top-0 z-40 flex items-center justify-between border-b bg-background/80 px-5 py-3 backdrop-blur-md transition-all duration-500 md:px-8 ${readingMode ? "pointer-events-none border-transparent opacity-0" : "border-primary/20 opacity-100"}`}>
            <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="group flex items-center gap-3" aria-label="Scroll to top">
              <img src="/brand/logo.webp" alt="" width={32} height={32} className="h-8 w-8 rounded-full transition-transform group-hover:scale-110" />
              <span className="hidden font-serif text-lg uppercase tracking-wider sm:block">Chef Gurvinder</span>
            </button>
            <div className="flex items-center gap-2 sm:gap-3">
              <button onClick={toggleMusic} className={`${iconBtn} ${musicOn ? "!text-primary" : ""}`} aria-label={musicOn ? "Turn music off" : "Turn ambient music on"} aria-pressed={musicOn} title="Ambient music">
                <Music size={18} className={musicOn || !musicTouched ? "animate-pulse" : ""} />
              </button>
              <button onClick={() => setReadingMode(true)} className={iconBtn} aria-label="Gallery-only mode" title="Gallery-only mode"><Eye size={18} /></button>
              <button onClick={toggleTheme} className={iconBtn} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} title="Toggle theme">{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
            </div>
          </nav>

          <AnimatePresence>
            {readingMode && (
              <motion.button initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} onClick={() => setReadingMode(false)} className="fixed right-4 top-4 z-50 flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 shadow-lg transition-colors hover:text-primary">
                <X size={16} /> <span className="text-xs font-semibold uppercase tracking-widest">Exit gallery mode</span>
              </motion.button>
            )}
          </AnimatePresence>

          <main className={`mx-auto max-w-[1800px] px-4 pb-20 md:px-8 ${readingMode ? "pt-16" : "pt-24"}`}>
            <section className="mb-32 min-h-screen">
              {!readingMode && (
                <div className="mb-12 flex flex-wrap justify-center gap-4 md:gap-8" role="tablist" aria-label="Filter photos">
                  {FILTERS.map((f) => (
                    <button key={f} role="tab" aria-selected={filter === f} onClick={() => pickFilter(f)} className={`border-b-2 pb-1 text-sm uppercase tracking-widest transition-all duration-300 ${filter === f ? "border-primary font-medium text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
                      {f}
                    </button>
                  ))}
                </div>
              )}

              {admin && !readingMode && (
                <AdminPanel
                  hiddenCount={server.hidden.length}
                  onUploaded={(img) => setServer((s) => ({ ...s, added: [img, ...s.added] }))}
                  onRestored={() => setServer((s) => ({ ...s, hidden: [] }))}
                  onLogout={logout}
                  notify={notify}
                />
              )}

              <div key={filter} className="columns-1 gap-4 sm:columns-2 md:gap-6 lg:columns-3 2xl:columns-4">
                {shown.map((img, i) => (
                  <motion.div
                    key={img.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "0px 0px -40px 0px" }}
                    transition={{ duration: 0.5, delay: (i % 6) * 0.04 }}
                    className="tile group relative mb-4 cursor-pointer break-inside-avoid overflow-hidden rounded-md bg-muted md:mb-6"
                    style={{ aspectRatio: `${img.w} / ${img.h}` }}
                    onClick={() => setLightbox(i)}
                  >
                    <img src={img.thumb} alt={img.tags.length ? `Chef Gurvinder's dish — ${img.tags.join(", ")}` : "Chef Gurvinder's dish"} width={img.w} height={img.h} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    <div className="pointer-events-none absolute inset-0 rounded-md ring-1 ring-inset ring-white/10 transition-all duration-500 group-hover:ring-primary/50" />
                    {admin && (
                      <button
                        onClick={(e) => { e.stopPropagation(); removeImage(img); }}
                        onBlur={() => setConfirmDelete(null)}
                        aria-label="Delete photo"
                        className={`absolute right-3 top-3 z-10 flex items-center gap-1 rounded-full bg-destructive/90 p-2 text-destructive-foreground transition-opacity hover:bg-destructive md:opacity-0 md:group-hover:opacity-100 ${confirmDelete === img.id ? "!opacity-100 px-3" : ""}`}
                      >
                        <Trash2 size={14} /> {confirmDelete === img.id && <span className="text-xs">Confirm?</span>}
                      </button>
                    )}
                  </motion.div>
                ))}
              </div>
              {shown.length < filtered.length && <div ref={sentinel} className="h-10" aria-hidden="true" />}
              {filtered.length === 0 && <p className="py-24 text-center text-muted-foreground">No photos in this category yet.</p>}
            </section>

            {!readingMode && (
              <>
                <section className="mx-auto mb-32 max-w-7xl border-t border-border/50 pt-16">
                  <h2 className="mb-12 text-center font-serif text-4xl uppercase tracking-wide text-foreground/90 md:text-6xl">About</h2>
                  <div className="grid items-center gap-12 md:grid-cols-2 lg:gap-24">
                    <div className="group relative">
                      <div className="absolute -inset-4 rotate-[-2deg] border border-primary/20 transition-transform duration-500 group-hover:rotate-0" />
                      <img src="/brand/chef.webp" alt="Chef Gurvinder" loading="lazy" width={1086} height={1448} className="relative aspect-[3/4] w-full object-cover object-top shadow-2xl grayscale transition-all duration-700 hover:grayscale-0" />
                    </div>
                    <div className="space-y-8">
                      <p className="text-lg font-light leading-relaxed text-muted-foreground md:text-xl">
                        <span className="font-serif text-3xl text-primary">C</span>hef Gurvinder is an elite Executive Chef and Nutritionist with over 20 years of high-tier culinary artistry.
                      </p>
                      <p className="text-lg font-light leading-relaxed text-muted-foreground md:text-xl">
                        Specialising in Precision Nutritional Logistics and plant-forward <span className="italic text-foreground">&ldquo;Vegetable Steakhouse&rdquo;</span> concepts, he brings unparalleled craftsmanship to every plate — where science meets artistry, and vegetables become the hero of fine dining.
                      </p>
                      <div className="flex flex-col gap-5 border-t border-border pt-6 sm:flex-row sm:flex-wrap sm:gap-x-8">
                        {CONTACT.whatsapp.map((w) => (
                          <a key={w.href} href={w.href} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm tracking-wide transition-colors hover:text-primary"><MessageCircle size={18} /> {w.label}</a>
                        ))}
                        <a href={CONTACT.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm tracking-wide transition-colors hover:text-primary"><LinkedInIcon /> LinkedIn</a>
                        <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-3 text-sm tracking-wide transition-colors hover:text-primary"><Mail size={18} /> {CONTACT.email}</a>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="mx-auto mb-24 max-w-2xl">
                  <div className="relative overflow-hidden border border-border bg-card p-8 shadow-2xl md:p-12">
                    <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />
                    <h2 className="relative mb-8 text-center font-serif text-3xl uppercase tracking-wide md:text-4xl">Place an Enquiry</h2>
                    <EnquiryForm notify={notify} />
                  </div>
                </section>
              </>
            )}
          </main>

          {!readingMode && (
            <footer className="flex flex-col items-center gap-4 border-t border-border bg-card/30 px-6 py-12">
              <img src="/brand/logo.webp" alt="" width={48} height={48} loading="lazy" className="h-12 w-12 rounded-full" />
              <p className="font-serif text-xl tracking-wider">CHEF GURVINDER</p>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Passion, Experience &amp; Artistry</p>
              <p className="mt-4 text-xs text-muted-foreground/60">© {new Date().getFullYear()} All Rights Reserved.</p>
              <button onClick={() => (admin ? logout() : setShowLogin(true))} className="mt-6 text-[10px] uppercase tracking-widest text-muted-foreground/40 transition-colors hover:text-muted-foreground">
                {admin ? "Log out" : "Admin"}
              </button>
            </footer>
          )}

          <AnimatePresence>
            {lightbox !== null && <Lightbox images={filtered} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(null)} />}
          </AnimatePresence>

          {showLogin && <LoginModal onClose={() => setShowLogin(false)} onSuccess={() => { setShowLogin(false); setAdmin(true); api.gallery().then(setServer); }} notify={notify} />}
        </motion.div>
      )}
      <Toasts toasts={toasts} />
    </div>
  );
}
