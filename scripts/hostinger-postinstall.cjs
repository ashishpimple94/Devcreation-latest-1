// Hostinger may offer only "None" as a build command for an Other framework.
// Opt in on the backend website only; do not execute the backend build when
// installing dependencies for the storefront, admin, or local development.
const { spawnSync } = require('node:child_process');
const path = require('node:path');

if (process.env.DEVCREATION_DEPLOY_TARGET !== 'backend') {
  console.log('[deploy] Backend postinstall skipped (no backend deployment target).');
  process.exit(0);
}

console.log('[deploy] Backend deployment target: preparing dependencies and compiling API.');
if (process.argv.includes('--check')) process.exit(0);
const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error('Run this hook through npm install.');

const result = spawnSync(process.execPath, [npmCli, 'run', 'build:backend'], {
  cwd: path.resolve(__dirname, '..'),
  env: process.env,
  stdio: 'inherit',
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
