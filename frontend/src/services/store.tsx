/**
 * Global app state for FindIt.
 * Persists user preferences (theme, favorites, recents, etc) via AsyncStorage.
 * Files index is in-memory (seeded) to keep the app fully offline.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { DEFAULT_INDEXED_FOLDERS, SEED_FILES } from "../data/seed";
import { getPalette, Palette, ThemeMode } from "../theme";
import { FileItem, PersistedState } from "../types";

const STORAGE_KEY = "findit.persisted.v1";

const DEFAULT_STATE: PersistedState = {
  onboarded: false,
  themeMode: "dark",
  ocrEnabled: true,
  favoriteIds: [],
  recentlyOpenedIds: [],
  recentSearches: [],
  pinnedIds: ["f1", "f3", "f9"], // resume + bike invoice + semester notes
  indexedFolders: DEFAULT_INDEXED_FOLDERS,
  customTags: ["Office", "College", "Travel", "Tax", "Medical", "Family", "AI", "Coding"],
  deletedIds: [],
  fileTagsOverride: {},
};

interface StoreCtx {
  ready: boolean;
  state: PersistedState;
  files: FileItem[]; // already excludes deleted files
  allFiles: FileItem[]; // includes deleted (for restore screens)
  palette: Palette;
  setOnboarded: (v: boolean) => void;
  setThemeMode: (m: ThemeMode) => void;
  setOcrEnabled: (v: boolean) => void;
  toggleFavorite: (id: string) => void;
  togglePin: (id: string) => void;
  recordOpen: (id: string) => void;
  pushRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;
  addCustomTag: (t: string) => void;
  removeCustomTag: (t: string) => void;
  addTagToFile: (id: string, tag: string) => void;
  removeTagFromFile: (id: string, tag: string) => void;
  setIndexedFolders: (folders: string[]) => void;
  rebuildIndex: () => Promise<void>;
  rebuilding: boolean;
  deleteFile: (id: string) => void;
  restoreFile: (id: string) => void;
  purgeAllData: () => Promise<void>;
}

const StoreContext = createContext<StoreCtx | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [ready, setReady] = useState(false);
  const [rebuilding, setRebuilding] = useState(false);

  // hydrate from AsyncStorage on mount
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setState((s) => ({ ...s, ...parsed }));
        }
      } catch {
        // ignore — start with defaults
      } finally {
        setReady(true);
      }
    })();
  }, []);

  // persist on every change after ready
  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, ready]);

  const update = useCallback(
    (patch: Partial<PersistedState>) => setState((s) => ({ ...s, ...patch })),
    [],
  );

  const toggleFavorite = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      favoriteIds: s.favoriteIds.includes(id)
        ? s.favoriteIds.filter((x) => x !== id)
        : [id, ...s.favoriteIds],
    }));
  }, []);

  const togglePin = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      pinnedIds: s.pinnedIds.includes(id)
        ? s.pinnedIds.filter((x) => x !== id)
        : [id, ...s.pinnedIds].slice(0, 8),
    }));
  }, []);

  const recordOpen = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      recentlyOpenedIds: [id, ...s.recentlyOpenedIds.filter((x) => x !== id)].slice(
        0,
        20,
      ),
    }));
  }, []);

  const pushRecentSearch = useCallback((q: string) => {
    const trimmed = q.trim();
    if (!trimmed) return;
    setState((s) => ({
      ...s,
      recentSearches: [
        trimmed,
        ...s.recentSearches.filter((x) => x.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 12),
    }));
  }, []);

  const clearRecentSearches = useCallback(
    () => update({ recentSearches: [] }),
    [update],
  );

  const addCustomTag = useCallback((t: string) => {
    const tag = t.trim();
    if (!tag) return;
    setState((s) =>
      s.customTags.includes(tag)
        ? s
        : { ...s, customTags: [...s.customTags, tag] },
    );
  }, []);

  const removeCustomTag = useCallback((t: string) => {
    setState((s) => ({ ...s, customTags: s.customTags.filter((x) => x !== t) }));
  }, []);

  const rebuildIndex = useCallback(async () => {
    setRebuilding(true);
    await new Promise((r) => setTimeout(r, 1400));
    setRebuilding(false);
  }, []);

  const deleteFile = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      deletedIds: s.deletedIds.includes(id) ? s.deletedIds : [...s.deletedIds, id],
      favoriteIds: s.favoriteIds.filter((x) => x !== id),
      pinnedIds: s.pinnedIds.filter((x) => x !== id),
      recentlyOpenedIds: s.recentlyOpenedIds.filter((x) => x !== id),
    }));
  }, []);

  const restoreFile = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      deletedIds: s.deletedIds.filter((x) => x !== id),
    }));
  }, []);

  const addTagToFile = useCallback((id: string, tag: string) => {
    const t = tag.trim();
    if (!t) return;
    setState((s) => {
      const existing = s.fileTagsOverride[id] || [];
      if (existing.some((x) => x.toLowerCase() === t.toLowerCase())) return s;
      return {
        ...s,
        fileTagsOverride: { ...s.fileTagsOverride, [id]: [...existing, t] },
      };
    });
  }, []);

  const removeTagFromFile = useCallback((id: string, tag: string) => {
    setState((s) => {
      const existing = s.fileTagsOverride[id] || [];
      const next = existing.filter((x) => x.toLowerCase() !== tag.toLowerCase());
      const updated = { ...s.fileTagsOverride };
      if (next.length === 0) delete updated[id];
      else updated[id] = next;
      return { ...s, fileTagsOverride: updated };
    });
  }, []);

  const purgeAllData = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  }, []);

  const palette = useMemo(() => getPalette(state.themeMode), [state.themeMode]);

  // Apply user tag overrides + filter deleted files
  const visibleFiles = useMemo(
    () =>
      SEED_FILES.filter((f) => !state.deletedIds.includes(f.id)).map((f) => {
        const extra = state.fileTagsOverride[f.id];
        if (!extra || extra.length === 0) return f;
        return { ...f, tags: Array.from(new Set([...f.tags, ...extra])) };
      }),
    [state.deletedIds, state.fileTagsOverride],
  );

  const value = useMemo<StoreCtx>(
    () => ({
      ready,
      state,
      files: visibleFiles,
      allFiles: SEED_FILES,
      palette,
      setOnboarded: (v) => update({ onboarded: v }),
      setThemeMode: (m) => update({ themeMode: m }),
      setOcrEnabled: (v) => update({ ocrEnabled: v }),
      toggleFavorite,
      togglePin,
      recordOpen,
      pushRecentSearch,
      clearRecentSearches,
      addCustomTag,
      removeCustomTag,
      addTagToFile,
      removeTagFromFile,
      setIndexedFolders: (folders) => update({ indexedFolders: folders }),
      rebuildIndex,
      rebuilding,
      deleteFile,
      restoreFile,
      purgeAllData,
    }),
    [
      ready,
      state,
      visibleFiles,
      palette,
      update,
      toggleFavorite,
      togglePin,
      recordOpen,
      pushRecentSearch,
      clearRecentSearches,
      addCustomTag,
      removeCustomTag,
      addTagToFile,
      removeTagFromFile,
      rebuildIndex,
      rebuilding,
      deleteFile,
      restoreFile,
      purgeAllData,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export const useStore = (): StoreCtx => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
};

export const useTheme = () => {
  const { palette, state } = useStore();
  return { palette, mode: state.themeMode };
};
