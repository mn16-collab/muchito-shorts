#!/usr/bin/env python3
"""Build YouTube/TikTok posting copy from a faceless-shorts script.json."""
import json
import sys

script_path, out_path, template = sys.argv[1:4]
with open(script_path, encoding="utf-8") as f:
    script = json.load(f)

title = script.get("title", "What Would You Do If...?").strip()
lines = [l.get("text", "").strip() for l in script.get("lines", []) if l.get("text", "").strip()]
hook = lines[0] if lines else "What would you do if...?"

caption = (
    f"{hook}\n\n"
    + "\n".join(lines[1:8])
    + "\n\nMade by Muchito. Follow for more what-if stories.\n\n"
    + "Safety and facts: see sources in the video description.\n\n"
    + "#Shorts #Stickman #WhatIf #Survival #Storytime #Fyp #Viral"
)

text = (
    f"TITLE (YouTube / TikTok)\n{title}\n\n"
    f"CAPTION / DESCRIPTION\n{caption}\n\n"
    f"TEMPLATE\n{template}\n"
)

with open(out_path, "w", encoding="utf-8") as f:
    f.write(text)
print(out_path)
