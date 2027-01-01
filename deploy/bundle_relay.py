"""Bundle the private relay only. No game assets or keys are included."""
from pathlib import Path
root = Path(__file__).resolve().parents[1]
script = """#!/bin/bash
set -euo pipefail
umask 077
cd "$HOME/all-star-brawl"
test -f relay.cjs
node -e "require('ws')"
sudo systemctl is-active --quiet all-star-brawl
staging=$(mktemp -d ./upgrade.XXXXXX)
mkdir -p "$staging/src/core"
"""
for name in ('quota.cjs','src/core/private-link.js','relay.cjs'):
    script += f"""cat > "$staging/{name}" <<'END_JS'
{(root/name).read_text(encoding='utf-8')}
END_JS
node --check "$staging/{name}"
"""
script += """
if [ ! -e game.key ]; then
  openssl rand -hex 16 > "$staging/game.key"
  mv "$staging/game.key" game.key
fi
grep -Eq '^[0-9a-f]{32}$' game.key
if [ ! -e traffic.json ]; then node "$staging/quota.cjs" init; fi
node -e "console.log('Current bytes:',require('./$staging/quota.cjs').sample('traffic.json').total)"
mkdir -p src/core
cp -p relay.cjs "$staging/previous.cjs"
for f in quota.cjs src/core/private-link.js relay.cjs; do
  if [ -f "$f" ]; then cp -p "$f" "$staging/$(basename "$f").bak"; fi
  mv "$staging/$f" "$f"
done
sudo systemctl restart all-star-brawl
sleep 2
sudo systemctl is-active all-star-brawl
node -e "const t=require('./traffic.json');console.log('TRAFFIC_GB',t.total/1e9,'LEVEL',t.level)"
if [ "$(node -p "require('./traffic.json').level")" != 180 ]; then
  node -e "const W=require('ws'),c=new W('ws://127.0.0.1:8787/private'); c.on('message',m=>{if(!/^private:[0-9a-f]{32}$/.test(m))process.exit(1); console.log('PRIVATE OK');c.close()});setTimeout(()=>process.exit(1),3000).unref()"
fi
echo "Backup: $staging"
"""
out=root/'dist'/'private-relay.sh'
out.parent.mkdir(exist_ok=True)
out.write_text(script,encoding='utf-8',newline='\n')
