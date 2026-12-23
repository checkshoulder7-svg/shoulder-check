#!/bin/bash
# starts the local test website (it serves out/site) and the off-screen display if they aren't running
H=$(cd "$(dirname "$0")" && pwd); echo "$(dirname "$H")/out/site" > /tmp/sc_root
curl -s -o /dev/null -m 2 http://localhost:8123/shoulder-check/ || (setsid nohup python3 "$H/serve.py" 8123 >/tmp/serve.out 2>&1 &)
pgrep -f "Xvfb :77" >/dev/null || rm -f /tmp/.X77-lock /tmp/.X11-unix/X77; pgrep -f "Xvfb :77" >/dev/null || (setsid nohup Xvfb :77 -screen 0 1600x1300x24 >/dev/null 2>&1 &)
sleep 1
