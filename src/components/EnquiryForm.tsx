import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { api } from "../lib/api";

const field = "w-full border-0 border-b border-border bg-transparent px-0 py-2 text-base outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-primary";
const label = "mb-1 block text-xs uppercase tracking-widest text-muted-foreground";

export default function EnquiryForm({ notify }: { notify: (t: string, k?: "ok" | "error") => void }) {
  const [values, setValues] = useState({ name: "", email: "", phone: "", message: "", company: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (k: keyof typeof values) => (e: { target: { value: string } }) => setValues((v) => ({ ...v, [k]: e.target.value }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (values.name.trim().length < 2) e.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) e.email = "Please enter a valid email.";
    if (values.phone.replace(/\D/g, "").length < 8) e.phone = "Please enter a valid contact number.";
    if (values.message.trim().length < 10) e.message = "Please tell us a little more (10+ characters).";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setSending(true);
    try {
      await api.submitEnquiry(values);
      setSent(true);
      setValues({ name: "", email: "", phone: "", message: "", company: "" });
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not send your enquiry.", "error");
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="py-8 text-center">
        <p className="font-serif text-3xl">Thank you.</p>
        <p className="mt-3 text-muted-foreground">Your enquiry has been received — Chef Gurvinder&apos;s team will contact you shortly.</p>
        <button onClick={() => setSent(false)} className="mt-6 text-xs uppercase tracking-widest text-primary hover:underline">Send another enquiry</button>
      </div>
    );
  }

  const err = (k: string) => errors[k] && <p className="mt-1 text-xs text-destructive">{errors[k]}</p>;

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <label htmlFor="enq-name" className={label}>Name</label>
          <input id="enq-name" autoComplete="name" className={field} placeholder="Your full name" value={values.name} onChange={set("name")} />
          {err("name")}
        </div>
        <div>
          <label htmlFor="enq-phone" className={label}>Contact Number</label>
          <input id="enq-phone" type="tel" autoComplete="tel" className={field} placeholder="+91 98765 43210" value={values.phone} onChange={set("phone")} />
          {err("phone")}
        </div>
      </div>
      <div>
        <label htmlFor="enq-email" className={label}>Email</label>
        <input id="enq-email" type="email" autoComplete="email" className={field} placeholder="you@example.com" value={values.email} onChange={set("email")} />
        {err("email")}
      </div>
      <div>
        <label htmlFor="enq-msg" className={label}>Bespoke Message</label>
        <textarea id="enq-msg" rows={5} className={`${field} resize-none border`} placeholder="Tell us about your culinary requirements…" value={values.message} onChange={set("message")} />
        {err("message")}
      </div>
      {/* Honeypot — hidden from people, bots fill it in */}
      <div className="sr-only-field" aria-hidden="true">
        <label>Company<input tabIndex={-1} autoComplete="off" value={values.company} onChange={set("company")} /></label>
      </div>
      <button type="submit" disabled={sending} className="inline-flex w-full items-center justify-center gap-2 bg-foreground px-8 py-4 text-sm uppercase tracking-widest text-background transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-60 md:w-auto">
        {sending && <Loader2 size={16} className="animate-spin" />} {sending ? "Sending…" : "Send Enquiry"}
      </button>
    </form>
  );
}
