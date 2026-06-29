import { CollectionKey, FilterKey } from "../types";

export const COLLECTIONS: {
  key: CollectionKey;
  label: string;
  icon: string;
  accent: string;
}[] = [
  { key: "screenshots", label: "Screenshots", icon: "smartphone", accent: "#FF9F0A" },
  { key: "receipts", label: "Receipts", icon: "credit-card", accent: "#34C759" },
  { key: "invoices", label: "Invoices", icon: "file-text", accent: "#FF453A" },
  { key: "resumes", label: "Resumes", icon: "user", accent: "#FF6B4A" },
  { key: "certificates", label: "Certificates", icon: "award", accent: "#64D2FF" },
  { key: "assignments", label: "Assignments", icon: "book-open", accent: "#BF5AF2" },
  { key: "travel", label: "Travel", icon: "map-pin", accent: "#30D158" },
  { key: "books", label: "Books", icon: "book", accent: "#FF9F0A" },
  { key: "projects", label: "Projects", icon: "code", accent: "#64D2FF" },
  { key: "downloads", label: "Downloads", icon: "download", accent: "#A3A3A3" },
];

export const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "recent", label: "Recent" },
  { key: "images", label: "Images" },
  { key: "pdfs", label: "PDFs" },
  { key: "documents", label: "Documents" },
  { key: "screenshots", label: "Screenshots" },
  { key: "downloads", label: "Downloads" },
  { key: "favorites", label: "Favorites" },
];
