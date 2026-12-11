# Muchito shorts — free cloud video factory

Everything here is free, code-only and GitHub-based. No AI image/video generators, no API keys, no credits.

## How it works
1. `.github/workflows/daily.yml` runs every day at 07:00 UTC (08:00 Berlin in winter).
2. The runner installs Node 22, ffmpeg, Chromium and Python, then runs `skill/scripts/setup.sh`. Kokoro (voice) and Whisper (word timing) are cached between runs — about 0.9 GB once.
3. `scripts/render.sh` picks one template by day-of-year, runs the full faceless-shorts pipeline (voice → word timing → frames → check → cues → mix → MP4) and writes a cover frame, posting copy and `meta.json`.
4. The workflow commits `outputs/<date>/` and uploads a 30-day artifact copy.
5. A local OpenCode automation pulls this repo and schedules the finished video on TikTok and YouTube when the PC is on.

## Files
- `skill/` — the faceless-shorts skill (Kokoro, Whisper, canvas, capture engine)
- `templates/` — complete, proven scripts and shots that rotate daily
- `PLAYBOOK.md` — growth rules learned from your TikTok likes
- `scripts/render.sh` — the renderer
- `scripts/posting_copy.py` — title, caption and hashtags
- `outputs/` — finished MP4, cover, posting copy and meta.json per day

## Manual run
`bash scripts/render.sh`

## Add a new template
Copy a finished project's `script.json` and `src/` into `templates/<name>/`. The renderer picks them in sorted order by day-of-year.
