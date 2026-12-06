"use client";

import { useState } from "react";
import { Photo } from "./Photo";

export function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [active, setActive] = useState(0);
  if (photos.length === 0) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center rounded-[2rem] bg-paper text-muted">
        Photos coming soon
      </div>
    );
  }
  const current = photos[Math.min(active, photos.length - 1)];
  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-paper">
        <Photo
          key={current}
          src={current}
          alt={`${name}, photo ${active + 1}`}
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover"
        />
      </div>
      {photos.length > 1 && (
        <div className="mt-4 grid grid-cols-5 gap-3">
          {photos.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === active}
              className={`relative aspect-square overflow-hidden rounded-2xl border-2 transition ${
                i === active ? "border-gold" : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Photo src={src} alt="" fill sizes="20vw" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
