const { spawn } = require('child_process');
const path = require('path');

const isProduction = process.env.NODE_ENV !== 'development';
const script = isProduction ? 'start' : 'dev';

console.log(`Starting Next.js in ${isProduction ? 'production' : 'development'} mode...`);

const next = spawn('npx', ['next', script, '-p', '3005'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true
});

next.on('error', (err) => {
  console.error('Failed to start Next.js:', err);
  process.exit(1);
});

next.on('exit', (code) => {
  console.log(`Next.js process exited with code ${code}`);
  process.exit(code);
});
