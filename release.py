"""Build both editions and archive only the files emitted by this build."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile
import shutil, sys, subprocess

root = Path(__file__).resolve().parent
out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root / "dist"
out.mkdir(parents=True, exist_ok=True)
with TemporaryDirectory() as folder:
    stage = Path(folder)
    subprocess.run(["node", str(root/"build.cjs"), folder], check=True)
    for name in ("All-Star-Brawl", "duel-share.html"):
        path = stage/name
        with ZipFile(out/(path.stem+".zip"), "w", ZIP_DEFLATED) as archive:
            for item in sorted(path.rglob("*")) if path.is_dir() else [path]:
                if item.is_file():
                    archive.write(item, item.relative_to(stage))
        if path.is_dir():
            shutil.copytree(path, out/name, dirs_exist_ok=True)
        else:
            shutil.copy2(path, out/name)
    # Preserve the old single-file entry point as well.
    shutil.copy2(stage/"duel-share.html", out/"duel.html")
print(out)
