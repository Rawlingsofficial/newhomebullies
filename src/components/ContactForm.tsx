"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { sendMessage } from "@/app/(site)/contact-action";

const input =
  "mt-1.5 w-full rounded-xl border border-line-dark bg-ink px-4 py-3 text-cream outline-none transition-colors placeholder:text-cream/30 focus:border-gold";

const intents = [
  { value: "buy", title: "Buy now", text: "I'm ready to purchase" },
  { value: "reserve", title: "Reserve", text: "Hold a puppy for me" },
] as const;

export function ContactForm({ puppy = "" }: { puppy?: string }) {
  const [state, action, pending] = useActionState(sendMessage, undefined);
  const v = state?.values;
  const [intent, setIntent] = useState<string>(v?.intent ?? (puppy ? "buy" : ""));
  // When the form appeared; a submit within a couple of seconds is a bot.
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  if (state?.ok) {
    return (
      <div className="self-start rounded-3xl border border-gold/40 bg-ink-2 p-8 text-cream">
        <p className="display text-3xl">Message sent!</p>
        <p className="mt-3 text-cream/70">
          Thanks for reaching out. We&apos;ll get back to you as soon as we can. If it&apos;s
          urgent, give us a call.
        </p>
      </div>
    );
  }

  return (
    <form
      action={(fd) => {
        fd.set("t", String(shownAt.current));
        action(fd);
      }}
      // Re-mount after a failed submit so the fields keep what was typed.
      key={state?.error ?? "form"}
      className="relative self-start space-y-5 rounded-3xl border border-line-dark bg-ink-2 p-6 text-cream sm:p-8"
    >
      <p className="font-display text-2xl font-bold">Buy or reserve a puppy</p>
      {/* Hidden from people; bots fill it in. */}
      <div aria-hidden className="absolute left-0 top-0 h-0 w-0 overflow-hidden opacity-0">
        <label>
          Company <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset>
        <legend className="text-sm text-cream/70">I want to…</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {intents.map((o) => (
            <label
              key={o.value}
              className={`cursor-pointer rounded-2xl border p-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-gold ${
                intent === o.value
                  ? "border-gold bg-gold/15"
                  : "border-line-dark bg-ink hover:border-gold/50"
              }`}
            >
              <input
                type="radio"
                name="intent"
                value={o.value}
                required
                checked={intent === o.value}
                onChange={() => setIntent(o.value)}
                className="sr-only"
              />
              <span className={`block font-display font-bold ${intent === o.value ? "text-gold-light" : ""}`}>
                {o.title}
              </span>
              <span className="mt-0.5 block text-xs text-cream/50">{o.text}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="text-sm text-cream/70">
          Which puppy? <span className="text-cream/40">(optional)</span>
        </span>
        <input name="puppy" defaultValue={v?.puppy ?? puppy} placeholder="Puppy's name, or any" className={input} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm text-cream/70">Full name</span>
          <input name="name" required autoComplete="name" defaultValue={v?.name} className={input} />
        </label>
        <label className="block">
          <span className="text-sm text-cream/70">Phone number</span>
          <input name="phone" type="tel" required autoComplete="tel" defaultValue={v?.phone} className={input} />
        </label>
      </div>
      <label className="block">
        <span className="text-sm text-cream/70">Email</span>
        <input name="email" type="email" required autoComplete="email" defaultValue={v?.email} className={input} />
      </label>
      <label className="block">
        <span className="text-sm text-cream/70">
          Delivery location
        </span>
        <input
          name="delivery"
          required
          autoComplete="address-level2"
          defaultValue={v?.delivery}
          placeholder="City, State"
          className={input}
        />
      </label>
      <label className="block">
        <span className="text-sm text-cream/70">
          Message <span className="text-cream/40">(optional)</span>
        </span>
        <textarea
          name="message"
          rows={4}
          defaultValue={v?.message}
          placeholder="Questions, timing, anything we should know?"
          className={input}
        />
      </label>
      {state?.error && <p className="text-sm text-red-300">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn btn-gold w-full disabled:opacity-60 sm:w-auto">
        {pending ? "Sending…" : intent === "reserve" ? "Send reservation request" : "Send purchase request"}
      </button>
    </form>
  );
}
