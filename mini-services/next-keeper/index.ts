import { spawn } from 'child_process';

function startNext() {
  console.log('[keeper] Starting Next.js dev server...');
  
  const child = spawn('node', ['node_modules/.bin/next', 'dev', '-p', '3000'], {
    cwd: '/home/z/my-project',
    env: { ...process.env, NODE_OPTIONS: '--max-old-space-size=2048' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  child.stdout?.on('data', (data: Buffer) => {
    process.stdout.write(data);
  });

  child.stderr?.on('data', (data: Buffer) => {
    process.stderr.write(data);
  });

  child.on('exit', (code) => {
    console.log(`[keeper] Next.js exited with code ${code}, restarting in 3s...`);
    setTimeout(startNext, 3000);
  });

  child.on('error', (err) => {
    console.error(`[keeper] Error: ${err.message}, restarting in 3s...`);
    setTimeout(startNext, 3000);
  });
}

startNext();

// Keep alive
setInterval(() => {
  // just keep the event loop busy
}, 10000);
