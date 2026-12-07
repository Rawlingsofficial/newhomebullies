"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, endSession, requireAdmin, startSession } from "@/lib/auth";
import { SITE_TAG } from "@/lib/data";
import { canWrite, store } from "@/lib/db";
import { deleteImages, isOwnPhotoUrl } from "@/lib/images";
import type { Parent, Puppy, Review } from "@/lib/types";

export type FormState = { error?: string; ok?: string } | undefined;

const str = (fd: FormData, key: string, max = 200) =>
  String(fd.get(key) ?? "").trim().slice(0, max);

function photosFrom(fd: FormData): string[] {
  try {
    const list = JSON.parse(String(fd.get("photos") ?? "[]"));
    return Array.isArray(list)
      ? list.filter((u): u is string => typeof u === "string" && isOwnPhotoUrl(u)).slice(0, 20)
      : [];
  } catch {
    return [];
  }
}

function notWritable(): FormState {
  return { error: "No database is connected yet, so changes can't be saved. Add DATABASE_URL in Netlify." };
}

// -------------------------------------------------------------- Auth ---

export async function login(_prev: FormState, fd: FormData): Promise<FormState> {
  const password = String(fd.get("password") ?? "");
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return { error: "That password isn't right." };
  }
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

// ----------------------------------------------------------- Puppies ---

export async function savePuppy(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (!canWrite) return notWritable();

  const id = str(fd, "id") || crypto.randomUUID();
  const name = str(fd, "name", 80);
  if (!name) return { error: "Give the puppy a name." };

  const status = str(fd, "status");
  const puppy: Puppy = {
    id,
    name,
    sex: str(fd, "sex") === "female" ? "female" : "male",
    color: str(fd, "color", 80),
    age: str(fd, "age", 80),
    price: str(fd, "price", 40),
    status: status === "reserved" || status === "sold" ? status : "available",
    description: str(fd, "description", 4000),
    photos: photosFrom(fd),
    sortOrder: 0,
  };

  const before = (await store.read()).puppies.find((p) => p.id === id);
  await store.savePuppy(puppy);
  if (before) await deleteImages(before.photos.filter((u) => !puppy.photos.includes(u)));

  updateTag(SITE_TAG);
  redirect("/admin/puppies?saved=puppy");
}

export async function deletePuppy(fd: FormData) {
  await requireAdmin();
  if (!canWrite) return;
  const id = str(fd, "id");
  const before = (await store.read()).puppies.find((p) => p.id === id);
  await store.deletePuppy(id);
  if (before) await deleteImages(before.photos);
  updateTag(SITE_TAG);
  redirect("/admin/puppies?saved=deleted");
}

// ----------------------------------------------------------- Parents ---

export async function saveParent(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (!canWrite) return notWritable();

  const id = str(fd, "id") || crypto.randomUUID();
  const name = str(fd, "name", 80);
  if (!name) return { error: "Give this parent a name." };

  const existing = await store.read();
  const before = existing.parents.find((p) => p.id === id);
  const photo = photosFrom(fd)[0] ?? "";

  const parent: Parent = {
    id,
    name,
    sex: str(fd, "sex") === "female" ? "female" : "male",
    color: str(fd, "color", 80),
    description: str(fd, "description", 2000),
    photo,
    sortOrder: before?.sortOrder ?? existing.parents.length,
  };

  await store.saveParent(parent);
  if (before && before.photo !== photo) await deleteImages([before.photo]);

  updateTag(SITE_TAG);
  redirect("/admin/parents?saved=parent");
}

export async function deleteParent(fd: FormData) {
  await requireAdmin();
  if (!canWrite) return;
  const id = str(fd, "id");
  const before = (await store.read()).parents.find((p) => p.id === id);
  await store.deleteParent(id);
  if (before) await deleteImages([before.photo]);
  updateTag(SITE_TAG);
  redirect("/admin/parents?saved=deleted");
}

// ----------------------------------------------------------- Reviews ---

export async function saveReview(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (!canWrite) return notWritable();

  const id = str(fd, "id") || crypto.randomUUID();
  const name = str(fd, "name", 80);
  const text = str(fd, "text", 3000);
  if (!name) return { error: "Add the customer's name." };
  if (!text) return { error: "Write the review." };

  const before = (await store.read()).reviews.find((r) => r.id === id);
  const photo = photosFrom(fd)[0] ?? "";
  const review: Review = {
    id,
    name,
    photo,
    text,
    rating: Math.min(5, Math.max(1, Number(str(fd, "rating")) || 5)),
    sortOrder: before?.sortOrder ?? 0,
  };

  await store.saveReview(review);
  if (before && before.photo && before.photo !== photo) await deleteImages([before.photo]);

  updateTag(SITE_TAG);
  redirect("/admin/reviews?saved=review");
}

export async function deleteReview(fd: FormData) {
  await requireAdmin();
  if (!canWrite) return;
  const id = str(fd, "id");
  const before = (await store.read()).reviews.find((r) => r.id === id);
  await store.deleteReview(id);
  if (before?.photo) await deleteImages([before.photo]);
  updateTag(SITE_TAG);
  redirect("/admin/reviews?saved=deleted");
}

// ---------------------------------------------------------- Settings ---

export async function saveSettings(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  if (!canWrite) return notWritable();
  await store.saveSettings({
    phone: str(fd, "phone", 40),
    location: str(fd, "location", 120),
  });
  updateTag(SITE_TAG);
  return { ok: "Contact info saved." };
}

// ---------------------------------------------------------- Messages ---

export async function deleteMessage(fd: FormData) {
  await requireAdmin();
  if (!canWrite) return;
  await store.deleteMessage(str(fd, "id"));
  redirect("/admin/messages?saved=deleted");
}
