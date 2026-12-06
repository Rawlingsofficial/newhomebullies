export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  date: string; // YYYY-MM-DD
  category: "Buying Guide" | "Puppy Care" | "Training" | "Health" | "Breed";
  image: string;
  imageAlt: string;
  /**
   * Light markdown: blank line between paragraphs, "## " for headings,
   * "- " for bullet lists, **bold** inline.
   */
  body: string;
};
