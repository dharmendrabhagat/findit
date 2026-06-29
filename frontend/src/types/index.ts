/** Core domain types for FindIt. */

export type FileKind =
  | "pdf"
  | "image"
  | "screenshot"
  | "document"
  | "spreadsheet"
  | "presentation"
  | "markdown"
  | "archive"
  | "folder";

export type CollectionKey =
  | "screenshots"
  | "receipts"
  | "documents"
  | "assignments"
  | "certificates"
  | "invoices"
  | "travel"
  | "books"
  | "downloads"
  | "favorites"
  | "resumes"
  | "projects";

export type FilterKey =
  | "all"
  | "images"
  | "pdfs"
  | "documents"
  | "screenshots"
  | "downloads"
  | "recent"
  | "favorites";

export interface FileItem {
  id: string;
  name: string;
  kind: FileKind;
  folder: string; // e.g. "Downloads/Invoices"
  sizeBytes: number;
  createdAt: number; // epoch ms
  modifiedAt: number;
  openedAt?: number;
  tags: string[];
  collection: CollectionKey;
  ocrText?: string; // pre-extracted text for screenshots
  pdfText?: string; // pre-extracted text for PDFs / docs
  thumbColor?: string; // optional accent color
  previewUri?: string; // optional remote preview
}

export interface SearchHit {
  file: FileItem;
  snippet: string; // 1-line snippet containing the term
  matchField: "name" | "ocr" | "pdf" | "tag" | "folder" | "fuzzy";
  score: number;
}

export interface PersistedState {
  onboarded: boolean;
  themeMode: "dark" | "light";
  ocrEnabled: boolean;
  favoriteIds: string[];
  recentlyOpenedIds: string[]; // most recent first
  recentSearches: string[]; // most recent first
  pinnedIds: string[];
  indexedFolders: string[];
  customTags: string[];
  deletedIds: string[]; // files the user has removed
  fileTagsOverride: Record<string, string[]>; // user-added tags per file id
}
