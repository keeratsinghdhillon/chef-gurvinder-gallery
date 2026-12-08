import type { Enquiry } from "../../shared/types.js";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Sends the enquiry to the chef via Resend. Returns true if sent. Never throws. */
export async function sendEnquiryEmail(e: Enquiry): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO_EMAIL;
  if (!key || !to) {
    console.warn("RESEND_API_KEY / ENQUIRY_TO_EMAIL not set — enquiry stored but not emailed.");
    return false;
  }
  const from = process.env.ENQUIRY_FROM_EMAIL || "Chef Gurvinder Gallery <onboarding@resend.dev>";
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px">
    <h2 style="margin:0 0 12px">New enquiry from ${esc(e.name)}</h2>
    <p style="margin:4px 0"><b>Email:</b> ${esc(e.email)}</p>
    <p style="margin:4px 0"><b>Phone:</b> ${esc(e.phone)}</p>
    ${e.occasion ? `<p style="margin:4px 0"><b>Occasion / date:</b> ${esc(e.occasion)}</p>` : ""}
    <p style="margin:16px 0 4px"><b>Message</b></p>
    <p style="white-space:pre-wrap;margin:0;padding:12px;background:#f5f1ec;border-radius:6px">${esc(e.message)}</p>
  </div>`;
  const text = `New enquiry from ${e.name}\nEmail: ${e.email}\nPhone: ${e.phone}\n${e.occasion ? `Occasion / date: ${e.occasion}\n` : ""}\n${e.message}`;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: to.split(",").map((s) => s.trim()), reply_to: e.email, subject: `New enquiry — ${e.name}`, html, text }),
    });
    if (!r.ok) console.error("Resend error:", r.status, await r.text());
    return r.ok;
  } catch (err) {
    console.error("Resend request failed:", err);
    return false;
  }
}
