#!/usr/bin/env python3
"""Generate the contribution-status chart from the current evidence inventory."""

import json
from collections import Counter
from pathlib import Path

import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
from matplotlib import font_manager


ROOT = Path(__file__).resolve().parents[1]
INVENTORY = ROOT / "sources" / "evidence-inventory.json"
OUTPUT = ROOT / "assets" / "contribution-status.png"
SANS_FONT = ROOT / "assets" / "fonts" / "ibm-plex" / "IBMPlexSans-Regular.ttf"
LABELS = (
    "Merged",
    "Open and unmerged",
    "Initial PR closed without merge",
)
COLORS = ("#287D80", "#C28B20", "#87939B")

font_manager.fontManager.addfont(str(SANS_FONT))
SANS_FAMILY = font_manager.FontProperties(fname=str(SANS_FONT)).get_name()
plt.rcParams.update({"font.family": SANS_FAMILY, "pdf.fonttype": 42, "ps.fonttype": 42})


def main() -> None:
    if not SANS_FONT.is_file():
        raise FileNotFoundError(f"Bundled portfolio font is missing: {SANS_FONT}")
    inventory = json.loads(INVENTORY.read_text(encoding="utf-8"))
    records = [
        item
        for item in inventory["items"]
        if item.get("category") == "open-source-contribution"
    ]
    if not records:
        raise ValueError("The evidence inventory contains no contribution records.")

    counts = Counter()
    for record in records:
        status = record.get("content", {}).get("status", "")
        if status == "Merged":
            counts[LABELS[0]] += 1
        elif status.startswith("Open and unmerged"):
            counts[LABELS[1]] += 1
        elif status.startswith("Initial PR closed without merge"):
            counts[LABELS[2]] += 1
        else:
            raise ValueError(
                f"Unclassified contribution status for {record.get('id', 'unknown')}: {status}"
            )

    values = [counts[label] for label in LABELS]
    if sum(values) != len(records):
        raise AssertionError("The chart must account for every contribution record.")

    fig, axis = plt.subplots(figsize=(8.6, 3.5), constrained_layout=True)
    fig.patch.set_facecolor("white")
    axis.set_facecolor("white")
    bars = axis.barh(LABELS, values, color=COLORS, height=0.58)
    axis.invert_yaxis()
    axis.set_xlim(0, max(values) + 1.1)
    axis.set_xlabel("Portfolio records")
    axis.set_title("Open-source contribution records by status", loc="left", weight="bold")
    axis.grid(axis="x", color="#D8E0E2", linestyle=":", linewidth=0.8)
    axis.set_axisbelow(True)
    for side in ("top", "right", "left"):
        axis.spines[side].set_visible(False)
    axis.spines["bottom"].set_color("#AAB7BA")
    axis.tick_params(axis="y", length=0, pad=9)
    axis.tick_params(axis="x", colors="#52616B")

    for bar, value in zip(bars, values):
        axis.text(
            bar.get_width() + 0.1,
            bar.get_y() + bar.get_height() / 2,
            str(value),
            va="center",
            weight="bold",
            color="#172B3A",
        )

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(OUTPUT, dpi=200, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    print(f"Generated {OUTPUT.name}: {len(records)} records, {dict(counts)}")


if __name__ == "__main__":
    main()
