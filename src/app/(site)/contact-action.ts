"use server";

import { store } from "@/lib/db";
import { sendContactEmail } from "@/lib/email";
import type { Intent, Message } from "@/lib/types";

export type ContactValues = Record<"intent" | "puppy" | "name" | "email" | "phone" | "delivery" | "message", string>;
export type ContactState = { ok?: boolean; error?: string; values?: ContactValues } | undefined;

const field = (fd: FormData, key: string, max: number) =>
  String(fd.get(key) ?? "").trim().slice(0, max);

export async function sendMessage(_prev: ContactState, fd: FormData): Promise<ContactState> {
  // Spam traps: a hidden field people never fill in, and a minimum time on the form.
  const startedAt = Number(fd.get("t") ?? 0);
  if (field(fd, "company", 100) || !startedAt || Date.now() - startedAt < 2500) {
    return { ok: true }; // pretend it worked so bots move on
  }

  const rawIntent = field(fd, "intent", 20);
  const intent: Intent | null =
    rawIntent === "buy" || rawIntent === "reserve" ? rawIntent : null;
  const puppy = field(fd, "puppy", 100);
  const name = field(fd, "name", 100);
  const email = field(fd, "email", 200);
  const phone = field(fd, "phone", 40);
  const delivery = field(fd, "delivery", 200);
  const message = field(fd, "message", 5000);

  const values: ContactValues = { intent: rawIntent, puppy, name, email, phone, delivery, message };
  const fail = (error: string): ContactState => ({ error, values });

  if (!intent) return fail("Choose whether you want to buy now or reserve.");
  if (!name) return fail("Please add your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Please add a valid email so we can reply.");
  if (phone.replace(/\D/g, "").length < 7) return fail("Please add a phone number we can reach you on.");
  if (!delivery) return fail("Please add your delivery location (city and state).");

  const m: Message = {
    id: crypto.randomUUID(),
    intent,
    puppy,
    name,
    email,
    phone,
    delivery,
    message,
    createdAt: new Date().toISOString(),
  };

  let saved = false;
  try {
    await store.addMessage(m);
    saved = true;
  } catch (err) {
    console.error("could not save message", err);
  }

  let emailed = false;
  try {
    emailed = await sendContactEmail(m);
  } catch (err) {
    console.error("could not email message", err);
  }

  if (!saved && !emailed) {
    return fail("Sorry, your message didn't go through. Please call or text us instead.");
  }
  return { ok: true };
}
