"""Forced SSH command on Ubuntu. Accept only the folder edition as a zip on stdin."""
import fcntl, hashlib, os, shutil, sys, tempfile, zipfile
from pathlib import Path

base = Path.home() / 'all-star-brawl' / 'web'
base.mkdir(exist_ok=True)
os.chdir(base)
lock = open('.lock', 'a')
fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
if os.environ.get('SSH_ORIGINAL_COMMAND') != 'publish':
    sys.exit('Only publish is allowed')
with tempfile.TemporaryDirectory(dir=base) as tmp:
    stage = Path(tmp)
    package = stage / 'site.zip'
    with package.open('wb') as dest:
        while chunk := sys.stdin.buffer.read(1024*1024):
            if dest.tell() + len(chunk) > 256*1024**2:
                sys.exit('Upload too large')
            dest.write(chunk)
    with package.open('rb') as src:
        digest = hashlib.file_digest(src, 'sha256').hexdigest()
    with zipfile.ZipFile(package) as z:
        if sum(i.file_size for i in z.infolist()) > 512*1024**2:
            sys.exit('Unpacked site too large')
        for name in z.namelist():
            if not name.startswith('All-Star-Brawl/') or '..' in Path(name).parts:
                sys.exit('Invalid archive path')
        for name in ['index.html', 'src/core/main.js', 'src/core/online.js']:
            if not z.getinfo('All-Star-Brawl/'+name).file_size:
                sys.exit('Incomplete build')
        z.extractall(stage)
    site = stage / 'All-Star-Brawl'
    target = Path('build-'+digest)
    if not target.exists():
        site.rename(target)
    current = Path('current')
    previous = current.readlink() if current.is_symlink() else None
    link = stage / 'next'
    link.symlink_to(target)
    link.replace(current)
    print('Published', digest, flush=True)
    for old in base.glob('build-'+'[0-9a-f]'*64):
        if old.name not in {target.name, str(previous)} and old.is_dir() and not old.is_symlink():
            shutil.rmtree(old)
