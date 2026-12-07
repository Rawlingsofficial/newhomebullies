import type { SiteData } from "./types";

// Starting content. Used the first time the database is set up, and as the
// read-only fallback when no DATABASE_URL is configured yet.
export const seed: SiteData = {
  puppies: [],
  parents: [
    {
      id: "sire-ghost",
      name: "Ghost",
      sex: "male",
      color: "Lilac tri",
      description:
        "The foundation of our program. Heavy bone, wide chest and a big blocky head, with a calm, confident temperament to match.",
      photo: "/images/ghost-1.jpg",
      sortOrder: 0,
    },
    {
      id: "dam-queen",
      name: "Queen",
      sex: "female",
      color: "Lilac",
      description:
        "A sweet, attentive mother who raises every litter with patience. Compact, muscular and full of personality.",
      photo: "/images/dam-1.jpg",
      sortOrder: 1,
    },
  ],
  reviews: [],
  settings: {
    phone: "",
    location: "",
  },
};
