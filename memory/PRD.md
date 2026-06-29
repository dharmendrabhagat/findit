# FindIt — Product Requirements

**Tagline:** Search anything you've saved.

## Vision
Offline, privacy-first React Native (Expo) mobile app that helps users instantly find files, screenshots, PDFs, documents and downloads on their phone using natural-language + fuzzy + OCR-aware search. No login, no cloud, no analytics.

## Stack
- Expo SDK 54 / React Native 0.81 / TypeScript
- Expo Router (file-based)
- AsyncStorage (persisted preferences)
- Reanimated 4 (entrance + spring animations)
- expo-blur, expo-linear-gradient, expo-haptics
- Feather icons (Lucide-equivalent in @expo/vector-icons)

## Architecture
```
/app                     expo-router routes
  index, onboarding, home, search, settings, tags
  collection/[name], file/[id] (modal)
/src
  components/            SearchBar, FileCard, FilterChipRow,
                         CollectionTile, EmptyState, SectionHeader, TagPill
  services/store.tsx     React Context + AsyncStorage hydration
  services/search.ts     fuzzy + token + OCR/PDF text ranker, highlightSegments
  data/seed.ts           32 pre-extracted file fixtures
  theme/                 dark/light palettes, spacing, radius, typography
  constants/             collections + filters
  types/                 FileItem, SearchHit, FilterKey, CollectionKey
  utils/                 file icon/accent/label/relative-date helpers
```

## Key Features Implemented
- **Onboarding** — Welcome hero (logo zoom-in, staggered feature reveal) + folder picker with default folders
- **Home** — Animated headline, sticky frosted search trigger, recent searches chips, 10 smart collections, pinned files, recently opened
- **Search** — Live fuzzy + OCR + PDF-text matching across filename / tags / folder; highlighted query terms in ember accent; staggered card entrance with layout transitions; 5 suggestion chips for empty state
- **Filter chips** — All / Recent / Images / PDFs / Documents / Screenshots / Downloads / Favorites with spring-scale on selection
- **File details** — Modal with preview (kind-tinted), full metadata, Open/Share/Star/Pin/Rename/Delete actions, extracted OCR/document text, tags, sliding toast feedback
- **Smart collections** — Auto-generated tiles (Screenshots, Receipts, Invoices, Resumes, Certificates, Assignments, Travel, Books, Projects, Downloads) + Favorites view
- **Tags** — Default + custom tags with file counts and per-tag delete
- **Settings** — Theme toggle (dark/light), OCR toggle, Indexed folders, Rebuild index (32 files), Manage tags, Backup / Restore, Privacy, Version
- **Persistence** — Favorites, pins, recent searches, recently opened, theme, custom tags, indexed folders, onboarded flag — all in AsyncStorage under `findit.persisted.v1`

## Search Ranking (services/search.ts)
1. Filename contains (weight 2.2, word-boundary boost)
2. Tag contains (weight 1.6)
3. OCR text contains (weight 1.4)
4. PDF text contains (weight 1.4)
5. Folder contains (weight 1.0)
6. Fuzzy token similarity ≥ 0.6 (Damerau–Levenshtein) for typo tolerance

## Animations
- Reanimated entering presets: `ZoomIn`, `FadeInUp`, `FadeInDown`, `SlideInDown`, `SlideOutDown`
- Press-scale on file cards (0.97 → spring back)
- Star bounce on favorite toggle (sequence 1.4 → 1.0 spring)
- Filter chip selected-state spring scale (1 → 1.06)
- Layout transitions on search result reordering
- Haptics: selection on filter/chip taps, medium impact on file open, success on favorite

## Privacy & Offline
- No backend calls, no analytics, no telemetry
- All state lives on-device
- No login or accounts

## Out of Scope (future-ready architecture is in place)
- Real device FS indexing (Tesseract on-device, MediaLibrary scan)
- Semantic / voice / offline-LLM search
- Duplicate detection, image similarity, face recognition
- iOS share extension
