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
};

interface StoreCtx {
  ready: boolean;
  state: PersistedState;
  files: FileItem[];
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
  setIndexedFolders: (folders: string[]) => void;
  rebuildIndex: () => Promise<void>;
  rebuilding: boolean;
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

  const palette = useMemo(() => getPalette(state.themeMode), [state.themeMode]);

  const value = useMemo<StoreCtx>(
    () => ({
      ready,
      state,
      files: SEED_FILES,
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
      setIndexedFolders: (folders) => update({ indexedFolders: folders }),
      rebuildIndex,
      rebuilding,
    }),
    [
      ready,
      state,
      palette,
      update,
      toggleFavorite,
      togglePin,
      recordOpen,
      pushRecentSearch,
      clearRecentSearches,
      addCustomTag,
      removeCustomTag,
      rebuildIndex,
      rebuilding,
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
