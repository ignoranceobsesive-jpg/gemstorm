#!/bin/bash
cd /home/z/my-project
while true; do
  # Check if server is already running
  if ! pgrep -f "next-server" > /dev/null 2>&1; then
    NODE_OPTIONS='--max-old-space-size=2048' node node_modules/.bin/next dev -p 3000 >> /home/z/my-project/dev.log 2>&1 &
    SERVER_PID=$!
    echo "[$(date)] Started server with PID $SERVER_PID" >> /home/z/my-project/dev.log
    sleep 5
  fi
  sleep 3
done
