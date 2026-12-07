# Changelog

- [Fixed]: Push to Obsidian no longer returns 404 for notes inside folders, including paths with spaces or special characters (josh, 2026-12-07).

- [Fixed]: Plaud accounts migrated to Plaud 4.0 sync again — the legacy `/file/...` API now replies "Account migrated to 4.0" (status -1800907) with no recordings, and sync silently imported nothing; the client detects the migration and serves listings, downloads, renames, and transcripts from the `/file-app/v4/` API, matching pre-migration rows by their stripped `of_` file-id prefix so nothing re-downloads (port of upstream #328) (josh, 2026-11-26)
- [Fixed]: Sync no longer flags older recordings "Local only" after its early-exit optimization stops pagination on idle pages — deletion flagging now runs only against a complete upstream listing (for v4 accounts the full listing is already cached client-side) (josh, 2026-11-26)
- [Changed]: Synced audio is stored under its sniffed container extension — Plaud names files .mp3 even when they are Ogg/Opus, which broke playback content-type and some providers (josh, 2026-11-26)
- [Added]: Plaud connections renew themselves — paste the `pld_urt` cookie next to `pld_ut` once, and OpenPlaud refreshes the 24-hour access token until the 30-day Plaud sign-in ends (rotated tokens stored encrypted; Settings shows when the connection will actually end) (port of upstream #346) (josh, 2026-11-26)
- [Fixed]: Pasting the short-lived workspace token (the `Authorization` header from a network request) is now rejected with instructions to copy the `pld_ut` cookie instead; before, it appeared to connect and died within a day (port of upstream #364) (josh, 2026-11-26)

- [Added]: Local transcription with MOSS-Transcribe-Diarize (Apache-2.0) via mlx-audio on Apple Silicon — `scripts/install-moss.sh` installs the model server as a launchd service, a MOSS (Local) preset appears in the provider dialogs, and transcripts, speaker labels, and voiceprints never leave the machine (josh, 2026-11-24)
- [Fixed]: Long recordings are no longer silently truncated to ~5 minutes on `local` providers — mlx-audio stops generating at its 1024-token floor unless `max_tokens` is sent, so the upload path now budgets ~6 tokens per second of audio for local servers only (hosted proxies still receive no extra field) (josh, 2026-11-24)
- [Added]: The OpenAI-compatible upload path (`upload.ts`) now normalises MOSS-style segments (`speaker_id: "S01"`, numeric `start`) to the canonical `[m:ss] Speaker N:` turn format by shape, so no requested format is required and providers that reject `diarized_json` still work (josh, 2026-11-24)
- [Added]: Speaker fingerprinting runs for `local` provider types too — audio is written for the provider and voiceprints are embedded from the diarized transcript, so switching from Gemini to MOSS keeps name suggestions working (josh, 2026-11-24)
- [Added]: `docs/LOCAL_TRANSCRIPTION.md` covering one-machine setup, the UI switch, and measured performance (josh, 2026-11-24)

- [Fixed]: Replacing a transcript with Plaud cloud text now clears stale speaker names, fingerprint metadata, and local backend provenance. A previously mapped `Speaker 1` no longer collapses into an existing `Josh` label. The identified Auror transcription's metadata was repaired without changing its raw text (josh, 2026-11-12).

- [Fixed]: Speaker labels from the transcription model are now authoritative and never rewritten. The similarity merge folded two real people together on a 4-speaker recording, and a wrong merge is unrecoverable while an over-split costs one rename, so it has been removed (josh, 2026-09-21)

- [Fixed]: Voiceprint name matching is now case- and whitespace-insensitive, so tagging "Hara-san" after "Hara-San" strengthens the existing voice instead of creating a second half-trained one (josh, 2026-09-21)
- [Added]: Speaker name inputs now autocomplete from names already in the voiceprint library, so tagging converges on one entry per person (josh, 2026-09-21)
- [Changed]: Renaming a voiceprint onto an existing name now merges the two entries instead of returning a 409, which is how duplicates get reconciled (josh, 2026-09-21)
- [Fixed]: Name suggestions no longer silently vanish on newly transcribed recordings — the editor only accepted legacy `SPEAKER_NN` suggestion keys and dropped the `Speaker N` keys the current pipeline emits (josh, 2026-09-21)

- [Changed]: Speaker fingerprinting now samples ~18s per speaker from the transcript's own `[m:ss]` timestamps instead of diarizing the whole file, using fixed 3s windows and seek-based reads so memory stays flat regardless of recording length (josh, 2026-09-21)
- [Fixed]: Long recordings no longer silently lose all voiceprints — the old diarization pre-pass was OOM-killed (4.3GB peak, exit 137) on a 29-minute meeting and the failure was swallowed, leaving only 24 of 132 transcriptions with fingerprint data (josh, 2026-09-21)
- [Added]: Over-split speakers are merged by voiceprint similarity (cosine >= 0.6) and renumbered, repairing the ~1-in-5 meetings where the model split one person across two labels (josh, 2026-09-21)
- [Removed]: `scripts/run-diarize.py`, `src/lib/transcription/diarize.ts`, and the time-overlap speaker-linking helpers — centroids are now born keyed to the final transcript label, so there is nothing to reconcile (josh, 2026-09-21)
- [Added]: Warning toast when speaker fingerprinting is skipped or fails, replacing the silent fallback; transcripts are unaffected but no voiceprints are saved (josh, 2026-09-21)
- [Added]: Provider-level tests for the fingerprinting path (sampling, merge, notices) plus unit tests for window selection and label merging (josh, 2026-09-21)
- [Added]: Documented `DIARIZE_OMP_THREADS` / `DIARIZE_ONNX_THREADS` in `.env.example` (josh, 2026-09-21)
- [Added]: `docs/SPEAKER_FINGERPRINTING.md` and `docs/overview.md` doc index; updated `docs/TRANSCRIPTION_BACKENDS.md` and `docs/FORK_STATE.md` for the new pipeline (josh, 2026-09-21)
- [Added]: Automatic LiteLLM to Vertex AI transcription failover with a per-failure-kind cooldown (budget 30 min, rate limit 5 min, server 2 min), so a capped or throttled proxy no longer fails a transcription (josh, 2026-09-21)
- [Added]: `transcriptions.transcription_backend` column (migration 0020) plus a backend badge and warning toast in the UI, recording whether a transcript came from litellm, vertex, or a vertex failover (josh, 2026-09-21)
- [Added]: `docs/TRANSCRIPTION_BACKENDS.md` documenting both backends, the failover policy, and Vertex credential management; documented the transcription backend env vars in `.env.example` (josh, 2026-09-21)

- [Added]: "Push to Obsidian" button on dashboard — manual one-way push of transcriptions to Obsidian vault with speaker names applied, recording tags in YAML frontmatter, and AI enhancement sections (summary, key points, action items as checkboxes) (josh, 2026-03-25)
- [Changed]: Auto-push to Obsidian after saving speaker names — silently pushes if configured, silently skips if not (josh, 2026-03-25)
- [Fixed]: Obsidian vault path no longer prepends redundant date to note filename — uses recording title directly since filenames already contain dates (josh, 2026-03-25)
- [Changed]: Docker Compose app service now includes `extra_hosts: host.docker.internal` for Obsidian REST API connectivity from container to host (josh, 2026-03-25)
- [Changed]: Gemini diarization prompt no longer includes a speaker count hint — Gemini now auto-detects all distinct speakers without any cap (josh, 2026-03-25)
- [Added]: Speaker name mapping — UI to replace generic "Speaker 1/2/3" labels with real names, stored per-transcription as JSONB, applied to display and exports; includes collapsible editor with color-coded speakers and save button (josh, 2026-03-24)
- [Changed]: Speaker count dropdown extended from 2-4 to 2-10; Gemini prompt now treats count as a hint and detects all distinct speakers without merging (josh, 2026-03-24)
- [Fixed]: Gemini diarized transcription now guaranteed to have blank lines between speaker turns via post-processing (`ensureSpeakerBlankLines`) — no longer depends on LLM formatting compliance (josh, 2026-03-24)
- [Added]: Upstream deletion detection — sync now flags recordings deleted from Plaud with a "Local only" badge (CloudOff icon) instead of auto-removing them; users can manually delete via trash icon (josh, 2026-03-24)
- [Added]: DELETE /api/recordings/[id] route to permanently remove a recording and its stored audio (josh, 2026-03-24)
- [Changed]: Dashboard now filters out trashed recordings (isTrash=true) from the main view (josh, 2026-03-24)
- [Added]: User-defined multi-tag system for categorizing recordings — DB tables, CRUD API routes, tag assignment popover in right panel, filter pills in recording list, and tag management in Settings (josh, 2026-03-24)
- [Fixed]: Rename now optimistically updates the UI title and recording list immediately, no more stale name after saving (josh, 2026-03-24)
- [Changed]: Removed duplicate recording title from inside the audio player card, keeping only the editable title above with the pencil icon (josh, 2026-03-24)
- [Added]: Rename (pencil icon) and re-transcribe (refresh icon) buttons added directly to the dashboard workstation view — no need to navigate away from the main page (josh, 2026-03-24)
- [Fixed]: Enhancement and title generation now skip Google Gemini provider (incompatible with chat completions), auto-select LiteLLM/OpenAI-compatible provider, and use configurable `ENHANCEMENT_CHAT_MODEL` instead of hardcoded `gpt-4o-mini` (josh, 2026-03-24)
- [Changed]: Replaced Google Speech-to-Text provider with Gemini multimodal (Vertex AI) — sends audio directly to Gemini for speaker-labeled transcription, no GCS upload needed, no inline-audio size limits (josh, 2026-03-24)
- [Changed]: Renamed UI provider from "Google Speech" to "Google Gemini" with default model `gemini-2.5-flash` in add/edit dialogs and factory inference (josh, 2026-03-24)
- [Fixed]: Added automatic fallback from Google provider to non-Google transcription providers when the primary Google call fails (josh, 2026-03-24)
- [Added]: Implemented Google Speech diarization provider, wired provider inference/factory routing, and added runtime-only Docker credential mount/env configuration for local service-account auth (josh, 2026-03-24)
- [Changed]: Updated fork state tracking with current remaining work and planned Google Speech diarization feature scope/config requirements (josh, 2026-03-24)
- [Added]: Local speaker diarization toggle and speaker-count settings wired into transcription flow with `diarized_json` request mode and automatic fallback to `verbose_json` when provider support is unavailable (josh, 2026-03-24)
- [Fixed]: Refactored `/api/recordings/[id]/transcribe` to use the provider abstraction path, enabling successful Azure Whisper transcription via LiteLLM for Plaud audio (josh, 2026-03-24)

- [Added]: Obsidian settings UI section (API URL, key, vault path, auto-export, test connection), recording workstation enhanced with inline rename/enhance panel/Obsidian export, DB migration 0011, docker-compose updated to build from fork source, unit tests for audio format detection and provider factory (josh, 2026-03-23)

- [Added]: Recording rename API route (`PATCH /api/recordings/[id]/rename`) with Plaud cloud sync-back support (josh, 2026-03-24)
- [Added]: Obsidian integration library (`src/lib/obsidian/`) with REST API client and Markdown formatter including YAML frontmatter generation (josh, 2026-03-24)
- [Added]: Obsidian export API route (`POST /api/recordings/[id]/export-obsidian`) to push transcriptions as formatted notes to Obsidian vaults (josh, 2026-03-24)
- [Added]: AI enhancements API route (`POST /api/recordings/[id]/enhance`) for generating summaries, action items, and key points from transcriptions using OpenAI-compatible providers (josh, 2026-03-24)
- [Changed]: Recording detail route (`GET /api/recordings/[id]`) now returns `enhancement` alongside `recording` and `transcription` (josh, 2026-03-24)
