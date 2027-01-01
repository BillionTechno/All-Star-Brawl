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
    for alias in ("duel.html", "duel-guangzhou.html"):
        shutil.copy2(stage/"duel-share.html", out/alias)
print(out)

# Only the configured release workstation publishes. Custom output folders stay local.
config = root / ".env.publish"
if len(sys.argv) == 1 and config.is_file():
    import hashlib, ipaddress
    host = str(ipaddress.IPv4Address(config.read_text(encoding="utf8").strip()))
    ssh = Path.home() / ".ssh"
    with (out/"All-Star-Brawl.zip").open("rb") as package:
        digest = hashlib.sha256(package.read()).hexdigest()
        package.seek(0)
        result = subprocess.run([
            "ssh", "-T", "-oBatchMode=yes", "-oIdentitiesOnly=yes",
            "-oStrictHostKeyChecking=yes", "-oConnectTimeout=12",
            "-oUserKnownHostsFile="+(ssh/"brawl_hosts").as_posix(),
            "-i", str(ssh/"brawl_publish"), "ubuntu@"+host, "publish"
        ], stdin=package, stdout=subprocess.PIPE, check=True, timeout=600)
    if result.stdout.strip() != b"Published "+digest.encode():
        sys.exit("Server did not confirm this build")
    print("Published", digest)
