# Release checklist

Releases are tags on `main` (see CONTRIBUTING.md). `version` in `apps/mobile/app.config.ts` must equal the tag.

## Before tagging
- [ ] `mobile-ci` is green on `main`.
- [ ] `version` in `app.config.ts` matches the tag (v0.2.0 -> `0.2.0`).
- [ ] Run **mobile-ios** (Release) on `main`; download the `PocketMind-Release-ipa` artifact.
- [ ] Sideload it (see BUILD_AND_INSTALL.md) and run the device checklist below.
- [ ] `docs/LEARNINGS.md` has this release's measurements.

## Device checklist (iPhone, Release build, Airplane Mode for the last part)
1. App opens to the chat screen with "No model loaded".
2. Models > Download a model on Wi-Fi with the app open. Progress moves; ends on "Downloaded".
3. Use this model > "Ready".
4. English Coach: send "I goed to school yesterday". The reply starts with "Small fix:", is short and ends with a question.
5. Read replies aloud on: the reply is spoken.
6. Airplane Mode on: the badge says "No internet - running on this phone"; chat and read-aloud still work.
7. A long conversation (8-10 messages) stays responsive.
8. Diagnostics > Share logs opens the share sheet.
9. Three bottom tabs (Coach, Models, Diagnostics): the indicator slides between them; light and dark mode are both readable.
10. Coach: the mode switch slides; typing dots show before the first word; the keyboard does not cover the input.
11. Models: cards appear one after another; the download bar shimmers; the ready model's border glows.
12. Settings > Accessibility > Motion > Reduce Motion on: animations stay still.
13. Force-quit and reopen: the chosen model loads again and the chat comes back; after Delete on that model, nothing auto-loads.
14. Lock the phone for about 30 seconds during a download: the bar continues when you unlock.

## Tagging and publishing
```bash
git switch main && git pull
git tag v0.2.0 && git push origin v0.2.0
```
v0.1.0 was never tagged. It is the build that was demoed on 2026-11-29, which is `main` at commit `af605fe`: tag it with `git tag v0.1.0 af605fe && git push origin v0.1.0`.
Then GitHub > Releases > Draft a new release for the tag, paste the notes below, and attach `PocketMind-Release.ipa`.

## v0.1.0 results (first device test, 2026-11-29)
Device: iPhone 14 Pro (6 GB), iOS 27.2, sideloaded Release build, llama.rn 0.13.0-rc.12.

| Check | Result |
|---|---|
| Qwen3.5 2B (Q4_K_M) downloads and loads | Works |
| English Coach corrects mistakes and replies in character | Works |
| Read replies aloud (OS voice) | Works |
| Chat in Airplane Mode | Works |
| Long conversation | Responsive, "not slow" (developer's words) |
| Qwen2.5 1.5B downloads and loads | Works (used for the first load test) |
| Llama 3.2 3B | Not tested |
| Android build | Not tested |

Measured numbers (fill in from the stats line under the chat): load time ___ s, first word ___ s, speed ___ tokens/s.

## v0.2.0 results (device test: fill in)
Device: iPhone 14 Pro (6 GB), iOS ___, sideloaded Release build, llama.rn 0.13.0-rc.12.

| Check | Result |
|---|---|
| New tabs and look (dark and light) | ___ |
| Download continues after a screen lock | ___ |
| Model and chat remembered after a restart | ___ |
| Qwen3.5 2B | load ___ s, first word ___ s, ___ tokens/s |
| Llama 3.2 3B | ___ |
| Android | ___ |

## Release notes: v0.2.0

**What is new**
- A full redesign: the dark-first "Aurora" look, three animated bottom tabs (Coach, Models, Diagnostics), a glowing orb, typing dots, sliding mode switch, shimmering download bar. Honours Reduce Motion.
- Model downloads pause when the screen locks or you switch apps and continue when you come back.
- The app remembers the selected model (it loads at launch) and your chat.
- If loading the remembered model ever closes the app, the next launch skips that load once and explains why.
- A reply stops with a clear message if iOS warns that the phone is low on memory.

**Known limitations**
- If the app is closed by iOS during a download, the download starts again from zero.
- The saved chat is plain text on the phone (it can be in an iCloud backup).
- Sideloaded builds with a free Apple ID expire after 7 days.
- Uses a llama.rn release candidate (0.13.0-rc.12) because the stable 0.12.9 does not build on React Native 0.88.
- Android is built by CI but has not been tested on a device.

## Release notes: v0.1.0

First demo of PocketMind: a small language model running fully on the phone, with no internet after a one-time model download. First use case is an offline Spoken English Coach for school students.

**What it does**
- Chat with an English Coach (friendly, under 60 words, corrects mistakes with "Small fix:", ends with a question) or in General mode.
- Streams replies word by word, with a Stop button.
- Reads replies aloud with the phone's own voices.
- Models screen: download with progress and cancel, delete, and choose a model (Qwen3.5 2B, Qwen2.5 1.5B, Llama 3.2 3B).
- Badge showing "No internet - running on this phone"; light and dark mode.
- Diagnostics screen with logs that survive a crash, and a Share button.

**Known limitations**
- Keep the app open (and the screen on) while a model downloads; a locked screen ends the download and it restarts from zero.
- The selected model and the chat are not remembered after the app restarts.
- Sideloaded builds with a free Apple ID expire after 7 days.
- Uses a llama.rn release candidate (0.13.0-rc.12) because the stable 0.12.9 does not build on React Native 0.88.
- Android is built by CI but has not been tested on a device.
