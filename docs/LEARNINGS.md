# Learnings

Versions chosen, surprises, measurements.

## Phase 0 (2026-11-27)
- Versions: expo 58.1.0, react-native 0.88.1, react 19.3.0, expo-router 58.0.33, llama.rn 0.12.9 (exact), zustand 5.1.0.
- Whether llama.rn 0.12.9 can load Qwen3.5 is **unverified** until a device build.
- The default Expo template ships many native packages outside our freeze list (reanimated, worklets, gesture-handler, expo-image, expo-glass-effect, expo-symbols, expo-font, expo-device, expo-web-browser, @expo/ui, expo-splash-screen, expo-system-ui). All removed.
- `react-dom` is installed at 19.3.0 only because npm auto-installs expo-router's optional peer and it must match `react`.
- On Windows, `npm install llama.rn` fails in its install script (`download-native-artifacts.js`): Git Bash `tar` reads `C:\...` as a remote host. Install locally with `--ignore-scripts`; the script is only needed for native builds, which run on Linux/macOS CI.
- `jest.mock('llama.rn', () => require('llama.rn/jest/mock'))` needs `llama.rn` added to jest `transformIgnorePatterns` (see `jest.config.js`).

## Phase 1 (2026-11-27)
- llama.rn 0.12.9's plugin deprecates `enableOpenCL`; we use `enableOpenCLAndHexagon`.
- The plugin adds its memory entitlements only when `NODE_ENV=production` (or a matching EAS profile), and `SIDELOAD=1` turns them off for free-Apple-ID builds. Confirmed locally with `expo config --type introspect`.
- `newArchEnabled` is not an `ExpoConfig` field in SDK 58 (the New Architecture is always on), so it is not set.
- Workflows are untested until their first GitHub run. Runner image and Xcode version used: _record after the first iOS run_.

## Phase 2a: model catalog (2026-11-27)
- Pinned commits: unsloth/Qwen3.5-2B-GGUF `f6d5376`, Qwen/Qwen2.5-1.5B-Instruct-GGUF `91cad51`, bartowski/Llama-3.2-3B-Instruct-GGUF `5ab33fa`. All three pinned URLs resolve (HTTP 200) with the expected `X-Linked-Size`.
- Qwen3.5-2B GGUF metadata: architecture `qwen35`, trained context 262144.
- **Thinking switch (needed by Phase 2b):** the embedded chat template emits `<think>

</think>

` after the assistant header unless `enable_thinking` is defined and true. So thinking is **off by default** with this file; pass `enable_thinking: false` explicitly anyway and still strip `<think>` defensively.
- A request to a `huggingface.co/.../resolve/...` URL redirects (HTTP 302) to a CDN host. The allowlist in `appConfig.allowedDownloadHosts` only checks the catalog URL; the redirect target is outside our control.

## Phase 2a: storage (2026-11-27)
- `expo-file-system/legacy`: `createDownloadResumable(...).downloadAsync()` resolves to `undefined` when cancelled, and to a result with the HTTP `status` otherwise. A 404 still resolves, so the status must be checked or an error page would be saved as a "model".
- The legacy API has no backup-exclusion option (searched the types for backup/iCloud).
- Reading the 4 magic bytes: `readAsStringAsync(uri, { encoding: 'base64', position: 0, length: 4 })` then `atob`. `modelFiles.ts` is the only code that cannot be unit-tested without a device; everything else runs against `fakeModelFiles.ts`.
- Unverified until a device build: real download speed, background behaviour, and that `getFreeDiskStorageAsync` is accurate on iOS 26.

## Phase 2b: LLM engine (2026-11-28)
- llama.rn 0.12.9 exposes thinking control as a completion parameter `enable_thinking` (default true) and also via `chat_template_kwargs`. We pass `enable_thinking: false`; with the unsloth Qwen3.5 template that is also the default. **Unverified on a device:** that Qwen3.5 loads with llama.rn 0.12.9 at all, and that the option has the intended effect.
- `completion()` returns `timings` (`prompt_n`, `prompt_ms`, `predicted_n`, `predicted_ms`); time to first token has to be measured from the first streamed token.
- `initLlama` accepts `file://` URIs, which is what `core/storage` produces.
- A stray `</think>` can appear when the template opens the think block inside the prompt, so `stripThinking` also drops text before a closing tag that has no opening tag.
- `n_gpu_layers: 99` is the brief's value; whether Metal accepts it on the A16 is unverified until a device build.

## Phase 2c: speech, prompts, metrics (2026-11-28)
- `expo-speech` `speak()` returns immediately; completion is reported through `onDone`, `onStopped` and `onError`, which `expoSpeechTts.ts` turns into one promise. `stop()` triggers `onStopped` on iOS; unverified on a device.
- The ESLint wrapper exception also covers `<wrapper>.test.ts`, so a wrapper's own test can mock its library.
- Voice quality depends on the English voices installed on the phone; unverified on the iPhone 14 Pro.

## Phase 3a: UI foundation and Models screen (2026-11-28)
- expo-router lets a route file export `ErrorBoundary({ error, retry })`; the root layout uses it as the app-wide boundary.
- The home route is a temporary screen with a link to Models until the chat screen lands.
- Nothing in this change has run on a device: layouts, dark mode, and the real download flow are unverified.

## Phase 3b: chat screen (2026-11-28)
- `useNetworkState().isInternetReachable` is the same as `isConnected` on iOS, so "offline" means no network connection, not "no route to the internet".
- The keyboard offset for `KeyboardAvoidingView` is status-bar inset plus 44pt header body; unverified on the iPhone 14 Pro (Dynamic Island) until a device build.
- Switching chat mode clears the conversation because the system prompt changes; revisit if testers want to keep history.
- Nothing here has run on a device: streaming smoothness, read-aloud, keyboard behaviour and background stopping are unverified.

## Phase 3c: diagnostics (2026-11-28)
- llama.rn exposes only the llama.cpp build (`BuildInfo.number`, `BuildInfo.commit`); its package version is read from `llama.rn/package.json` inside `llamaRnEngine.ts`, the one file allowed to import llama.rn.
- Build type is `__DEV__`: Debug builds report `development`, Release builds `release`.
- Unverified on a device: the share sheet, and the monospaced font (`Menlo`) on iOS.

## First iOS build (2026-11-29)
- `mobile-ios` (Release, Xcode 26.6, iOS SDK 26.5 on `macos-latest`) failed compiling `llama.rn` 0.12.9 `RNLlama.mm`: `RCTCxxBridge` is unknown with React Native 0.88 (prebuilt `React-Core`). Fixed by `llama.rn` 0.13.0-rc.12; see DECISIONS.md.
- With rc.12: lint, typecheck and all 119 tests still pass, and `enable_thinking`, `tokenize`, the Expo plugin options and `jest/mock` are unchanged. The iOS compile itself is unverified until the workflow runs again.
- Still unverified on a device: that Qwen3.5 loads and generates with this llama.cpp build.

## Crash on Download (2026-11-29)
- First device test: tapping Download on any of the three models closed the app immediately (release build, llama.rn 0.13.0-rc.12). The in-memory log was lost, so the cause was unknown; session logs are now written to `session.log` so the next crash leaves evidence.
- `expo-file-system` legacy `writeAsStringAsync` supports `append: true`, which is how the log file grows.

## Crash on Download, diagnosis (2026-11-29)
- The persisted session log (`session.log`) showed `download preparing` and `download disk checked` (64 GB free) and then nothing, so the crash is in the native download start. This is the first case where the crash-surviving logs paid off.
- Reading `expo-file-system` iOS source: `downloadResumableStartAsync` defaults to `sessionType: .background` and registers a background session handler. Switched to foreground; unverified until the next device build.
- The device reports `ios 27.2`; the app has so far only been tested on this OS version.

## First successful device run (2026-11-29)
- iPhone 14 Pro, iOS 27.2, sideloaded Release build: Qwen3.5 2B (Q4_K_M) downloaded, loaded with llama.rn 0.13.0-rc.12, coached English, read replies aloud and kept working in Airplane Mode. A long conversation stayed responsive. This answers the open question from Phase 2b: Qwen3.5 loads on a 6 GB iPhone with `n_ctx` 2048 and `n_gpu_layers` 99.
- Two things had to change to get there: llama.rn 0.12.9 to 0.13.0-rc.12 (iOS build), and the download session from background to foreground (crash on Download).
- Lesson: the crash-surviving session log found the crash location in one device round trip; build it before the first device test next time.
- Open: resume or background downloads (a screen lock currently ends a download), remembering the selected model, Android and Llama 3.2 3B untested, tokens/s not yet recorded.

## Remembering the model and the chat (feat/remember-selection)
- No new native dependency: two small JSON files (`selected-model.json`, `chat.json`) in the app's document directory, written through `expo-file-system` in `modelFiles.ts` and wrapped by `core/storage/savedState.ts` (corrupt or outdated files start fresh; writes are serialised).
- The remembered model loads automatically at launch, so startup now takes the model load time (about the "load" figure on the stats line) and uses the model's memory straight away. Unverified on a device until the next cloud build.
- Privacy: the saved chat is plain text in the app's document directory, which iOS can include in an iCloud backup (same open issue as the model files). Fine for the POC; revisit before a school pilot.

## Pausing downloads in the background (feat/download-resume)
- Read the expo-file-system iOS source: a paused foreground download (`cancelByProducingResumeData`) resolves the first `downloadAsync()` with no result, and `createDownloadResumable(..., resumeData)` continues it through an HTTP range request. Progress then counts from the earlier bytes, so the bar does not jump back.
- Chosen: pause on any non-active app state, resume on active, all in memory. Resume data is not saved across an app restart (a killed app still restarts a download from zero), and there is still no real background session (it crashed; see the earlier section).
- Unverified until a device build: whether iOS lets the pause finish before suspending, and whether Hugging Face honours the range request. The expected device result is a progress bar that continues after a screen lock; the fallback is the old behaviour (a failed download, start again).

## UI rework: foundation (feat/ui-foundation)
- Design constraint: the native freeze rules out reanimated, SVG, gradient, icon-font and haptics libraries, so the new look uses core `Animated`, stacked translucent circles for glow and icons drawn from views.
- `expo-router`'s `Tabs` export is deprecated; use `expo-router/js-tabs`. The tab bar is styled through `screenOptions` (rounded top corners) rather than a custom `tabBar`, because its custom-bar props are internal and version specific.
- The React lint rules reject `useRef(new Animated.Value()).current` during render; use `useState(() => new Animated.Value())`.
- Unverified until a device build: how the tab bar, glow and animations look and perform on the iPhone 14 Pro.

## UI rework: Coach tab (feat/ui-chat)
- Mode switch is a `SegmentedControl` (a spring-driven thumb measured with `onLayout`, native driver); the empty state shows the `Orb`, which pulses while a reply is generating.
- Only the newest two messages animate in: FlatList re-mounts rows that scroll back into view, and animating those would replay old messages.
- Dark `secondary` changed to `#7C4DFF` so white text on user bubbles keeps about 4.8:1 contrast.
- Unverified until a device build: scroll and typing performance with the glow shadows on the iPhone 14 Pro.

## UI rework: Models tab (feat/ui-models)
- The progress fill animates `width` (JS driver, at most about 100 updates per download) because the native driver cannot animate layout; the sweeping light and the ready-card glow use the native driver.
- Unverified until a device build: how the shimmer and the breathing border look and perform on the iPhone 14 Pro.

## UI rework: Diagnostics and polish (feat/ui-diagnostics)
- Diagnostics now shows the app info as a card, the previous session in a violet-edged card, and log lines as a monospace list with a coloured edge per level (error coral, warning violet). `ErrorBanner` fades in with a coral edge and a monospace code.
- Unverified until a device build: the whole new look on the iPhone 14 Pro (tab bar, glow shadows, animation smoothness, keyboard offset on the Coach tab).

## Hardening (feat/hardening)
- Remembering the model (earlier PR) created a possible crash loop: a model load that gets the app killed (out of memory) would run again at every launch. The guard file breaks the loop after one failed launch.
- iOS sends `AppState` `memoryWarning` before it kills an app; a running reply is now stopped on it with `CHAT_LOW_MEMORY`. The model stays loaded: unloading it would make every warning cost a full reload, and a warning does not always mean a kill.
- Unverified until a device test: neither path has been triggered on a phone (a real out-of-memory kill and a memory warning are hard to provoke on purpose).
