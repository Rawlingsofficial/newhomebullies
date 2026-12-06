"use client";

import { useRef, useState } from "react";
import { Photo } from "../Photo";
import { PlusIcon, TrashIcon } from "../icons";

const MAX_SIDE = 1600;

/** Shrink big phone photos in the browser so uploads are fast and small. */
async function resize(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    if (blob) return blob;
  } catch {
    // The browser can't decode it (for example HEIC on desktop Chrome).
  }
  return file;
}

async function upload(file: File): Promise<string> {
  const blob = await resize(file);
  const body = new FormData();
  body.append("file", blob, blob === file ? file.name : "photo.jpg");
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !json.url) throw new Error(json.error || "Upload failed.");
  return json.url;
}

export function PhotoUploader({
  initial,
  max = 12,
  label,
}: {
  initial: string[];
  max?: number;
  label: string;
}) {
  const [photos, setPhotos] = useState(initial);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const single = max === 1;

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setError("");
    const room = single ? 1 : max - photos.length;
    const chosen = Array.from(files).slice(0, Math.max(room, 0));
    if (chosen.length === 0) {
      setError(`You can add up to ${max} photos.`);
      return;
    }
    setBusy(chosen.length);
    for (const file of chosen) {
      try {
        const url = await upload(file);
        setPhotos((p) => (single ? [url] : [...p, url]));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed.");
      }
      setBusy((b) => b - 1);
    }
    if (input.current) input.current.value = "";
  }

  const remove = (url: string) => setPhotos((p) => p.filter((u) => u !== url));
  const makeCover = (url: string) => setPhotos((p) => [url, ...p.filter((u) => u !== url)]);

  return (
    <div>
      <p className="text-sm font-medium text-ink">{label}</p>
      {!single && (
        <p className="mt-0.5 text-xs text-muted">The first photo is the cover. Up to {max} photos.</p>
      )}
      <input type="hidden" name="photos" value={JSON.stringify(photos)} />

      <div className={`mt-3 grid gap-3 ${single ? "max-w-xs grid-cols-1" : "grid-cols-2 sm:grid-cols-4"}`}>
        {photos.map((url, i) => (
          <div key={url} className="group relative aspect-square overflow-hidden rounded-2xl border border-line bg-white">
            <Photo src={url} alt="" fill sizes="200px" className="object-cover" />
            {!single && i === 0 && (
              <span className="absolute left-2 top-2 rounded-full bg-gold px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-ink">
                Cover
              </span>
            )}
            <div className="absolute inset-x-2 bottom-2 flex gap-1.5">
              {!single && i !== 0 && (
                <button
                  type="button"
                  onClick={() => makeCover(url)}
                  className="flex-1 rounded-full bg-ink/80 px-2 py-1.5 text-xs text-cream backdrop-blur hover:bg-ink"
                >
                  Make cover
                </button>
              )}
              <button
                type="button"
                onClick={() => remove(url)}
                aria-label="Remove photo"
                className="ml-auto rounded-full bg-ink/80 p-1.5 text-cream backdrop-blur hover:bg-red-700"
              >
                <TrashIcon width={15} height={15} />
              </button>
            </div>
          </div>
        ))}

        {Array.from({ length: busy }).map((_, i) => (
          <div key={`busy-${i}`} className="flex aspect-square animate-pulse items-center justify-center rounded-2xl bg-line text-xs text-muted">
            Uploading…
          </div>
        ))}

        {(single || photos.length + busy < max) && (
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={busy > 0}
            className="flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-white text-sm text-muted transition-colors hover:border-gold hover:text-ink disabled:opacity-50"
          >
            <PlusIcon width={22} height={22} />
            {single && photos.length ? "Replace photo" : "Add photos"}
          </button>
        )}
      </div>

      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple={!single}
        className="hidden"
        onChange={(e) => onFiles(e.target.files)}
      />
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
