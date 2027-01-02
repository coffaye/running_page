"""Protect existing history before the COROS workflow publishes a new snapshot."""

import json
import subprocess
from pathlib import Path


def validate(old, new):
    ids = {str(a["run_id"]) for a in new}
    if len(ids) != len(new) or not ids:
        raise ValueError("Empty snapshot or duplicate activity IDs")
    missing = {str(a["run_id"]) for a in old} - ids
    if missing:
        raise ValueError(f"Refusing to remove {len(missing)} historical activities")
    latest = max(a["start_date_local"] for a in new if a["type"] == "Run")
    print(f"Activities: {len(new)} (+{len(new)-len(old)}), latest run: {latest}")
    book = json.loads(Path("src/static/shoes.json").read_text(encoding="utf-8"))
    missing_runs = set(book["assignments"]) - {
        str(a["run_id"]) for a in new if a["type"] == "Run"
    }
    if missing_runs:
        raise ValueError(f"COROS backfill missing {len(missing_runs)} tagged runs")


if __name__ == "__main__":
    path = "src/static/activities.json"
    before = json.loads(subprocess.check_output(["git", "show", "HEAD:" + path]))
    validate(before, json.loads(Path(path).read_text(encoding="utf-8")))
