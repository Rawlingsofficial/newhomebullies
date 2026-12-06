import "server-only";
import type { Intent, Message } from "./types";

export const intentLabel: Record<Intent, string> = {
  buy: "Wants to buy now",
  reserve: "Wants to reserve",
};

/**
 * Sends contact-form messages by email through Resend (free tier: 100/day).
 * Needs RESEND_API_KEY. Without a verified domain, Resend only delivers to
 * the email the Resend account was created with, so sign up to Resend with
 * the inbox below.
 */

export const CONTACT_EMAIL = process.env.CONTACT_EMAIL || "newhomebullies@gmail.com";
const FROM = process.env.MAIL_FROM || "New Home Bully Website <onboarding@resend.dev>";

export const emailConfigured = Boolean(process.env.RESEND_API_KEY);

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendContactEmail(m: Message): Promise<boolean> {
  if (!emailConfigured) return false;

  const rows = [
    ["Request", intentLabel[m.intent]],
    ["Puppy", m.puppy || "(not specified)"],
    ["Name", m.name],
    ["Email", m.email],
    ["Phone", m.phone],
    ["Delivery to", m.delivery || "(not given)"],
  ];
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;color:#0e0c0a">
      <h2 style="margin:0 0 16px">New message from the website</h2>
      <table style="border-collapse:collapse;margin-bottom:16px">
        ${rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#6f6253">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join("")}
      </table>
      ${m.message ? `<div style="white-space:pre-wrap;background:#faf6ef;border-left:4px solid #c9a14a;padding:14px 16px">${esc(m.message)}</div>` : ""}
      <p style="color:#6f6253;font-size:13px">Reply to this email to answer ${esc(m.name)} directly.</p>
    </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: FROM,
      to: [CONTACT_EMAIL],
      reply_to: m.email,
      subject: `${intentLabel[m.intent]}${m.puppy ? ` (${m.puppy})` : ""}: ${m.name}`,
      html,
      text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${m.message}`,
    }),
  });
  if (!res.ok) {
    console.error("Resend error", res.status, await res.text().catch(() => ""));
    return false;
  }
  return true;
}
