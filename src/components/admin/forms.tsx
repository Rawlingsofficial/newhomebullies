"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  deleteParent,
  deletePuppy,
  deleteReview,
  saveParent,
  savePuppy,
  saveReview,
  saveSettings,
} from "@/app/admin/actions";
import type { Parent, Puppy, Review, Settings } from "@/lib/types";
import { TrashIcon } from "../icons";
import { Card, Field, FormError, inputClass } from "./fields";
import { PhotoUploader } from "./PhotoUploader";

function SaveButton({ children = "Save" }: { children?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-dark disabled:opacity-60">
      {pending ? "Saving…" : children}
    </button>
  );
}

// ------------------------------------------------------------ Puppy ---

export function PuppyForm({ puppy }: { puppy?: Puppy }) {
  const [state, action] = useActionState(savePuppy, undefined);
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="id" value={puppy?.id ?? ""} />
      <Card>
        <PhotoUploader label="Photos" initial={puppy?.photos ?? []} max={12} />
      </Card>

      <Card className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" className="sm:col-span-2">
          <input name="name" required defaultValue={puppy?.name} placeholder="e.g. Blue" className={inputClass} />
        </Field>
        <Field label="Sex">
          <select name="sex" defaultValue={puppy?.sex ?? "male"} className={inputClass}>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </Field>
        <Field label="Status">
          <select name="status" defaultValue={puppy?.status ?? "available"} className={inputClass}>
            <option value="available">Available</option>
            <option value="reserved">Reserved</option>
            <option value="sold">Sold (hidden from the site)</option>
          </select>
        </Field>
        <Field label="Color">
          <input name="color" defaultValue={puppy?.color} placeholder="e.g. Lilac tri" className={inputClass} />
        </Field>
        <Field label="Age">
          <input name="age" defaultValue={puppy?.age} placeholder="e.g. 8 weeks" className={inputClass} />
        </Field>
        <Field label="Price" hint="optional">
          <input name="price" defaultValue={puppy?.price} placeholder="e.g. $3,500" className={inputClass} />
        </Field>
        <Field label="Description" className="sm:col-span-2">
          <textarea
            name="description"
            rows={6}
            defaultValue={puppy?.description}
            placeholder="Personality, build, shots and vet checks, what comes with the puppy…"
            className={inputClass}
          />
        </Field>
      </Card>

      <FormError message={state?.error} />
      <div className="flex items-center gap-3">
        <SaveButton>{puppy ? "Save changes" : "Add puppy"}</SaveButton>
        <Link href="/admin/puppies" className="btn text-muted hover:text-ink">Cancel</Link>
      </div>
    </form>
  );
}

// ----------------------------------------------------------- Parent ---

export function ParentForm({ parent }: { parent?: Parent }) {
  const [state, action] = useActionState(saveParent, undefined);
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="id" value={parent?.id ?? ""} />
      <Card>
        <PhotoUploader label="Photo" initial={parent?.photo ? [parent.photo] : []} max={1} />
      </Card>
      <Card className="grid gap-5 sm:grid-cols-2">
        <Field label="Name">
          <input name="name" required defaultValue={parent?.name} className={inputClass} />
        </Field>
        <Field label="Male or female">
          <select name="sex" defaultValue={parent?.sex ?? "male"} className={inputClass}>
            <option value="male">Male (Sire)</option>
            <option value="female">Female (Dam)</option>
          </select>
        </Field>
        <Field label="Color" className="sm:col-span-2">
          <input name="color" defaultValue={parent?.color} placeholder="e.g. Lilac tri" className={inputClass} />
        </Field>
        <Field label="About" className="sm:col-span-2">
          <textarea name="description" rows={5} defaultValue={parent?.description} className={inputClass} />
        </Field>
      </Card>
      <FormError message={state?.error} />
      <div className="flex items-center gap-3">
        <SaveButton>{parent ? "Save changes" : "Add parent"}</SaveButton>
        <Link href="/admin/parents" className="btn text-muted hover:text-ink">Cancel</Link>
      </div>
    </form>
  );
}

// ----------------------------------------------------------- Review ---

export function ReviewForm({ review }: { review?: Review }) {
  const [state, action] = useActionState(saveReview, undefined);
  const [rating, setRating] = useState(review?.rating ?? 5);
  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="id" value={review?.id ?? ""} />
      <input type="hidden" name="rating" value={rating} />
      <Card>
        <PhotoUploader label="Customer photo" initial={review?.photo ? [review.photo] : []} max={1} />
      </Card>
      <Card className="grid gap-5">
        <Field label="Customer name">
          <input name="name" required defaultValue={review?.name} placeholder="e.g. Marcus T., Houston TX" className={inputClass} />
        </Field>
        <fieldset>
          <legend className="text-sm font-medium text-ink">Stars</legend>
          <div className="mt-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
                aria-pressed={n === rating}
                className={`rounded-lg p-1 transition-colors focus-visible:outline-2 focus-visible:outline-gold ${
                  n <= rating ? "text-gold" : "text-line hover:text-gold/50"
                }`}
              >
                <svg viewBox="0 0 20 20" width={34} height={34} aria-hidden>
                  <path fill="currentColor" d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" />
                </svg>
              </button>
            ))}
            <span className="ml-2 self-center text-sm text-muted">{rating} of 5</span>
          </div>
        </fieldset>
        <Field label="Review">
          <textarea
            name="text"
            required
            rows={6}
            defaultValue={review?.text}
            placeholder="What the customer said about their puppy…"
            className={inputClass}
          />
        </Field>
      </Card>
      <FormError message={state?.error} />
      <div className="flex items-center gap-3">
        <SaveButton>{review ? "Save changes" : "Add review"}</SaveButton>
        <Link href="/admin/reviews" className="btn text-muted hover:text-ink">Cancel</Link>
      </div>
    </form>
  );
}

// --------------------------------------------------------- Settings ---

export function SettingsForm({ settings }: { settings: Settings }) {
  const [state, action] = useActionState(saveSettings, undefined);
  return (
    <form action={action} className="grid gap-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <Field label="Phone number">
        <input name="phone" type="tel" defaultValue={settings.phone} placeholder="(555) 123-4567" className={inputClass} />
      </Field>
      <Field label="Location">
        <input name="location" defaultValue={settings.location} placeholder="City, State" className={inputClass} />
      </Field>
      <SaveButton />
      <div className="sm:col-span-3">
        <FormError message={state?.error} />
        {state?.ok && <p className="text-sm text-green-800">{state.ok}</p>}
      </div>
    </form>
  );
}

// ----------------------------------------------------------- Delete ---

const deleteActions = { puppy: deletePuppy, parent: deleteParent, review: deleteReview };

export function DeleteButton({ id, kind, name }: { id: string; kind: keyof typeof deleteActions; name: string }) {
  const [armed, setArmed] = useState(false);
  const action = deleteActions[kind];
  if (!armed) {
    return (
      <button type="button" onClick={() => setArmed(true)} className="btn text-red-700 hover:bg-red-50">
        <TrashIcon width={16} height={16} />
        Delete {kind}
      </button>
    );
  }
  return (
    <form action={action} className="flex flex-wrap items-center gap-3 rounded-2xl bg-red-50 p-3">
      <input type="hidden" name="id" value={id} />
      <span className="text-sm text-red-900">Delete {name} for good?</span>
      <button type="submit" className="btn bg-red-700 !py-2 text-white hover:bg-red-800">Yes, delete</button>
      <button type="button" onClick={() => setArmed(false)} className="btn !py-2 text-muted">Keep</button>
    </form>
  );
}
