// Products may be filed under the main category ("men") or under the older
// "mens-clothing" style slug. Store pages show both.
const CATEGORY_SLUGS: Record<string, string[]> = {
  men: ["men", "mens-clothing"],
  women: ["women", "womens-clothing"],
};

export function categorySlugs(category: string) {
  return (
    Object.values(CATEGORY_SLUGS).find((slugs) => slugs.includes(category)) ?? [
      category,
    ]
  );
}
