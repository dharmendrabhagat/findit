/**
 * In-memory search engine for FindIt.
 * Performs tokenized + fuzzy matching across filename, OCR text, PDF text,
 * tags and folder. Returns ranked SearchHits with a 1-line snippet.
 */
import { FileItem, FilterKey, SearchHit } from "../types";

const FUZZY_THRESHOLD = 0.6;

const norm = (s: string) => s.toLowerCase().trim();

// Damerau–Levenshtein limited to small strings -> similarity ratio 0..1
const similarity = (a: string, b: string): number => {
  if (!a.length || !b.length) return 0;
  if (a === b) return 1;
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 0;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
    }
  }
  const dist = dp[m][n];
  return 1 - dist / Math.max(m, n);
};

const containsScore = (haystack: string, needle: string): number => {
  const h = norm(haystack);
  const n = norm(needle);
  if (!n) return 0;
  const idx = h.indexOf(n);
  if (idx === -1) return 0;
  // earlier match = better; whole-word match boosted
  const wordBoundary = idx === 0 || /\W/.test(h[idx - 1]);
  return 1 - idx / Math.max(h.length, 1) + (wordBoundary ? 0.3 : 0);
};

const tokenize = (s: string) =>
  norm(s)
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

const buildSnippet = (text: string, query: string, max = 120): string => {
  if (!text) return "";
  const t = text.replace(/\s+/g, " ").trim();
  if (!query.trim()) return t.length > max ? t.slice(0, max) + "…" : t;
  const lower = t.toLowerCase();
  const q = query.toLowerCase();
  const idx = lower.indexOf(q);
  if (idx === -1) return t.length > max ? t.slice(0, max) + "…" : t;
  const start = Math.max(0, idx - 30);
  const end = Math.min(t.length, idx + q.length + 80);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < t.length ? "…" : "";
  return prefix + t.slice(start, end) + suffix;
};

const passesFilter = (f: FileItem, filter: FilterKey): boolean => {
  switch (filter) {
    case "all":
      return true;
    case "images":
      return f.kind === "image" || f.kind === "screenshot";
    case "pdfs":
      return f.kind === "pdf";
    case "documents":
      return ["document", "pdf", "markdown", "spreadsheet", "presentation"].includes(
        f.kind,
      );
    case "screenshots":
      return f.kind === "screenshot";
    case "downloads":
      return f.folder.startsWith("Downloads");
    case "recent": {
      const week = 7 * 24 * 60 * 60 * 1000;
      return Date.now() - f.modifiedAt < week;
    }
    default:
      return true;
  }
};

export const search = (
  files: FileItem[],
  query: string,
  filter: FilterKey = "all",
  favorites: string[] = [],
): SearchHit[] => {
  const filtered = files.filter((f) => {
    if (filter === "favorites") return favorites.includes(f.id);
    return passesFilter(f, filter);
  });

  if (!query.trim()) {
    return filtered
      .slice()
      .sort((a, b) => b.modifiedAt - a.modifiedAt)
      .map((f) => ({
        file: f,
        snippet: f.pdfText || f.ocrText || f.folder,
        matchField: "name" as const,
        score: 0,
      }));
  }

  const q = norm(query);
  const tokens = tokenize(query);

  const hits: SearchHit[] = [];

  for (const f of filtered) {
    let bestScore = 0;
    let bestField: SearchHit["matchField"] = "fuzzy";
    let bestSnippet = "";

    // Filename
    const nameScore = containsScore(f.name, q);
    if (nameScore > bestScore) {
      bestScore = nameScore * 2.2; // weight filename matches highest
      bestField = "name";
      bestSnippet = f.folder;
    }

    // Tags
    for (const tag of f.tags) {
      const ts = containsScore(tag, q);
      if (ts > 0 && ts * 1.6 > bestScore) {
        bestScore = ts * 1.6;
        bestField = "tag";
        bestSnippet = `#${tag} · ${f.folder}`;
      }
    }

    // OCR / PDF text
    const ocr = f.ocrText || "";
    const pdf = f.pdfText || "";
    const ocrScore = containsScore(ocr, q);
    const pdfScore = containsScore(pdf, q);
    if (ocrScore > 0 && ocrScore * 1.4 > bestScore) {
      bestScore = ocrScore * 1.4;
      bestField = "ocr";
      bestSnippet = buildSnippet(ocr, q);
    }
    if (pdfScore > 0 && pdfScore * 1.4 > bestScore) {
      bestScore = pdfScore * 1.4;
      bestField = "pdf";
      bestSnippet = buildSnippet(pdf, q);
    }

    // Folder
    const folderScore = containsScore(f.folder, q);
    if (folderScore > 0 && folderScore > bestScore) {
      bestScore = folderScore;
      bestField = "folder";
      bestSnippet = f.folder;
    }

    // Fuzzy fallback on filename tokens
    if (bestScore === 0) {
      const nameTokens = tokenize(f.name + " " + f.tags.join(" "));
      for (const qt of tokens) {
        for (const nt of nameTokens) {
          const sim = similarity(qt, nt);
          if (sim >= FUZZY_THRESHOLD && sim > bestScore) {
            bestScore = sim * 0.9;
            bestField = "fuzzy";
            bestSnippet = f.folder;
          }
        }
      }
    }

    if (bestScore > 0) {
      hits.push({
        file: f,
        snippet:
          bestSnippet ||
          buildSnippet(f.pdfText || f.ocrText || "", q) ||
          f.folder,
        matchField: bestField,
        score: bestScore,
      });
    }
  }

  hits.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.file.modifiedAt - a.file.modifiedAt;
  });

  return hits;
};

/** Wrap each match of `query` in the snippet with sentinel tokens for highlight. */
export const highlightSegments = (
  snippet: string,
  query: string,
): { text: string; highlight: boolean }[] => {
  if (!query.trim()) return [{ text: snippet, highlight: false }];
  const q = query.trim();
  const re = new RegExp(
    `(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`,
    "ig",
  );
  const parts = snippet.split(re);
  return parts
    .filter((p) => p.length > 0)
    .map((p) => ({ text: p, highlight: p.toLowerCase() === q.toLowerCase() }));
};

export const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
};
