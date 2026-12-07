#!/usr/bin/env python3
"""Create print crops from the user-supplied Ragastra evidence photos."""

from pathlib import Path

from PIL import Image, ImageOps


ASSETS = Path(__file__).resolve().parents[1] / "assets" / "ragastra"
CROPS = {
    "ideastorm-team-zonal-win-original.jpeg": (None, "ideastorm-team-zonal-win.jpg"),
    "pod-concept-original.jpeg": ((20, 235, 1060, 600), "pod-concept.jpg"),
    "ideastorm-zonal-award-original.jpeg": ((110, 230, 1130, 1490), "ideastorm-zonal-award.jpg"),
    "iot-innovate-x-runner-up-original.jpeg": ((160, 135, 1570, 735), "iot-innovate-x-runner-up.jpg"),
    "chassis-cfd-fluent-original.jpeg": ((555, 235, 1590, 855), "chassis-cfd-fluent.jpg"),
    "vehicle-concept-ansys-original.jpeg": ((530, 425, 1110, 685), "vehicle-concept-ansys.jpg"),
    "suspension-research-sketch-original.jpeg": (None, "suspension-research-sketch.jpg"),
    "cfd-target-geometry-original.jpeg": ((70, 95, 1410, 630), "cfd-target-geometry.jpg"),
    "eagle-inverter-block-schematic-original.jpeg": ((0, 260, 1024, 770), "eagle-inverter-block-schematic.jpg"),
    "eagle-inverter-power-stage-schematic-original.jpeg": (None, "eagle-inverter-power-stage-schematic.jpg"),
}


def main() -> None:
    for source_name, (box, output_name) in CROPS.items():
        source = ASSETS / source_name
        if not source.is_file():
            raise FileNotFoundError(f"Missing source photograph: {source}")
        with Image.open(source) as image:
            image = ImageOps.exif_transpose(image).convert("RGB")
            if box is not None:
                if box[2] > image.width or box[3] > image.height:
                    raise ValueError(f"Crop exceeds image bounds for {source.name}: {box}")
                image = image.crop(box)
            image.save(ASSETS / output_name, "JPEG", quality=95, optimize=True, progressive=True)
        print(f"Prepared print crop: {output_name}")


if __name__ == "__main__":
    main()
