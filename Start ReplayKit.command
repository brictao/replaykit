#!/bin/zsh
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd -- "${0:A:h}" || exit 1
if ! command -v node >/dev/null; then
  printf '本机需要 Node.js 20 或更新版本。\n'
  exit 1
fi
if /usr/bin/curl --noproxy '*' -fsS --max-time 2 http://127.0.0.1:41739/ 2>/dev/null | /usr/bin/grep -q '<title>Steam Replay Generator | ReplayKit</title>'; then
  /usr/bin/open 'http://127.0.0.1:41739/'
else
  exec node server.mjs --open
fi
