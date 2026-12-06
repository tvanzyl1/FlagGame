"""Replace static asset version placeholders before publishing the site."""

from pathlib import Path
import sys


ROOT = Path(__file__).resolve().parents[1]
PLACEHOLDER = "__ASSET_VERSION__"


def main() -> None:
    if len(sys.argv) != 2 or not sys.argv[1].strip():
        raise SystemExit("Usage: python scripts/version_assets.py <version>")

    version = sys.argv[1].strip()
    for relative_path in (Path("index.html"), Path("src/app.js")):
        path = ROOT / relative_path
        contents = path.read_text(encoding="utf-8")
        if PLACEHOLDER not in contents:
            raise SystemExit(f"Missing {PLACEHOLDER} in {relative_path}")
        path.write_text(contents.replace(PLACEHOLDER, version), encoding="utf-8")


if __name__ == "__main__":
    main()
