#!/usr/bin/env python3
"""Generate print-friendly diagrams embedded beside contribution details."""

from pathlib import Path
import textwrap

import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
from matplotlib import font_manager
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch, Rectangle


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
PORTFOLIO_FONT = "Times New Roman"
INK = "#172B3A"
TEAL = "#287D80"
GOLD = "#C28B20"
MUTED = "#566873"
PAPER = "#F4F7F7"
PANEL = "#FFFFFF"
RULE = "#D3DEDF"

SANS_FAMILY = PORTFOLIO_FONT
MONO_FAMILY = PORTFOLIO_FONT
plt.rcParams.update({"font.family": PORTFOLIO_FONT, "pdf.fonttype": 42, "ps.fonttype": 42})


def wrap(text: str, width: int) -> str:
    return "\n".join(textwrap.wrap(text, width=width, break_long_words=True))


def page(title: str, subtitle: str):
    fig, ax = plt.subplots(figsize=(9.4, 3.05), dpi=240)
    fig.patch.set_facecolor(PAPER)
    ax.set_facecolor(PAPER)
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis("off")
    ax.add_patch(
        FancyBboxPatch(
            (0.005, 0.025),
            0.99,
            0.95,
            boxstyle="round,pad=0.004,rounding_size=0.018",
            transform=ax.transAxes,
            facecolor=PAPER,
            edgecolor=RULE,
            linewidth=1.0,
        )
    )
    ax.text(0.045, 0.88, title, color=INK, fontsize=14, fontweight="bold", va="center")
    ax.text(0.045, 0.77, subtitle, color=MUTED, fontsize=9.2, va="center")
    return fig, ax


def card(ax, x: float, width: float, kicker: str, title: str, detail: str, accent=TEAL):
    y = 0.28
    height = 0.39
    wrap_width = 17 if width < 0.22 else 23
    heading_size = 8.7 if width < 0.22 else 9.6
    body_size = 7.2 if width < 0.22 else 8.1
    ax.add_patch(
        FancyBboxPatch(
            (x, y),
            width,
            height,
            boxstyle="round,pad=0.012,rounding_size=0.016",
            transform=ax.transAxes,
            facecolor=PANEL,
            edgecolor=RULE,
            linewidth=1.0,
        )
    )
    ax.add_patch(
        Rectangle(
            (x, y + height - 0.035),
            width,
            0.035,
            transform=ax.transAxes,
            facecolor=accent,
            edgecolor="none",
        )
    )
    ax.text(x + 0.018, 0.59, kicker.upper(), color=accent, fontsize=7.6, fontweight="bold", va="center")
    ax.text(x + 0.018, 0.50, wrap(title, wrap_width), color=INK, fontsize=heading_size, fontweight="bold", va="center")
    ax.text(x + 0.018, 0.365, wrap(detail, wrap_width), color=MUTED, fontsize=body_size, va="center", linespacing=1.2)


def draw_flow(filename: str, title: str, subtitle: str, cards, note: str) -> None:
    fig, ax = page(title, subtitle)
    count = len(cards)
    left = 0.045
    right = 0.045
    gap = 0.045 if count == 3 else 0.032
    width = (1.0 - left - right - gap * (count - 1)) / count
    for index, (kicker, heading, detail) in enumerate(cards):
        x = left + index * (width + gap)
        card(ax, x, width, kicker, heading, detail)
        if index < count - 1:
            ax.add_patch(
                FancyArrowPatch(
                    (x + width + 0.004, 0.48),
                    (x + width + gap - 0.004, 0.48),
                    transform=ax.transAxes,
                    arrowstyle="-|>",
                    mutation_scale=10,
                    linewidth=1.15,
                    color=GOLD,
                )
            )
    ax.text(0.045, 0.12, wrap(note, 120), color=MUTED, fontsize=8.2, va="center")
    fig.savefig(ASSETS / filename, bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close(fig)


def draw_terminal_colors() -> None:
    fig, ax = page(
        "Terminal color contrast",
        "Click's ANSI color names changed from standard to bright variants for affected messages.",
    )
    panels = [
        (0.045, "STANDARD ANSI", (("31 red", "#C83E3E"), ("32 green", "#32A852"))),
        (0.515, "BRIGHT ANSI", (("91 bright red", "#FF6666"), ("92 bright green", "#66E879"))),
    ]
    for x, label, swatches in panels:
        ax.add_patch(
            FancyBboxPatch(
                (x, 0.245),
                0.44,
                0.47,
                boxstyle="round,pad=0.012,rounding_size=0.018",
                transform=ax.transAxes,
                facecolor="#101820",
                edgecolor="#52616B",
                linewidth=1.0,
            )
        )
        ax.text(x + 0.024, 0.655, label, color="#DDE6E7", fontsize=8.5, fontweight="bold", va="center")
        for row, (name, color) in enumerate(swatches):
            y = 0.53 - row * 0.15
            ax.add_patch(Rectangle((x + 0.025, y - 0.035), 0.12, 0.065, transform=ax.transAxes, facecolor=color, edgecolor="none"))
            ax.text(x + 0.17, y, name, color="#F4F7F7", fontsize=9.3, va="center")
            ax.text(x + 0.365, y, "Error" if row == 0 else "Status", color=color, fontsize=9.3, fontweight="bold", va="center")
    ax.text(
        0.045,
        0.12,
        "Illustrative palette only. The PR changes ANSI codes; each terminal chooses the displayed RGB colors.",
        color=MUTED,
        fontsize=8.2,
        va="center",
    )
    fig.savefig(ASSETS / "contribution-circup-terminal-colors.png", bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close(fig)


def draw_clear_cache() -> None:
    fig, ax = page(
        "Confirmed local cache cleanup",
        "The command acts on Circup's computer-side data directory and does not require a connected board.",
    )
    draw_flow_cards = [
        ("Command", "circup clear-cache", "Start a boardless local cleanup."),
        ("Check", "Is local data present?", "If not, report that the cache is empty."),
        ("Confirm", "Ask before deletion", "A decline aborts before anything is removed."),
        ("Action", "Remove DATA_DIR", "Delete Circup downloads and local settings."),
    ]
    count = len(draw_flow_cards)
    left, right, gap = 0.045, 0.045, 0.032
    width = (1.0 - left - right - gap * (count - 1)) / count
    for index, values in enumerate(draw_flow_cards):
        x = left + index * (width + gap)
        card(ax, x, width, *values, accent=GOLD if index == 2 else TEAL)
        if index < count - 1:
            ax.add_patch(
                FancyArrowPatch(
                    (x + width + 0.004, 0.48),
                    (x + width + gap - 0.004, 0.48),
                    transform=ax.transAxes,
                    arrowstyle="-|>",
                    mutation_scale=10,
                    linewidth=1.15,
                    color=GOLD,
                )
            )
    ax.text(0.045, 0.12, "Installed libraries on the microcontroller are not removed by this command.", color=MUTED, fontsize=8.2, va="center")
    fig.savefig(ASSETS / "contribution-circup-clear-cache.png", bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close(fig)


def draw_update_progress() -> None:
    fig, ax = page(
        "Progress through a multi-library update",
        "The counter is the current candidate's position in the selected update list.",
    )
    rows = [(0.49, "5/389 Updated adafruit_gps")]
    for y, label in rows:
        ax.add_patch(FancyBboxPatch((0.07, y - 0.075), 0.86, 0.15, boxstyle="round,pad=0.008,rounding_size=0.014", transform=ax.transAxes, facecolor="#101820", edgecolor="#52616B", linewidth=0.8))
        ax.text(0.105, y, label, color="#E4ECEC", fontsize=13, family=MONO_FAMILY, va="center")
        ax.text(0.07, 0.27, "Current list position: 5 of 389 selected candidates", color=INK, fontsize=9.5, fontweight="bold", va="center")
    ax.text(0.045, 0.12, "Exact example from the pull request. Earlier skipped or failed candidates still occupy positions in the candidate list.", color=MUTED, fontsize=8.2, va="center")
    fig.savefig(ASSETS / "contribution-circup-update-progress.png", bbox_inches="tight", facecolor=fig.get_facecolor())
    plt.close(fig)


def main() -> None:
    font_manager.findfont(
        font_manager.FontProperties(family=PORTFOLIO_FONT), fallback_to_default=False
    )
    ASSETS.mkdir(parents=True, exist_ok=True)
    draw_flow(
        "contribution-circup-board-override.png",
        "Keep manual board identity intact",
        "CircuitPython version and board ID are a single compatibility input.",
        [
            ("CLI input", "Two manual values", "--cpy-version plus --board-id"),
            ("Pair", "version_override", "(version, board_id), only when both exist"),
            ("Backend", "Disk or Web Workflow", "Both receive the same tuple"),
        ],
        "This prevents a version string from being interpreted where the backend expects a version and board-ID pair.",
    )
    draw_terminal_colors()
    draw_clear_cache()
    draw_update_progress()
    draw_flow(
        "contribution-circup-package-migration.png",
        "Update across a file-to-package migration",
        "The EMC2101 library changes from one module file to a directory of related modules.",
        [
            ("Installed", "Single file", "Old module in device lib"),
            ("Bundle", "Package directory", "Package folder with modules"),
            ("Resolve", "Detect directory", "Use package path when it exists"),
            ("Install", "Disk or Web", "Replace the old file with the package"),
        ],
        "The proposal adds package-aware update behavior to both the local disk and Web Workflow backends.",
    )
    draw_flow(
        "contribution-tm1814-metadata.png",
        "Make TM1814 discoverable to Circup",
        "Two source metadata fields connect the library file to its release identity.",
        [
            ("Library file", "__version__", "Matches pyproject.toml"),
            ("Library source", "__repo__", "Canonical Adafruit Git URL"),
            ("Circup", "Metadata check", "Identify the installed release for updates"),
        ],
        "This was a source metadata change. No board connection or hardware measurement was part of the validation.",
    )
    draw_flow(
        "contribution-pico-w-ap-info.png",
        "Expose connected access-point details",
        "Initial CircuitPython proposal for the Raspberry Pi Pico W CYW43 radio driver.",
        [
            ("Wi-Fi state", "Connected Pico W", "Read the active radio connection"),
            ("CYW43 driver", "Query connection", "BSSID, RSSI, channel, SSID, auth mode"),
            ("CircuitPython", "wifi.radio.ap_info", "Network object, or None on unavailable data"),
        ],
        "PR #11625 was closed without merge. A later contributor's PR #11646 used the same core approach and was merged.",
    )
    draw_flow(
        "contribution-circuitpython-sd-card-reset-order.png",
        "Close storage handles before resetting the bus",
        "Initial CircuitPython proposal for SD-card writes lost during soft reset.",
        [
            ("Soft reset", "Shutdown begins", "Storage objects still need cleanup"),
            ("Close first", "VFS files and iterators", "Flush buffered data while SPI is available"),
            ("Reset bus", "Hardware teardown", "Proceed after storage finalizers"),
        ],
        "PR #11647 was closed without merge. The diagram explains its proposed ordering; merged follow-up PR #12017 was authored and hardware-tested by another contributor.",
    )
    draw_flow(
        "contribution-circuitpython-tcp-send-timeout.png",
        "Keep one timeout budget across TCP send retries",
        "Merged CircuitPython PR #12084 for the Raspberry Pi Pico W lwIP send path.",
        [
            ("Call", "socket.send()", "Finite timeout requested"),
            ("Start once", "Shared timer", "Begin before waiting for send-buffer space"),
            ("Retry", "tcp_write / ERR_MEM", "Each retry checks the same budget"),
            ("Return", "ETIMEDOUT", "Expiry is bounded; zero-timeout behavior stays unchanged"),
        ],
        "The change also keeps a tcp_write error when tcp_output succeeds. The PR records a firmware build, not a physical Pico W test.",
    )
    print("Generated nine contribution figures in Engineering-Portfolio/assets.")


if __name__ == "__main__":
    main()
