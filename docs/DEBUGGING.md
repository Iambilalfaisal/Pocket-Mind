# Debugging

Maps each symptom to the folder or file to open.

| Symptom / error code | Where to look |
|---|---|
| `MODELS_CATALOG_INVALID` | `core/models/catalogValidation.ts` (the message lists every problem); data is in `catalog.ts` |
| `STORAGE_DISK_FULL` | `core/storage/diskSpace.ts`; headroom is `appConfig.diskHeadroomBytes` |
| `STORAGE_DOWNLOAD_FAILED` | `core/storage/downloadTask.ts`: network error or non-200 answer; the log line has the HTTP status |
| `STORAGE_SIZE_MISMATCH` | `core/storage/downloadTask.ts`: file size differs from `sizeBytes` in `core/models/catalog.ts` (upstream changed, or download cut short) |
| `STORAGE_INVALID_FILE` | `core/storage/downloadTask.ts`: size matched but the file is not GGUF (e.g. an HTML error page) |
| `STORAGE_DOWNLOAD_IN_PROGRESS` | `core/storage/modelStorage.ts`: a second download was started |
| `STORAGE_STATE_SAVE_FAILED` | `core/storage/savedState.ts`: the chat or the selected model could not be written (`chat.json`, `selected-model.json`). Only logged, never shown; the app keeps working but forgets it on restart |
| Chat or selected model not remembered / starts empty | `chat.json` or `selected-model.json` was missing or unreadable (log line `saved state ... ignoring it`); format checks are in `features/chat/savedChat.ts` |
| `STORAGE_UNAVAILABLE` | `core/storage/modelFiles.ts`: no document directory (unsupported platform) |
| `LLM_LOAD_FAILED` | `core/llm/llamaRnEngine.ts` `load`; the cause is in the log. Usually memory: try a smaller model or a smaller `contextSize` (`core/config/appConfig.ts`) |
| `LLM_GENERATION_FAILED` | `core/llm/engineManager.ts` `generate`; the underlying error is the `cause` |
| `LLM_CONTEXT_OVERFLOW` | `core/llm/historyBudget.ts`: system prompt + newest message exceed the context window |
| `LLM_BUSY` | `core/llm/engineManager.ts`: a second load/generate started while one was running |
| `LLM_NOT_LOADED` | `core/llm/engineManager.ts`: generate called before `loadModel` |
| Reply shows reasoning text | `core/llm/thinkStripper.ts` and the `enable_thinking: false` option in `llamaRnEngine.ts` |
| `SPEECH_TTS_FAILED` | `core/speech/expoSpeechTts.ts`: the OS reported a speech error; usually no English voice installed (Settings > Accessibility > Spoken Content) |
| Coach ignores a rule (length, "Small fix:", question) | `prompts/coach.v1.ts`; bump the version when changing wording |
| `MODELS_AUTOLOAD_INTERRUPTED` | `features/models/models.store.ts` `initialize()`: the app closed while the remembered model was loading at launch (guard file `autoload-guard.json` was still set), so that launch skipped the load. Usually memory: use a smaller model. The next launch loads normally |
| `CHAT_LOW_MEMORY` | `features/chat/hooks/useStopOnMemoryWarning.ts`: iOS sent a memory warning during a reply and it was stopped. Close other apps or use a smaller model |
| `MODELS_UNEXPECTED` | `features/models/models.store.ts`: an error that did not come from core/ (check the log line before it) |
| White screen / crash on a screen | `app/_layout.tsx` `ErrorBoundary`; the error is also in the log |
| `CHAT_UNEXPECTED` | `features/chat/chat.store.ts`: an error that did not come from core/ (check the log line before it) |
| Reply stops when switching apps | By design: `features/chat/hooks/useStopOnBackground.ts` |
| Chat jank while streaming | `features/chat/batchUpdates.ts` (50 ms batching) and `MessageBubble.tsx` (memo) |
| Offline badge wrong | `features/connectivity/useOnlineStatus.ts`; on iOS `isInternetReachable` equals `isConnected` |
| `DIAGNOSTICS_SHARE_FAILED` | `features/diagnostics/hooks/useDiagnostics.ts`: the iOS share sheet could not open |
| Model shows "not downloaded" although the file is there | `modelStorage.isDownloaded`: size must equal the catalog's `sizeBytes` |

Also covers: reading the logs (below), getting logs off the phone (Diagnostics → Share), and which workflow step fails for which kind of build error.

## Build failures

| Failing step | Usually means | Look at |
|---|---|---|
| `npm ci` | Lockfile out of sync, or llama.rn could not download its native binaries from GitHub releases | `apps/mobile/package-lock.json`; the step log |
| Lint / Typecheck / Test | Code problem (import-boundary rule, type error, failing test) | The step log shows file and line |
| `npx expo export` | JS bundling failed (bad import, missing asset) | The step log |
| `expo prebuild` | Invalid `app.config.ts` or a config plugin error | `apps/mobile/app.config.ts` |
| `xcodebuild` (iOS) | Native compile or pod error. Search the log for `error:` (not `warning:`): the failing target is named in `The following build commands failed`. Example: `RCTCxxBridge` unknown in `llama.rn` = llama.rn too old for this React Native | The run's **Summary** page (errors only), or download the `xcodebuild-log` artifact. Do not open the raw job log in the browser: it is large enough to crash Chrome |
| Package .ipa | `.app` not at `build/Build/Products/<build_type>-iphoneos/` | Build step output |
| `gradlew assembleRelease` (Android) | Native compile or Gradle error | The step log |

## Reading the logs
Every line is tagged with a scope that is the folder path of the module that wrote it, e.g. `[core/llm] model load start`. Error lines end with the error code in brackets, e.g. `(STORAGE_DISK_FULL)`; the code prefix names the folder (`STORAGE_` → `core/storage/`). Logs never contain message text, only lengths and counts.

The last 500 entries are kept in memory (`core/logging`, size set in `core/config/appConfig.ts`) and are shown on the **Diagnostics** screen (header link on the chat screen).

### If the app crashed
Every log line is also appended to `session.log` in the app's documents folder (`core/storage/modelFiles.ts` `createLogFile`, wired in `features/diagnostics/hooks/usePersistentLogs.ts`). At the next launch the previous session's lines are read, shown on the **Diagnostics** screen under "Last lines from the previous session", and included at the end of **Share logs**. The last line before the crash shows how far it got; for downloads the steps are `download preparing` > `download disk checked` > `download start` > `download requested from the OS`. Uncaught JavaScript errors are logged as `uncaught fatal error: ...` with scope `app`. A native crash (the OS kills the app) cannot log its own cause: for those, also check Settings > Privacy & Security > Analytics & Improvements > Analytics Data.

### Getting logs off the phone
1. Reproduce the problem without closing the app (the buffer is lost when the app is killed).
2. Open **Diagnostics**, tap **Share logs**, and send the text to yourself (Messages, Mail, Notes, AirDrop).
3. Send it with the exact steps you took. The report starts with app version, build type, OS, selected model and the llama.rn build.

## Downloads: known behaviour
- **Backgrounding (iOS):** downloads use a *foreground* `expo-file-system` session (`core/storage/modelFiles.ts`), because the default background session crashed the app on the first device test. A foreground download cannot run while the app is backgrounded, so `features/models/hooks/usePauseDownloadInBackground.ts` pauses it (log `download paused`, field `canResume`) and continues it when the app is active again (log `download requested from the OS`, field `resumed: true`). If the OS had already ended the transfer before the pause finished, or the server refuses the resume, the download fails with `STORAGE_DOWNLOAD_FAILED` and the user starts again. `download pause failed` in the log means the pause call itself threw. The Models screen still shows a "keep the app open" hint until this is confirmed on a device.
- **No resume yet:** a retry always starts from byte 0, so a failure at 90% of 1.28 GB costs the whole download. Tracked as a follow-up issue.
- **iCloud backup:** models live in the documents directory, which iOS includes in iCloud backups (1.3 GB per model). `expo-file-system` has no option to exclude a file from backup, and the cache directory is not an alternative because iOS may delete it when space is low. Known issue; tracked as a follow-up issue.
