# Architecture

Layers point one way: `app/` → `features/` → `core/`, `ui/`, `prompts/`, `i18n/`.

## Look and navigation
- `app/_layout.tsx` sets the navigation theme from `ui/theme/tokens.ts` (the "Aurora" palette: ink background, cyan primary, violet secondary; dark unless the phone is set to light) and renders a header-less stack. `app/(tabs)/_layout.tsx` is the bottom tab bar (`expo-router/js-tabs`, plain JS) with `TabIcon`s drawn from views.
- Each tab screen draws its own `ScreenHeader` inside `Screen`, which adds the `AuroraBackground` glow and the top safe area; the tab bar owns the bottom.
- All animation uses React Native's built-in `Animated` with the native driver (no reanimated: it is not in the native set). `ui/motion/` holds the helpers; every looping or entering animation checks `useReducedMotion()`.

This file gets the layer diagram and three flows traced file by file (send a message, download a model, load a model) as the code for each lands (Phases 2–3).

## Flow: download a model (Phase 2a; the Models screen that calls it comes in Phase 3)

| Step | File | What happens |
|---|---|---|
| 1 | `core/storage/modelStorage.ts` `download()` | Rejects with `STORAGE_DOWNLOAD_IN_PROGRESS` if one is running; otherwise starts a task. |
| 2 | `core/storage/downloadTask.ts` | Creates `models/`, then `diskSpace.ts` requires size + `appConfig.diskHeadroomBytes` free (`STORAGE_DISK_FULL`). Deletes any old `<file>.part`. |
| 3 | `core/storage/modelFiles.ts` | The only file that talks to `expo-file-system`: downloads `url` to `<file>.part`, reporting bytes written. |
| 4 | `core/storage/downloadTask.ts` | Checks HTTP 200 and size equal to the catalog (`STORAGE_DOWNLOAD_FAILED`, `STORAGE_SIZE_MISMATCH`), and that the first 4 bytes are `GGUF` (`STORAGE_INVALID_FILE`). |
| 5 | `core/storage/downloadTask.ts` | Renames `<file>.part` to `<file>`. On any failure or cancel the `.part` is deleted, so a partial file is never at the final path. |
| 6 | `features/models/hooks/usePauseDownloadInBackground.ts` | When the app leaves the foreground (screen lock, app switch) calls `modelStorage.pauseDownload()`; `downloadTask.ts` asks `modelFiles.ts` to pause, which returns the OS resume data. When the app is active again `resumeDownload()` starts the transfer from that data. No resume data means it restarts from zero. |

`isDownloaded()` is true only when the final file exists **and** its size equals `sizeBytes`. `removeStaleDownloads()` (to be called once at startup) deletes `.part` files left by a killed app. Logs use scope `core/storage`.

## Flow: load a model and generate a reply (engine side, Phase 2b; screens come in Phase 3)

| Step | File | What happens |
|---|---|---|
| 1 | `core/llm/engineManager.ts` `loadModel()` | Refuses with `LLM_BUSY` if loading or generating. Releases the previous model first (one engine at a time), logs `model load start/end` with the time in ms. |
| 2 | `core/llm/llamaRnEngine.ts` | The only file that talks to `llama.rn`: `initLlama({ model, n_ctx, n_gpu_layers })`. Any failure becomes `LLM_LOAD_FAILED` with a "try a smaller model" message. |
| 3 | `core/llm/engineManager.ts` `generate()` | Needs a loaded model (`LLM_NOT_LOADED`), claims the single generation slot (`LLM_BUSY`). |
| 4 | `core/llm/historyBudget.ts` | Counts tokens per message (via the engine's tokenizer), drops the oldest turns so system prompt + history + `maxTokens` fit `contextSize`. Keeps the system prompt and the newest message, else `LLM_CONTEXT_OVERFLOW`. |
| 5 | `core/llm/llamaRnEngine.ts` | `completion({ messages, n_predict, enable_thinking: false })`, streaming raw tokens. |
| 6 | `core/llm/thinkStripper.ts` | Every streamed update and the final text pass through `stripThinking`, so `<think>` text never reaches the UI. |
| 7 | `core/llm/engineManager.ts` | Logs first token and end (tokens/sec); `stop()` ends generation early and the partial text is returned. |

## Flow: choose a model on the Models screen (Phase 3)

| Step | File | What happens |
|---|---|---|
| 1 | `app/_layout.tsx` | Calls `useModelsBootstrap()` once: deletes stale `.part` files and checks which catalog models are fully on disk. |
| 2 | `features/models/components/ModelsScreen.tsx` | Lists `modelCatalog`, one `ModelRow` card per model (cards appear one after another); each row shows a status from `modelStatus.ts` (not downloaded / downloading / downloaded / loading / ready). The ready card's border breathes; the download bar (`ui/components/ProgressBar.tsx`) glides to each value and carries a sweeping light. |
| 3 | `features/models/models.store.ts` `download()` | Calls `core/storage` (see the download flow above); progress updates only when the whole percent changes. Errors show as a banner with the error code. |
| 4 | `features/models/models.store.ts` `select()` | Calls `core/llm` `loadModel` (see the load flow above) and stores `loadedId` and `loadMs`. The chat screen reads these through `features/models`. The chosen id is saved to `selected-model.json`. |
| 5 | `features/models/models.store.ts` `remove()` | Unloads the model first if it is the loaded one, then deletes the file (and forgets the saved choice). |
| 6 | `features/models/models.store.ts` `initialize()` | At launch, after checking the disk, loads the model saved in `selected-model.json` if it is still in the catalog and fully downloaded. It writes `autoload-guard.json` first and clears it after the load; if the guard is still there at the next launch, that load killed the app, so the load is skipped once and the user is told (`MODELS_AUTOLOAD_INTERRUPTED`). |

The store is built by `createModelsStore(deps)` so tests can pass fakes; `hooks/useModelsStore.ts` wires the real storage and engine. Only one download or load runs at a time; buttons are disabled meanwhile.

## Flow: send a message (Phase 3, UI side to engine)

| Step | File | What happens |
|---|---|---|
| 1 | `features/chat/components/Composer.tsx` | Send is enabled only when a model is loaded and the text is not empty. |
| 2 | `features/chat/chat.store.ts` `send()` | Adds the user message and an empty streaming assistant message; builds `[system prompt (prompts/), history, new message]`. Ignored while a reply is running. |
| 3 | `core/llm/engineManager.ts` `generate()` | Trims history to the context window, streams tokens with thinking text removed (see the load/generate flow above). |
| 4 | `features/chat/batchUpdates.ts` | Streamed text reaches the screen at most every 50 ms, always the latest text. |
| 5 | `features/chat/components/MessageBubble.tsx` | Memoised, so only the streaming bubble re-renders. Shows `TypingDots` until the first word arrives; only the newest two messages slide in (`MessageList.tsx`). |
| 6 | `features/chat/chat.store.ts` | On finish: stores the final text and `GenerationStats` (`core/metrics`) for the stats line; if "Read replies aloud" is on and the user did not press Stop, calls `core/speech`. |
| 7 | `features/chat/hooks/useStopOnBackground.ts` | Stops generation and speech when the app leaves the foreground. |
| 8 | `features/chat/chat.store.ts` `persist()` | After every finished turn, mode or read-aloud change and clear, saves the conversation to `chat.json` through `core/storage/savedState.ts`. `restore()` (called by `hooks/useRestoreChat.ts`) loads it when the chat screen first opens; `savedChat.ts` rejects anything malformed. |

Switching between English Coach and General starts a new conversation (different system prompt). The offline badge comes from `features/connectivity`, which is the only code that asks `expo-network` about the connection.

## Flow: get logs off the phone (Phase 3)

| Step | File | What happens |
|---|---|---|
| 1 | `core/logging/logger.ts` | Every module logs through `createLogger(scope)`; the last 500 entries stay in memory (`logBuffer`). |
| 2 | `features/diagnostics/hooks/useDiagnostics.ts` | Reads the buffer, app version (`expo-constants`), build type (`__DEV__`), OS (`Platform`), selected model (models store) and the llama.rn / llama.cpp build (`core/llm` `llamaRnRuntimeInfo`). |
| 3 | `features/diagnostics/diagnosticsReport.ts` | Formats device details plus one line per log entry, oldest to newest. |
| 4 | `features/diagnostics/components/DiagnosticsScreen.tsx` | Shows the same data (newest first). **Share logs** opens the iOS share sheet via React Native `Share`; no new native dependency. |

Logs never contain message text, only lengths and counts, so a shared report does not leak conversations. The buffer is lost when the app is killed; share before closing the app.
