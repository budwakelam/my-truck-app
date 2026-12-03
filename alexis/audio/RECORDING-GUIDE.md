# Audio recordings needed for My Truck

You said you'll record sounds from the real red ride-on truck. This list is wired into \`app.js\` already; **put the finished audio files in this folder, using the exact filenames below.** The app currently uses little generated cue sounds when a file is absent, so recordings can arrive later.

## Priority 1 — please record these first

| Exact MP3 filename | What to record | Suggested clip |
|---|---|---|
| \`engine-start.mp3\` | Toy truck power-on / actual ignition sound from the dashboard | 2–5 seconds |
| \`engine-stop.mp3\` | Actual power-off sound or power button effect | 1–3 seconds |
| \`engine-idle.mp3\` | Any actual motor/running/idle sound, with no talking | 4–10 seconds, clean continuous loop |
| \`horn.mp3\` | A real tap of the toy's horn | 0.5–2 seconds |
| \`doors.mp3\` | Opening/closing one of the toy's doors and hearing the latch | 1–3 seconds |
| \`tailgate.mp3\` | Opening/closing the little tailgate or storage lid | 1–3 seconds |
| \`seatbelt.mp3\` | Real click of seatbelt into buckle | 0.5–1.5 seconds |
| \`drive.mp3\` | Optional clean electric motor running while the toy rolls | 3–6 seconds |
| \`brake.mp3\` | Optional release/stop sound; only if the toy makes one | 0.5–2 seconds |

## Priority 2 — fine to leave as software cue sounds

| Exact MP3 filename | What to record or create |
|---|---|
| \`lock.mp3\` | Short mechanical or electronic locking chirp. The toy may not have one; use an original sound effect. |
| \`unlock.mp3\` | Two soft chirps or a distinct unlocking click. Original digital cue is fine. |
| \`lights.mp3\` | Physical light switch click, if audible. |
| \`key-fob.mp3\` | Button click/beep from the actual parent remote, if it makes one. |
| \`cone-hit.mp3\` | Soft, playful bump sound (not a dangerous crash effect). |
| \`success.mp3\` | Original happy two- or three-note reward sound. |
| \`badge.mp3\` | Original short fanfare when a badge or licence is earned. |
| \`music-loop.mp3\` | **Only original or properly licensed music** for the in-app radio. It should loop cleanly; completely optional. |

## Recording tips

1. Record in a quiet space, away from wind, people talking, television and music. Use your phone close enough to hear the toy clearly, but not so close it distorts.
2. Make two or three takes of each. Include a fraction of a second of silence before and after the effect, then trim the final file.
3. Keep the volume reasonably consistent between clips; avoid loud peaks. A phone's built-in voice recorder is fine.
4. Export to **MP3** with sensible settings (for example, 44.1 kHz and 128–192 kbps). Keep an uncompressed WAV original for later edits if convenient.
5. Avoid recording commercial songs played over the toy's Bluetooth connection — the app should only use music you own the rights to.
6. If a physical toy function makes no audible sound, **skip it**. The app already has software-generated fallback effects.

**Privacy:** No microphone permission is needed by the site itself. Record offline using your normal recorder, then copy the edited MP3 files into this GitHub folder. Camera permission is used only for the optional licence photo feature, not audio.

Note: \`engine-idle.mp3\` and \`music-loop.mp3\` play in loops while enabled. All other sounds are one-shot. Sound settings are per-browser and the in-app sound toggle works even before recordings exist.

## Radio songs (new)

Drop up to four songs in this folder named `radio-1.mp3`, `radio-2.mp3`, `radio-3.mp3` and `radio-4.mp3`. They show up as extra stations on the truck radio automatically. Only use songs you made (for example with Suno) or have the rights to. Any file from the lists above (like `lock.mp3`) also replaces its built-in sound as soon as it is added.
