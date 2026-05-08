#!/bin/bash
# Server watchdog - restarts Next.js if it dies
cd /home/z/my-project
while true; do
  if ! curl -s --max-time 5 http://localhost:3000 > /dev/null 2>&1; then
    # Server not responding, (re)start it
    pkill -f "next dev" 2>/dev/null
    pkill -f "next-server" 2>/dev/null
    sleep 1
    NODE_OPTIONS='--max-old-space-size=2048' node node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev.log 2>&1 &
    disown
    sleep 6
  fi
  sleep 5
done
