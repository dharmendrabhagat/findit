# FindIt Security & Privacy Audit

## Network
- **Zero outbound network traffic** at runtime, except the one-time icon-font
  fetch from `cdn.jsdelivr.net` which only runs inside Expo Go (development).
  Native builds load icon fonts from the on-device bundle, not the network.
- No analytics SDK, no telemetry, no crash reporting service.
- No third-party API keys in the codebase. `grep -r "Bearer" /app/frontend` ➜ none.

## Storage
- All persisted state lives under a single AsyncStorage key:
  `findit.persisted.v1` (scoped to the app sandbox by iOS/Android).
- The file "index" is in-memory seeded data — no actual user files are read.
- "Clear all FindIt data" in Settings deletes the AsyncStorage key and resets in-memory state.

## Permissions
- The app **requests no runtime permissions** (no Camera, Mic, Location,
  Contacts, Photos, Storage, Notifications). `app.json` declares no
  Android permissions and no iOS `NSUsage*` strings.

## What is stored locally?
| Field              | Purpose                                  | Sensitive? |
|--------------------|------------------------------------------|------------|
| `onboarded`        | Skip welcome screen after first run      | No         |
| `themeMode`        | dark / light                             | No         |
| `ocrEnabled`       | UI toggle                                | No         |
| `favoriteIds`      | Starred file IDs (refer seed data)       | No         |
| `pinnedIds`        | Pinned file IDs                          | No         |
| `recentlyOpenedIds`| Recently opened files                    | No         |
| `recentSearches`   | User-typed search queries (last 12)      | Potentially |
| `customTags`       | User-created tags                        | No         |
| `indexedFolders`   | List of folder labels user selected      | No         |
| `deletedIds`       | Soft-deleted file IDs (for restore)      | No         |
| `fileTagsOverride` | Per-file tags the user added             | No         |

`recentSearches` is the only field that captures free-form user input. It
never leaves the device. The "Clear all FindIt data" button wipes it.

## Code Safety
- **No `eval`, `Function()`, `WebView` with arbitrary HTML.** `grep -r "eval(" /app/frontend/src /app/frontend/app` ➜ none.
- All deep links via expo-router pass through typed routes — no `window.open` / unrestricted URL handling.
- File `Delete` is **soft delete** (kept in `deletedIds`), restorable from Settings.
- React hooks order is stable across renders (no conditional hooks after early returns).
- `JSON.parse` of stored state is wrapped in try/catch with fallback to defaults.

## Build Safety
- No `@react-native-async-storage/async-storage` direct usage outside `services/store.tsx` (single source of truth).
- No native module that touches the filesystem (no `expo-file-system`, no `react-native-fs`).
- No background tasks, no foreground services, no scheduled jobs.

## Threat Model Summary
- **Cannot exfiltrate data**: no network code paths to user data.
- **Cannot modify other apps' data**: sandboxed storage only.
- **Cannot harm device**: no privileged APIs in use.
- **Cannot mine crypto / abuse battery**: no background workers; animations
  driven by Reanimated worklets only while the app is foregrounded.

This app is safe to keep on a user's phone. There is no path through which
FindIt can damage the device, leak data, or persist beyond a normal app
uninstall.
