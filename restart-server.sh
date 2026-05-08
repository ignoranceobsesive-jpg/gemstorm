#!/bin/bash
cd /home/z/my-project
if ! curl -s --max-time 3 http://localhost:3000 > /dev/null 2>&1; then
  pkill -f "next" 2>/dev/null
  sleep 1
  NODE_OPTIONS='--max-old-space-size=2048' node node_modules/.bin/next dev -p 3000 >> /home/z/my-project/dev.log 2>&1 &
  disown
fi
