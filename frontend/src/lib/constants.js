export const CATEGORIES = [
  { id: "textbooks", label: "Textbooks" },
  { id: "lab", label: "Lab gear" },
  { id: "drafting", label: "Drafting and stationery" },
  { id: "electronics", label: "Calculators and electronics" },
  { id: "notes", label: "Notes and papers" },
  { id: "other", label: "Other" },
];

export const CONDITIONS = ["New", "Good", "Fair"];


export const categoryLabel = (id) =>
  CATEGORIES.find((c) => c.id === id)?.label ?? "Other";



export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

export function timeAgo(iso) {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units = [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, secs] of units) {
    if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit);
  }
  return "just now";
}
