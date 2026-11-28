#!/bin/sh
# Opens your personal copy of the app (the "release" folder) in Firefox.
# If it is not being served yet, it starts a tiny web server on this computer first.
# Nothing is sent to the internet.
# Your books are kept by the browser for this address, separate from `npm run dev`
# (the one for trials). The copy only changes with `npm run release`.

cd "$(dirname "$0")/.." || exit 1
PORT=4321
URL="http://localhost:$PORT/"

if ! curl -s -o /dev/null "$URL"; then
  # The first time, the copy has to be made.
  [ -f release/index.html ] || npm run release || exit 1
  nohup python3 -m http.server "$PORT" --bind 127.0.0.1 --directory release >/dev/null 2>&1 &
  # Wait up to 5 seconds for it to answer.
  for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25; do
    curl -s -o /dev/null "$URL" && break
    sleep 0.2
  done
fi

exec firefox --new-window "$URL"
