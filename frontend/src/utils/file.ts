/** Mapping utilities for files in the UI. */
import { FileItem, FileKind } from "../types";

export const iconForKind = (kind: FileKind): string => {
  switch (kind) {
    case "pdf":
      return "file-text";
    case "image":
      return "image";
    case "screenshot":
      return "smartphone";
    case "document":
      return "file";
    case "markdown":
      return "hash";
    case "spreadsheet":
      return "grid";
    case "presentation":
      return "monitor";
    case "archive":
      return "archive";
    case "folder":
      return "folder";
    default:
      return "file";
  }
};

export const accentForKind = (kind: FileKind): string => {
  switch (kind) {
    case "pdf":
      return "#FF453A"; // red
    case "image":
      return "#34C759"; // green
    case "screenshot":
      return "#FF9F0A"; // orange
    case "document":
      return "#64D2FF"; // blue
    case "markdown":
      return "#BF5AF2"; // purple-ish (used only for accent)
    case "spreadsheet":
      return "#30D158"; // green
    case "presentation":
      return "#FF9F0A";
    case "archive":
      return "#A3A3A3";
    case "folder":
      return "#FF6B4A";
    default:
      return "#A3A3A3";
  }
};

export const labelForKind = (kind: FileKind): string => {
  const map: Record<FileKind, string> = {
    pdf: "PDF",
    image: "Image",
    screenshot: "Screenshot",
    document: "Document",
    markdown: "Markdown",
    spreadsheet: "Spreadsheet",
    presentation: "Presentation",
    archive: "Archive",
    folder: "Folder",
  };
  return map[kind] || "File";
};

export const formatRelative = (ts: number): string => {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  const h = Math.floor(m / 60);
  const d = Math.floor(h / 24);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  if (d < 7) return `${d}d ago`;
  const date = new Date(ts);
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

export const sortByRecent = (a: FileItem, b: FileItem) =>
  b.modifiedAt - a.modifiedAt;
