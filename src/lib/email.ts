import "server-only";
import type { Intent, Message } from "./types";

export const intentLabel: Record<Intent, string> = {
  buy: "Wants to buy now",
  reserve: "Wants to reserve",
};

/**
 * Sends contact-form messages to the site's Gmail through FormSubmit
 * (https://formsubmit.co, free, no account or password). The very first
 * message triggers a one-time "Activate Form" email to CONTACT_EMAIL; click it
 * once and every message after that is delivered. Replies from Gmail go
 * straight to the customer.
 */

export const CONTACT_EMAIL = process.env.CONTACT_EMAIL || "newhomebullies@gmail.com";
const SITE_URL = process.env.URL || "https://newhomebulliess.netlify.app";

export const emailConfigured = true;

export async function sendContactEmail(m: Message): Promise<boolean> {
  const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(CONTACT_EMAIL)}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Origin: SITE_URL,
      Referer: `${SITE_URL}/`,
    },
    body: JSON.stringify({
      _subject: `${intentLabel[m.intent]}${m.puppy ? ` (${m.puppy})` : ""}: ${m.name}`,
      _replyto: m.email,
      _template: "table",
      _captcha: "false",
      Request: intentLabel[m.intent],
      Puppy: m.puppy || "(not specified)",
      Name: m.name,
      email: m.email,
      Phone: m.phone,
      "Delivery to": m.delivery || "(not given)",
      Message: m.message || "(none)",
    }),
  });
  const body = (await res.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
  if (!res.ok || String(body.success) !== "true") {
    console.error("FormSubmit error", res.status, body.message ?? "");
    return false;
  }
  return true;
}
