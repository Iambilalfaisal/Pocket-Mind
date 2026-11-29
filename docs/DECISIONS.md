# Decisions

Short records of choices that are costly to reverse. Format: date, decision, why.

## 2026-11-27 — Pin llama.rn to a non-rc release
`latest` on npm is a release candidate (0.13.0-rc.12). We pin 0.12.9, the newest non-rc version, as CLAUDE.md requires a stable version.

## 2026-11-27 — Catalog URLs are pinned to a Hugging Face commit
Each catalog `url` uses `/resolve/<revision>/` instead of `/resolve/main/`. Unsloth and others re-upload GGUFs; with `main`, the size check would turn an upstream change into "size mismatch" errors for users. Pinning means a model only changes when we change the catalog. `validateCatalog` rejects unpinned URLs.

## 2026-11-27 — qwen3.5-2b comes from unsloth
The official Qwen and ggml-org organisations publish no Qwen3.5-2B GGUF. unsloth/Qwen3.5-2B-GGUF is Apache-2.0 and 1,280,835,840 bytes (Q4_K_M); bartowski's build is also Apache-2.0 but 1.40 GB.

## 2026-11-29 - llama.rn moves from 0.12.9 to 0.13.0-rc.12 (supersedes the stable pin)
The first iOS Release build failed in `llama.rn` 0.12.9: `ios/RNLlama.mm` uses `RCTCxxBridge`, which does not exist in the React Native 0.88 prebuilt headers (errors: unknown type name `RCTCxxBridge`, property `runtime` not found on `RCTBridge`). `0.13.0-rc.12` (2026-11-17) replaces that cast with its own protocol (`RNLlamaBridgeRuntimeAccess`) and is the only release that addresses it; there is no newer stable. Alternatives rejected: patching 0.12.9 with patch-package (extra tooling to maintain, and rc.12 contains the same fix upstream) and downgrading Expo/React Native (breaks the decided stack). Pinned exactly; revisit when 0.13 goes stable.

## 2026-11-29 - Model downloads use a foreground URLSession
On the first device test (iPhone 14 Pro, iOS 27.2, sideloaded release build) every Download tap closed the app. The session log's last line was `download disk checked`, so the crash was inside `expo-file-system`'s native `downloadResumableStartAsync`, whose default is a background `URLSession`. We now pass `FileSystemSessionType.FOREGROUND`. Trade-off: a download stops if the app is backgrounded (it was never going to survive an app kill anyway). If this still crashes, the cause is elsewhere in that native call.
