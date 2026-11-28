# Architecture

Layers point one way: `app/` → `features/` → `core/`, `ui/`, `prompts/`, `i18n/`.

This file gets the layer diagram and three flows traced file by file (send a message, download a model, load a model) as the code for each lands (Phases 2–3).

## Flow: download a model (Phase 2a; the Models screen that calls it comes in Phase 3)

| Step | File | What happens |
|---|---|---|
| 1 | `core/storage/modelStorage.ts` `download()` | Rejects with `STORAGE_DOWNLOAD_IN_PROGRESS` if one is running; otherwise starts a task. |
| 2 | `core/storage/downloadTask.ts` | Creates `models/`, then `diskSpace.ts` requires size + `appConfig.diskHeadroomBytes` free (`STORAGE_DISK_FULL`). Deletes any old `<file>.part`. |
| 3 | `core/storage/modelFiles.ts` | The only file that talks to `expo-file-system`: downloads `url` to `<file>.part`, reporting bytes written. |
| 4 | `core/storage/downloadTask.ts` | Checks HTTP 200 and size equal to the catalog (`STORAGE_DOWNLOAD_FAILED`, `STORAGE_SIZE_MISMATCH`), and that the first 4 bytes are `GGUF` (`STORAGE_INVALID_FILE`). |
| 5 | `core/storage/downloadTask.ts` | Renames `<file>.part` to `<file>`. On any failure or cancel the `.part` is deleted, so a partial file is never at the final path. |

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
