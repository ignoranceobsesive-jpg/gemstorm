#!/bin/bash
cd /home/z/my-project
while true; do
  if ! pgrep -f "next-server" > /dev/null 2>&1; then
    pkill -f "next dev" 2>/dev/null
    sleep 1
    NODE_OPTIONS='--max-old-space-size=2048' node node_modules/.bin/next dev -p 3000 >> /home/z/my-project/dev.log 2>&1 &
    disown
    sleep 6
  fi
  sleep 3
done
