import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChevronDown, Loader2, LogOut, RotateCcw, Trash2, Upload, X } from "lucide-react";
import { api } from "../lib/api";
import { prepareImage } from "../lib/prepareImage";
import { TAGS, type Enquiry, type GalleryImage } from "../lib/types";

type Notify = (text: string, kind?: "ok" | "error") => void;
const input = "w-full border border-border bg-background px-3 py-2.5 text-base outline-none focus:border-primary";

export function LoginModal({ onClose, onSuccess, notify }: { onClose: () => void; onSuccess: () => void; notify: Notify }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.login(email, password);
      notify("Admin mode enabled");
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Admin sign in" className="relative w-full max-w-sm border border-border bg-card p-8" onClick={(e) => e.stopPropagation()}>
        <button aria-label="Close" className="absolute right-4 top-4 text-muted-foreground hover:text-foreground" onClick={onClose}><X size={20} /></button>
        <h3 className="mb-6 font-serif text-2xl">Admin Access</h3>
        <form onSubmit={submit} className="space-y-4">
          <input className={input} type="email" autoComplete="username" placeholder="Admin email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus required />
          <input className={input} type="password" autoComplete="current-password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          <button disabled={busy} className="flex w-full items-center justify-center gap-2 bg-primary py-3 text-sm uppercase tracking-widest text-primary-foreground hover:opacity-90 disabled:opacity-60">
            {busy && <Loader2 size={16} className="animate-spin" />} Enter
          </button>
        </form>
      </div>
    </div>
  );
}

type PanelProps = {
  hiddenCount: number;
  onUploaded: (img: GalleryImage) => void;
  onRestored: () => void;
  onLogout: () => void;
  notify: Notify;
};

export function AdminPanel({ hiddenCount, onUploaded, onRestored, onLogout, notify }: PanelProps) {
  const [tags, setTags] = useState<string[]>([]);
  const [progress, setProgress] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const toggle = (t: string) => setTags((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    let ok = 0;
    for (const [i, file] of list.entries()) {
      setProgress(`Uploading ${i + 1} of ${list.length}…`);
      try {
        const blob = await prepareImage(file);
        const { image } = await api.upload(blob, tags);
        onUploaded(image);
        ok += 1;
      } catch (err) {
        notify(err instanceof Error ? err.message : "Upload failed.", "error");
      }
    }
    setProgress(null);
    if (fileRef.current) fileRef.current.value = "";
    if (ok) notify(ok === 1 ? "Photo added to the gallery" : `${ok} photos added to the gallery`);
  };

  const restore = async () => {
    try {
      await api.restoreImages();
      onRestored();
      notify("Removed photos restored");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not restore photos.", "error");
    }
  };

  return (
    <div className="mb-12 space-y-6">
      <div className="border border-primary/30 bg-card p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-serif text-xl text-primary">Admin · Add to Gallery</h3>
          <button onClick={onLogout} className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground"><LogOut size={14} /> Log out</button>
        </div>
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {TAGS.map((t) => (
              <label key={t} className="flex cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" className="accent-[var(--primary)]" checked={tags.includes(t)} onChange={() => toggle(t)} /> {t}
              </label>
            ))}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />
          <button onClick={() => fileRef.current?.click()} disabled={!!progress} className="flex items-center justify-center gap-2 bg-primary px-5 py-2.5 text-sm text-primary-foreground hover:opacity-90 disabled:opacity-60 md:ml-auto">
            {progress ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} {progress ?? "Choose photos"}
          </button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Photos are resized and converted to WebP automatically. Tick the categories first, then choose one or more photos.</p>
        {hiddenCount > 0 && (
          <button onClick={restore} className="mt-4 flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-primary"><RotateCcw size={13} /> Restore {hiddenCount} removed photo{hiddenCount > 1 ? "s" : ""}</button>
        )}
      </div>
      <EnquiriesPanel notify={notify} />
    </div>
  );
}

function EnquiriesPanel({ notify }: { notify: Notify }) {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState<Enquiry[] | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);

  const load = () => api.enquiries().then(setList).catch((e) => notify(e.message, "error"));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async (id: string) => {
    if (confirming !== id) return setConfirming(id);
    try {
      await api.deleteEnquiry(id);
      setList((l) => l?.filter((e) => e.id !== id) ?? l);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Could not delete.", "error");
    }
    setConfirming(null);
  };

  return (
    <div className="border border-border bg-card">
      <button onClick={() => { setOpen(!open); if (!open) load(); }} className="flex w-full items-center justify-between p-6 text-left" aria-expanded={open}>
        <span className="font-serif text-xl text-primary">View Client Enquiries {list ? `(${list.length})` : ""}</span>
        <ChevronDown size={20} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="overflow-x-auto border-t border-border">
          {!list ? (
            <p className="p-6 text-sm text-muted-foreground">Loading…</p>
          ) : list.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">No enquiries yet.</p>
          ) : (
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs uppercase tracking-widest text-muted-foreground">
                <tr><th className="p-4">Received</th><th className="p-4">Name</th><th className="p-4">Contact</th><th className="p-4">Occasion / message</th><th className="p-4" /></tr>
              </thead>
              <tbody>
                {list.map((e) => (
                  <tr key={e.id} className="border-t border-border align-top">
                    <td className="whitespace-nowrap p-4 text-muted-foreground">{new Date(e.submittedAt).toLocaleString()}</td>
                    <td className="p-4 font-medium">{e.name}</td>
                    <td className="p-4"><a className="text-primary hover:underline" href={`mailto:${e.email}`}>{e.email}</a><br /><a className="text-muted-foreground hover:underline" href={`tel:${e.phone}`}>{e.phone}</a></td>
                    <td className="max-w-sm whitespace-pre-wrap p-4 text-foreground/80">{e.occasion && <span className="mb-1 block font-medium text-foreground">{e.occasion}</span>}{e.message}</td>
                    <td className="p-4 text-right">
                      <button onClick={() => remove(e.id)} onBlur={() => setConfirming(null)} aria-label={`Delete enquiry from ${e.name}`} className={`inline-flex items-center gap-1 text-xs ${confirming === e.id ? "text-destructive" : "text-muted-foreground hover:text-destructive"}`}>
                        <Trash2 size={16} /> {confirming === e.id ? "Confirm?" : ""}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
