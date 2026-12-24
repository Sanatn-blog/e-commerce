import { PHASE_PRODUCTION_BUILD } from "next/constants";

// Call this when a store page can't load its data. When a page refresh throws,
// Next.js keeps serving the last good version, so a short database problem
// doesn't replace the store with an empty page. During a build there is no
// earlier version, so the page starts empty and fills on its first refresh.
export function keepLastGoodPage(error: unknown) {
  if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error;
}
