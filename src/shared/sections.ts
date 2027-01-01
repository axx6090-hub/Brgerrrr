import type { StudioId } from "./types";
const paths = Object.keys(import.meta.glob("../modules/*/*Studio.tsx"));
const sequence: StudioId[] = [
  "burger",
  "feast",
  "apparel",
  "pizza",
  "icecream",
  "azbari",
  "cookies",
  "dental",
];
export const sections = sequence.filter(
  (id) =>
    paths.some((p) => p.split("/")[2] === id) &&
    (!import.meta.env.VITE_STUDIO || import.meta.env.VITE_STUDIO === id),
);
if (!sections.length)
  throw new Error("No section found. Check VITE_STUDIO and src/modules.");
