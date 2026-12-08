import { useRef, useState, type FocusEvent, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { api } from "../lib/api";
import { CONTENT } from "../content";

type Values = { name: string; email: string; phone: string; occasion: string; message: string; company: string };
const empty: Values = { name: "", email: "", phone: "", occasion: "", message: "", company: "" };

const field = "w-full border border-border bg-background px-3 py-2.5 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-primary aria-[invalid=true]:border-destructive";
const label = "mb-1.5 block text-sm font-medium";

const check: Record<string, (v: string) => string> = {
  name: (v) => (v.trim().length < 2 ? "Enter your name (at least 2 letters)." : ""),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter an email address like name@example.com."),
  phone: (v) => (v.replace(/\D/g, "").length < 8 ? "Enter a contact number with at least 8 digits." : ""),
  message: (v) => (v.trim().length < 10 ? "Write at least 10 characters so we know what you need." : ""),
};

export default function EnquiryForm({ notify }: { notify: (t: string, k?: "ok" | "error") => void }) {
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const set = (k: keyof Values) => (e: { target: { value: string } }) => {
    const v = e.target.value;
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: check[k]?.(v) ?? "" })); // clear the message as soon as it's fixed
  };
  const onBlur = (k: string) => (e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (check[k]) setErrors((er) => ({ ...er, [k]: check[k](e.target.value) }));
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (sending) return;
    const next: Record<string, string> = {};
    for (const k of Object.keys(check)) { const m = check[k](values[k as keyof Values]); if (m) next[k] = m; }
    setErrors(next);
    const firstBad = Object.keys(next)[0];
    if (firstBad) { formRef.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus(); return; }
    setSending(true);
    try {
      await api.submitEnquiry(values);
      setSent(true);
      setValues(empty);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not send your enquiry. Please try again, or message us on WhatsApp.", "error");
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="py-6 text-center" role="status">
        <p className="font-serif text-3xl">Your enquiry has been sent.</p>
        <p className="mt-3 text-muted-foreground">It has gone to Chef Gurvinder’s team. If it is urgent, message us on <a className="underline" href={CONTENT.whatsapp[0].href}>WhatsApp</a>.</p>
        <button onClick={() => setSent(false)} className="mt-6 text-sm underline underline-offset-4 hover:text-primary">Send another enquiry</button>
      </div>
    );
  }

  const err = (k: string) => errors[k] && <p id={`${k}-err`} className="mt-1.5 text-sm text-destructive">{errors[k]}</p>;
  const a11y = (k: string) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `${k}-err` : undefined });

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="space-y-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="enq-name" className={label}>Name</label>
          <input id="enq-name" name="name" autoComplete="name" className={field} value={values.name} onChange={set("name")} onBlur={onBlur("name")} {...a11y("name")} />
          {err("name")}
        </div>
        <div>
          <label htmlFor="enq-phone" className={label}>Contact number</label>
          <input id="enq-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" className={field} value={values.phone} onChange={set("phone")} onBlur={onBlur("phone")} {...a11y("phone")} />
          {err("phone")}
        </div>
      </div>
      <div>
        <label htmlFor="enq-email" className={label}>Email</label>
        <input id="enq-email" name="email" type="email" inputMode="email" autoComplete="email" className={field} value={values.email} onChange={set("email")} onBlur={onBlur("email")} {...a11y("email")} />
        {err("email")}
      </div>
      <div>
        <label htmlFor="enq-occ" className={label}>Occasion and date <span className="font-normal text-muted-foreground">(optional)</span></label>
        <input id="enq-occ" name="occasion" className={field} placeholder="e.g. Anniversary dinner, 14 February" value={values.occasion} onChange={set("occasion")} maxLength={200} />
      </div>
      <div>
        <label htmlFor="enq-msg" className={label}>Your message</label>
        <textarea id="enq-msg" name="message" rows={5} className={`${field} resize-y`} value={values.message} onChange={set("message")} onBlur={onBlur("message")} {...a11y("message")} />
        {err("message")}
      </div>
      <div className="sr-only-field" aria-hidden="true">
        <label>Company<input tabIndex={-1} autoComplete="off" value={values.company} onChange={set("company")} /></label>
      </div>
      <button type="submit" disabled={sending} className="inline-flex w-full items-center justify-center gap-2 bg-primary px-8 py-3.5 text-base font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60 md:w-auto">
        {sending && <Loader2 size={16} className="animate-spin" />} {sending ? "Sending…" : "Send enquiry"}
      </button>
    </form>
  );
}
