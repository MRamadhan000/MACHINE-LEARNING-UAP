import shutil
from pathlib import Path

from PIL import Image, UnidentifiedImageError


EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


def natural_sort_key(path: Path):
    import re

    return [
        int(part) if part.isdigit() else part.lower()
        for part in re.split(r"(\d+)", path.stem)
    ]


def is_valid_image(path: Path) -> bool:
    try:
        with Image.open(path) as image:
            image.verify()
        return True
    except (UnidentifiedImageError, OSError, SyntaxError):
        return False


def main():
    project_root = Path(__file__).resolve().parent
    raw_dir = project_root / "data-raw"
    output_dir = project_root / "batik-motif"

    if not raw_dir.exists():
        raise FileNotFoundError(f"Folder dataset tidak ditemukan: {raw_dir}")

    output_dir.mkdir(parents=True, exist_ok=True)

    sample_count = 0

    for motif_dir in sorted(raw_dir.iterdir(), key=lambda path: path.name):
        if not motif_dir.is_dir():
            continue

        images = sorted(
            (
                path
                for path in motif_dir.iterdir()
                if path.is_file()
                and path.suffix.lower() in EXTENSIONS
                and is_valid_image(path)
            ),
            key=natural_sort_key,
        )

        if not images:
            print(f"[SKIP] Tidak ada gambar valid di {motif_dir.name}")
            continue

        source = images[0]
        destination = output_dir / f"{motif_dir.name}{source.suffix.lower()}"

        shutil.copy2(source, destination)
        print(f"[OK] {motif_dir.name}: {source.name} -> {destination.relative_to(project_root)}")
        sample_count += 1

    print(f"\nSelesai. {sample_count} gambar motif disimpan di: {output_dir}")


if __name__ == "__main__":
    main()
