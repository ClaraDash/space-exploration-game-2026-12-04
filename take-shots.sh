#!/bin/bash
# Take the 3 dossier screenshots of Helio-3 Salvage with headless Chrome.
# Serves game/ locally (ES modules need http), screenshots each ?shot= scene,
# checks the console log for errors, converts PNG -> JPEG (quality 82).
set -u
cd ~/workspace/makefun/work/space-exploration-game
CHROME=~/workspace/makefun/work/chrome/chrome-linux64/chrome
node serve.ts > /tmp/serve.log 2>&1 &
SRV=$!
trap 'kill $SRV 2>/dev/null' EXIT
sleep 1
for spec in "1-start start" "2-play play" "3-end end"; do
  set -- $spec
  "$CHROME" --headless=new --disable-gpu --no-sandbox --disable-dev-shm-usage --user-data-dir=/tmp/chrome-profile --enable-logging=stderr --v=0 \
    --window-size=1280,860 --hide-scrollbars --virtual-time-budget=6000 \
    --screenshot=/tmp/shot-$2.png \
    "http://localhost:8080/game/?shot=$2&frozen=1" 2> "/tmp/chrome-$2.log"
  echo "== $2 exit=$? size=$(stat -c%s /tmp/shot-$2.png 2>/dev/null)"
  grep -iE "console|error|uncaught|failed" /tmp/chrome-$2.log | grep -v "ERROR:bus" | grep -v "ERROR:ozone" | head -n 10
  python3 -c "
from PIL import Image
im = Image.open('/tmp/shot-$2.png').convert('RGB')
im.save('screenshots/$1.jpg', 'JPEG', quality=82)
print('$1.jpg', im.size)
"
done
ls -lh screenshots/
