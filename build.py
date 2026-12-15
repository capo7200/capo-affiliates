#!/usr/bin/env python3
"""Regenerate data/programs.js from data/programs.json.

The page loads data/programs.js as a <script> tag so the directory also works
from file:// and from GitHub Pages without a fetch. Edit the JSON, run this,
commit both files.
"""
import json
from pathlib import Path

root = Path(__file__).parent
data = json.loads((root / "data/programs.json").read_text(encoding="utf-8"))

js = (
    "/* Generated from data/programs.json — edit the JSON, then run build.py */\n"
    "window.AFFILIATE_PROGRAMS = "
    + json.dumps(data, indent=2, ensure_ascii=False)
    + ";\n"
)
(root / "data/programs.js").write_text(js, encoding="utf-8")
print(f"data/programs.js written — {len(data['programs'])} programs")
