import { CollectionKey, FilterKey } from "../types";

export const COLLECTIONS: {
  key: CollectionKey;
  label: string;
  icon: string;
  accent: string;
  gradient: [string, string];
}[] = [
  { key: "screenshots", label: "Screenshots", icon: "smartphone", accent: "#FB923C", gradient: ["#FB923C", "#F472B6"] },
  { key: "receipts", label: "Receipts", icon: "credit-card", accent: "#34D399", gradient: ["#34D399", "#5EEAD4"] },
  { key: "invoices", label: "Invoices", icon: "file-text", accent: "#FB7185", gradient: ["#FB7185", "#F472B6"] },
  { key: "resumes", label: "Resumes", icon: "user", accent: "#FF6B4A", gradient: ["#FF6B4A", "#FBBF24"] },
  { key: "certificates", label: "Certificates", icon: "award", accent: "#60A5FA", gradient: ["#60A5FA", "#A78BFA"] },
  { key: "assignments", label: "Assignments", icon: "book-open", accent: "#A78BFA", gradient: ["#A78BFA", "#818CF8"] },
  { key: "travel", label: "Travel", icon: "map-pin", accent: "#2DD4BF", gradient: ["#2DD4BF", "#5EEAD4"] },
  { key: "books", label: "Books", icon: "book", accent: "#F59E0B", gradient: ["#F59E0B", "#FBBF24"] },
  { key: "projects", label: "Projects", icon: "code", accent: "#22D3EE", gradient: ["#22D3EE", "#818CF8"] },
  { key: "downloads", label: "Downloads", icon: "download", accent: "#94A3B8", gradient: ["#64748B", "#94A3B8"] },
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
