#!/usr/bin/env bash
# Free, code-only daily renderer for Muchito shorts.
# Picks one template by day-of-year, renders a fresh MP4, cover and posting copy.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SKILL="$ROOT/skill"
export FACELESS_HOME="${FACELESS_HOME:-$HOME/.faceless-shorts}"

# On cloud runners Chrome's sandbox is blocked. Wrap the real binary so the
# capture engine always launches it with the flags headless CI needs.
REAL_CHROME="${CHROME:-}"
if [ -n "$REAL_CHROME" ] && [ -x "$REAL_CHROME" ]; then
  WRAP="$ROOT/outputs/.chrome-wrapper"
  cat > "$WRAP" <<EOF
#!/usr/bin/env bash
exec "$REAL_CHROME" --no-sandbox --disable-dev-shm-usage --disable-gpu "\$@"
EOF
  chmod +x "$WRAP"
  export CHROME="$WRAP"
fi

DATE="$(date -u +%F)"
DAY="$(date -u +%j)"

mapfile -t TPLS < <(find "$ROOT/templates" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort)
N=${#TPLS[@]}
[ "$N" -gt 0 ] || { echo "No templates in $ROOT/templates" >&2; exit 1; }
TPL="${TPLS[$(((10#$DAY + 1) % N))]}"
NAME="muchito-$DATE-$TPL"
WORK="$ROOT/outputs/_work"
PROJ="$WORK/$NAME"

rm -rf "$PROJ"
mkdir -p "$WORK" "$ROOT/outputs/$DATE"
bash "$SKILL/scripts/new_video.sh" stick-story "$NAME" --dir "$WORK" >/dev/null
cp "$ROOT/templates/$TPL/script.json" "$PROJ/script.json"
cp -R "$ROOT/templates/$TPL/src/." "$PROJ/src/"

cd "$PROJ"
"$SKILL/scripts/py" "$SKILL/scripts/voice.py" "$PROJ"
"$SKILL/scripts/py" "$SKILL/scripts/words.py" "$PROJ"
node tools/capture.mjs check
node tools/capture.mjs cues
"$SKILL/scripts/py" tools/mix.py .
node tools/capture.mjs video "renders/$NAME.mp4"
ffmpeg -v error -y -ss 2.2 -i "renders/$NAME.mp4" -frames:v 1 -q:v 2 cover.jpg
mkdir -p upload
"$SKILL/scripts/py" "$ROOT/scripts/posting_copy.py" "$PROJ/script.json" "upload/POSTING-COPY.txt" "$TPL"

cp "renders/$NAME.mp4" "$ROOT/outputs/$DATE/$NAME.mp4"
cp cover.jpg "$ROOT/outputs/$DATE/cover.jpg"
cp upload/POSTING-COPY.txt "$ROOT/outputs/$DATE/POSTING-COPY.txt"
"$SKILL/scripts/py" - "$ROOT" "$DATE" "$NAME" "$TPL" <<'PY'
import json, os, sys, datetime
root, date, name, tpl = sys.argv[1:5]
script = json.load(open(os.path.join(root, "templates", tpl, "script.json"), encoding="utf-8"))
meta = {
    "date": date,
    "name": name,
    "template": tpl,
    "title": script.get("title", name),
    "hook": (script.get("lines") or [{}])[0].get("text", ""),
    "video": f"outputs/{date}/{name}.mp4",
    "cover": f"outputs/{date}/cover.jpg",
    "posting_copy": f"outputs/{date}/POSTING-COPY.txt",
    "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    "posted": False,
}
with open(os.path.join(root, "outputs", date, "meta.json"), "w", encoding="utf-8") as f:
    json.dump(meta, f, indent=2, ensure_ascii=False)
print(json.dumps(meta, ensure_ascii=False))
PY

rm -rf "$PROJ"
echo "RENDER OK $ROOT/outputs/$DATE/$NAME.mp4"
