import { Card } from "@/components/admin/fields";
import { PageHead, SavedBanner } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { store } from "@/lib/db";
import { CONTACT_EMAIL, emailConfigured, intentLabel } from "@/lib/email";
import { deleteMessage } from "../../actions";

export default async function AdminMessages({ searchParams }: PageProps<"/admin/messages">) {
  await requireAdmin();
  const [{ saved }, messages] = await Promise.all([searchParams, store.listMessages().catch(() => [])]);
  return (
    <div>
      <SavedBanner saved={saved} />
      <PageHead
        title="Messages"
        subtitle={
          emailConfigured
            ? `Buy and reserve requests from the contact form. Also emailed to ${CONTACT_EMAIL}.`
            : `Buy and reserve requests from the contact form. Email to ${CONTACT_EMAIL} turns on once RESEND_API_KEY is set.`
        }
      />
      {messages.length === 0 ? (
        <Card className="text-center text-muted">No messages yet.</Card>
      ) : (
        <ul className="grid gap-3">
          {messages.map((m) => (
            <li key={m.id} className="rounded-2xl border border-line bg-cream p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-widest ${
                        m.intent === "buy" ? "bg-gold text-ink" : "bg-brown-700 text-cream"
                      }`}
                    >
                      {intentLabel[m.intent]}
                    </span>
                    {m.puppy && <span className="text-sm font-medium">Puppy: {m.puppy}</span>}
                  </p>
                  <p className="mt-2 font-display text-lg font-bold">{m.name}</p>
                  <p className="text-sm text-muted">
                    <a className="underline hover:text-ink" href={`mailto:${m.email}`}>{m.email}</a>
                    {m.phone && (
                      <>
                        {" · "}
                        <a className="underline hover:text-ink" href={`tel:${m.phone}`}>{m.phone}</a>
                      </>
                    )}
                    {" · "}
                    {new Date(m.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <form action={deleteMessage}>
                  <input type="hidden" name="id" value={m.id} />
                  <button type="submit" className="text-sm text-muted hover:text-red-700">Delete</button>
                </form>
              </div>
              {m.delivery && <p className="mt-2 text-sm"><span className="text-muted">Delivery to:</span> {m.delivery}</p>}
              {m.message && <p className="mt-3 whitespace-pre-line text-ink/85">{m.message}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
