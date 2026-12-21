"use client";

import { useState } from "react";
import { PuppyCard } from "./PuppyCard";
import type { Puppy } from "@/lib/types";

type Filter = { key: string; label: string; match: (p: Puppy) => boolean };

/** Puppy cards with category tabs (sex, then each colour on the list). */
export function PuppyGrid({ puppies }: { puppies: Puppy[] }) {
  const colors = [...new Set(puppies.map((p) => p.color.trim()).filter(Boolean))];
  const all: Filter[] = [
    { key: "all", label: "All Puppies", match: () => true },
    { key: "female", label: "Female Puppies", match: (p) => p.sex === "female" },
    { key: "male", label: "Male Puppies", match: (p) => p.sex === "male" },
    { key: "available", label: "Available", match: (p) => p.status === "available" },
    { key: "reserved", label: "Reserved", match: (p) => p.status === "reserved" },
    { key: "sold", label: "Sold", match: (p) => p.status === "sold" },
    ...colors.map((c) => ({ key: `color:${c}`, label: c, match: (p: Puppy) => p.color.trim() === c })),
  ];
  const filters = all.filter((f) => f.key === "all" || puppies.some(f.match));

  const [active, setActive] = useState("all");
  const current = filters.find((f) => f.key === active) ?? filters[0];
  const shown = puppies.filter(current.match);

  return (
    <>
      {filters.length > 2 && (
        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter puppies">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={f.key === current.key}
              onClick={() => setActive(f.key)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                f.key === current.key
                  ? "border-ink bg-ink text-cream"
                  : "border-line bg-white text-ink hover:border-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((p) => (
          <PuppyCard key={p.id} puppy={p} />
        ))}
      </div>
    </>
  );
}
