"""Restore the pinned Microsoft CPU runtime; Python itself is not used by Byte."""
import hashlib
import io
import json
from pathlib import Path
import sys
import urllib.request
import zipfile

URL = "https://files.pythonhosted.org/packages/e9/80/113381ba832d5e777accedc6cb41d10f9eca82321ae31ebb6bcede530cea/onnxruntime-1.23.2-cp311-cp311-manylinux_2_27_x86_64.manylinux_2_28_x86_64.whl"
SHA256 = "da44b99206e77734c5819aa2142c69e64f3b46edc3bd314f6a45a932defc0b3e"
FILES = {"libonnxruntime.so.1.23.2", "LICENSE", "ThirdPartyNotices.txt"}

def main():
    if len(sys.argv) > 1:
        data = Path(sys.argv[1]).read_bytes()
    else:
        with urllib.request.urlopen(URL, timeout=120) as response:
            data = response.read()
    if hashlib.sha256(data).hexdigest() != SHA256:
        raise ValueError("ONNX Runtime archive checksum mismatch")
    output = Path(__file__).resolve().parents[1] / "api" / "_byte_runtime"
    output.mkdir(parents=True, exist_ok=True)
    extracted = {}
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        for name in archive.namelist():
            filename = Path(name).name
            if filename in FILES:
                content = archive.read(name)
                (output / filename).write_bytes(content)
                extracted[filename] = {"bytes": len(content), "sha256": hashlib.sha256(content).hexdigest()}
    if extracted.keys() != FILES:
        raise ValueError("Required runtime or license file missing from archive")
    provenance = {"version": "1.23.2", "source": URL, "wheel_sha256": SHA256, "files": extracted}
    (output / "provenance.json").write_text(json.dumps(provenance, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(extracted, indent=2))

if __name__ == "__main__":
    main()
