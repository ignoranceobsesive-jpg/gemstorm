#!/bin/bash
cd /home/z/my-project
if ! curl -s --max-time 5 http://localhost:3000 > /dev/null 2>&1; then
  pkill -f "next dev" 2>/dev/null
  pkill -f "next-server" 2>/dev/null
  sleep 2
  NODE_OPTIONS='--max-old-space-size=2048' nohup node node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev.log 2>&1 &
  disown
fi
