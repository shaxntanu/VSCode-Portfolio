#!/usr/bin/env python3
"""Extract two vector isometric views from the supplied A0 Ragastra assembly sheet."""

from pathlib import Path

from pypdf import PdfReader, PdfWriter, Transformation
from pypdf._page import PageObject


ASSETS = Path(__file__).resolve().parents[1] / "assets" / "ragastra"
SOURCE = ASSETS / "pod-assembly-original.pdf"
OUTPUT = ASSETS / "pod-assembly-views.pdf"

# Coordinates are PDF points, measured from the original A0 landscape sheet.
# Each crop preserves vector geometry and retains the two isometric CAD views.
VIEW_BOXES = (
    (2040, 1625, 2555, 2120),
    (285, 1060, 835, 1550),
)


def main() -> None:
    reader = PdfReader(SOURCE)
    if len(reader.pages) != 1:
        raise ValueError(f"Expected one A0 assembly sheet, found {len(reader.pages)} pages.")
    page = reader.pages[0]
    media = page.mediabox
    writer = PdfWriter()

    for index, (left, bottom, right, top) in enumerate(VIEW_BOXES, start=1):
        if not (0 <= left < right <= float(media.width) and 0 <= bottom < top <= float(media.height)):
            raise ValueError(f"View {index} crop lies outside the source page: {VIEW_BOXES[index - 1]}")
        cropped = PageObject.create_blank_page(width=right - left, height=top - bottom)
        cropped.merge_transformed_page(page, Transformation().translate(tx=-left, ty=-bottom))
        writer.add_page(cropped)

    with OUTPUT.open("wb") as stream:
        writer.write(stream)
    print(f"Created two-page vector crop: {OUTPUT}")


if __name__ == "__main__":
    main()
